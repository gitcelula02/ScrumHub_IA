import { getEncoding } from 'js-tiktoken';
import { prisma } from '../config/db.js';
import { aiService } from '../services/ai.js';

const encoding = getEncoding('cl100k_base');

interface Chunk {
  content: string;
  tokens: number;
}

export const chunkTextByTokens = (text: string, chunkSize = 400, overlap = 80): Chunk[] => {
  const tokens = encoding.encode(text);
  const chunks: Chunk[] = [];

  for (let i = 0; i < tokens.length; i += (chunkSize - overlap)) {
    const chunkTokens = tokens.slice(i, i + chunkSize);
    chunks.push({
      content: encoding.decode(chunkTokens),
      tokens: chunkTokens.length,
    });
    
    if (i + chunkSize >= tokens.length) break;
  }

  return chunks;
};

export const performRAGSearch = async (projectId: string, query: string) => {
  const queryEmbedding = await aiService.generateEmbedding(query);
  const vectorStr = `[${queryEmbedding.join(',')}]`;

  const matches: any[] = await prisma.$queryRawUnsafe(
    `SELECT id, content, metadata, 
     (embedding <=> $1::vector) as distance
     FROM project_embeddings
     WHERE project_id = $2
     ORDER BY distance ASC
     LIMIT 20`,
    vectorStr,
    projectId
  );

  const reranked = matches
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);

  return reranked;
};

export const syncToVectorStore = async (projectId: string, content: string, metadata: any) => {
  const chunks = chunkTextByTokens(content);
  
  for (const chunk of chunks) {
    const embedding = await aiService.generateEmbedding(chunk.content);
    const vectorStr = `[${embedding.join(',')}]`;
    
    await prisma.$executeRawUnsafe(
      `INSERT INTO project_embeddings (id, project_id, content, metadata, embedding, created_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4::vector, NOW())`,
      projectId,
      chunk.content,
      JSON.stringify(metadata),
      vectorStr
    );
  }
};

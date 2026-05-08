import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;
let openai: OpenAI | null = null;

if (apiKey) {
  openai = new OpenAI({
    apiKey: apiKey,
  });
}

export const aiService = {
  /**
   * Generate embeddings for a text string.
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (!openai) {
      // Mock embedding (random numbers)
      return Array.from({ length: 1536 }, () => Math.random());
    }
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text.replace(/\n/g, ' '),
    });
    return response.data[0].embedding;
  },

  /**
   * Simple completion for chat.
   */
  async chatCompletion(systemPrompt: string, userPrompt: string) {
    if (!openai) {
      console.log('AI Mock Mode: API Key missing. Returning mock response.');
      
      if (userPrompt.toLowerCase().includes('sugerir') || userPrompt.toLowerCase().includes('épicas')) {
        return JSON.stringify({
          epics: [
            { name: "Gestión de Autenticación", description: "Implementar seguridad biométrica y OAuth." },
            { name: "Motor de Análisis", description: "Procesamiento de datos en tiempo real." }
          ],
          tasks: [
            { title: "Setup Biometric API", description: "Configurar los endpoints de FaceID.", epicName: "Gestión de Autenticación" },
            { title: "WebSocket Setup", description: "Configurar la conexión de baja latencia.", epicName: "Motor de Análisis" }
          ]
        });
      }
      
      return "Hola! Soy el Asistente AI de ScrumHub (Modo Simulación). Como no se ha detectado una API Key de OpenAI válida, estoy funcionando en modo de prueba. ¿En qué puedo ayudarte con tu proyecto?";
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
    });
    return response.choices[0].message.content;
  },

  /**
   * Premium: Structured Outputs with JSON Schema
   */
  async structuredChatCompletion(systemPrompt: string, userPrompt: string, schema: any) {
    if (!openai) {
      console.log('AI Mock Mode: Structured Completion');
      // For tasks generation
      if (schema?.properties?.tasks) {
        return {
          epics: [
            { name: "Epic Simulado 1", description: "Descripción de prueba para Epic." },
            { name: "Epic Simulado 2", description: "Otro Epic de prueba." }
          ],
          tasks: [
            { title: "Tarea de prueba 1", description: "Mock task 1", epicName: "Epic Simulado 1" },
            { title: "Tarea de prueba 2", description: "Mock task 2", epicName: "Epic Simulado 2" }
          ]
        };
      }
      // For suggestions
      if (schema?.properties?.suggestion) {
        return {
          suggestion: "Deberías priorizar las tareas relacionadas a la DB.",
          impact_level: "high",
          actions: ["Refactor schema", "Add indexes"]
        };
      }
      // Fallback
      return {};
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'response_schema',
          strict: true,
          schema: schema,
        }
      },
      temperature: 0.2,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('AI returned empty response');
    return JSON.parse(content);
  }
};

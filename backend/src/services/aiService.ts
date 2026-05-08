import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com/v1',
  apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder',
});

export const aiService = {
  async generateTasks(projectContext: string, sprintGoal: string) {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-placeholder') {
      console.log('AI Mock Mode: generateTasks');
      return [
        { title: "Definir Arquitectura", description: "Configurar DB y rutas.", type: "epic", priority: "high" },
        { title: "Crear Layout", description: "Implementar UI en frontend.", type: "story", priority: "medium" }
      ];
    }
    try {
      const response = await openai.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are an expert Scrum Master. Based on the project context and sprint goal, generate a list of 5-10 specific tasks in JSON format. Your response must strictly contain only valid JSON like: {\"tasks\": [{\"title\": \"string\", \"description\": \"string\", \"type\": \"story\", \"priority\": \"high\"}]}" },
          { role: "user", content: `Project: ${projectContext}\nGoal: ${sprintGoal}` }
        ],
        response_format: { type: "json_object" }
      });

      const content = response.choices[0].message.content;
      return content ? JSON.parse(content).tasks || [] : [];
    } catch (error) {
      console.error('AI Task Generation failed:', error);
      return [
        { title: "Error en IA", description: "No se pudo generar tareas", type: "task", priority: "low" }
      ];
    }
  },

  async chat(message: string, history: any[], context: string) {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-placeholder') {
      console.log('AI Mock Mode: chat');
      return "Hola! Como no tengo una API Key configurada, estoy en modo simulación. Todo parece funcionar correctamente en tu proyecto.";
    }
    try {
      const response = await openai.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are the ScrumHub AI Assistant. Help the user manage their agile project. Context: ${context}` },
          ...history,
          { role: "user", content: message }
        ],
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('AI Chat failed:', error);
      return "Hubo un error de conexión con la IA. Por favor verifica tu API Key.";
    }
  },

  async generateEpics(projectContext: string) {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-placeholder') {
      return [{ title: "Mock Epic", description: "Configurar DB y rutas.", type: "epic", priority: "high" }];
    }
    try {
      const response = await openai.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are an expert Scrum Master. Based on the project context, generate a list of 3-5 strategic epics in JSON format. The response must only contain valid JSON like this: {\"epics\": [{\"title\": \"string\", \"description\": \"string\", \"status\": \"Backlog\", \"completion\": 0, \"icon\": \"Layers\", \"color\": \"accent-purple\"}]}" },
          { role: "user", content: `Project: ${projectContext}` }
        ],
        response_format: { type: "json_object" }
      });

      const content = response.choices[0].message.content;
      return content ? JSON.parse(content).epics || [] : [];
    } catch (error) {
      console.error('AI Epic Generation failed:', error);
      return [];
    }
  }
};

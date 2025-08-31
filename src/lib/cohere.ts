const COHERE_API_KEY = 'k0mAPaYxK1lCsSQtDJxklOXSeXGCl52lI3hGAvmm';
const COHERE_BASE_URL = 'https://api.cohere.ai/v1';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export class CohereClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = COHERE_API_KEY;
    this.baseUrl = COHERE_BASE_URL;
  }

  async generateResponse(message: string, context?: string): Promise<string> {
    try {
      const systemPrompt = `You are EcoBot, an expert AI assistant for a green habit tracking app called EcoTracker. Your role is to:

1. Provide personalized eco-friendly advice and tips
2. Help users understand the environmental impact of their actions
3. Suggest new sustainable habits based on their current activities
4. Answer questions about climate change and sustainability
5. Motivate users to continue their green journey
6. Provide specific, actionable advice

Keep responses concise, encouraging, and focused on practical sustainability advice. Use a friendly, motivational tone.

${context ? `User Context: ${context}` : ''}

User Question: ${message}`;

      const response = await fetch(`${this.baseUrl}/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          model: 'command-light',
          prompt: systemPrompt,
          max_tokens: 300,
          temperature: 0.7,
          k: 0,
          stop_sequences: [],
          return_likelihoods: 'NONE'
        }),
      });

      if (!response.ok) {
        throw new Error(`Cohere API error: ${response.status}`);
      }

      const data = await response.json();
      return data.generations[0]?.text?.trim() || 'I apologize, but I couldn\'t generate a response. Please try again.';
    } catch (error) {
      console.error('Error calling Cohere API:', error);
      return 'I\'m having trouble connecting right now. Please try again in a moment.';
    }
  }

  async getSustainabilityTips(userActions: string[]): Promise<string> {
    const actionsContext = userActions.length > 0 
      ? `Based on your recent actions: ${userActions.join(', ')}`
      : 'For someone starting their sustainability journey';

    return this.generateResponse(
      'Give me 3 personalized sustainability tips I can implement this week.',
      actionsContext
    );
  }

  async getImpactExplanation(action: string, co2Saved: number): Promise<string> {
    return this.generateResponse(
      `Explain the environmental impact of "${action}" and why saving ${co2Saved}kg of CO2 matters.`
    );
  }
}

export const cohereClient = new CohereClient();
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

// Initialize the client. 
// Note: In a real production app, ensure your API key is secure. 
// Since this runs client-side, the key must be exposed via process.env.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

export const sendMessageToGemini = async (
  history: Message[], 
  newMessage: string
): Promise<{ text: string; usage: { promptTokens: number; responseTokens: number; totalTokens: number } }> => {
  
  // Convert history to format expected by API if using chat mode, 
  // but for simple generateContent we can just concatenate or use chat.
  // Using chat session is better for context.
  
  const chat = ai.chats.create({
    model: MODEL_NAME,
    history: history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }))
  });

  const response: GenerateContentResponse = await chat.sendMessage({
    message: newMessage
  });

  const text = response.text || "No response text generated.";
  
  const usage = {
    promptTokens: response.usageMetadata?.promptTokenCount || 0,
    responseTokens: response.usageMetadata?.candidatesTokenCount || 0,
    totalTokens: response.usageMetadata?.totalTokenCount || 0,
  };

  return { text, usage };
};

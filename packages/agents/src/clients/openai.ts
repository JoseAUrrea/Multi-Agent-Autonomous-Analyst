import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";

dotenv.config();

let modelInstance: ChatOpenAI | null = null;

export function getModel(): ChatOpenAI {
  if (!modelInstance) {
    modelInstance = new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.2,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
  }
  return modelInstance;
}

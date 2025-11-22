
import { GoogleGenAI, Chat, Type, Schema } from "@google/genai";
import { Sender, Message, GameData } from '../types';

let chatSession: Chat | null = null;

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Define the schema for the game response
const gameResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    story: {
      type: Type.STRING,
      description: "The narrative description of what is happening. Keep it engaging, like a platformer game description.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 to 4 distinct action choices for the player.",
    },
    location: {
      type: Type.STRING,
      description: "Current specific location (e.g., 'Google Serververse - Data Center', 'Azure Kingdom - Blue Screen Castle').",
    },
    inventory: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of key items collected (e.g., 'CPU Core', 'GPU Shard'). Accumulate them.",
    },
    astroMood: {
      type: Type.STRING,
      enum: ["happy", "sad", "confused", "excited", "scared", "heroic"],
      description: "Astro Bot's current emotional state.",
    },
  },
  required: ["story", "options", "location", "inventory", "astroMood"],
};

const SYSTEM_INSTRUCTION = `
You are the Game Master for a high-energy text adventure game featuring Astro Bot (from PlayStation 5).
The user is Astro's companion (The "Dual Sense Navigator").

**Setting:** The "Tech Multiverse".
1. **Google Serververse:** A clean, white, futuristic city of data streams.
2. **Microsoft Azure Kingdom:** A medieval kingdom made of glass and blue light, sometimes plagued by "Blue Screen Dragons".
3. **Roblox Obby Plains:** A floating world of neon blocks and physics puzzles.
4. **GitHub Code Canyons:** A dark mode matrix-like canyon of scrolling code.

**Goal:** Help Astro recover 4 "System Artifacts" (one from each realm) to repair the Mothership.

**Guidelines:**
- Write strictly in the requested JSON format.
- Keep the "story" concise (max 3-4 sentences).
- Use emojis in the story text.
- Astro speaks in "Beep-boop!" sounds, but you translate his meaning.
- Start the game with Astro crashing the Dual Speeder into the "Multiverse Hub".
- Be playful, reference gaming culture.
`;

export const startChat = async (): Promise<GameData> => {
  try {
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: gameResponseSchema,
      },
    });

    const response = await chatSession.sendMessage({
      message: "Initialize Game. Start the crash landing sequence."
    });

    if (response.text) {
      return JSON.parse(response.text) as GameData;
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("Failed to start chat:", error);
    return {
      story: "SYSTEM ERROR: The Multiverse connection failed. Please check your API Key.",
      options: ["Retry Connection"],
      location: "Void",
      inventory: [],
      astroMood: "sad"
    };
  }
};

export const sendMessage = async (userMessage: string): Promise<GameData> => {
  if (!chatSession) {
    return {
        story: "Session lost. Please restart.",
        options: ["Restart"],
        location: "Error",
        inventory: [],
        astroMood: "confused"
    };
  }

  try {
    const response = await chatSession.sendMessage({
      message: userMessage
    });
    
    if (response.text) {
        return JSON.parse(response.text) as GameData;
    }
    throw new Error("Empty text response");
  } catch (error) {
    console.error("Error sending message:", error);
    return {
        story: "Communication breakdown! The signal is static...",
        options: ["Try again"],
        location: "Unknown",
        inventory: [],
        astroMood: "confused"
    };
  }
};

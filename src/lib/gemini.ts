import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Macros, Blocks, BLOCK_CONVERSION, FOOD_MATRIX } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function parseCommand(command: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Interpret this nutrition command: "${command}". 
    The user uses short codes like P1 (eggs), P2 (beef), P3 (chicken), P4 (fish), P5 (whey), C1 (rice), C2 (oats), C3 (fruit), C4 (dairy), C5 (potatoes), F1 (olive oil), F2 (butter), F3 (avocado), V1 (veg).
    Also handles names like "chicken", "rice", etc.
    Commands can be "+chicken200", "Add 200g beef", "Remove 50g rice".
    Return a JSON object with:
    - action: "ADD" | "REMOVE"
    - foodCode: string (e.g. "P3")
    - foodName: string (e.g. "Chicken")
    - amount: number (grams or units)
    - healthScore: number (1-10, where 10 is super healthy like broccoli, 1 is junk like soda)
    - macros: { calories, protein, carbs, fat } (per the amount)
    - micros: { iron, vitaminC, calcium, vitaminD, vitaminB12, magnesium, zinc, potassium, sodium } (estimated per the amount in mg/mcg)
    - blocks: { p, c, f } (per the amount, 1P=25g protein, 1C=25g carbs, 1F=10g fat)`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          action: { type: Type.STRING },
          foodCode: { type: Type.STRING },
          foodName: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          healthScore: { type: Type.NUMBER },
          macros: {
            type: Type.OBJECT,
            properties: {
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
            },
            required: ["calories", "protein", "carbs", "fat"]
          },
          micros: {
            type: Type.OBJECT,
            properties: {
              iron: { type: Type.NUMBER },
              vitaminC: { type: Type.NUMBER },
              calcium: { type: Type.NUMBER },
              vitaminD: { type: Type.NUMBER },
              vitaminB12: { type: Type.NUMBER },
              magnesium: { type: Type.NUMBER },
              zinc: { type: Type.NUMBER },
              potassium: { type: Type.NUMBER },
              sodium: { type: Type.NUMBER },
            }
          },
          blocks: {
            type: Type.OBJECT,
            properties: {
              p: { type: Type.NUMBER },
              c: { type: Type.NUMBER },
              f: { type: Type.NUMBER },
            },
            required: ["p", "c", "f"]
          }
        },
        required: ["action", "foodName", "amount", "healthScore", "macros", "blocks"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function generateFutureSelf(
  base64Image: string, 
  goal: 'HEALTH' | 'FAT_LOSS' | 'MUSCLE_GAIN',
  duration?: string
) {
  let prompt = "";
  if (goal === 'HEALTH') {
    prompt = "Modify the person in this image to look significantly healthier and more vibrant. Improve their skin clarity, brighten their eyes, and give them a more energetic and upright posture. They should look like the healthiest version of themselves after a year of perfect wellness.";
  } else if (goal === 'FAT_LOSS') {
    prompt = `Modify the person in this image to show a dramatic transformation after ${duration || '6 months'} of consistent fat loss. They should appear significantly leaner, with much more visible muscle definition in their face, arms, and torso. Their body fat percentage should look much lower while maintaining their identity.`;
  } else if (goal === 'MUSCLE_GAIN') {
    prompt = `Modify the person in this image to show a dramatic transformation after ${duration || '6 months'} of intense bodybuilding. They should appear significantly more muscular and powerful, with broader shoulders, larger biceps, and a more athletic, V-shaped physique. Maintain their identity but significantly increase their muscle mass.`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
        { text: prompt }
      ]
    }
  });

  // The model might return text and image parts. We need to find the image part.
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  // If no image part is found, it might be because the model only returned text or failed.
  // Let's check for text to see if there's an error message.
  const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
  if (textPart) {
    console.error("Image generation failed with text response:", textPart.text);
  }
  
  return null;
}

export async function analyzeMealImage(base64Image: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
        { text: "Identify the food in this image and estimate the weight in grams for each item. Return a list of food items with their names and estimated weights." }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            weight: { type: Type.NUMBER }
          },
          required: ["name", "weight"]
        }
      }
    }
  });
  return JSON.parse(response.text);
}

export async function generateSpeech(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Fenrir' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) {
    // Convert base64 to binary
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Add WAV header (PCM 16-bit, mono, 24kHz)
    const sampleRate = 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const header = new ArrayBuffer(44);
    const view = new DataView(header);

    // RIFF chunk descriptor
    view.setUint32(0, 0x52494646, false); // "RIFF"
    view.setUint32(4, 36 + len, true); // chunk size
    view.setUint32(8, 0x57415645, false); // "WAVE"

    // fmt sub-chunk
    view.setUint32(12, 0x666d7420, false); // "fmt "
    view.setUint32(16, 16, true); // sub-chunk size
    view.setUint16(20, 1, true); // audio format (PCM)
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * bitsPerSample / 8, true); // byte rate
    view.setUint16(32, numChannels * bitsPerSample / 8, true); // block align
    view.setUint16(34, bitsPerSample, true);

    // data sub-chunk
    view.setUint32(36, 0x64617461, false); // "data"
    view.setUint32(40, len, true); // sub-chunk size

    const wavBlob = new Blob([header, bytes], { type: 'audio/wav' });
    return URL.createObjectURL(wavBlob);
  }
  return null;
}

export async function getNutritionAdvice(dailyLog: any[], target: number, sleepQuality: number, recoveryLevel: number) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these food logs: ${JSON.stringify(dailyLog)}. 
    Target: ${target} kcal. 
    Sleep Quality: ${sleepQuality}/5. 
    Recovery Level: ${recoveryLevel}/5.
    Provide 3 clear, actionable, one-sentence fitness tips. 
    The advice MUST be tailored to the specific combination of sleep and recovery levels.
    For example, if sleep is low but recovery is high, suggest nervous system support.
    If both are low, suggest active recovery and specific nutrients.
    Keep it simple like "Drink extra water before training" or "Consume carbs before training". 
    No complex explanations. Just direct advice.`,
  });
  return response.text;
}

export async function voiceLog(audioBase64: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: audioBase64, mimeType: "audio/wav" } },
        { text: "Transcribe this food logging request and convert it into a structured nutrition command. For example, if the user says 'I ate 200 grams of chicken', return '+chicken200'." }
      ]
    }
  });
  return response.text;
}

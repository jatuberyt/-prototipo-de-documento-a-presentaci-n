import { GoogleGenAI, Type } from "@google/genai";
import { SlideData } from "../types";

// Helper to ensure API key is available
const getAIClient = (requirePaidKey: boolean = false): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Summarizes text content into a structured slide deck JSON.
 */
export const generateSlidesContent = async (textContext: string, language: 'en' | 'es' = 'en'): Promise<SlideData[]> => {
  const ai = getAIClient();
  
  const targetLanguage = language === 'es' ? 'Spanish' : 'English';

  const prompt = `
    Analyze the following text and convert it into a professional presentation structure.
    Create between 5 to 8 slides.
    
    IMPORTANT: Generate the content (titles, bullet points, and speaker notes) strictly in ${targetLanguage}.

    I want you to identify opportunities to visualize data. For each slide, if applicable, select a 'visualType' and provide 'visualData'.

    Available Visual Types:
    1. 'bar_chart': For comparing numerical values. Data format: { "labels": string[], "values": number[], "label": string }
    2. 'pie_chart': For parts of a whole (percentages). Data format: { "labels": string[], "values": number[] } (Values should sum to ~100)
    3. 'stat_grid': For highlighting key big numbers (Hero Metrics). Data format: { "stats": [{ "label": string, "value": string, "subtext": string }] }
    4. 'timeline': For chronological events. Data format: { "timelineEvents": [{ "year": string, "event": string }] }

    Return the result strictly as a JSON array of objects.
    Each object must have:
    - "title": string (Catchy slide title in ${targetLanguage})
    - "content": array of strings (2-3 bullet points in ${targetLanguage})
    - "speakerNotes": string (A short script for the presenter in ${targetLanguage})
    - "visualType": string (Optional, one of the types above)
    - "visualData": object (Optional, matching the format above)

    TEXT TO ANALYZE:
    ${textContext.substring(0, 30000)}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            speakerNotes: { type: Type.STRING },
            visualType: { 
              type: Type.STRING, 
              enum: ['bar_chart', 'pie_chart', 'stat_grid', 'timeline'] 
            },
            visualData: { 
              type: Type.OBJECT,
              properties: {
                labels: { type: Type.ARRAY, items: { type: Type.STRING } },
                values: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                label: { type: Type.STRING },
                stats: { 
                  type: Type.ARRAY, 
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      value: { type: Type.STRING },
                      subtext: { type: Type.STRING }
                    }
                  }
                },
                timelineEvents: {
                   type: Type.ARRAY,
                   items: {
                     type: Type.OBJECT,
                     properties: {
                       year: { type: Type.STRING },
                       event: { type: Type.STRING }
                     }
                   }
                }
              }
            }
          },
          required: ['title', 'content']
        }
      }
    }
  });

  const jsonStr = response.text || "[]";
  try {
    return JSON.parse(jsonStr) as SlideData[];
  } catch (e) {
    console.error("Failed to parse JSON slides", e);
    return [];
  }
};

/**
 * Generates a video using Veo 3.1
 */
export const generateVeoVideo = async (
  prompt: string,
  imageBase64: string,
  mimeType: string,
  aspectRatio: '16:9' | '9:16'
): Promise<string> => {
  // Check for paid key selection
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey && win.aistudio.openSelectKey) {
      await win.aistudio.openSelectKey();
    }
  }

  // Create client JUST IN TIME to pick up the new key if selected
  const ai = getAIClient(true);

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || "Animate this image cinematically",
    image: {
      imageBytes: imageBase64,
      mimeType: mimeType,
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p', // Fast preview supports 720p
      aspectRatio: aspectRatio
    }
  });

  // Polling loop
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed to return a URI.");
  
  // Append API key for download
  return `${videoUri}&key=${process.env.API_KEY}`;
};

/**
 * Generates an image using Gemini 3 Pro (Nano Banana Pro equivalent)
 */
export const generateProImage = async (
  prompt: string,
  size: '1K' | '2K' | '4K'
): Promise<string> => {
    // Check for paid key selection
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey && win.aistudio.openSelectKey) {
      await win.aistudio.openSelectKey();
    }
  }

  const ai = getAIClient(true);
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: prompt,
    config: {
      imageConfig: {
        imageSize: size,
        aspectRatio: '16:9',
      }
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image generated.");
};
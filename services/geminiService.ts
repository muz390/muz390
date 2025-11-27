import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to strip the data:image/xyz;base64, prefix
const extractBase64Data = (dataUrl: string): string => {
  return dataUrl.split(',')[1];
};

const extractMimeType = (dataUrl: string): string => {
  return dataUrl.substring(dataUrl.indexOf(':') + 1, dataUrl.indexOf(';'));
};

export const generateProfessionalHeadshot = async (
  imageBase64: string, 
  style: 'corporate' | 'startup' | 'executive',
  customInstructions: string = ''
): Promise<string> => {
  
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const base64Data = extractBase64Data(imageBase64);
  const mimeType = extractMimeType(imageBase64);

  let stylePrompt = "";
  switch (style) {
    case 'corporate':
      stylePrompt = "wearing a high-end dark business suit and tie. The background should be a blurred, modern high-rise office. The lighting should be studio-quality, soft, and professional.";
      break;
    case 'executive':
      stylePrompt = "wearing a premium tailored jacket or blazer with a crisp dress shirt (no tie). The background should be a sleek, abstract architectural executive setting. Look authoritative and visionary.";
      break;
    case 'startup':
      stylePrompt = "wearing smart-casual tech attire (e.g., a high-quality dark t-shirt or polo with a casual blazer). The background should be a bright, open-plan creative office or co-working space. Look approachable and innovative.";
      break;
  }

  const prompt = `
    Transform this selfie into a high-quality professional LinkedIn profile picture.
    The subject should look smart, intelligent, and highly competent.
    Maintain the person's facial features and identity strictly, but improve skin texture and lighting.
    The subject should be ${stylePrompt}
    ${customInstructions ? `Additional instructions: ${customInstructions}` : ''}
    Ensure the output is photorealistic, high resolution, and has perfect composition for a professional profile.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Check for image in the response
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          // Construct a data URL for the frontend to use
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image was generated. Please try again with a different photo.");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

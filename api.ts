import {
  GoogleGenAI,
  GenerateContentResponse,
  Chat,
  Type,
  Modality,
  GenerateContentParameters,
  LiveSession,
  LiveServerMessage,
  FunctionDeclaration,
  GenerateImagesParameters,
} from "@google/genai";
import { AI_MODEL_NAMES } from './constants';
import { AspectRatio, GeneratedVideo, VideoOperation } from './types';

// Helper to get a new GoogleGenAI instance right before an API call
// This is crucial for Veo generation to pick up the latest API key selected by the user.
const getGenAIInstance = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Please ensure it's set in your environment.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function generateTextResponse(prompt: string): Promise<string> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.TEXT_CHAT,
    contents: prompt,
  });
  return response.text;
}

export async function generateLowLatencyTextResponse(prompt: string): Promise<string> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.LOW_LATENCY_TEXT,
    contents: prompt,
  });
  return response.text;
}

export function startNewChat(): Chat {
  const ai = getGenAIInstance();
  return ai.chats.create({
    model: AI_MODEL_NAMES.TEXT_CHAT,
    config: {
      systemInstruction: "You are a helpful assistant for filmmakers, editors, and content creators. Provide concise and relevant advice.",
    },
  });
}

export async function generateImage(
  prompt: string,
  aspectRatio: AspectRatio = AspectRatio['1:1']
): Promise<string | null> {
  const ai = getGenAIInstance();
  const params: GenerateImagesParameters = {
    model: AI_MODEL_NAMES.IMAGE_GENERATION_HQ,
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: aspectRatio,
    },
  };
  const response = await ai.models.generateImages(params);
  const base64ImageBytes: string | undefined = response.generatedImages[0]?.image?.imageBytes;
  return base64ImageBytes ? `data:image/jpeg;base64,${base64ImageBytes}` : null;
}

export async function editImage(
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string | null> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.IMAGE_EDITING,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (imagePart && imagePart.inlineData) {
    const base64ImageBytes: string = imagePart.inlineData.data;
    return `data:${imagePart.inlineData.mimeType};base64,${base64ImageBytes}`;
  }
  return null;
}

export async function analyzeImage(
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.IMAGE_UNDERSTANDING,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });
  return response.text;
}

export async function generateVideo(
  prompt: string,
  image?: { imageBytes: string; mimeType: string },
  aspectRatio: AspectRatio = AspectRatio['16:9']
): Promise<VideoOperation> {
  const ai = getGenAIInstance();
  let operation = await ai.models.generateVideos({
    model: AI_MODEL_NAMES.VIDEO_GENERATION,
    prompt: prompt,
    image: image,
    config: {
      numberOfVideos: 1,
      resolution: '720p', // For veo-3.1-fast-generate-preview, 720p is generally faster
      aspectRatio: aspectRatio,
    },
  });
  return operation;
}

export async function getVideosOperationStatus(operation: VideoOperation): Promise<VideoOperation> {
  const ai = getGenAIInstance();
  return await ai.operations.getVideosOperation({ operation: operation });
}

export async function fetchVideoFromUri(uri: string): Promise<Blob> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Cannot fetch video.");
  }
  const response = await fetch(`${uri}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch video: ${response.status} ${response.statusText} - ${errorText}`);
  }
  return response.blob();
}


export async function analyzeVideo(
  base64VideoData: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.VIDEO_ANALYSIS,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64VideoData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for 2.5 Pro
    }
  });
  return response.text;
}

export async function transcribeAudio(
  base64AudioData: string,
  mimeType: string,
): Promise<string> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.AUDIO_TRANSCRIPTION,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64AudioData,
            mimeType: mimeType,
          },
        },
        {
          text: 'Transcribe the audio.',
        },
      ],
    },
  });
  return response.text;
}

export async function generateSpeech(text: string): Promise<string | null> {
  const ai = getGenAIInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: AI_MODEL_NAMES.TTS,
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // A pleasant voice
        },
      },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio || null;
}

export function connectLiveSession(
  onmessage: (message: LiveServerMessage) => Promise<void>,
  onerror: (e: ErrorEvent) => void, // Changed to ErrorEvent
  onclose: (e: CloseEvent) => void,
  onopen: () => void,
  systemInstruction?: string,
  tools?: { functionDeclarations: FunctionDeclaration[] }[],
): Promise<LiveSession> {
  const ai = getGenAIInstance();
  return ai.live.connect({
    model: AI_MODEL_NAMES.LIVE_AUDIO_CONVERSATION,
    callbacks: {
      onopen: onopen,
      onmessage: onmessage,
      onerror: onerror,
      onclose: onclose,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // A natural voice
      },
      systemInstruction: systemInstruction,
      inputAudioTranscription: {}, // Enable transcription for user input
      outputAudioTranscription: {}, // Enable transcription for model output
      tools: tools,
    },
  });
}

export async function analyzeScript(fileContent: string, fileType: string): Promise<string> {
  const ai = getGenAIInstance();
  const prompt = `Analyze the following script for pacing, suggest camera angles, and determine the emotional tone.
  ${fileType === 'pdf' ? 'The content below is extracted from a PDF, so it might contain formatting artifacts. Focus on the narrative.' : ''}
  Script:
  ${fileContent}`;

  const response = await ai.models.generateContent({
    model: AI_MODEL_NAMES.SCRIPT_ANALYZER,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for 2.5 Pro
      systemInstruction: "You are an expert film script analyst. Provide detailed, actionable feedback.",
    },
  });
  return response.text;
}
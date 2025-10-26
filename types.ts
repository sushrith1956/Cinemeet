import { GenerateContentResponse, LiveServerMessage, Operation } from "@google/genai";
import * as React from 'react';

// Declare window.aistudio to avoid TypeScript errors
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export enum ActivePanel {
  Chat = 'chat',
  AITools = 'ai-tools',
  VideoEditor = 'video-editor',
  Login = 'login',
  Onboarding = 'onboarding',
}

export enum AIToolSubPanel {
  ImageGeneration = 'image-generation',
  ImageEditing = 'image-editing',
  ImageUnderstanding = 'image-understanding',
  VideoGeneration = 'video-generation',
  VideoUnderstanding = 'video-understanding',
  AudioTranscription = 'audio-transcription',
  TTS = 'tts',
  LiveChat = 'live-chat',
  LowLatencyText = 'low-latency-text',
  AIScriptAnalyzer = 'ai-script-analyzer',
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'gemini';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface AIToolConfig {
  name: string;
  description: string;
  component: React.ComponentType<any>; // Allow for props
  subPanel: AIToolSubPanel;
}

export enum GeminiModel {
  Flash = 'gemini-2.5-flash',
  FlashLite = 'gemini-2.5-flash-lite',
  Pro = 'gemini-2.5-pro',
  FlashImage = 'gemini-2.5-flash-image',
  Imagen4 = 'imagen-4.0-generate-001',
  VeoFast = 'veo-3.1-fast-generate-preview',
  VeoGenerate = 'veo-3.1-generate-preview', // For video extension if needed later
  NativeAudio = 'gemini-2.5-flash-native-audio-preview-09-2025',
  TTS = 'gemini-2.5-flash-preview-tts',
}

export enum AspectRatio {
  '1:1' = '1:1',
  '3:4' = '3:4',
  '4:3' = '4:3',
  '9:16' = '9:16',
  '16:9' = '16:9',
  '2.39:1' = '2.39:1', // Cinematic wide
}

export type InputAudioContext = {
  inputAudioContext: AudioContext | null;
  outputAudioContext: AudioContext | null;
  inputNode: GainNode | null;
  outputNode: GainNode | null;
  sources: Set<AudioBufferSourceNode>;
  nextStartTime: number;
  scriptProcessor: ScriptProcessorNode | null;
  mediaStreamSource: MediaStreamAudioSourceNode | null;
  stream: MediaStream | null;
}

export type LiveChatTurn = {
  userInput: string;
  modelOutput: string;
  modelAudioData?: string; // base64 audio
};

export type MessageHandler = (message: LiveServerMessage) => Promise<void>;
export type ErrorHandler = (e: Event) => void;
export type CloseHandler = (e: CloseEvent) => void;

export type AudioBufferContext = {
  inputAudioContext: AudioContext;
  outputAudioContext: AudioContext;
  outputNode: GainNode;
  nextStartTime: number;
  sources: Set<AudioBufferSourceNode>;
}

export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export interface VideoOperation extends Operation { // Extends the base Operation type
  done?: boolean; // Explicitly add done for clarity, though it should be inherited.
  response?: {
    generatedVideos?: {
      video?: GeneratedVideo;
    }[];
  };
}

// Global Context Types
export interface GlobalContextType {
  hasApiKey: boolean | null;
  setHasApiKey: React.Dispatch<React.SetStateAction<boolean | null>>;
  showApiKeySelectionPrompt: () => Promise<void>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  loadingMessage: string;
  setLoadingMessage: React.Dispatch<React.SetStateAction<string>>;
  error: string | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  activePanel: ActivePanel;
  setActivePanel: React.Dispatch<React.SetStateAction<ActivePanel>>;
  activeAiTool: AIToolSubPanel | null;
  setActiveAiTool: React.Dispatch<React.SetStateAction<AIToolSubPanel | null>>;
}
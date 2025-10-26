import { GeminiModel, AIToolSubPanel } from './types';
import React from 'react';
import ImageGenerationTool from './components/AITools/ImageGenerationTool';
import ImageEditingTool from './components/AITools/ImageEditingTool';
import ImageUnderstandingTool from './components/AITools/ImageUnderstandingTool';
import VideoGenerationTool from './components/AITools/VideoGenerationTool';
import VideoUnderstandingTool from './components/AITools/VideoUnderstandingTool';
import AudioTranscriptionTool from './components/AITools/AudioTranscriptionTool';
import TTSTool from './components/AITools/TTSTool';
import LiveChatTool from './components/AITools/LiveChatTool';
import LowLatencyTextTool from './components/AITools/LowLatencyTextTool';
import AIScriptAnalyzerTool from './components/AITools/AIScriptAnalyzerTool';

export const AI_MODEL_NAMES = {
  TEXT_CHAT: GeminiModel.Flash,
  LOW_LATENCY_TEXT: GeminiModel.FlashLite,
  IMAGE_UNDERSTANDING: GeminiModel.Flash,
  IMAGE_EDITING: GeminiModel.FlashImage,
  IMAGE_GENERATION_HQ: GeminiModel.Imagen4,
  VIDEO_GENERATION: GeminiModel.VeoFast,
  VIDEO_ANALYSIS: GeminiModel.Pro,
  AUDIO_TRANSCRIPTION: GeminiModel.Flash,
  TTS: GeminiModel.TTS,
  LIVE_AUDIO_CONVERSATION: GeminiModel.NativeAudio,
  SCRIPT_ANALYZER: GeminiModel.Pro, // Uses Pro with thinking budget
};

export const AI_TOOL_CONFIGS = [
  {
    name: "Image Generation",
    description: "Generate high-quality images from text prompts.",
    subPanel: AIToolSubPanel.ImageGeneration,
    component: ImageGenerationTool,
  },
  {
    name: "Image Editing",
    description: "Edit uploaded images with text prompts.",
    subPanel: AIToolSubPanel.ImageEditing,
    component: ImageEditingTool,
  },
  {
    name: "Image Understanding",
    description: "Analyze uploaded photos and ask questions about them.",
    subPanel: AIToolSubPanel.ImageUnderstanding,
    component: ImageUnderstandingTool,
  },
  {
    name: "Video Generation",
    description: "Generate videos from images and text prompts.",
    subPanel: AIToolSubPanel.VideoGeneration,
    component: VideoGenerationTool,
  },
  {
    name: "Video Understanding",
    description: "Analyze videos for key information and content.",
    subPanel: AIToolSubPanel.VideoUnderstanding,
    component: VideoUnderstandingTool,
  },
  {
    name: "Audio Transcription",
    description: "Transcribe audio input from your microphone.",
    subPanel: AIToolSubPanel.AudioTranscription,
    component: AudioTranscriptionTool,
  },
  {
    name: "Text-to-Speech (TTS)",
    description: "Convert text into spoken audio.",
    subPanel: AIToolSubPanel.TTS,
    component: TTSTool,
  },
  {
    name: "Live Audio Chat",
    description: "Engage in real-time voice conversations with Gemini.",
    subPanel: AIToolSubPanel.LiveChat,
    component: LiveChatTool,
  },
  {
    name: "Low-Latency Text",
    description: "Get quick text responses for simple queries.",
    subPanel: AIToolSubPanel.LowLatencyText,
    component: LowLatencyTextTool,
  },
  {
    name: "AI Script Analyzer",
    description: "Analyze scripts for pacing, camera angles, and emotional tone.",
    subPanel: AIToolSubPanel.AIScriptAnalyzer,
    component: AIScriptAnalyzerTool,
  },
];

export const VIDEO_GENERATION_LOADING_MESSAGES = [
  "Crafting your cinematic masterpiece...",
  "Analyzing your vision, pixel by pixel...",
  "Generating frames with cutting-edge AI...",
  "Applying creative magic to your footage...",
  "Almost there! Your video is rendering...",
];

export const VEO_BILLING_DOCS_URL = "https://ai.google.dev/gemini-api/docs/billing";

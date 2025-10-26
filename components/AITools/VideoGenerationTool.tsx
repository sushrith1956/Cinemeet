import React, { useState, useEffect, useRef } from 'react';
import { generateVideo, getVideosOperationStatus, fetchVideoFromUri } from '../../api';
import { fileToBase64 } from '../../utils';
import { AspectRatio, VideoOperation } from '../../types';
import { useGlobal } from '../../GlobalContext';
import { VEO_BILLING_DOCS_URL, VIDEO_GENERATION_LOADING_MESSAGES } from '../../constants';

const VIDEO_POLL_INTERVAL_MS = 10000; // Poll every 10 seconds

const VideoGenerationTool: React.FC = () => {
  const { hasApiKey, showApiKeySelectionPrompt, setLoading, setLoadingMessage, setError } = useGlobal();
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generatedVideoBlob, setGeneratedVideoBlob] = useState<Blob | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio['16:9']);
  const [pollIntervalId, setPollIntervalId] = useState<number | null>(null);
  const loadingMessageIndex = useRef(0);

  const startLoadingMessages = () => {
    loadingMessageIndex.current = 0;
    setLoadingMessage(VIDEO_GENERATION_LOADING_MESSAGES[0]);
    const id = window.setInterval(() => {
      loadingMessageIndex.current = (loadingMessageIndex.current + 1) % VIDEO_GENERATION_LOADING_MESSAGES.length;
      setLoadingMessage(VIDEO_GENERATION_LOADING_MESSAGES[loadingMessageIndex.current]);
    }, 5000); // Change message every 5 seconds
    setPollIntervalId(id);
  };

  const stopLoadingMessages = () => {
    if (pollIntervalId !== null) {
      clearInterval(pollIntervalId);
      setPollIntervalId(null);
    }
  };

  useEffect(() => {
    return () => {
      stopLoadingMessages();
      if (generatedVideoUrl) {
        URL.revokeObjectURL(generatedVideoUrl);
      }
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [generatedVideoUrl, imagePreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setError("Please upload a valid image file (PNG, JPG, JPEG).");
    }
  };

  const handleGenerateVideo = async () => {
    if (!hasApiKey) {
      setError("An API Key is required for video generation. Please select one.");
      return;
    }
    if (!prompt.trim() && !imageFile) {
      setError("Please enter a prompt or upload an image to generate a video.");
      return;
    }

    setGeneratedVideoUrl(null);
    setGeneratedVideoBlob(null);
    setLoading(true);
    startLoadingMessages();
    setError(null);

    try {
      let imagePart: { imageBytes: string; mimeType: string } | undefined;
      if (imageFile) {
        const base64Data = await fileToBase64(imageFile);
        imagePart = { imageBytes: base64Data, mimeType: imageFile.type };
      }

      let operation: VideoOperation = await generateVideo(prompt, imagePart, aspectRatio);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, VIDEO_POLL_INTERVAL_MS));
        operation = await getVideosOperationStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const videoBlob = await fetchVideoFromUri(downloadLink);
        setGeneratedVideoBlob(videoBlob);
        setGeneratedVideoUrl(URL.createObjectURL(videoBlob));
      } else {
        setError("Video generation completed, but no video URI was returned. Please try again.");
      }
    } catch (e: any) {
      console.error("Video generation error:", e);
      let errorMessage = `Video generation failed: ${e.message}`;
      if (e.message.includes("Requested entity was not found.")) {
        errorMessage += " This might mean your API key is invalid or requires re-selection. Please try selecting your API key again.";
        showApiKeySelectionPrompt(); // Prompt user to re-select key
      }
      setError(errorMessage);
      setGeneratedVideoUrl(null);
    } finally {
      setLoading(false);
      stopLoadingMessages();
    }
  };

  const renderApiKeyPrompt = () => (
    <div className="bg-orange-800 p-4 rounded-lg text-white mb-6">
      <h4 className="font-semibold text-lg mb-2">API Key Required!</h4>
      <p className="text-sm mb-3">
        Video generation using Veo models requires you to select an API key. This helps manage billing and access.
        Make sure to link a billing account to your project.
      </p>
      <button
        onClick={showApiKeySelectionPrompt}
        className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md transition-colors mr-2"
        aria-label="Select API Key"
      >
        Select API Key
      </button>
      <a href={VEO_BILLING_DOCS_URL} target="_blank" rel="noopener noreferrer"
         className="text-orange-300 hover:underline text-sm" aria-label="Learn about billing">
        Billing Documentation
      </a>
    </div>
  );

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Video Generation (Veo)</h3>
      <p className="text-gray-400">
        Generate short videos from a text prompt and/or an optional starting image.
      </p>

      {!hasApiKey && renderApiKeyPrompt()}

      {/* Prompt */}
      <div>
        <label htmlFor="video-prompt" className="block text-gray-300 text-sm font-medium mb-2">
          Video Prompt (Optional if image provided)
        </label>
        <textarea
          id="video-prompt"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[80px]"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A neon hologram of a cat driving at top speed"
          aria-label="Video generation prompt"
        ></textarea>
      </div>

      {/* Image Upload */}
      <div>
        <label htmlFor="image-upload" className="block text-gray-300 text-sm font-medium mb-2">
          Starting Image (Optional)
        </label>
        <input
          type="file"
          id="image-upload"
          accept="image/png, image/jpeg, image/jpg"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-300
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-purple-500 file:text-white
                     hover:file:bg-purple-600 transition-colors cursor-pointer"
          aria-label="Upload starting image for video"
        />
        {imagePreview && (
          <div className="mt-4 flex flex-col items-center">
            <h4 className="text-lg font-semibold text-gray-100 mb-2">Image Preview</h4>
            <img src={imagePreview} alt="Starting Image Preview" className="max-w-full h-auto rounded-lg shadow-md border border-gray-600" style={{ maxHeight: '200px' }} />
          </div>
        )}
      </div>

      {/* Aspect Ratio */}
      <div>
        <label htmlFor="aspect-ratio" className="block text-gray-300 text-sm font-medium mb-2">
          Aspect Ratio
        </label>
        <div className="relative">
          <select
            id="aspect-ratio"
            className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors appearance-none pr-8"
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            aria-label="Select video aspect ratio"
          >
            <option value={AspectRatio['16:9']}>16:9 (Landscape)</option>
            <option value={AspectRatio['9:16']}>9:16 (Portrait)</option>
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </span>
        </div>
      </div>

      <button
        onClick={handleGenerateVideo}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!hasApiKey || (!prompt.trim() && !imageFile)}
        aria-label="Generate video"
      >
        Generate Video
      </button>

      {generatedVideoUrl && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Generated Video</h4>
          <video
            controls
            src={generatedVideoUrl}
            className="max-w-full h-auto mx-auto rounded-lg shadow-md border border-gray-600"
            style={{ maxHeight: '500px' }}
            aria-label="Generated video preview"
          >
            Your browser does not support the video tag.
          </video>
          {generatedVideoBlob && (
            <a
              href={generatedVideoUrl}
              download="generated-video.mp4"
              className="mt-4 inline-block bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition-colors"
              aria-label="Download generated video"
            >
              Download Video
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoGenerationTool;

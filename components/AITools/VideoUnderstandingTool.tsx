import React, { useState } from 'react';
import { analyzeVideo } from '../../api';
import { fileToBase64 } from '../../utils';
import { useGlobal } from '../../GlobalContext';

const VideoUnderstandingTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setAnalysisResult(null); // Clear previous result
      setError(null);
    } else {
      setVideoFile(null);
      setVideoPreview(null);
      setError("Please upload a valid video file (MP4, WebM, MOV).");
    }
  };

  const handleAnalyzeVideo = async () => {
    if (!videoFile || !prompt.trim()) {
      setError("Please upload a video and enter a question.");
      return;
    }

    setAnalysisResult(null);
    setLoading(true);
    setLoadingMessage("Analyzing video for key information...");
    setError(null);

    try {
      const base64Data = await fileToBase64(videoFile);
      const mimeType = videoFile.type;
      const result = await analyzeVideo(base64Data, mimeType, prompt);
      setAnalysisResult(result);
    } catch (e: any) {
      console.error("Video analysis error:", e);
      setError(`Video analysis failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Video Understanding (Gemini Pro)</h3>
      <p className="text-gray-400">
        Upload a video and ask Gemini Pro to analyze it for key information.
        This uses the advanced thinking mode for complex queries.
      </p>

      {/* Video Upload */}
      <div>
        <label htmlFor="video-upload" className="block text-gray-300 text-sm font-medium mb-2">
          Upload Video
        </label>
        <input
          type="file"
          id="video-upload"
          accept="video/mp4,video/webm,video/quicktime" // Common video formats
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-300
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-purple-500 file:text-white
                     hover:file:bg-purple-600 transition-colors cursor-pointer"
          aria-label="Upload video for analysis"
        />
        {videoPreview && (
          <div className="mt-4 flex flex-col items-center">
            <h4 className="text-lg font-semibold text-gray-100 mb-2">Video Preview</h4>
            <video controls src={videoPreview} className="max-w-full h-auto rounded-lg shadow-md border border-gray-600" style={{ maxHeight: '300px' }} aria-label="Video preview">
              Your browser does not support the video tag.
            </video>
          </div>
        )}
      </div>

      {/* Prompt */}
      <div>
        <label htmlFor="analysis-prompt" className="block text-gray-300 text-sm font-medium mb-2">
          Your Question about the Video
        </label>
        <textarea
          id="analysis-prompt"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[80px]"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Summarize the main events in this video, Identify all characters present, Describe the setting and time of day."
          aria-label="Question about the video"
        ></textarea>
      </div>

      <button
        onClick={handleAnalyzeVideo}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!videoFile || !prompt.trim()}
        aria-label="Analyze video"
      >
        Analyze Video
      </button>

      {analysisResult && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Analysis Result</h4>
          <p className="text-gray-200 text-left whitespace-pre-wrap">{analysisResult}</p>
        </div>
      )}
    </div>
  );
};

export default VideoUnderstandingTool;

import React, { useState } from 'react';
import { analyzeImage } from '../../api';
import { fileToBase64 } from '../../utils';
import { useGlobal } from '../../GlobalContext';

const ImageUnderstandingTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAnalysisResult(null); // Clear previous result
      setError(null);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setError("Please upload a valid image file (PNG, JPG, JPEG).");
    }
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile || !prompt.trim()) {
      setError("Please upload an image and enter a question.");
      return;
    }

    setAnalysisResult(null);
    setLoading(true);
    setLoadingMessage("Analyzing image...");
    setError(null);

    try {
      const base64Data = await fileToBase64(imageFile);
      const mimeType = imageFile.type;
      const result = await analyzeImage(base64Data, mimeType, prompt);
      setAnalysisResult(result);
    } catch (e: any) {
      console.error("Image analysis error:", e);
      setError(`Image analysis failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Image Understanding (Gemini Flash)</h3>
      <p className="text-gray-400">
        Upload a photo and ask Gemini questions about its content.
      </p>

      {/* Image Upload */}
      <div>
        <label htmlFor="image-upload" className="block text-gray-300 text-sm font-medium mb-2">
          Upload Image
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
          aria-label="Upload image for analysis"
        />
        {imagePreview && (
          <div className="mt-4 flex flex-col items-center">
            <h4 className="text-lg font-semibold text-gray-100 mb-2">Image Preview</h4>
            <img src={imagePreview} alt="Preview" className="max-w-full h-auto rounded-lg shadow-md border border-gray-600" style={{ maxHeight: '300px' }} />
          </div>
        )}
      </div>

      {/* Prompt */}
      <div>
        <label htmlFor="analysis-prompt" className="block text-gray-300 text-sm font-medium mb-2">
          Your Question
        </label>
        <textarea
          id="analysis-prompt"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[80px]"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Describe this image in detail, What is the main subject here?, What's the mood of this scene?"
          aria-label="Question about the image"
        ></textarea>
      </div>

      <button
        onClick={handleAnalyzeImage}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!imageFile || !prompt.trim()}
        aria-label="Analyze image"
      >
        Analyze Image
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

export default ImageUnderstandingTool;

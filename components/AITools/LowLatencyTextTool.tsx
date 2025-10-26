import React, { useState } from 'react';
import { generateLowLatencyTextResponse } from '../../api';
import { useGlobal } from '../../GlobalContext';

const LowLatencyTextTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<string | null>(null);

  const handleGenerateResponse = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setResponse(null);
    setLoading(true);
    setLoadingMessage("Generating quick response...");
    setError(null);

    try {
      const result = await generateLowLatencyTextResponse(prompt);
      setResponse(result);
    } catch (e: any) {
      console.error("Low-latency text generation error:", e);
      setError(`Low-latency text generation failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Low-Latency Text (Gemini Flash Lite)</h3>
      <p className="text-gray-400">
        Get fast, concise text responses for less complex queries using a highly optimized model.
      </p>

      {/* Prompt */}
      <div>
        <label htmlFor="low-latency-prompt" className="block text-gray-300 text-sm font-medium mb-2">
          Your Query
        </label>
        <textarea
          id="low-latency-prompt"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[80px]"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., What are the three primary colors for film lighting?, Briefly explain ISO."
          aria-label="Low-latency text prompt"
        ></textarea>
      </div>

      <button
        onClick={handleGenerateResponse}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!prompt.trim()}
        aria-label="Generate low-latency response"
      >
        Get Quick Response
      </button>

      {response && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Response</h4>
          <p className="text-gray-200 text-left whitespace-pre-wrap">{response}</p>
        </div>
      )}
    </div>
  );
};

export default LowLatencyTextTool;

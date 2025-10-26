import React, { useState } from 'react';
import { analyzeScript } from '../../api';
import { useGlobal } from '../../GlobalContext';

// For reading PDF content, a third-party library like 'pdf-parse' would typically be used.
// For this frontend-only context, we'll simulate text extraction or assume direct text/fdx input.
// If actual PDF parsing were needed, it would be a more complex integration.

const AIScriptAnalyzerTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [scriptFile, setScriptFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScriptFile(file);
      setAnalysisResult(null); // Clear previous result
      setError(null);

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setFileContent(content);
      };
      reader.onerror = () => {
        setError("Failed to read script file.");
        setFileContent(null);
      };
      // Read as text, assuming it's a text-based script or PDF text extractable
      reader.readAsText(file);
    } else {
      setScriptFile(null);
      setFileContent(null);
    }
  };

  const handleAnalyzeScript = async () => {
    if (!scriptFile || !fileContent) {
      setError("Please upload a script file for analysis.");
      return;
    }

    setAnalysisResult(null);
    setLoading(true);
    setLoadingMessage("Analyzing script with Gemini Pro's deep thinking mode...");
    setError(null);

    try {
      const fileExtension = scriptFile.name.split('.').pop()?.toLowerCase();
      const result = await analyzeScript(fileContent, fileExtension || 'txt');
      setAnalysisResult(result);
    } catch (e: any) {
      console.error("Script analysis error:", e);
      setError(`Script analysis failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">AI Script Analyzer (Gemini Pro)</h3>
      <p className="text-gray-400">
        Upload your script to get AI-generated suggestions on pacing, camera angle recommendations, and emotional tone analysis.
        This tool uses Gemini Pro with maximum thinking capabilities for the best insights.
      </p>

      {/* Script Upload */}
      <div>
        <label htmlFor="script-upload" className="block text-gray-300 text-sm font-medium mb-2">
          Upload Script File (e.g., .txt, .fdx, .pdf)
        </label>
        <input
          type="file"
          id="script-upload"
          accept=".txt,.fdx,.pdf" // Common script and document formats
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-300
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-purple-500 file:text-white
                     hover:file:bg-purple-600 transition-colors cursor-pointer"
          aria-label="Upload script file"
        />
        {scriptFile && (
          <p className="mt-2 text-gray-400 text-sm">
            Selected file: <span className="font-semibold text-gray-200">{scriptFile.name}</span>
          </p>
        )}
      </div>

      <button
        onClick={handleAnalyzeScript}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!scriptFile || !fileContent}
        aria-label="Analyze script"
      >
        Analyze Script
      </button>

      {analysisResult && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Script Analysis Result</h4>
          <div className="text-gray-200 text-left whitespace-pre-wrap prose prose-invert max-w-none">
            {analysisResult}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIScriptAnalyzerTool;

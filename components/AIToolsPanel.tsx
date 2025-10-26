import React from 'react';
import { useGlobal } from '../GlobalContext';
import { AI_TOOL_CONFIGS } from '../constants';
import { AIToolConfig } from '../types';

const AIToolsPanel: React.FC = () => {
  const { activeAiTool, setActiveAiTool } = useGlobal();

  if (!activeAiTool) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-gray-900 text-center">
        <h2 className="text-3xl font-bold text-gray-100 mb-4">Welcome to AI Film Studio Tools</h2>
        <p className="text-lg text-gray-400 mb-8 max-w-2xl">
          Unleash the power of Gemini AI to enhance your filmmaking workflow.
          Select a tool from the sidebar to get started!
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
          {AI_TOOL_CONFIGS.map((tool: AIToolConfig) => (
            <button
              key={tool.subPanel}
              onClick={() => setActiveAiTool(tool.subPanel)}
              className="bg-gray-800 p-6 rounded-lg shadow-xl hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 group border border-gray-700 flex flex-col items-center text-center"
              aria-label={`Open ${tool.name} tool`}
            >
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 group-hover:bg-indigo-600 transition-colors">
                ⚡
              </div>
              <h3 className="text-xl font-semibold text-gray-100 mb-2">{tool.name}</h3>
              <p className="text-gray-400 text-sm">{tool.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const CurrentToolComponent = AI_TOOL_CONFIGS.find(
    (tool) => tool.subPanel === activeAiTool
  )?.component;

  if (!CurrentToolComponent) {
    return <div className="p-4 text-red-400">Tool not found.</div>;
  }

  return (
    <div className="flex-1 overflow-auto p-6 bg-gray-900">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-4xl mx-auto border border-gray-700">
        <CurrentToolComponent />
      </div>
    </div>
  );
};

export default AIToolsPanel;

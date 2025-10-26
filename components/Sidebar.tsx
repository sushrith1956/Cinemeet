import React from 'react';
import { ActivePanel, AIToolSubPanel, AIToolConfig } from '../types';
import { useGlobal } from '../GlobalContext';
import { AI_TOOL_CONFIGS } from '../constants';

const Sidebar: React.FC = () => {
  const { activePanel, setActivePanel, activeAiTool, setActiveAiTool } = useGlobal();

  const handlePanelChange = (panel: ActivePanel) => {
    setActivePanel(panel);
    if (panel !== ActivePanel.AITools) {
      setActiveAiTool(null); // Reset AI tool selection when not on AI Tools panel
    }
  };

  const handleAiToolChange = (tool: AIToolSubPanel) => {
    setActivePanel(ActivePanel.AITools);
    setActiveAiTool(tool);
  };

  return (
    <aside className="w-64 bg-gray-800 text-gray-200 flex flex-col border-r border-gray-700 shadow-lg">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
          Filmmakers' Hub
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {/* Main Navigation */}
        <ul className="mb-6 space-y-1">
          <li>
            <button
              onClick={() => handlePanelChange(ActivePanel.Chat)}
              className={`w-full text-left flex items-center p-3 rounded-lg transition-colors duration-200 group ${activePanel === ActivePanel.Chat ? 'bg-purple-700 text-white shadow-md' : 'hover:bg-gray-700'}`}
              aria-current={activePanel === ActivePanel.Chat ? 'page' : undefined}
            >
              <svg className="w-5 h-5 mr-3 text-purple-300 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.913 9.913 0 01-3.641-.802L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
              <span className="font-medium">Chat</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handlePanelChange(ActivePanel.AITools)}
              className={`w-full text-left flex items-center p-3 rounded-lg transition-colors duration-200 group ${activePanel === ActivePanel.AITools ? 'bg-purple-700 text-white shadow-md' : 'hover:bg-gray-700'}`}
              aria-current={activePanel === ActivePanel.AITools ? 'page' : undefined}
            >
              <svg className="w-5 h-5 mr-3 text-indigo-300 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
              <span className="font-medium">AI Tools</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handlePanelChange(ActivePanel.VideoEditor)}
              className={`w-full text-left flex items-center p-3 rounded-lg transition-colors duration-200 group ${activePanel === ActivePanel.VideoEditor ? 'bg-purple-700 text-white shadow-md' : 'hover:bg-gray-700'}`}
              aria-current={activePanel === ActivePanel.VideoEditor ? 'page' : undefined}
            >
              <svg className="w-5 h-5 mr-3 text-pink-300 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              <span className="font-medium">Video Editor</span>
            </button>
          </li>
        </ul>

        {/* AI Tools Sub-navigation */}
        {activePanel === ActivePanel.AITools && (
          <div className="mt-6 pt-4 border-t border-gray-700">
            <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2 px-3">AI Capabilities</h3>
            <ul className="space-y-1">
              {AI_TOOL_CONFIGS.map((tool: AIToolConfig) => (
                <li key={tool.subPanel}>
                  <button
                    onClick={() => handleAiToolChange(tool.subPanel)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 ${activeAiTool === tool.subPanel ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-gray-700'}`}
                    aria-current={activeAiTool === tool.subPanel ? 'true' : undefined}
                  >
                    {tool.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* User Info / Settings (Placeholder) */}
      <div className="p-4 border-t border-gray-700 flex items-center space-x-3">
        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-xs font-bold">JD</div>
        <div>
          <p className="font-semibold text-gray-100">John Doe</p>
          <p className="text-xs text-gray-400">Online</p>
        </div>
        <button className="ml-auto text-gray-400 hover:text-white transition-colors" aria-label="Settings">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

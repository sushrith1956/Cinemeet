import React from 'react';
import { ActivePanel, AIToolSubPanel } from '../types';
import { useGlobal } from '../GlobalContext';
import { AI_TOOL_CONFIGS } from '../constants';

const ChannelHeader: React.FC = () => {
  const { activePanel, activeAiTool } = useGlobal();

  const getPanelTitle = () => {
    switch (activePanel) {
      case ActivePanel.Chat:
        return 'General Chat';
      case ActivePanel.AITools:
        if (activeAiTool) {
          const tool = AI_TOOL_CONFIGS.find(t => t.subPanel === activeAiTool);
          return tool ? tool.name : 'AI Tools';
        }
        return 'AI Tools Dashboard';
      case ActivePanel.VideoEditor:
        return 'Project: Untitled Film';
      default:
        return 'Filmmakers\' Hub';
    }
  };

  const getPanelDescription = () => {
    switch (activePanel) {
      case ActivePanel.Chat:
        return 'Discuss projects and share ideas.';
      case ActivePanel.AITools:
        if (activeAiTool) {
          const tool = AI_TOOL_CONFIGS.find(t => t.subPanel === activeAiTool);
          return tool ? tool.description : 'Explore powerful AI capabilities.';
        }
        return 'Select an AI tool from the sidebar.';
      case ActivePanel.VideoEditor:
        return 'Edit your video with real-time collaboration.';
      default:
        return '';
    }
  };

  return (
    <header className="bg-gray-800 p-4 border-b border-gray-700 shadow-md flex items-center">
      <h2 className="text-xl font-bold text-gray-100 flex items-center">
        {activePanel === ActivePanel.Chat && <span className="text-purple-400 mr-2">#</span>}
        {activePanel === ActivePanel.AITools && <span className="text-indigo-400 mr-2">⚡</span>}
        {activePanel === ActivePanel.VideoEditor && <span className="text-pink-400 mr-2">🎬</span>}
        {getPanelTitle()}
        <span className="text-sm text-gray-400 ml-3 font-normal hidden md:inline-block">
          {getPanelDescription()}
        </span>
      </h2>
      <div className="ml-auto flex items-center space-x-4">
        {/* Placeholder for channel members or actions */}
        <span className="text-gray-400 text-sm hidden md:inline-block">3 Online</span>
        <button className="text-gray-400 hover:text-white" aria-label="Search">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </button>
      </div>
    </header>
  );
};

export default ChannelHeader;

import React, { useState, useEffect } from 'react';
import { ActivePanel, AIToolSubPanel } from './types';
import Sidebar from './components/Sidebar';
import ChannelHeader from './components/ChannelHeader';
import ChatPanel from './components/ChatPanel';
import AIToolsPanel from './components/AIToolsPanel';
import VideoEditorPanel from './components/VideoEditorPanel';
import LoginScreen from './components/LoginScreen';
import OnboardingFlow from './components/OnboardingFlow';
import { useGlobal } from './GlobalContext';

const App: React.FC = () => {
  const { activePanel, setActivePanel, loading, loadingMessage, error, setError, setActiveAiTool } = useGlobal();

  useEffect(() => {
    // Clear error message after some time if it's not critical
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, setError]);

  const renderContent = () => {
    switch (activePanel) {
      case ActivePanel.Login:
        return <LoginScreen onLoginSuccess={() => setActivePanel(ActivePanel.Onboarding)} />;
      case ActivePanel.Onboarding:
        return <OnboardingFlow onFinishOnboarding={() => setActivePanel(ActivePanel.Chat)} />;
      case ActivePanel.Chat:
        return <ChatPanel />;
      case ActivePanel.AITools:
        return <AIToolsPanel />;
      case ActivePanel.VideoEditor:
        return <VideoEditorPanel />;
      default:
        return <ChatPanel />;
    }
  };

  if (activePanel === ActivePanel.Login || activePanel === ActivePanel.Onboarding) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
        {renderContent()}
        {loading && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-purple-500 border-opacity-75 mb-4"></div>
              <p className="text-lg font-medium text-white">{loadingMessage || "Loading..."}</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-700 text-white p-3 rounded-md shadow-lg z-50 max-w-sm text-center" role="alert" aria-live="assertive">
            <p className="font-semibold">Error:</p>
            <p>{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 px-3 py-1 bg-red-800 rounded-md hover:bg-red-900 transition-colors"
              aria-label="Close error message"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <ChannelHeader />
        <main className="flex-1 overflow-hidden">
          {renderContent()}
        </main>
      </div>

      {loading && (
        <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-purple-500 border-opacity-75 mb-4"></div>
            <p className="text-lg font-medium text-white">{loadingMessage || "Loading..."}</p>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-700 text-white p-3 rounded-md shadow-lg z-50 max-w-sm text-center" role="alert" aria-live="assertive">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 px-3 py-1 bg-red-800 rounded-md hover:bg-red-900 transition-colors"
            aria-label="Close error message"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default App;

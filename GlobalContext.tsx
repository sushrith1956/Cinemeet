import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { GlobalContextType, ActivePanel, AIToolSubPanel } from './types';
import { VEO_BILLING_DOCS_URL } from './constants';

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>(ActivePanel.Login); // Start at login
  const [activeAiTool, setActiveAiTool] = useState<AIToolSubPanel | null>(null);

  useEffect(() => {
    // Check API key status on load for cases like Veo
    const checkKeyStatus = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const keyStatus = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(keyStatus);
      } else {
        // If aistudio is not available, assume API key is not handled by platform
        // and that process.env.API_KEY is sufficient, or handle differently.
        // For this app, we'll assume it's needed if aistudio is present for Veo.
        setHasApiKey(true);
      }
    };
    checkKeyStatus();
  }, []);

  const showApiKeySelectionPrompt = useCallback(async () => {
    setError(null);
    if (!window.aistudio || typeof window.aistudio.openSelectKey !== 'function') {
      setError("API Key selection not supported in this environment.");
      return;
    }

    setLoading(true);
    setLoadingMessage("Opening API Key selection...");
    try {
      await window.aistudio.openSelectKey();
      // Assume success after opening dialog, due to race condition noted in guidelines
      setHasApiKey(true);
      setError(null);
    } catch (e: any) {
      console.error("Failed to open API Key selection:", e);
      setError(`Failed to open API Key selection: ${e.message}. Please ensure your environment supports 'window.aistudio'.`);
      setHasApiKey(false);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  }, []);

  const value = {
    hasApiKey,
    setHasApiKey,
    showApiKeySelectionPrompt,
    loading,
    setLoading,
    loadingMessage,
    setLoadingMessage,
    error,
    setError,
    activePanel,
    setActivePanel,
    activeAiTool,
    setActiveAiTool,
  };

  return <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>;
};

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
};
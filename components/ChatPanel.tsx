import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { startNewChat } from '../api';
import { Chat, GenerateContentResponse } from '@google/genai';
import { useGlobal } from '../GlobalContext';

const ChatPanel: React.FC = () => {
  const { setLoading, setError } = useGlobal();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat session
    setChatSession(startNewChat());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !chatSession) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString() + 'user',
      sender: 'user',
      text: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    const geminiMessagePlaceholder: ChatMessage = {
      id: Date.now().toString() + 'gemini',
      sender: 'gemini',
      text: '',
      timestamp: new Date(),
      isStreaming: true,
    };
    setMessages((prev) => [...prev, geminiMessagePlaceholder]);
    setLoading(true);

    try {
      const response = await chatSession.sendMessageStream({ message: input });
      let fullResponseText = '';
      for await (const chunk of response) {
        const chunkText = chunk.text;
        fullResponseText += chunkText;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === geminiMessagePlaceholder.id
              ? { ...msg, text: fullResponseText, isStreaming: true }
              : msg
          )
        );
      }
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === geminiMessagePlaceholder.id
            ? { ...msg, isStreaming: false }
            : msg
        )
      );
    } catch (e: any) {
      console.error("Chat error:", e);
      setError(`Failed to get response: ${e.message}`);
      setMessages((prev) =>
        prev.filter((msg) => msg.id !== geminiMessagePlaceholder.id)
      ); // Remove placeholder if error occurs
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-lg">Start a conversation with Gemini!</p>
            <p className="text-sm">Ask about film projects, editing tips, or anything else.</p>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.sender === 'gemini' && (
              <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">AI</div>
            )}
            <div
              className={`max-w-xl p-4 rounded-lg shadow-md ${
                message.sender === 'user'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-gray-700 text-gray-100'
              }`}
            >
              <p className="prose prose-invert max-w-none">{message.text}</p>
              {message.isStreaming && (
                <div className="flex items-center mt-2">
                  <span className="h-2 w-2 rounded-full bg-gray-400 animate-pulse-dot-1"></span>
                  <span className="h-2 w-2 rounded-full bg-gray-400 animate-pulse-dot-2 ml-1"></span>
                  <span className="h-2 w-2 rounded-full bg-gray-400 animate-pulse-dot-3 ml-1"></span>
                </div>
              )}
              <span className="block text-xs text-gray-400 mt-1">
                {message.timestamp.toLocaleTimeString()}
              </span>
            </div>
            {message.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold ml-3 flex-shrink-0">JD</div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 bg-gray-800 border-t border-gray-700 flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message #general-chat"
          className="flex-1 p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors mr-3"
          aria-label="Chat input"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-5 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!input.trim()}
          aria-label="Send message"
        >
          Send
        </button>
      </form>

      <style jsx>{`
        @keyframes pulse-dot {
          0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
        .animate-pulse-dot-1 {
          animation: pulse-dot 1.4s ease-in-out infinite;
        }
        .animate-pulse-dot-2 {
          animation: pulse-dot 1.4s ease-in-out infinite 0.2s;
        }
        .animate-pulse-dot-3 {
          animation: pulse-dot 1.4s ease-in-out infinite 0.4s;
        }
      `}</style>
    </div>
  );
};

export default ChatPanel;

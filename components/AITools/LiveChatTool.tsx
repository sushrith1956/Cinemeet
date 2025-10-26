import React, { useState, useRef, useEffect } from 'react';
import { connectLiveSession } from '../../api';
import { decode, decodeAudioData, createPcmBlob } from '../../utils';
import { useGlobal } from '../../GlobalContext';
import { LiveSession, LiveServerMessage } from '@google/genai';
import { useLiveAudioContext } from '../../hooks';

const LiveChatTool: React.FC = () => {
  const { setLoading, setError } = useGlobal();
  const [isCalling, setIsCalling] = useState(false);
  const [inputTranscription, setInputTranscription] = useState('');
  const [outputTranscription, setOutputTranscription] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Array<{ sender: string; text: string }>>([]);
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const { audioContextRef, initializeAudioContexts, cleanupAudio, resetAudioPlaybackQueue } = useLiveAudioContext();

  // Reset transcriptions and history when call ends or component unmounts
  useEffect(() => {
    if (!isCalling) {
      setInputTranscription('');
      setOutputTranscription('');
      setConversationHistory([]);
    }
  }, [isCalling]);

  const handleStartCall = async () => {
    setError(null);
    setLoading(true);
    setIsCalling(true); // Optimistically set calling state

    try {
      const { inputAudioContext, outputAudioContext, outputNode, sources } = initializeAudioContexts();
      audioContextRef.current.nextStartTime = 0; // Reset for new call

      // Get microphone stream
      audioContextRef.current.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Stream audio from the microphone to the model
      const source = inputAudioContext!.createMediaStreamSource(audioContextRef.current.stream);
      audioContextRef.current.mediaStreamSource = source; // Store reference

      const scriptProcessor = inputAudioContext!.createScriptProcessor(4096, 1, 1);
      audioContextRef.current.scriptProcessor = scriptProcessor; // Store reference

      scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createPcmBlob(inputData, inputAudioContext!.sampleRate);

        sessionPromiseRef.current?.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        }).catch(e => {
          console.error("Error sending realtime input:", e);
          // Don't set global error here, as it can flood if it's a transient network issue
        });
      };
      source.connect(scriptProcessor);
      scriptProcessor.connect(inputAudioContext!.destination);

      // Connect to Live API
      sessionPromiseRef.current = connectLiveSession(
        async (message: LiveServerMessage) => {
          // Handle model audio output
          const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64EncodedAudioString) {
            audioContextRef.current.nextStartTime = Math.max(
              audioContextRef.current.nextStartTime,
              outputAudioContext!.currentTime,
            );
            const audioBuffer = await decodeAudioData(
              decode(base64EncodedAudioString),
              outputAudioContext!,
              24000,
              1,
            );
            const audioSource = outputAudioContext!.createBufferSource();
            audioSource.buffer = audioBuffer;
            audioSource.connect(outputNode!);
            audioSource.addEventListener('ended', () => {
              sources.delete(audioSource);
            });

            audioSource.start(audioContextRef.current.nextStartTime);
            audioContextRef.current.nextStartTime = audioContextRef.current.nextStartTime + audioBuffer.duration;
            sources.add(audioSource);
          }

          const interrupted = message.serverContent?.interrupted;
          if (interrupted) {
            resetAudioPlaybackQueue(); // Clear and reset audio playback
          }

          // Handle transcriptions
          if (message.serverContent?.inputTranscription) {
            setInputTranscription(prev => prev + message.serverContent.inputTranscription!.text);
          }
          if (message.serverContent?.outputTranscription) {
            setOutputTranscription(prev => prev + message.serverContent.outputTranscription!.text);
          }

          // When a turn is complete, add to history
          if (message.serverContent?.turnComplete) {
            const currentInput = inputTranscription;
            const currentOutput = outputTranscription;

            if (currentInput) {
              setConversationHistory(prev => [...prev, { sender: 'user', text: currentInput }]);
            }
            if (currentOutput) {
              setConversationHistory(prev => [...prev, { sender: 'gemini', text: currentOutput }]);
            }

            setInputTranscription('');
            setOutputTranscription('');
          }
        },
        (e) => {
          console.error("Live session error:", e);
          setError(`Live session error: ${e.message}.`);
          handleEndCall(); // Automatically end call on error
        },
        (e) => {
          console.debug("Live session closed:", e);
          handleEndCall(); // Automatically end call on close
        },
        () => {
          console.debug("Live session opened.");
        },
        "You are a friendly and helpful assistant for filmmakers. Your goal is to assist with creative ideas, technical advice, or project management questions."
      );
    } catch (e: any) {
      console.error("Error setting up live call:", e);
      setError(`Failed to establish live call: ${e.message}. Make sure your microphone is connected.`);
      setIsCalling(false); // Revert calling state if setup fails
    } finally {
      setLoading(false);
    }
  };

  const handleEndCall = () => {
    stopLiveSession();
    cleanupAudio();
    setIsCalling(false);
  };

  const stopLiveSession = () => {
    sessionPromiseRef.current?.then((session) => {
      if (session) {
        session.close();
      }
    }).catch(e => console.error("Error closing live session:", e));
    sessionPromiseRef.current = null;
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Live Audio Chat (Gemini Native Audio)</h3>
      <p className="text-gray-400">
        Engage in real-time, low-latency voice conversations with Gemini.
      </p>

      <div className="flex justify-center space-x-4">
        <button
          onClick={isCalling ? handleEndCall : handleStartCall}
          className={`flex items-center px-6 py-3 rounded-lg shadow-lg font-bold transition duration-300 ease-in-out transform hover:scale-105 active:scale-95
            ${isCalling ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
          aria-label={isCalling ? "End live audio call" : "Start live audio call"}
        >
          {isCalling ? (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              End Call
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
              Start Call
            </>
          )}
        </button>
      </div>

      <div className="bg-gray-700 p-4 rounded-lg shadow-inner mt-6 max-h-96 overflow-y-auto">
        <h4 className="text-xl font-semibold text-gray-100 mb-4">Conversation Transcript</h4>
        {conversationHistory.length === 0 && !isCalling && (
          <p className="text-gray-400 text-center">Start a call to begin the conversation.</p>
        )}
        <div className="space-y-4">
          {conversationHistory.map((entry, index) => (
            <div key={index} className={`flex ${entry.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-3 rounded-lg max-w-lg ${entry.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-600 text-gray-100'}`}>
                <span className="font-bold">{entry.sender === 'user' ? 'You:' : 'Gemini:'}</span> {entry.text}
              </div>
            </div>
          ))}
          {isCalling && (
            <>
              {inputTranscription && (
                <div className="flex justify-end">
                  <div className="p-3 rounded-lg max-w-lg bg-indigo-600 text-white">
                    <span className="font-bold">You:</span> {inputTranscription}
                    <span className="ml-2 text-xs opacity-75 animate-pulse">...</span>
                  </div>
                </div>
              )}
              {outputTranscription && (
                <div className="flex justify-start">
                  <div className="p-3 rounded-lg max-w-lg bg-gray-600 text-gray-100">
                    <span className="font-bold">Gemini:</span> {outputTranscription}
                    <span className="ml-2 text-xs opacity-75 animate-pulse">...</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveChatTool;
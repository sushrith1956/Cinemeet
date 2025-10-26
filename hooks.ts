import { useRef, useEffect, useCallback } from 'react';
import { InputAudioContext, AudioBufferContext } from './types';

// Custom hook to manage Web Audio API context and nodes
export const useLiveAudioContext = () => {
  const audioContextRef = useRef<InputAudioContext>({
    inputAudioContext: null,
    outputAudioContext: null,
    inputNode: null,
    outputNode: null,
    sources: new Set<AudioBufferSourceNode>(),
    nextStartTime: 0,
    scriptProcessor: null,
    mediaStreamSource: null,
    stream: null,
  });

  const initializeAudioContexts = useCallback(() => {
    if (!audioContextRef.current.inputAudioContext) {
      audioContextRef.current.inputAudioContext = new (window.AudioContext)({ sampleRate: 16000 });
      audioContextRef.current.inputNode = audioContextRef.current.inputAudioContext.createGain();
    }
    if (!audioContextRef.current.outputAudioContext) {
      audioContextRef.current.outputAudioContext = new (window.AudioContext)({ sampleRate: 24000 });
      audioContextRef.current.outputNode = audioContextRef.current.outputAudioContext.createGain();
      audioContextRef.current.outputNode.connect(audioContextRef.current.outputAudioContext.destination);
    }
    return {
      inputAudioContext: audioContextRef.current.inputAudioContext,
      outputAudioContext: audioContextRef.current.outputAudioContext,
      inputNode: audioContextRef.current.inputNode,
      outputNode: audioContextRef.current.outputNode,
      sources: audioContextRef.current.sources,
      nextStartTime: audioContextRef.current.nextStartTime,
    };
  }, []);

  const resetAudioPlaybackQueue = useCallback(() => {
    if (audioContextRef.current.sources.size > 0) {
      for (const source of audioContextRef.current.sources.values()) {
        try {
          source.stop();
        } catch (e) {
          console.warn("Error stopping audio source:", e);
        }
      }
      audioContextRef.current.sources.clear();
    }
    audioContextRef.current.nextStartTime = 0;
  }, []);


  const cleanupAudio = useCallback(() => {
    resetAudioPlaybackQueue();

    if (audioContextRef.current.scriptProcessor) {
      audioContextRef.current.scriptProcessor.disconnect();
      audioContextRef.current.scriptProcessor.onaudioprocess = null;
      audioContextRef.current.scriptProcessor = null;
    }
    if (audioContextRef.current.mediaStreamSource) {
      audioContextRef.current.mediaStreamSource.disconnect();
      audioContextRef.current.mediaStreamSource = null;
    }
    if (audioContextRef.current.stream) {
      audioContextRef.current.stream.getTracks().forEach(track => track.stop());
      audioContextRef.current.stream = null;
    }
    if (audioContextRef.current.inputAudioContext && audioContextRef.current.inputAudioContext.state !== 'closed') {
      audioContextRef.current.inputAudioContext.close().catch(e => console.error("Error closing input audio context:", e));
      audioContextRef.current.inputAudioContext = null;
    }
    if (audioContextRef.current.outputAudioContext && audioContextRef.current.outputAudioContext.state !== 'closed') {
      audioContextRef.current.outputAudioContext.close().catch(e => console.error("Error closing output audio context:", e));
      audioContextRef.current.outputAudioContext = null;
    }
    audioContextRef.current.inputNode = null;
    audioContextRef.current.outputNode = null;
  }, [resetAudioPlaybackQueue]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      cleanupAudio();
    };
  }, [cleanupAudio]);

  return { audioContextRef, initializeAudioContexts, cleanupAudio, resetAudioPlaybackQueue };
};
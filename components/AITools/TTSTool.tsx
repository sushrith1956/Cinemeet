import React, { useState, useRef, useEffect } from 'react';
import { generateSpeech } from '../../api';
import { decode, decodeAudioData } from '../../utils';
import { useGlobal } from '../../GlobalContext';

const TTSTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [textInput, setTextInput] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    // Initialize audio context when component mounts
    outputAudioContextRef.current = new (window.AudioContext)({ sampleRate: 24000 });
    outputNodeRef.current = outputAudioContextRef.current.createGain();
    outputNodeRef.current.connect(outputAudioContextRef.current.destination);

    return () => {
      // Clean up audio resources on unmount
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      }
      if (outputNodeRef.current) {
        outputNodeRef.current.disconnect();
      }
      if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        outputAudioContextRef.current.close().catch(e => console.error("Error closing audio context:", e));
      }
    };
  }, []);

  const handleGenerateSpeech = async () => {
    if (!textInput.trim()) {
      setError("Please enter some text to convert to speech.");
      return;
    }

    setAudioUrl(null);
    setLoading(true);
    setLoadingMessage("Generating speech...");
    setError(null);

    try {
      const base64Audio = await generateSpeech(textInput);
      if (base64Audio) {
        const decodedBytes = decode(base64Audio);
        const audioContext = outputAudioContextRef.current!;
        const outputNode = outputNodeRef.current!;

        if (audioSourceRef.current) {
          audioSourceRef.current.stop();
          audioSourceRef.current.disconnect();
        }

        const audioBuffer = await decodeAudioData(
          decodedBytes,
          audioContext,
          24000, // sampleRate
          1,     // numChannels
        );

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputNode);
        source.start(0);
        audioSourceRef.current = source;
        // Optional: create a blob URL for download
        const audioBlob = new Blob([decodedBytes], { type: 'audio/pcm' }); // Raw PCM
        const blobUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(blobUrl);

      } else {
        setError("Failed to generate speech: No audio data received.");
      }
    } catch (e: any) {
      console.error("Speech generation error:", e);
      setError(`Speech generation failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Text-to-Speech (TTS)</h3>
      <p className="text-gray-400">
        Convert any text into natural-sounding speech using Gemini TTS.
      </p>

      {/* Text Input */}
      <div>
        <label htmlFor="tts-text" className="block text-gray-300 text-sm font-medium mb-2">
          Text to Speak
        </label>
        <textarea
          id="tts-text"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[120px]"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="e.g., Say cheerfully: Have a wonderful day!"
          aria-label="Text input for speech generation"
        ></textarea>
      </div>

      <button
        onClick={handleGenerateSpeech}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!textInput.trim()}
        aria-label="Generate speech"
      >
        Generate Speech
      </button>

      {audioUrl && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Generated Audio</h4>
          <audio controls src={audioUrl} className="w-full" aria-label="Generated audio playback">
            Your browser does not support the audio element.
          </audio>
          <a
            href={audioUrl}
            download="generated-speech.pcm" // Note: This will download raw PCM, not a standard audio file.
            className="mt-4 inline-block bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition-colors"
            aria-label="Download generated audio"
          >
            Download Audio (PCM)
          </a>
          <p className="text-sm text-gray-400 mt-2">
            Note: This audio is raw PCM data. It may not play in all media players directly.
          </p>
        </div>
      )}
    </div>
  );
};

export default TTSTool;
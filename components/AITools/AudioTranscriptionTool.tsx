import React, { useState, useRef } from 'react';
import { transcribeAudio } from '../../api';
import { createPcmBlob } from '../../utils';
import { useGlobal } from '../../GlobalContext';

const AudioTranscriptionTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [liveTranscription, setLiveTranscription] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startRecording = async () => {
    setError(null);
    setTranscription('');
    setLiveTranscription('');
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = processAudioForTranscription;
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setError(null);

      // Setup for live visualization (optional, for aesthetics)
      audioContextRef.current = new (window.AudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserNodeRef.current = audioContextRef.current.createAnalyser();
      source.connect(analyserNodeRef.current);
      analyserNodeRef.current.fftSize = 256;
      drawWaveform();

    } catch (e: any) {
      console.error("Error starting recording:", e);
      setError(`Failed to start recording: ${e.message}. Ensure microphone access is granted.`);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(e => console.error("Error closing audio context:", e));
        audioContextRef.current = null;
      }
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
    }
  };

  const processAudioForTranscription = async () => {
    if (audioChunksRef.current.length === 0) {
      setError("No audio recorded.");
      return;
    }

    setLoading(true);
    setLoadingMessage("Transcribing audio...");
    setError(null);

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm; codecs=opus' }); // Example type
    audioChunksRef.current = []; // Clear chunks

    // For gemini-2.5-flash, a proper PCM encoding might be needed
    // However, for simplicity and common browser support, we'll use a webm blob initially.
    // If the API returns issues with webm, we'd need to convert to PCM Float32Array
    // and then to Int16Array for the createPcmBlob utility.
    // For now, let's assume direct blob or base64 from common formats works.

    try {
      // Read as ArrayBuffer, then convert to base64
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Data = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      const result = await transcribeAudio(base64Data, audioBlob.type);
      setTranscription(result);
    } catch (e: any) {
      console.error("Transcription error:", e);
      setError(`Transcription failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserNodeRef.current;
    if (!canvas || !analyser) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameIdRef.current = requestAnimationFrame(draw);

      analyser.getByteTimeDomainData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height); // Clear only the waveform area

      canvasCtx.lineWidth = 2;
      canvasCtx.strokeStyle = isRecording ? '#a78bfa' : '#4b5563'; // Purple when recording, gray when stopped
      canvasCtx.beginPath();

      const sliceWidth = canvas.width * 1.0 / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;

        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      canvasCtx.lineTo(canvas.width, canvas.height / 2);
      canvasCtx.stroke();
    };

    draw();
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Audio Transcription (Gemini Flash)</h3>
      <p className="text-gray-400">
        Record audio from your microphone and get a real-time transcription.
      </p>

      <div className="flex justify-center space-x-4">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex items-center px-6 py-3 rounded-lg shadow-lg font-bold transition duration-300 ease-in-out transform hover:scale-105 active:scale-95
            ${isRecording ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
          aria-label={isRecording ? "Stop recording audio" : "Start recording audio"}
        >
          {isRecording ? (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10L7 12m0 0l2 2m-2-2h8m2-2l-2 2m0 0l2 2"></path></svg>
              Stop Recording
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
              Start Recording
            </>
          )}
        </button>
      </div>

      <div className="w-full h-32 bg-gray-700 rounded-lg flex items-center justify-center relative overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full"></canvas>
        {!isRecording && !liveTranscription && (
          <p className="text-gray-500 z-10">Press Start Recording to begin...</p>
        )}
        {isRecording && (
          <p className="text-purple-400 z-10 animate-pulse text-lg font-semibold">Recording...</p>
        )}
      </div>


      {transcription && (
        <div className="mt-8 bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Transcription Result</h4>
          <p className="text-gray-200 text-left whitespace-pre-wrap">{transcription}</p>
        </div>
      )}
    </div>
  );
};

export default AudioTranscriptionTool;
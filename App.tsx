import React, { useState, useEffect, useRef } from 'react';
import { Emotion, UserState, TranscriptSegment } from './types';
import { analyzeEmotionFromText } from './services/geminiService';
import LiquidOrb from './components/LiquidOrb';
import Gamification from './components/Gamification';
import MentalWealth from './components/MentalWealth';
import { Mic, MicOff, LayoutDashboard, User, HeartPulse, Menu } from 'lucide-react';

// --- Audio Context Hook ---
const useAudioAnalysis = () => {
  const [volume, setVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafId = useRef<number>(0);

  const startAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      const updateVolume = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        // Normalize 0-1 (with some dampening)
        setVolume(Math.min(average / 100, 1));

        rafId.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopAudio = () => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
    }
    setVolume(0);
  };

  return { volume, startAudio, stopAudio };
};

// --- Main App ---

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'live' | 'game' | 'mental'>('live');
  const [isListening, setIsListening] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>(Emotion.Neutral);
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptHistory, setTranscriptHistory] = useState<TranscriptSegment[]>([]);
  
  // User State (Mock)
  const [user, setUser] = useState<UserState>({
    name: "Explorer",
    points: 1250,
    streak: 5,
    level: 3,
    plantStage: 2,
    unlockedEmotions: [Emotion.Neutral, Emotion.Joy, Emotion.Anxiety],
  });

  const { volume, startAudio, stopAudio } = useAudioAnalysis();
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscriptChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscriptChunk += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        // Update UI with current interim text
        setTranscript(interimTranscript || finalTranscriptChunk);

        // If we have a final chunk, analyze it
        if (finalTranscriptChunk.trim()) {
          handleFinalTranscript(finalTranscriptChunk);
        }
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
      };
    } else {
      alert("Speech recognition not supported in this browser. Please use Chrome.");
    }
  }, []);

  const handleFinalTranscript = async (text: string) => {
    // 1. Analyze Emotion via Gemini
    const detectedEmotion = await analyzeEmotionFromText(text);
    setCurrentEmotion(detectedEmotion);

    // 2. Update History
    setTranscriptHistory(prev => [
      ...prev.slice(-4), // Keep last 5
      { text, emotion: detectedEmotion, timestamp: Date.now() }
    ]);

    // 3. Gamification Logic (Simple example)
    if (!user.unlockedEmotions.includes(detectedEmotion)) {
      setUser(prev => ({
        ...prev,
        points: prev.points + 100,
        unlockedEmotions: [...prev.unlockedEmotions, detectedEmotion]
      }));
      // Maybe show a toast here "New Emotion Unlocked!"
    } else {
      setUser(prev => ({ ...prev, points: prev.points + 10 }));
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      stopAudio();
      setIsListening(false);
      setCurrentEmotion(Emotion.Neutral);
      setTranscript("");
    } else {
      recognitionRef.current?.start();
      startAudio();
      setIsListening(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f0f11] text-white relative overflow-hidden font-sans">
      
      {/* Sticky Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0f0f11]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="text-xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
          EmoSphere
        </div>
        <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full p-1">
          <button 
            onClick={() => setActiveTab('live')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'live' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
          >
            Live Orb
          </button>
          <button 
            onClick={() => setActiveTab('mental')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'mental' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
          >
            Mental Wealth
          </button>
          <button 
            onClick={() => setActiveTab('game')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'game' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
          >
            Garden
          </button>
        </div>
        <div className="md:hidden">
           {/* Mobile Menu Icon (simplified) */}
           <Menu className="text-white" />
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1a1a1d] border-t border-white/10 flex justify-around py-3 z-50 pb-6">
          <button onClick={() => setActiveTab('live')} className={`flex flex-col items-center ${activeTab === 'live' ? 'text-white' : 'text-gray-500'}`}>
             <HeartPulse size={24} />
             <span className="text-[10px] mt-1">Live</span>
          </button>
          <button onClick={() => setActiveTab('mental')} className={`flex flex-col items-center ${activeTab === 'mental' ? 'text-white' : 'text-gray-500'}`}>
             <LayoutDashboard size={24} />
             <span className="text-[10px] mt-1">Wealth</span>
          </button>
          <button onClick={() => setActiveTab('game')} className={`flex flex-col items-center ${activeTab === 'game' ? 'text-white' : 'text-gray-500'}`}>
             <User size={24} />
             <span className="text-[10px] mt-1">You</span>
          </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 pt-20 pb-24 md:pb-0 overflow-hidden">
        
        {/* View: Live Orb */}
        {activeTab === 'live' && (
          <div className="h-full flex flex-col items-center justify-center relative">
            
            {/* The Visualizer */}
            <div className="flex-1 w-full flex items-center justify-center">
              <LiquidOrb 
                emotion={currentEmotion} 
                volume={volume} 
                isListening={isListening} 
              />
            </div>

            {/* Controls & Transcript */}
            <div className="w-full max-w-2xl px-6 mb-10 flex flex-col items-center space-y-6 z-10">
              
              {/* Real-time Transcript Display */}
              <div className={`w-full min-h-[60px] text-center transition-opacity duration-500 ${isListening ? 'opacity-100' : 'opacity-0'}`}>
                 <p className="text-lg md:text-xl font-light text-white/80">
                   "{transcript || "Listening..."}"
                 </p>
              </div>

              {/* Main Toggle Button */}
              <button 
                onClick={toggleListening}
                className={`relative group flex items-center justify-center w-20 h-20 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500 hover:bg-red-600 scale-110 shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 'bg-white hover:bg-gray-200'}`}
              >
                {isListening ? (
                  <div className="w-8 h-8 bg-white rounded-sm" /> // Stop Icon
                ) : (
                  <Mic className="w-8 h-8 text-black" />
                )}
                {/* Ring Animation when inactive to prompt user */}
                {!isListening && (
                  <div className="absolute inset-0 rounded-full border border-white/30 animate-ping" />
                )}
              </button>
              
              <p className="text-xs text-gray-500 uppercase tracking-widest">
                {isListening ? 'Tap to Stop Analysis' : 'Tap to Start Session'}
              </p>

            </div>
          </div>
        )}

        {/* View: Gamification */}
        {activeTab === 'game' && (
           <div className="h-full max-w-4xl mx-auto">
             <Gamification user={user} />
           </div>
        )}

        {/* View: Mental Wealth */}
        {activeTab === 'mental' && (
          <div className="h-full max-w-4xl mx-auto">
            <MentalWealth />
          </div>
        )}

      </main>

    </div>
  );
};

export default App;
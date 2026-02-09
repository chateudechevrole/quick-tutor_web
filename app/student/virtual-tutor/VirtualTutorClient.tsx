'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

// --- Types ---
interface IWindow extends Window {
  webkitSpeechRecognition: any;
  SpeechRecognition: any;
}

interface AIResponse {
  spoken_response: string;
  correction?: string | null;
  vocabulary: string[];
  hints: string[];
  summary?: string | null;
  stars?: number;
  badge?: string;
}

interface ChatHistoryItem {
  role: 'user' | 'model';
  text: string;
}

type ViewState = 'SELECTION' | 'CHAT' | 'SUMMARY';

// --- Constants ---
const ALL_THEMES = [
  "Trip to KLCC", "Balik Kampung", "Ordering Roti Canai", "My School Holiday", "Visit to Zoo Negara",
  "My Favorite Nasi Lemak", "Playing Badminton", "Hari Raya Celebration", "Chinese New Year", "Deepavali Open House",
  "Buying Ice Cream", "At the Night Market (Pasar Malam)", "My Pet Cat", "A Rainy Day", "Recess Time at School",
  "My Best Friend", "Helping Mom Cook", "Watching Upin & Ipin", "My Dream Job", "Visiting the Dentist"
];

const MAX_TURNS = 8;

export default function VirtualTutorClient() {
  // --- State ---
  const [view, setView] = useState<ViewState>('SELECTION');
  const [themes, setThemes] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<string>("");
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  
  // Chat State
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [turnCount, setTurnCount] = useState(0);
  
  // Device State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  
  // Refs
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const recognitionRef = useRef<any>(null);
  
  // Track if user manually stopped recording (prevent auto-processing)
  const userStoppedManually = useRef(false);
  
  // Refs for solving stale closures in Event Listeners
  const historyRef = useRef<ChatHistoryItem[]>([]);
  const turnCountRef = useRef(0);
  const processMessageRef = useRef<(msg: string) => void>(() => {});
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Setup & Effects ---

  // 1. Sync refs
  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    turnCountRef.current = turnCount;
    console.log("Current Turn:", turnCount); // Debug
  }, [turnCount]);

  // 2. Initialize Themes
  useEffect(() => {
    const shuffled = [...ALL_THEMES].sort(() => 0.5 - Math.random());
    setThemes(shuffled.slice(0, 3));
  }, []);

  // 3. Initialize Speech
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
      const { webkitSpeechRecognition, SpeechRecognition } = window as unknown as IWindow;
      const SpeechRecognitionAPI = SpeechRecognition || webkitSpeechRecognition;

      if (SpeechRecognitionAPI) {
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true; // ✅ FIXED: Keep listening until user clicks stop
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          console.log('Speech recognition started');
          setIsListening(true);
          setIsSleeping(false); // Wake up when listening starts
          setStatusText("Recording... Click mic to stop");
        };
        recognition.onend = () => {
          console.log('Speech recognition ended');
          setIsListening(false);
          setStatusText("Processing...");
        };
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          const confidence = event.results[0][0].confidence;
          console.log('Speech recognized:', { transcript, confidence, userStoppedManually: userStoppedManually.current });
          
          // IMPORTANT: Only process if user manually clicked stop button
          // This prevents auto-processing when browser detects silence
          if (!userStoppedManually.current) {
            console.log('Ignoring auto-detected end - waiting for manual stop button click');
            return;
          }
          
          // Reset the flag for next recording
          userStoppedManually.current = false;
          
          // Wake up from sleep if sleeping
          setIsSleeping(false);
          
          // Check if transcript is empty
          if (!transcript || transcript.trim().length === 0) {
            console.warn('Empty transcript received, ignoring...');
            setStatusText("Didn't catch that. Try again!");
            return;
          }
          
          // CRITICAL: Increment turn count IMMEDIATELY when user finishes speaking
          setTurnCount((prev) => {
            const newCount = prev + 1;
            turnCountRef.current = newCount; // Update ref immediately
            console.log("Turn count incremented to:", newCount);
            return newCount;
          });
          
          // Then process the message
          console.log('Calling processMessageRef with transcript:', transcript);
          processMessageRef.current(transcript);
        };
        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', {
            error: event.error,
            message: event.message
          });
          setIsListening(false);
          
          // Provide specific error messages
          let errorMessage = "Error listening. Try again.";
          switch (event.error) {
            case 'no-speech':
              errorMessage = "No speech detected. Please try again.";
              break;
            case 'audio-capture':
              errorMessage = "Microphone not accessible. Check permissions.";
              break;
            case 'not-allowed':
              errorMessage = "Microphone permission denied. Enable in settings.";
              break;
            case 'network':
              errorMessage = "Network error. Check your connection.";
              break;
            case 'aborted':
              errorMessage = "Speech recognition aborted.";
              break;
          }
          
          setStatusText(errorMessage);
        };
        recognitionRef.current = recognition;
      } else {
        setStatusText("Mic not supported.");
      }
    }
    return () => {
      if (synthRef.current) synthRef.current.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  // 3. Sleeping Mode - Inactivity Detection (15 seconds)
  useEffect(() => {
    if (view !== 'CHAT') {
      setIsSleeping(false);
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = null;
      }
      return;
    }

    const resetSleepTimer = () => {
      setIsSleeping(false);
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
      }
      sleepTimerRef.current = setTimeout(() => {
        setIsSleeping(true);
      }, 15000); // 15 seconds
    };

    // Initial timer
    resetSleepTimer();

    // Event listeners for user activity
    const handleActivity = () => {
      resetSleepTimer();
    };

    // Mouse movement
    window.addEventListener('mousemove', handleActivity);
    // Mouse clicks
    window.addEventListener('click', handleActivity);
    // Touch events (mobile)
    window.addEventListener('touchstart', handleActivity);
    // Keyboard events
    window.addEventListener('keydown', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = null;
      }
    };
  }, [view]);

  // Reset sleep timer when user starts speaking or listening
  useEffect(() => {
    if (view === 'CHAT' && (isSpeaking || isListening)) {
      setIsSleeping(false);
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = setTimeout(() => {
          setIsSleeping(true);
        }, 15000);
      }
    }
  }, [view, isSpeaking, isListening]);

  // --- Logic ---

  const startTheme = async (theme: string) => {
    console.log('Starting theme:', theme);
    setSelectedTheme(theme);
    setView('CHAT');
    setHistory([]);
    setTurnCount(0);
    turnCountRef.current = 0; // Reset ref
    setResponse(null);
    
    // Send START action
    console.log('Calling START API...');
    await callAPI('START', theme, '', []);
    console.log('START API completed');
  };

  // Define the chat handler
  const handleChat = async (message: string) => {
    console.log('handleChat called:', {
      message,
      messageLength: message.length,
      loading,
      currentTurn: turnCountRef.current,
      historyLength: historyRef.current.length
    });
    
    if (!message.trim()) {
      console.warn('Empty message, returning...');
      setStatusText("Please speak something!");
      return;
    }
    
    if (loading) {
      console.warn('System is loading, message queued/ignored');
      setStatusText("Please wait, still processing...");
      return;
    }
    
    // Update local history with user message
    const newHistory = [...historyRef.current, { role: 'user' as const, text: message }];
    setHistory(newHistory);
    console.log('Updated history, new length:', newHistory.length);
    
    // Check turnCountRef (immediate value) to decide which API action to call
    // Note: turnCount was already incremented in the onresult handler
    const currentTurn = turnCountRef.current;
    
    // Always process the current message first (up to and including turn MAX_TURNS)
    if (currentTurn <= MAX_TURNS) {
      // Continue chatting
      console.log(`Turn ${currentTurn}: Calling CHAT API`);
      await callAPI('CHAT', selectedTheme, message, newHistory);
    } else if (currentTurn > MAX_TURNS) {
      // Trigger summary only AFTER processing the last turn
      console.log(`Turn ${currentTurn}: Limit exceeded, calling finishSession`);
      finishSession();
    }
  };

  // Keep ref updated
  useEffect(() => {
    processMessageRef.current = handleChat;
  });

  const callAPI = async (action: string, theme: string, message: string, currentHistory: ChatHistoryItem[]) => {
    setLoading(true);
    setStatusText(action === 'SUMMARIZE' ? "Generating your report..." : "Quicky is thinking...");
    if (synthRef.current) synthRef.current.cancel();
    setIsSpeaking(false);

    try {
      console.log(`Calling API - Action: ${action}, Message: "${message.substring(0, 50)}..."`);
      
      // Add timeout to prevent hanging requests (30 seconds)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      
      const res = await fetch('/api/virtual-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, theme, message, history: currentHistory, difficulty }),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`API Error (${res.status}):`, errorText);
        throw new Error(`API Error: ${res.status}`);
      }
      
      const data: AIResponse = await res.json();
      console.log('API Response received:', data);
      
      // Validate response has expected structure
      if (!data || (action !== 'SUMMARIZE' && !data.spoken_response)) {
        console.error('Invalid API response structure:', data);
        throw new Error('Invalid response from AI');
      }
      
      setResponse(data);
      
      // If action is SUMMARIZE, switch to SUMMARY view
      if (action === 'SUMMARIZE') {
        setView('SUMMARY');
        return; // Don't speak or add to history for summary
      }
      
      // Add model response to history (only for CHAT/START)
      if (data.spoken_response) {
        setHistory(prev => [...prev, { role: 'model', text: data.spoken_response }]);
      }

      // Speak (only for CHAT/START)
      if (synthRef.current && data.spoken_response) {
        const utterance = new SpeechSynthesisUtterance(data.spoken_response);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.onstart = () => {
          setIsSpeaking(true);
          setStatusText("Quicky is speaking...");
        };
        utterance.onend = () => {
          setIsSpeaking(false);
          // Check if we've reached MAX_TURNS and should trigger summary
          if (turnCountRef.current >= MAX_TURNS) {
            setStatusText("Session Complete!");
            // Automatically trigger summary after AI finishes speaking on the last turn
            setTimeout(() => {
              finishSession();
            }, 1000); // Small delay so user sees "Session Complete!" message
          } else {
            setStatusText("Your turn!");
          }
        };
        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
          setIsSpeaking(false);
          setStatusText("Speech error. Please read the response above.");
        };
        
        try {
          synthRef.current.speak(utterance);
        } catch (speechError) {
          console.error('Failed to start speech:', speechError);
          setIsSpeaking(false);
          setStatusText("Your turn! (Speech unavailable)");
        }
      } else {
        // If no speech synthesis or no spoken_response
        // Still need to update status and check for auto-summary
        if (turnCountRef.current >= MAX_TURNS && action !== 'START') {
          setStatusText("Session Complete!");
          setTimeout(() => {
            finishSession();
          }, 1000);
        } else {
          // Important: Reset status for next turn even if speech didn't happen
          setStatusText("Your turn!");
        }
      }

    } catch (e: any) {
      console.error('API call failed:', e);
      
      // Handle different error types
      if (e.name === 'AbortError') {
        setStatusText("Request timed out. Please try again.");
      } else if (e.message?.includes('Failed to fetch')) {
        setStatusText("Network error. Check your connection.");
      } else {
        setStatusText("Connection error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const finishSession = async () => {
    // Only trigger if we are not already summarizing or loading
    if (loading || view === 'SUMMARY') return; 
    
    console.log("finishSession called - calling SUMMARIZE API");
    // Use callAPI which will handle view switching automatically
    await callAPI('SUMMARIZE', selectedTheme, '', historyRef.current);
  };

  const startListening = () => {
    console.log('startListening called', {
      hasRecognition: !!recognitionRef.current,
      isListening,
      loading,
      isSpeaking,
      turnCount: turnCountRef.current
    });
    
    setIsSleeping(false); // Wake up when user starts listening
    
    if (!recognitionRef.current) {
      console.error('Speech recognition not initialized');
      setStatusText("Microphone not available. Please check browser permissions.");
      return;
    }
    
    if (isListening) {
      console.log('Already listening, ignoring...');
      return;
    }
    
    if (loading) {
      console.log('System is loading, please wait...');
      setStatusText("Please wait, AI is thinking...");
      return;
    }
    
    if (isSpeaking) {
      console.log('AI is speaking, please wait...');
      setStatusText("Please wait for Quicky to finish speaking...");
      return;
    }
    
    try {
      console.log('Starting speech recognition...');
      recognitionRef.current.start();
    } catch(e: any) {
      console.error('Failed to start speech recognition:', e);
      if (e.message?.includes('already started')) {
        console.log('Recognition already started, stopping and restarting...');
        recognitionRef.current.stop();
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch (retryError) {
            console.error('Retry failed:', retryError);
            setStatusText("Microphone error. Please refresh the page.");
          }
        }, 100);
      } else {
        setStatusText("Microphone error. Please check permissions.");
      }
    }
  };

  const stopListening = () => {
    console.log('stopListening called', { isListening });
    if (recognitionRef.current && isListening) {
      try {
        // Set flag to indicate user manually stopped (not auto-detected silence)
        userStoppedManually.current = true;
        recognitionRef.current.stop();
        console.log('Speech recognition stopped by user');
      } catch (e) {
        console.error('Error stopping recognition:', e);
      }
    }
  };

  // Toggle microphone on/off with single click
  const toggleMicrophone = () => {
    console.log('toggleMicrophone called', { isListening });
    
    if (isListening) {
      // Currently listening, so stop
      stopListening();
    } else {
      // Not listening, so start
      startListening();
    }
  };

  const resetApp = () => {
    setView('SELECTION');
    const shuffled = [...ALL_THEMES].sort(() => 0.5 - Math.random());
    setThemes(shuffled.slice(0, 3));
    setSelectedTheme("");
    setResponse(null);
    setHistory([]);
    setTurnCount(0);
    turnCountRef.current = 0; // Reset ref
    setIsSleeping(false);
  };

  // Generate Word Document Report
  const generateReport = async () => {
    if (!response || !history.length) {
      alert('No report data available.');
      return;
    }

    try {
      const doc = new Document({
        sections: [
          {
            children: [
              // Title
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'English Session Report - QuickTutor',
                    bold: true,
                    size: 32, // Large font
                  }),
                ],
                spacing: { after: 400 },
              }),
              
              // Date
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Date: ${new Date().toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}`,
                    size: 24,
                  }),
                ],
                spacing: { after: 300 },
              }),

              // Score/Stars
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Score: ${response.stars || 0} out of 5 stars`,
                    bold: true,
                    size: 24,
                  }),
                ],
                spacing: { after: 200 },
              }),

              // Badge (if available)
              ...(response.badge ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Badge: ${response.badge}`,
                      size: 24,
                    }),
                  ],
                  spacing: { after: 300 },
                }),
              ] : []),

              // Summary
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Summary:',
                    bold: true,
                    size: 24,
                  }),
                ],
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: response.summary || 'No summary available.',
                    size: 22,
                  }),
                ],
                spacing: { after: 400 },
              }),

              // Chat Transcript Header
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Chat Transcript:',
                    bold: true,
                    size: 24,
                  }),
                ],
                spacing: { after: 200 },
              }),

              // Chat History
              ...history.map((item) => 
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${item.role === 'user' ? 'You' : 'Quicky'}: `,
                      bold: true,
                      size: 22,
                    }),
                    new TextRun({
                      text: item.text,
                      size: 22,
                    }),
                  ],
                  spacing: { after: 150 },
                })
              ),
            ],
          },
        ],
      });

      // Generate and download the document
      const blob = await Packer.toBlob(doc);
      saveAs(blob, 'QuickTutor_Report.docx');
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-indigo-50 p-6 flex flex-col items-center font-sans">
      {view === 'SELECTION' && (
        <div className="flex flex-col items-center justify-center min-h-[80vh] w-full max-w-4xl">
          <h1 className="text-4xl font-extrabold text-indigo-900 mb-2 text-center">Welcome to Quicky! 🤖</h1>
          <p className="text-xl text-indigo-600 mb-6 text-center">Pick a topic to start speaking English.</p>
          
          {/* Difficulty Selector */}
          <div className="mb-8 w-full max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-2 text-center">Select Difficulty Level</label>
            <div className="flex gap-2 justify-center">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                    difficulty === level
                      ? 'bg-indigo-600 text-white shadow-lg scale-105'
                      : 'bg-white text-indigo-600 border-2 border-indigo-200 hover:border-indigo-400'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            {themes.map((theme, idx) => (
              <button
                key={idx}
                onClick={() => startTheme(theme)}
                className="bg-white p-8 rounded-3xl shadow-lg border-b-8 border-indigo-100 active:border-b-0 active:translate-y-2 hover:scale-105 transition-all flex flex-col items-center gap-6 group h-full justify-center"
              >
                <div className="text-6xl group-hover:animate-bounce">
                  {idx === 0 ? '🐯' : idx === 1 ? '🏙️' : '🍜'}
                </div>
                <h3 className="text-xl font-bold text-gray-800 text-center leading-tight">{theme}</h3>
                <span className="text-sm text-indigo-500 font-bold uppercase tracking-wider">Start Chat →</span>
              </button>
            ))}
          </div>
          
          <button 
             onClick={() => {
               const shuffled = [...ALL_THEMES].sort(() => 0.5 - Math.random());
               setThemes(shuffled.slice(0, 3));
             }}
             className="mt-12 text-indigo-400 hover:text-indigo-600 text-sm font-semibold"
          >
            🔄 Shuffle Topics
          </button>
        </div>
      )}

      {view === 'SUMMARY' && <SummaryView 
        loading={loading} 
        response={response} 
        selectedTheme={selectedTheme}
        history={history}
        generateReport={generateReport}
        resetApp={resetApp}
      />}

      {view === 'CHAT' && (
        <div className="w-full max-w-5xl flex flex-col pb-32">
          {/* Chat Header */}
          <div className="flex justify-between items-center mb-6 px-2">
            <button onClick={resetApp} className="flex items-center text-indigo-400 hover:text-indigo-600 font-bold text-sm transition-colors">
              <span className="mr-1">←</span> EXIT
            </button>
            <div className="flex flex-col items-center">
              <h2 className="font-bold text-indigo-900 text-lg truncate max-w-[200px] md:max-w-md">{selectedTheme}</h2>
              <div className="text-sm font-bold text-indigo-600 mt-1 mb-1">
                Turn {turnCount}/{MAX_TURNS}
              </div>
              <div className="flex gap-1">
                 {Array.from({ length: MAX_TURNS }).map((_, i) => (
                   <div key={i} className={`h-2 w-6 rounded-full transition-colors ${i < turnCount ? 'bg-green-400' : 'bg-gray-200'}`}></div>
                 ))}
              </div>
            </div>
            <div className="w-12"></div> {/* Spacer */}
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-start flex-grow">
            
            {/* Left: Avatar */}
            <div className="w-full lg:w-5/12 flex flex-col items-center">
              {/* Square Avatar */}
              <div className="relative w-full max-w-[320px] aspect-square mb-6 transition-transform duration-300 hover:scale-105">
                <div className={`absolute inset-0 bg-blue-400 rounded-3xl blur-2xl opacity-20 ${isSpeaking ? 'animate-pulse' : ''}`}></div>
                <div className={`relative w-full h-full bg-white rounded-3xl shadow-2xl border-[6px] border-white overflow-hidden flex items-center justify-center transition-all ${
                  isListening ? 'ring-8 ring-red-100 border-red-50' : ''
                }`}>
                   <Image
                    src={
                      isSpeaking 
                        ? '/tutor-talking.gif' 
                        : isSleeping 
                        ? '/tutor-sleeping.png.gif' 
                        : '/tutor-idle.png'
                    }
                    alt="Quicky"
                    fill
                    className="object-contain"
                    priority
                    unoptimized={true}
                  />
                </div>
              </div>

              {/* Speech Bubble */}
              <div className="w-full bg-white rounded-3xl p-6 shadow-lg border border-indigo-50 relative min-h-[120px] transition-all">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-white rotate-45 border-t border-l border-indigo-50"></div>
                {response?.correction && (
                   <div className="mb-3 p-3 bg-yellow-50 rounded-xl text-yellow-800 text-sm font-bold border border-yellow-100 flex items-start gap-2 animate-fade-in-down">
                     <span className="text-lg">🛠️</span> 
                     <span>{response.correction}</span>
                   </div>
                )}
                <p className="text-xl text-gray-800 leading-relaxed font-medium">
                  {response?.spoken_response || (loading ? "Thinking..." : "Ready when you are!")}
                </p>
              </div>
            </div>

            {/* Right: Helper Panel */}
            <div className="w-full lg:w-7/12 flex flex-col gap-6 h-full">
              
              {/* Vocabulary */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-indigo-50">
                <h3 className="text-indigo-900 font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                  ✨ New Words
                </h3>
                <div className="flex flex-wrap gap-3">
                  {response?.vocabulary && response.vocabulary.length > 0 ? (
                    response.vocabulary.map((word, idx) => (
                      <span key={idx} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-lg font-bold border border-indigo-100 shadow-sm hover:scale-105 transition-transform cursor-default">
                        {word}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-400 text-base italic pl-2">Listen to Quicky for new words...</p>
                  )}
                </div>
              </div>

              {/* Hints */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-indigo-50 flex-grow">
                <h3 className="text-indigo-900 font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                  💡 SENTENCE STARTERS (Try saying...)
                </h3>
                <div className="flex flex-col gap-3">
                  {response?.hints && response.hints.length > 0 ? (
                    response.hints.map((hint, idx) => (
                      <div
                        key={idx}
                        className="text-left px-6 py-4 bg-gray-50 rounded-2xl text-gray-700 border border-gray-100 cursor-default opacity-90"
                      >
                        <span className="font-bold text-lg block">{hint}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-base italic pl-2">Hints will appear here!</p>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Mic Button - Always visible */}
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[9999] flex flex-col items-center gap-3">
             {(statusText || turnCount >= MAX_TURNS) && (
              <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm ${
                turnCount >= MAX_TURNS ? 'bg-yellow-500 text-white' :
                isListening ? 'bg-red-500 text-white' : 'bg-white text-indigo-400'
              }`}>
                {turnCount >= MAX_TURNS ? 'Session Complete!' : statusText}
              </div>
            )}
            
            <button
              onClick={toggleMicrophone}
              disabled={loading || isSpeaking || turnCount >= MAX_TURNS}
              title={isListening ? "Click to stop recording" : "Click to start recording"}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all transform active:scale-90 ${
                turnCount >= MAX_TURNS ? 'bg-gray-400 cursor-not-allowed opacity-50' :
                loading ? 'bg-indigo-400 cursor-wait scale-95 opacity-75' :
                isListening ? 'bg-red-500 ring-8 ring-red-200 scale-110 animate-pulse' : 
                'bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 hover:scale-105'
              }`}
              style={{ display: 'flex' }}
            >
              {loading ? (
                 <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : isListening ? (
                // Stop icon when listening
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-white">
                  <path fillRule="evenodd" d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z" clipRule="evenodd" />
                </svg>
              ) : (
                // Microphone icon when ready
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-white">
                  <path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" />
                  <path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 6.709v2.291h3a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5h3v-2.291a6.751 6.751 0 0 1-6-6.709v-1.5A.75.75 0 0 1 6 10.5Z" />
                </svg>
              )}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

// --- Summary View Component with Chat History ---
interface SummaryViewProps {
  loading: boolean;
  response: AIResponse | null;
  selectedTheme: string;
  history: ChatHistoryItem[];
  generateReport: () => void;
  resetApp: () => void;
}

function SummaryView({ loading, response, selectedTheme, history, generateReport, resetApp }: SummaryViewProps) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full px-4">
      <div className="bg-white max-w-4xl w-full rounded-3xl shadow-2xl p-8 border-4 border-indigo-50">
        <div className="flex flex-col items-center mb-8">
          <div className="text-7xl mb-4 animate-bounce">🌟</div>
          <h2 className="text-3xl font-bold text-indigo-900">Session Complete!</h2>
          <p className="text-indigo-500 font-medium mt-2">
            You finished your chat about <span className="font-bold text-indigo-700">{selectedTheme}</span>
          </p>
        </div>

        {/* Session Summary Card */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 mb-6 border border-blue-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-blue-400"></div>
          <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2">
            <span>📝</span> Your Performance
          </h3>
          {loading ? (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-blue-400 font-medium animate-pulse">Quicky is analyzing your session...</p>
            </div>
          ) : (
            <>
              {/* Stars and Badge */}
              {response?.stars && (
                <div className="flex flex-col items-center mb-6 gap-3">
                  <div className="flex gap-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className={`text-4xl ${i < (response.stars || 0) ? 'text-yellow-400' : 'text-gray-300'}`}>
                        ⭐
                      </span>
                    ))}
                  </div>
                  {response?.badge && (
                    <div className="px-6 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold text-lg border-2 border-indigo-300 shadow-md">
                      🏆 {response.badge}
                    </div>
                  )}
                </div>
              )}
              <p className="text-gray-700 leading-relaxed text-lg">
                {response?.summary || "Great job completing this session!"}
              </p>
            </>
          )}
        </div>

        {/* View Conversation Button */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full py-4 mb-6 bg-purple-600 text-white rounded-2xl font-bold text-xl hover:bg-purple-700 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
        >
          <span>{showHistory ? '📕' : '📖'}</span>
          {showHistory ? 'Hide Conversation' : 'View Conversation'}
        </button>

        {/* Chat History Panel - Only visible when showHistory is true */}
        {showHistory && (
          <div className="bg-gray-50 rounded-2xl p-6 mb-6 border border-gray-200 max-h-[500px] overflow-y-auto">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 sticky top-0 bg-gray-50 pb-2">
              <span>💬</span> Full Conversation History
            </h3>
            
            {history.length === 0 ? (
              <p className="text-gray-500 italic text-center py-8">No conversation recorded</p>
            ) : (
              <div className="space-y-4">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl ${
                      item.role === 'user'
                        ? 'bg-blue-100 border border-blue-200 ml-8'
                        : 'bg-white border border-gray-300 mr-8'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">
                        {item.role === 'user' ? '👤' : '🤖'}
                      </span>
                      <span className="font-bold text-sm uppercase tracking-wider text-gray-600">
                        {item.role === 'user' ? 'You' : 'Quicky'}
                      </span>
                      <span className="text-xs text-gray-400">
                        Turn {Math.floor(idx / 2) + 1}
                      </span>
                    </div>
                    <p className="text-gray-800 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Temporary Data Notice */}
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-sm text-amber-800 flex items-start gap-2">
                <span className="text-lg">⚠️</span>
                <span>
                  <strong>Temporary Data:</strong> This conversation history is stored only in your browser's memory. 
                  It will be lost when you refresh the page or navigate away. Download the report to keep a permanent record.
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={generateReport}
            className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-bold text-xl hover:bg-green-700 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
          >
            📄 Download Report
          </button>
          <button
            onClick={resetApp}
            className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            🔄 Start New Session
          </button>
        </div>
      </div>
    </div>
  );
}

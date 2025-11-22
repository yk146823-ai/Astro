
import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender, GameData } from '../types';
import { startChat, sendMessage } from '../services/geminiService';
import CombatGame from './CombatGame';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentGameState, setCurrentGameState] = useState<GameData | null>(null);
  const [showCombat, setShowCombat] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Start game on mount
  useEffect(() => {
    const initGame = async () => {
      setIsLoading(true);
      const initialGameData = await startChat();
      handleGameResponse(initialGameData);
      setIsLoading(false);
    };
    initGame();
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleGameResponse = (data: GameData) => {
    setCurrentGameState(data);
    const newMessage: Message = {
      id: Date.now().toString(),
      text: data.story,
      sender: Sender.Bot,
      timestamp: Date.now(),
      gameData: data
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      text: text,
      sender: Sender.User,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    
    setIsLoading(true);
    const responseData = await sendMessage(text);
    handleGameResponse(responseData);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputValue);
      setInputValue('');
    }
  };

  const handleCombatClose = async (score: number) => {
    setShowCombat(false);
    // Report combat results to Gemini
    handleSend(`[SYSTEM REPORT] Combat Simulation finished. Score: ${score}. Enemies neutralized.`);
  };

  const getAstroIcon = (mood?: string) => {
    switch(mood) {
        case 'happy': return '😸';
        case 'excited': return '🤩';
        case 'sad': return '😿';
        case 'scared': return '🙀';
        case 'heroic': return '😎';
        case 'confused': return '🤖';
        default: return '🤖';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#050510] relative overflow-hidden font-sans">
      
      {/* COMBAT GAME OVERLAY */}
      {showCombat && (
        <CombatGame onClose={handleCombatClose} />
      )}

      {/* Background Animation Layer */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      {/* HUD HEADER */}
      <div className="z-30 flex flex-col md:flex-row items-start md:items-center justify-between px-4 md:px-6 py-4 border-b border-white/10 glass-panel bg-[#0a0a1a]/80 backdrop-blur-md">
        
        {/* Astro Status */}
        <div className="flex items-center gap-4 mb-2 md:mb-0">
          <div className={`
            w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-lg border-2 
            ${currentGameState?.astroMood === 'scared' ? 'bg-red-900/50 border-red-500 animate-pulse' : 'bg-blue-600 border-white'}
          `}>
             {getAstroIcon(currentGameState?.astroMood)}
          </div>
          <div>
            <h2 className="font-tech text-white text-lg tracking-wide leading-none mb-1">ASTRO BOT</h2>
            <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-400' : 'bg-green-400'} animate-pulse`}></div>
               <span className="text-xs text-blue-200 font-mono uppercase">
                 Mood: {currentGameState?.astroMood || 'BOOTING...'}
               </span>
            </div>
          </div>
        </div>

        {/* Location & Inventory */}
        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 text-blue-300 bg-blue-900/30 px-3 py-1 rounded-full border border-blue-500/30">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span className="font-mono text-sm font-bold truncate max-w-[200px]">
                    {currentGameState?.location || 'Unknown Sector'}
                </span>
            </div>
            
            {currentGameState?.inventory && currentGameState.inventory.length > 0 && (
                <div className="flex gap-2">
                    {currentGameState.inventory.map((item, idx) => (
                        <span key={idx} className="text-xs bg-purple-900/50 text-purple-200 border border-purple-500/30 px-2 py-0.5 rounded font-mono">
                            🧩 {item}
                        </span>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* MAIN GAME AREA */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 z-20 scroll-smooth"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex w-full ${msg.sender === Sender.User ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`
              max-w-[90%] md:max-w-[75%] animate-in fade-in slide-in-from-bottom-2 duration-300
              ${msg.sender === Sender.User ? 'text-right' : 'text-left'}
            `}>
              <div className={`
                inline-block p-4 md:p-6 rounded-2xl text-base md:text-lg leading-relaxed shadow-2xl backdrop-blur-sm
                ${msg.sender === Sender.User 
                  ? 'bg-gradient-to-br from-white to-gray-200 text-blue-900 rounded-br-none' 
                  : 'bg-[#003791]/90 text-white rounded-bl-none border border-blue-400/30'}
              `}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
              </div>
              <div className="text-[10px] text-white/30 mt-1 font-mono uppercase px-1">
                  {msg.sender === Sender.User ? 'Navigator' : 'Astro Bot System'} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start w-full animate-pulse">
             <div className="bg-[#003791]/50 p-4 rounded-2xl rounded-bl-none border border-blue-400/20 flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></div>
                <span className="text-xs font-mono text-blue-200">PROCESSING...</span>
             </div>
          </div>
        )}
        
        {/* Spacer */}
        <div className="h-48"></div>
      </div>

      {/* INTERACTION DECK */}
      <div className="absolute bottom-0 left-0 w-full z-40 bg-gradient-to-t from-[#050510] via-[#050510] to-transparent pb-4 pt-12 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
            
            {/* Action Buttons */}
            {!isLoading && (
                <div className="flex flex-wrap justify-center gap-3 mb-4">
                    {/* COMBAT TOGGLE BUTTON */}
                    <button
                        onClick={() => setShowCombat(true)}
                        className="
                            bg-red-600 hover:bg-red-500 hover:scale-105 active:scale-95
                            border border-red-400 text-white
                            px-6 py-3 rounded-xl font-tech tracking-wide text-sm md:text-base
                            transition-all duration-200 shadow-[0_0_15px_rgba(220,38,38,0.5)]
                            flex items-center gap-2
                        "
                    >
                        <span className="text-xl">⚔️</span> BATTLE MODE
                    </button>

                    {/* Story Options */}
                    {currentGameState?.options?.map((option, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSend(option)}
                            className="
                                bg-blue-600/20 hover:bg-blue-500 hover:scale-105 active:scale-95
                                border border-blue-500 text-blue-100 
                                px-6 py-3 rounded-xl font-tech tracking-wide text-sm md:text-base
                                transition-all duration-200 shadow-[0_0_15px_rgba(37,99,235,0.2)]
                                flex items-center gap-2
                            "
                        >
                            <span className="text-yellow-400">▶</span> {option}
                        </button>
                    ))}
                </div>
            )}

            {/* Custom Input */}
            <div className="relative group">
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full transition-opacity group-hover:opacity-100 opacity-50"></div>
                <div className="relative bg-[#0a0a1a]/90 rounded-full p-1.5 flex items-center gap-2 shadow-2xl border border-white/10 focus-within:border-blue-500/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    </div>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={isLoading ? "Astro is thinking..." : "Type a custom command..."}
                        disabled={isLoading}
                        className="flex-1 bg-transparent border-none outline-none text-white px-2 py-2 placeholder-gray-500 font-medium"
                    />
                    <button 
                        onClick={() => { handleSend(inputValue); setInputValue(''); }}
                        disabled={isLoading || !inputValue.trim()}
                        className={`
                            w-10 h-10 rounded-full flex items-center justify-center transition-all
                            ${!inputValue.trim() || isLoading 
                            ? 'bg-gray-800 text-gray-500' 
                            : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg'}
                        `}
                    >
                        <svg className="w-5 h-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </div>
            </div>
            
            <div className="text-center text-[10px] text-gray-600 font-mono uppercase tracking-widest">
                Powered by Gemini 2.5 • Dual Sense Navigation Online
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;

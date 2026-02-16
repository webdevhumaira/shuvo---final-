
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, RefreshCw, Sparkles, History, MessageSquare, Plus, Trash2, X, Calendar, Activity } from 'lucide-react';
import { ChatMessage, PatientProfile } from '../types';
import { sendMessageToAI } from '../services/aiService';
import { CURRENT_USER } from '../constants';

interface SymptomChatProps {
  initialQuery?: string;
  patientProfile: PatientProfile;
  reanalysisTrigger?: number;
  userAvatar?: string;
}

interface ChatSession {
  id: string;
  date: number;
  preview: string;
  messages: ChatMessage[];
}

export const SymptomChat: React.FC<SymptomChatProps> = ({ initialQuery, patientProfile, reanalysisTrigger, userAvatar }) => {
  const DEFAULT_MESSAGE: ChatMessage = { 
    id: 'default-1', 
    sender: 'bot', 
    text: "Hello! I am HealthGuard AI.\n\nPlease describe your symptoms in detail. Based on your condition, I can provide guidance on appropriate over-the-counter medications or connect you with the right specialist from our extensive network.\n\n(আপনার সমস্যা বিস্তারিত বলুন। আমি আপনাকে সঠিক বিশেষজ্ঞ ডাক্তারের পরামর্শ দেব।)" 
  };

  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // History State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [sessionId, setSessionId] = useState<string>(Date.now().toString());
  const [showHistory, setShowHistory] = useState(false);
  
  const hasProcessedInitialQuery = useRef(false);
  const prevReanalysisTrigger = useRef(reanalysisTrigger);

  // Load history from local storage
  useEffect(() => {
      try {
          const stored = localStorage.getItem('healthguard_chat_history');
          if (stored) {
              const parsed = JSON.parse(stored);
              setSessions(parsed);
          }
      } catch (e) {
          console.error("Failed to load chat history", e);
      }
  }, []);

  // Save session whenever messages update
  useEffect(() => {
      if (messages.length > 1 || (messages.length === 1 && messages[0].text !== DEFAULT_MESSAGE.text)) {
          const userMsg = messages.find(m => m.sender === 'user');
          const previewText = userMsg ? userMsg.text : "New Conversation";
          
          const updatedSession: ChatSession = {
              id: sessionId,
              date: Date.now(), // Update timestamp on active use
              preview: previewText.length > 60 ? previewText.substring(0, 60) + '...' : previewText,
              messages: messages
          };

          setSessions(prev => {
              const filtered = prev.filter(s => s.id !== sessionId);
              const newSessions = [updatedSession, ...filtered];
              localStorage.setItem('healthguard_chat_history', JSON.stringify(newSessions));
              return newSessions;
          });
      }
  }, [messages, sessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  const makeAIResponse = async (text: string) => {
    setIsTyping(true);
    try {
        const responseText = await sendMessageToAI(text, patientProfile, messages);
        const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'bot', text: responseText };
        setMessages(prev => [...prev, botMsg]);
    } catch (error) {
        const errorMsg: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'bot', text: "I'm having trouble connecting to my network right now. Please check your connection and try again in a moment." };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsTyping(false);
    }
  };
  
  useEffect(() => {
    if (initialQuery && !hasProcessedInitialQuery.current) {
      hasProcessedInitialQuery.current = true;
      const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: initialQuery };
      setMessages(prev => [...prev, userMsg]);
      makeAIResponse(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (reanalysisTrigger !== undefined && reanalysisTrigger > (prevReanalysisTrigger.current ?? -1)) {
        if (reanalysisTrigger > 0) {
            const systemMessage: ChatMessage = {
                id: `system-${Date.now()}`,
                sender: 'bot',
                text: "Updating analysis based on your new profile information..."
            };
            setMessages(prev => [...prev, systemMessage]);
            makeAIResponse("My profile has been updated. Please provide a new, complete health analysis based on my latest information.");
        }
    }
    prevReanalysisTrigger.current = reanalysisTrigger;
  }, [reanalysisTrigger]);


  const handleSendMessage = () => {
    const trimmedInput = inputText.trim();
    if (!trimmedInput) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: trimmedInput };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    makeAIResponse(trimmedInput);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
    }
  };
  
  const startNewChat = () => {
      const newId = Date.now().toString();
      setSessionId(newId);
      setMessages([DEFAULT_MESSAGE]);
      setShowHistory(false);
      hasProcessedInitialQuery.current = false;
  };

  const loadSession = (session: ChatSession) => {
      setSessionId(session.id);
      setMessages(session.messages);
      setShowHistory(false);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      const updatedSessions = sessions.filter(s => s.id !== id);
      setSessions(updatedSessions);
      localStorage.setItem('healthguard_chat_history', JSON.stringify(updatedSessions));
      if (id === sessionId) {
          startNewChat();
      }
  };

  const formatDate = (timestamp: number) => {
      return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex flex-col h-[85dvh] lg:h-[calc(100dvh-180px)] min-h-[400px] glass-panel rounded-[2.5rem] shadow-liquid overflow-hidden border-white/50 dark:border-white/10 transform-gpu transition-all relative z-10 mb-24 lg:mb-0">
        
        {/* History Sidebar Overlay */}
        <div className={`absolute inset-y-0 left-0 w-72 bg-white/90 dark:bg-slate-900/95 backdrop-blur-xl z-30 transform transition-transform duration-300 border-r border-white/20 dark:border-white/10 flex flex-col ${showHistory ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex justify-between items-center">
                <h3 className="font-bold text-lg dark:text-white flex items-center"><History className="w-5 h-5 mr-2" /> History</h3>
                <button onClick={() => setShowHistory(false)} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/20 rounded-full transition-colors dark:text-white">
                    <X className="w-5 h-5" />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {sessions.length === 0 ? (
                    <div className="text-center py-10 px-4 text-slate-500">
                        <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No past conversations</p>
                    </div>
                ) : (
                    sessions.map((session) => (
                        <div 
                            key={session.id} 
                            onClick={() => loadSession(session)}
                            className={`p-3 rounded-xl cursor-pointer transition-all group relative border ${session.id === sessionId ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800' : 'hover:bg-slate-100 dark:hover:bg-white/5 border-transparent'}`}
                        >
                            <p className="text-xs font-bold text-slate-400 mb-1 flex items-center">
                                <Calendar className="w-3 h-3 mr-1" /> {formatDate(session.date)}
                            </p>
                            <p className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-2 pr-6">{session.preview}</p>
                            <button 
                                onClick={(e) => deleteSession(e, session.id)}
                                className="absolute top-3 right-2 p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-white/10">
                <button 
                    onClick={startNewChat}
                    className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold flex items-center justify-center transition-all shadow-lg"
                >
                    <Plus className="w-4 h-4 mr-2" /> New Chat
                </button>
            </div>
        </div>

        {/* Chat Header */}
        <div className="bg-white/40 dark:bg-black/20 backdrop-blur-xl border-b border-white/30 dark:border-white/10 flex-shrink-0 relative z-20">
          <div className="p-6 flex justify-between items-center">
            <div className="flex items-center space-x-4">
                <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className="lg:hidden mr-2 p-2 rounded-xl bg-white/40 dark:bg-white/10 text-slate-700 dark:text-white"
                >
                    <History className="w-5 h-5" />
                </button>
                <div className="bg-gradient-to-tr from-primary-600 to-purple-600 p-2.5 rounded-2xl shadow-lg shadow-primary-600/30 ring-1 ring-white/40">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white leading-tight font-heading tracking-tight text-lg">HealthGuard AI</h3>
                    <p className="text-[10px] font-extrabold text-primary-700 dark:text-white tracking-widest uppercase mt-0.5">Exceptional AI Engine</p>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className="hidden lg:flex items-center gap-2 text-slate-600 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors bg-white/40 dark:bg-white/5 px-4 py-2.5 rounded-full hover:bg-white dark:hover:bg-white/20 border border-white/30 dark:border-white/10 font-bold text-sm"
                >
                    <History className="w-4 h-4" /> History
                </button>
                <button 
                    onClick={startNewChat}
                    className="text-slate-500 dark:text-white hover:text-primary-600 dark:hover:text-white transition-colors bg-white/40 dark:bg-white/5 p-2.5 rounded-full hover:bg-white dark:hover:bg-white/20 border border-white/30 dark:border-white/10"
                    title="New Chat"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white/20 dark:bg-black/10 scroll-smooth relative" onClick={() => showHistory && setShowHistory(false)}>
            {messages.map((msg) => (
                <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender === 'bot' && (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white to-slate-100 dark:from-slate-800 dark:to-black flex items-center justify-center flex-shrink-0 border border-white/60 dark:border-white/10 shadow-md">
                            <Bot className="w-6 h-6 text-primary-600 dark:text-white" />
                        </div>
                    )}
                    
                    <div className={`max-w-[85%] p-5 rounded-[1.5rem] text-sm whitespace-pre-wrap leading-relaxed shadow-sm backdrop-blur-xl border ${
                        msg.sender === 'user' 
                            ? 'bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-br-none border-transparent shadow-primary-500/30 font-medium' 
                            : 'bg-white/60 dark:bg-white/5 border-white/50 dark:border-white/10 text-slate-800 dark:text-white rounded-bl-none font-semibold'
                    }`}>
                        {msg.text}
                    </div>

                    {msg.sender === 'user' && (
                        // Standardized App Logo for User Avatar
                        <div className="w-10 h-10 rounded-full flex-shrink-0 bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center border-2 border-white/80 shadow-md">
                            <Activity className="w-5 h-5 text-white" />
                        </div>
                    )}
                </div>
            ))}
            
            {isTyping && (
                <div className="flex items-end justify-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white to-slate-100 dark:from-slate-800 dark:to-black flex items-center justify-center flex-shrink-0 border border-white/60 dark:border-white/10 shadow-md">
                        <Bot className="w-6 h-6 text-primary-600 dark:text-white" />
                    </div>
                    <div className="bg-white/60 dark:bg-white/5 border border-white/50 dark:border-white/10 p-5 rounded-[1.5rem] rounded-bl-none shadow-sm backdrop-blur-xl">
                        <div className="flex space-x-1.5">
                            <div className="w-2.5 h-2.5 bg-slate-400 dark:bg-white rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                            <div className="w-2.5 h-2.5 bg-slate-400 dark:bg-white rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                            <div className="w-2.5 h-2.5 bg-slate-400 dark:bg-white rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-5 bg-white/50 dark:bg-black/20 border-t border-white/30 dark:border-white/10 backdrop-blur-2xl flex-shrink-0 z-20">
            <div className="flex items-center space-x-3">
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe your symptoms..."
                    disabled={isTyping}
                    className="flex-1 glass-input rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary-500/30 outline-none text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 transition-all font-bold shadow-inner text-sm disabled:opacity-70"
                />
                <button 
                    onClick={handleSendMessage}
                    disabled={!inputText.trim() || isTyping}
                    className="bg-primary-600 text-white p-3.5 rounded-2xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-600/30 hover:scale-105"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>
    </div>
  );
}

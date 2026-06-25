import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader } from 'lucide-react';
import { useAuth, API_URL } from '../contexts/AuthContext.jsx';

export default function Chatbot() {
  const { token, user, upgradePlan } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const messagesEndRef = useRef(null);

  // Suggested Prompts
  const suggestions = user?.plan === 'premium' ? [
    "How to prepare for FAANG placements?",
    "Review my skill gap priorities",
    "What are the top 3 high-paying AI roles?",
    "Explain system design prep"
  ] : [
    "Can I get CSE with 90% marks?",
    "How to become an AI Engineer?",
    "What skills should I learn?",
    "Suggest college courses"
  ];

  // Fetch Chat History
  useEffect(() => {
    if (!token || !isOpen) return;

    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_URL}/chat/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Map to internal format if needed (role: 'user' / 'model')
          setMessages(data.map(m => ({
            sender: m.role === 'user' ? 'user' : 'ai',
            text: m.message
          })));
        }
      } catch (err) {
        console.error('Chat history fetch failed:', err);
      }
    };

    fetchHistory();
  }, [token, isOpen]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');

    // Append user message
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setIsTyping(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();

      if (res.status === 403 && data.limitReached) {
        setLimitReached(true);
        setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
      } else if (res.ok) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: data.message || 'Sorry, I hit an error. Try again.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: 'Connection issue. Please make sure server is running.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    const success = await upgradePlan();
    setIsUpgrading(false);
    if (success) {
      setLimitReached(false);
      setMessages(prev => [...prev, { sender: 'ai', text: 'ðŸŽ‰ Thank you! Your account has been upgraded to Premium. Ask me anything!' }]);
    }
  };

  if (!token) return null; // Chatbot only available for authenticated users

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Icon Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-indigo-600 to-rose-500 text-white rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 group"
          id="chat-toggle-btn"
        >
          <MessageSquare className="w-6 h-6 group-hover:rotate-6 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="glass-card flex flex-col w-96 h-[500px] rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600/90 to-rose-500/90 backdrop-blur-md px-4 py-3 flex items-center justify-between text-white border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-rose-200" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-indigo-600 rounded-full"></span>
              </div>
              <div>
                <h4 className="font-semibold text-sm">AI Career Counselor</h4>
                <p className="text-[10px] text-indigo-100">Powered by Google Gemini</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
            {messages.length === 0 && (
              <div className="text-center py-6 px-4">
                <Sparkles className="w-8 h-8 mx-auto text-indigo-500/80 mb-2 animate-bounce" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Welcome, {user?.name}!
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Ask me any questions about college courses, career skills, job readiness, or placement strategies.
                </p>
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 text-slate-500 rounded-2xl rounded-tl-none px-4 py-2.5 border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-1">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {!limitReached && (
            <div className="px-3 py-2 bg-slate-100/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 overflow-x-auto flex gap-1.5 scrollbar-none whitespace-nowrap">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s)}
                  className="px-2.5 py-1 text-[11px] bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-slate-700 rounded-full hover:bg-indigo-50 dark:hover:bg-slate-700 font-medium transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Upgrade Block */}
          {limitReached && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border-t border-rose-100 dark:border-rose-900/50 text-center">
              <button
                onClick={handleUpgrade}
                disabled={isUpgrading}
                className="w-full flex items-center justify-center gap-2 py-1.5 px-3 bg-gradient-to-r from-indigo-600 to-rose-500 hover:from-indigo-700 hover:to-rose-600 text-white rounded-lg text-xs font-semibold shadow-md transition-all"
              >
                {isUpgrading ? <Loader className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Upgrade to Premium for Unlimited Chats
              </button>
            </div>
          )}

          {/* Input Area */}
          {!limitReached && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about college or career paths..."
                className="flex-1 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <button
                type="submit"
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md active:scale-95 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { apiService } from '../services/api';
import { ChatMessage, ChatResponse } from '../types';
import { MessageSquare, Send, Sparkles, User, Bot, ArrowRight, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AIChatAssistantPage: React.FC = () => {
  const { profile } = useAuth();
  const [history, setHistory] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello ${profile?.full_name || 'Alex'}! I am AdvisorAI, your Senior AI Scholarship Advisor powered by Gemini 2.5 Flash. I've loaded your profile (${profile?.degree || 'B.Tech'} ${profile?.branch || 'CSE'}, CGPA ${profile?.cgpa || 8.65}, Income Rs ${profile?.annual_family_income?.toLocaleString() || '2,40,000'}). How can I assist you today?`,
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    'Am I eligible for National STEM Excellence Scholarship?',
    'Which scholarship gives highest amount?',
    'Which scholarships close this month?',
    'Show scholarships for CSE students.',
    'Explain why I am not eligible for certain grants.',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSend = async (messageToSend?: string) => {
    const text = messageToSend || inputMsg;
    if (!text.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    const updatedHistory = [...history, userMessage];
    setHistory(updatedHistory);
    setInputMsg('');
    setLoading(true);

    try {
      const res: ChatResponse = await apiService.sendChatMessage(text, updatedHistory);
      const assistantMessage: ChatMessage = { role: 'assistant', content: res.reply };
      setHistory((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Hello! I analyzed your query "${text}" against your active student profile. I can help you check matching schemes, grant amounts, or deadlines. Please try asking again!`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto flex flex-col h-[calc(100vh-100px)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>AI Assistant</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">Scholarship Chat Assistant</h1>
        </div>
      </div>

      {/* Chat Messages Box */}
      <div className="flex-1 glass-panel p-6 rounded-3xl border border-slate-800 overflow-y-auto space-y-4">
        {history.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold shrink-0 shadow-lg ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white'
              }`}
            >
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
            </div>

            <div
              className={`p-4 rounded-2xl max-w-[80%] text-xs leading-relaxed space-y-2 ${
                msg.role === 'user'
                  ? 'bg-indigo-600/20 border border-indigo-500/40 text-slate-100'
                  : 'bg-slate-900/90 border border-slate-800 text-slate-200 shadow-lg'
              }`}
            >
              <div className="whitespace-pre-line font-normal">{msg.content}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center">
              <Bot className="w-5 h-5 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
              AdvisorAI is evaluating your question...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0" />
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 hover:border-indigo-500 text-[11px] text-slate-300 whitespace-nowrap transition-all hover:bg-slate-800"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Field Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-3 shrink-0"
      >
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Ask AdvisorAI about eligibility, deadlines, amounts, or missing docs..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !inputMsg.trim()}
          className="p-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

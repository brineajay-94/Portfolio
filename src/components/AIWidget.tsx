import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, User, HelpCircle, Terminal, ClipboardCheck, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';

interface AIWidgetProps {
  currentUser: { name: string; role: string; email: string };
}

export default function AIWidget({ currentUser }: AIWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'ai-init',
      role: 'model',
      text: `Hello ${currentUser.name}! I am Ajay's Smart AI representative. I can assist you to automatically generate development proposals, estimate budgets, explain standard Flutter modules, or provide clean Dart code snippets. 

What can we build together today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const preBuiltTriggers = [
    { title: 'Draft Proposal', prompt: 'Draft a standard development proposal for a grocery delivery Flutter app.' },
    { title: 'Budget Estimate', prompt: 'Estimate the cost and timeframe for an on-demand taxi application in Kathmandu.' },
    { title: 'eSewa Integration', prompt: 'Show me a clean Dart snippet to verify custom eSewa payment signature hash in server api.' },
    { title: 'Explain supabase', prompt: 'Compare Firestore and Supabase for a dynamic stateful web dashboard.' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);
    setInputText('');

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatHistory: messages.concat(userMsg),
          message: textToSend,
        }),
      });

      if (!response.ok) {
        throw new Error('Server proxy error');
      }

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        role: 'model',
        text: data.text || 'Sorry, I returned empty information.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'model',
        text: 'I ran into issues connecting to my backend brain. Please ensure your Gemini API Key is active in Settings, or check your Node console logic.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="ai-widget-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Prompt suggestions panel (1 column on large, hidden/stacked on small) */}
      <div className="lg:col-span-1 flex flex-col gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-semibold text-white tracking-wide">Suggested Actions</h3>
              <p className="text-xs text-slate-400">Ready templates to prompt the AI</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {preBuiltTriggers.map((trigger, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(trigger.prompt)}
                className="w-full text-left p-3.5 rounded-xl bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-purple-500/30 text-xs text-slate-300 transition duration-200 group flex items-center justify-between"
              >
                <span>{trigger.title}</span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transform group-hover:translate-x-1 transition" />
              </button>
            ))}
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-700/50 text-xs text-slate-400 space-y-3">
          <div className="flex items-center gap-2 text-slate-300 font-semibold mb-1">
            <Terminal className="w-4 h-4 text-purple-400" />
            <span>Developer AI Capabilities</span>
          </div>
          <p>This Gemini assistant is contextualized to act as Ajay's developer proxy, providing high-fidelity tech-support, local pricing estimations, and structured proposals for potential clients.</p>
          <div className="pt-2 border-t border-slate-800 flex items-center gap-2 text-purple-300">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>
            <span>Running on gemini-3.5-flash</span>
          </div>
        </div>
      </div>

      {/* Primary chat window (2 columns) */}
      <div className="lg:col-span-2 flex flex-col h-[600px] glass-panel rounded-2xl overflow-hidden border border-slate-700/50 shadow-2xl">
        {/* Chat Header */}
        <div className="p-4 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg relative">
              <Bot className="w-6 h-6 animate-bounce" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-teal-500 border-2 border-slate-900 rounded-full"></span>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-white flex items-center gap-1.5">
                Ajay's AI Representative
                <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/20">Agent</span>
              </h3>
              <p className="text-[11px] text-teal-400">Available & responsive</p>
            </div>
          </div>
          <button
            onClick={() => setMessages([messages[0]])}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition text-xs flex items-center gap-1"
            title="Reset Conversation"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Chat Messages Log */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-950/20">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar indicator */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 shadow-md ${
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-700 text-purple-400'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message text card */}
              <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white rounded-tr-none shadow-indigo-900/10'
                  : 'bg-slate-900/90 border border-slate-800/80 text-slate-200 rounded-tl-none shadow-black/20'
              }`}>
                {/* Standard formatted rendering of markdown list blocks */}
                <div className="space-y-2 whitespace-pre-wrap">
                  {msg.text.split('\n').map((line, idx) => {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
                      return (
                        <div key={idx} className="flex items-start gap-2 pl-2">
                          <span className="text-purple-400 text-base mt-[-2px]">•</span>
                          <span>{trimmed.substring(1).trim()}</span>
                        </div>
                      );
                    }
                    if (trimmed.startsWith('1.') || trimmed.startsWith('2.') || trimmed.startsWith('3.')) {
                      return <div key={idx} className="pl-2 font-medium text-slate-300">{line}</div>;
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>
                <div className="mt-2 text-[9px] text-slate-500 text-right">{msg.timestamp}</div>
              </div>
            </div>
          ))}

          {/* Loading bubble animated */}
          {isTyping && (
            <div className="flex items-start gap-3 mr-auto max-w-[85%]">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-purple-400 shrink-0">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
              </div>
              <div className="p-3 bg-slate-900/90 border border-slate-800/80 text-slate-400 rounded-2xl rounded-tl-none text-xs flex items-center gap-2">
                <span>Engaging Gemini core logic...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="p-3 bg-slate-900/60 border-t border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask Ajay's AI for proposals, code snippets, custom estimations...`}
            className="flex-1 bg-slate-950 hover:bg-slate-950/80 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-xs border border-slate-800 focus:border-purple-500/50 outline-none transition duration-150"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white disabled:bg-slate-800 disabled:text-slate-600 transition duration-150 shadow-lg shrink-0 flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Note } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { Sidebar } from './Sidebar';

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Initialize notes from localStorage
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem('gemini_console_notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Check for wrapped object structure { timestamp, notes }
        if (parsed && Array.isArray(parsed.notes)) {
          return parsed.notes;
        }
      }
    } catch (error) {
      console.error('Failed to load notes from local storage:', error);
    }
    return [];
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Persist notes to localStorage whenever they change
  useEffect(() => {
    try {
      const cache = {
        timestamp: Date.now(),
        notes: notes
      };
      localStorage.setItem('gemini_console_notes', JSON.stringify(cache));
    } catch (error) {
      console.error('Failed to save notes to local storage:', error);
    }
  }, [notes]);

  // Calculate total tokens used in the session
  const totalUsage = messages.reduce((acc, msg) => {
    if (msg.tokenUsage) {
      return acc + msg.tokenUsage.totalTokens;
    }
    return acc;
  }, 0);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Pass previous messages as history (excluding the one we just added to state locally to avoid duplicating if we were to map state directly, 
      // but here we are just passing messages array which is technically "history before this new message" + "new message")
      // Actually, geminiService expects history + new message separated.
      const history = messages; 
      const response = await sendMessageToGemini(history, userMessage.content);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text,
        timestamp: Date.now(),
        tokenUsage: response.usage
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "SYSTEM ERROR: Failed to communicate with the neural interface. Please check logs.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const saveNote = (content: string) => {
    if (!content.trim()) return;
    const newNote: Note = {
      id: Date.now().toString(),
      content: content,
      timestamp: Date.now(),
    };
    setNotes(prev => [newNote, ...prev]);
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const copyNoteToInput = (content: string) => {
    setInput(content);
  };

  const startNewChat = () => {
    if (messages.length > 0) {
      if (window.confirm('Purge current session data and restart?')) {
        setMessages([]);
        setInput('');
      }
    }
  };

  const downloadChat = () => {
    if (messages.length === 0) return;
    
    const content = messages.map(m => {
      const time = new Date(m.timestamp).toLocaleString();
      const role = m.role.toUpperCase();
      const tokens = m.tokenUsage 
        ? `[Tokens: In ${m.tokenUsage.promptTokens} / Out ${m.tokenUsage.responseTokens}]` 
        : '';
      return `[${time}] ${role} ${tokens}\n----------------------------------------\n${m.content}\n\n`;
    }).join('');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-session-${new Date().toISOString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen bg-background text-text font-mono overflow-hidden">
      
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <div className="h-14 border-b border-border flex items-center justify-between px-6 bg-surface">
          <div className="flex items-center gap-4">
            <span className="text-accent font-bold tracking-widest uppercase">Gemini<span className="text-muted">.console</span></span>
            <div className="flex items-center space-x-2">
                <span className="text-xs text-muted border border-border px-2 py-0.5">V3.0-FLASH</span>
                <span className="text-xs text-emerald-400 border border-emerald-900/50 bg-emerald-900/20 px-2 py-0.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                    USAGE: {totalUsage.toLocaleString()}
                </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={startNewChat}
              className="text-xs uppercase tracking-widest hover:text-red-400 transition-colors"
              title="Clear context and start over"
            >
              [ New Session ]
            </button>
            <button 
              onClick={downloadChat}
              disabled={messages.length === 0}
              className="text-xs uppercase tracking-widest hover:text-accent disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            >
              [ Download Session ]
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-muted opacity-50">
              <p className="tracking-widest uppercase text-sm mb-2">System Ready</p>
              <p className="text-xs">Awaiting Input...</p>
            </div>
          )}
          
          {messages.map((msg) => (
            <div key={msg.id} className={`group flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-3xl w-full ${msg.role === 'user' ? 'border-r-2 border-accent pr-4 text-right' : 'border-l-2 border-border pl-4'}`}>
                <div className="flex items-baseline gap-3 mb-1 justify-between">
                   <span className={`text-xs font-bold uppercase tracking-wider ${msg.role === 'user' ? 'text-accent' : 'text-emerald-500'}`}>
                    {msg.role === 'user' ? 'User' : 'Gemini'}
                  </span>
                  {msg.tokenUsage && (
                    <span className="text-[10px] text-muted font-mono">
                      {msg.tokenUsage.totalTokens} tokens
                    </span>
                  )}
                </div>
                <div className={`prose prose-invert prose-sm max-w-none ${msg.role === 'user' ? 'text-gray-300' : 'text-gray-100'}`}>
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                
                {/* Save to Notes Button - Visible on Hover */}
                <div className={`mt-2 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
                  <button
                    onClick={() => saveNote(msg.content)}
                    className="text-[10px] text-muted hover:text-accent uppercase tracking-wider hover:underline"
                    title="Save this message to notes"
                  >
                    [ SAVE NOTE ]
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-border bg-surface">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your command..."
                disabled={isLoading}
                className="w-full bg-background border border-border p-4 pr-32 focus:outline-none focus:border-accent min-h-[100px] resize-none text-sm font-mono"
              />
              <div className="absolute top-2 right-2 flex flex-col items-end gap-2">
                 {input.trim() && !isLoading && (
                  <button 
                    onClick={() => saveNote(input)}
                    className="text-[10px] uppercase tracking-wider text-muted hover:text-accent bg-surface border border-border px-2 py-1"
                  >
                    Save as Note
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex justify-between items-center text-xs text-muted">
              <div className="flex gap-4">
                 <span>ENTER to send</span>
                 <span>SHIFT+ENTER for new line</span>
              </div>
              <div>
                {isLoading ? (
                  <span className="animate-pulse text-accent">PROCESSING...</span>
                ) : (
                  <span className="text-emerald-500/50">IDLE</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <Sidebar 
        notes={notes} 
        onDeleteNote={deleteNote} 
        onCopyNote={copyNoteToInput} 
      />
    </div>
  );
};

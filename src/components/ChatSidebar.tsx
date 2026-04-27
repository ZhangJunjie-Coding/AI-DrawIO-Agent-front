'use client';

import { useState, useRef, useEffect } from 'react';
import { agentApi } from '@/api/agent';
import { AgentConfig } from '@/types/api';
import { getLoginPayload } from '@/utils/cookie';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
  sessionId?: string;
}

interface ChatSidebarProps {
  width: number;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isResizing?: boolean;
}

/**
 * Extract draw.io XML from AI response content.
 * Handles: markdown code blocks, <mxfile>, <mxGraphModel>, HTML entities.
 */
function extractDrawioXml(content: string): string {
  let text = content;

  // 1. Strip markdown code block wrappers (```xml ... ``` or ``` ... ```)
  const codeBlockRegex = /```(?:xml|drawio)?\s*\n?([\s\S]*?)\n?\s*```/;
  const codeMatch = codeBlockRegex.exec(text);
  if (codeMatch) {
    const inner = codeMatch[1].trim();
    if (inner.includes('<mxfile') || inner.includes('<mxGraphModel')) {
      text = inner;
    }
  }

  // 2. Decode common HTML entities if the XML was HTML-encoded
  if (text.includes('&lt;mxfile') || text.includes('&lt;mxGraphModel')) {
    text = text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  // 3. Try to extract <mxfile>...</mxfile> (full diagram with metadata)
  if (text.includes('<mxfile')) {
    const start = text.indexOf('<mxfile');
    const end = text.lastIndexOf('</mxfile>');
    if (end > start) {
      return text.substring(start, end + '</mxfile>'.length).trim();
    }
  }

  // 4. Try to extract <mxGraphModel>...</mxGraphModel> (raw graph data)
  if (text.includes('<mxGraphModel')) {
    const start = text.indexOf('<mxGraphModel');
    const end = text.lastIndexOf('</mxGraphModel>');
    if (end > start) {
      return text.substring(start, end + '</mxGraphModel>'.length).trim();
    }
  }

  return '';
}

export default function ChatSidebar({ width, isOpen, setIsOpen, isResizing }: ChatSidebarProps) {
  const [agents, setAgents] = useState<AgentConfig[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'agent',
      content: '你好！我是你的 AI 助手。请先选择一个智能体，然后我可以帮你生成流程图、修改架构或提供设计建议。',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const list = await agentApi.queryAgentList();
      setAgents(list);
      if (list.length > 0) {
        const lastAgentId = localStorage.getItem('ai_agent_last_agent');
        if (lastAgentId && list.find(a => a.agentId === lastAgentId)) {
          setSelectedAgentId(lastAgentId);
        }
      }
    } catch (error) {
      console.error('Failed to load agents:', error);
    }
  };

  const handleAgentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedAgentId(id);
    setSessionId(''); // Reset session when agent changes
    if (id) {
      localStorage.setItem('ai_agent_last_agent', id);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || !selectedAgentId) return;

    const loginPayload = getLoginPayload();
    if (!loginPayload) return;

    const userMsg = inputValue;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMsg,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const sessionResp = await agentApi.createSession({
          agentId: selectedAgentId,
          userId: loginPayload.user,
        });
        currentSessionId = sessionResp.sessionId;
        setSessionId(currentSessionId);
      }

      const chatResp = await agentApi.chat({
        agentId: selectedAgentId,
        userId: loginPayload.user,
        sessionId: currentSessionId,
        message: userMsg,
      });

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: chatResp.content,
        timestamp: new Date(),
        sessionId: currentSessionId,
      };

      setMessages((prev) => [...prev, agentMessage]);
      setSessionId(currentSessionId);

      // Extract draw.io XML from the response
      const drawioContent = extractDrawioXml(chatResp.content);
      if (drawioContent) {
        console.log('Detected Draw.io content, dispatching update event, length:', drawioContent.length);
        window.dispatchEvent(new CustomEvent('drawio-update-xml', { detail: drawioContent }));
      }
    } catch (error) {
      console.error('Chat failed:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: '抱歉，请求失败了。请检查网络或重试。',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div
      style={{ width: isOpen ? `${width}px` : '0px' }}
      className={`
        relative flex flex-col h-full 
        ${isResizing ? '' : 'transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]'}
        bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 z-10
        ${isOpen ? 'shadow-2xl' : 'border-l-0'}
      `}
    >
      {/* Toggle Button Container */}
      <div className={`absolute top-1/2 -left-3 -translate-y-1/2 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button
          onClick={() => setIsOpen(false)}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-400 shadow-md hover:text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      {/* External Toggle (when closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed right-6 bottom-16 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-2xl shadow-blue-500/40 hover:bg-blue-700 hover:scale-110 transition-all active:scale-95 animate-fade-in"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
          </span>
        </button>
      )}

      {isOpen && (
        <>
          {/* Header */}
          <div className="flex flex-col border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold text-lg">
                    AI
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-zinc-900" />
                </div>
                <div className="flex flex-col">
                  <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-none">AI Copilot</h2>
                  <span className="text-[10px] text-zinc-400 mt-1 font-medium">智能辅助设计中</span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            {/* Agent Selector */}
            <div className="px-6 pb-4">
              <select
                value={selectedAgentId}
                onChange={handleAgentChange}
                className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              >
                <option value="">请选择智能体</option>
                {agents.map((agent) => (
                  <option key={agent.agentId} value={agent.agentId}>
                    {agent.agentName}
                  </option>
                ))}
              </select>
              {sessionId && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Session ID:</span>
                  <span className="text-[9px] font-mono text-zinc-500 truncate">{sessionId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shadow-sm
                  ${msg.role === 'user' 
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' 
                    : 'bg-blue-600 text-white'}
                `}>
                  {msg.role === 'user' ? 'ME' : 'AI'}
                </div>

                <div className={`flex flex-col max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`
                      px-4 py-2.5 text-[13px] leading-relaxed shadow-sm
                      ${msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-2xl rounded-tr-none'
                        : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 rounded-2xl rounded-tl-none border border-zinc-200/50 dark:border-zinc-700/50'}
                    `}
                  >
                    {msg.content}
                  </div>
                  <span className="mt-1.5 text-[9px] font-medium text-zinc-400 uppercase tracking-tight">
                    {mounted && msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-3 animate-pulse">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">AI</div>
                <div className="bg-zinc-100 dark:bg-zinc-800 px-4 py-2.5 rounded-2xl rounded-tl-none border border-zinc-200/50 dark:border-zinc-700/50 flex gap-1 items-center h-9">
                  <div className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800">
            <div className="relative group transition-all">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="询问 AI 助手..."
                className={`
                  w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50 p-4 pr-14 text-[13px] 
                  focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:outline-none 
                  dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-100 dark:focus:border-blue-500 dark:focus:bg-zinc-900
                  transition-all min-h-[56px] max-h-32
                `}
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className={`
                  absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-xl 
                  bg-blue-600 text-white transition-all hover:bg-blue-700 hover:scale-105 active:scale-95
                  disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 disabled:scale-100
                  shadow-lg shadow-blue-500/20
                `}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </button>
            </div>
            <p className="mt-3 text-[10px] text-zinc-400 text-center font-medium uppercase tracking-tighter">
              Press <kbd className="px-1 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800">Enter</kbd> to send
            </p>
          </div>
        </>
      )}
    </div>
  );
}

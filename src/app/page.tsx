"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DrawioEditor from "@/components/DrawioEditor";
import ChatSidebar from "@/components/ChatSidebar";
import { getLoginPayload, deleteCookie, COOKIE_NAME, LoginPayload } from "@/utils/cookie";

export default function Home() {
  const [user, setUser] = useState<LoginPayload | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(380);
  const [isResizing, setIsResizing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const payload = getLoginPayload();
    if (!payload?.user) {
      router.replace("/login");
    } else {
      setUser(payload);
    }
  }, [router]);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const stopResizing = () => {
    setIsResizing(false);
  };

  const resize = (e: MouseEvent) => {
    if (isResizing) {
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth >= 280 && newWidth <= 800) {
        setSidebarWidth(newWidth);
      }
    }
  };

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
    } else {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing]);

  const handleLogout = () => {
    deleteCookie(COOKIE_NAME);
    router.replace("/login");
  };

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen bg-zinc-50 font-sans dark:bg-[#09090b] overflow-hidden">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between px-8 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v18" />
              <path d="M3 12h18" />
              <path d="m5 7 14 10" />
              <path d="m5 17 14-10" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-none">
              Draw.io 绘图智能体
            </h1>
            <span className="text-[11px] text-zinc-400 mt-1 font-medium uppercase tracking-wider">Draw.io Integrated</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-3 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{user.user}</span>
          </div>
          <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800" />
          <div className="flex items-center gap-3">
            <button 
              onClick={handleLogout}
              className="px-4 py-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              Sign Out
            </button>
            <button className="flex h-9 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95">
              Share Project
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Editor Side */}
        <main 
          className={`
            flex-1 flex flex-col min-w-0 bg-zinc-50 dark:bg-[#09090b] p-4 lg:p-6
            ${isResizing ? '' : 'transition-all duration-300'}
          `}
        >
          <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/50 dark:shadow-none overflow-hidden relative">
            <DrawioEditor />
          </div>
        </main>

        {/* Resizer Handle */}
        {isChatOpen && (
          <div
            className={`
              w-1 h-full cursor-col-resize z-30 transition-colors group relative
              ${isResizing ? 'bg-blue-500' : 'bg-transparent hover:bg-blue-400/50'}
            `}
            onMouseDown={startResizing}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-1 h-4 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            </div>
          </div>
        )}

        {/* Chat Sidebar */}
        <ChatSidebar 
          width={sidebarWidth} 
          isOpen={isChatOpen} 
          setIsOpen={setIsChatOpen} 
          isResizing={isResizing}
        />
      </div>

      {/* Footer / Status Bar */}
      <footer className="flex h-10 shrink-0 items-center justify-between px-8 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-400 font-medium">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            System Online
          </span>
          <div className="flex items-center gap-2 border-l border-zinc-200 dark:border-zinc-800 pl-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M16 5V3"/><path d="M8 5V3"/><path d="M3 9h16"/><path d="M21 21l-3-3"/><path d="M18 21l3-3"/></svg>
            Last Saved: Just now
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span>Environment: <span className="text-zinc-900 dark:text-zinc-100">Production</span></span>
          <span className="opacity-50">|</span>
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}

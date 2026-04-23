import DrawioEditor from "@/components/DrawioEditor";
import ChatSidebar from "@/components/ChatSidebar";

export default function Home() {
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
              AI Agent Scaffold
            </h1>
            <span className="text-[11px] text-zinc-400 mt-1 font-medium uppercase tracking-wider">Draw.io Integrated</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6 mr-2">
            <a href="#" className="text-sm font-medium text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors">Workspace</a>
            <a href="#" className="text-sm font-medium text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors">Library</a>
            <a href="#" className="text-sm font-medium text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors">Settings</a>
          </nav>
          <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800" />
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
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
        <main className="flex-1 flex flex-col min-w-0 bg-zinc-50 dark:bg-[#09090b] p-4 lg:p-6">
          <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/50 dark:shadow-none overflow-hidden relative">
            <DrawioEditor />
          </div>
        </main>

        {/* Chat Sidebar */}
        <ChatSidebar />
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

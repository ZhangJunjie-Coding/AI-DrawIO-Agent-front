"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { setCookie, COOKIE_NAME, getLoginPayload } from "@/utils/cookie";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ text: string; type: "info" | "error" } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const payload = getLoginPayload();
    if (payload?.user) {
      router.replace("/");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setMessage({ text: "请输入账号与密码。", type: "error" });
      return;
    }

    if (username === "admin" && password === "admin") {
      const payload = { user: username, ts: Date.now() };
      setCookie(COOKIE_NAME, JSON.stringify(payload), 7);
      setMessage({ text: "登录成功，正在跳转…", type: "info" });
      router.push("/");
    } else {
      setMessage({ text: "账号或密码错误（演示账号：admin / admin）。", type: "error" });
    }
  };

  const handleFillDemo = () => {
    setUsername("admin");
    setPassword("admin");
    setMessage({ text: "已填充演示账号。", type: "info" });
  };

  return (
    <div className="min-h-screen bg-[#070a12] flex items-center justify-center p-4 font-sans text-white/90 overflow-hidden relative">
      {/* Background Gradients */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[18%] left-[20%] w-[1200px] h-[600px] bg-[radial-gradient(circle,rgba(98,246,199,0.24)_0%,rgba(98,246,199,0)_55%)] blur-3xl" />
        <div className="absolute top-[20%] right-[22%] w-[900px] h-[560px] bg-[radial-gradient(circle,rgba(90,169,255,0.22)_0%,rgba(90,169,255,0)_55%)] blur-3xl" />
        <div className="absolute bottom-[22%] left-[45%] w-[900px] h-[640px] bg-[radial-gradient(circle,rgba(255,90,122,0.12)_0%,rgba(255,90,122,0)_55%)] blur-3xl" />
      </div>

      <div className="w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-[1.25fr,0.75fr] gap-6 relative z-10">
        {/* Hero Section */}
        <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 lg:p-10 shadow-2xl flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#62f6c7] to-[#5aa9ff] flex items-center justify-center text-zinc-900 font-extrabold text-xl shadow-lg">
              AI
            </div>
            <div className="flex flex-col">
              <strong className="text-lg leading-tight">AI 智能体工作台 By Ai Agent Scaffold</strong>
              <span className="text-xs text-white/50">更快搭建 · 更稳运行 · 更易运维</span>
            </div>
          </div>

          <h1 className="text-4xl font-bold leading-tight mt-2">
            一个能“帮你把事做完”的<br />智能体登录页
          </h1>
          
          <p className="text-white/70 leading-relaxed max-w-xl">
            左侧展示智能体能力与效果图，右侧进行登录。当前为演示登录：
            账号 <b className="text-white">admin</b>，密码 <b className="text-white">admin</b>。登录成功后会在浏览器保存 cookie。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {[
              { title: "工具调用", desc: "支持 API / Shell / 文件等执行链路编排" },
              { title: "记忆与上下文", desc: "可配置可审计，减少重复沟通成本" },
              { title: "多模型路由", desc: "按场景选择最合适的模型与策略" },
              { title: "可观测性", desc: "链路、成本、失败原因都能追踪" }
            ].map((item, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3 items-start transition-all hover:bg-white/10">
                <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-gradient-to-br from-[#62f6c7] to-[#5aa9ff] shadow-[0_0_8px_rgba(98,246,199,0.5)]" />
                <div>
                  <b className="block text-sm mb-1">{item.title}</b>
                  <span className="text-xs text-white/50 leading-relaxed">{item.desc}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl overflow-hidden border border-white/10 bg-black/20 shadow-inner group">
            <div className="h-64 bg-[#09090b] flex items-center justify-center">
              <div className="w-32 h-32 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute text-white/20 font-bold text-4xl select-none group-hover:text-white/30 transition-colors italic">
                AI VISUAL
              </div>
            </div>
          </div>
        </section>

        {/* Login Section */}
        <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 lg:p-10 shadow-2xl flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full">
            <h2 className="text-2xl font-bold mb-2">登录</h2>
            <p className="text-xs text-white/50 mb-8 leading-relaxed">
              演示账号：admin / admin（可在页面脚本中替换成真实鉴权接口）
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs text-white/70 font-medium">账号</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入账号"
                  className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm outline-none focus:border-[#62f6c7]/50 focus:ring-4 focus:ring-[#62f6c7]/10 transition-all"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-white/70 font-medium">密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm outline-none focus:border-[#62f6c7]/50 focus:ring-4 focus:ring-[#62f6c7]/10 transition-all"
                />
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-[#62f6c7] to-[#5aa9ff] text-zinc-900 font-bold rounded-xl shadow-lg hover:shadow-[#62f6c7]/20 active:scale-[0.98] transition-all"
                >
                  登录并保存 Cookie
                </button>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="h-12 px-4 bg-white/10 border border-white/10 rounded-xl font-medium text-xs hover:bg-white/20 transition-all"
                >
                  填充演示
                </button>
              </div>

              {message && (
                <div className={`text-xs mt-2 ${message.type === 'error' ? 'text-rose-400' : 'text-[#62f6c7]'}`}>
                  {message.text}
                </div>
              )}
            </form>
          </div>

          <div className="mt-auto pt-10 text-center text-[10px] text-white/20 font-medium uppercase tracking-widest">
            © AI Agent Scaffold · Next.js Edition
          </div>
        </section>
      </div>
    </div>
  );
}

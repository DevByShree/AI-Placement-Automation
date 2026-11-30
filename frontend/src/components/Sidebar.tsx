import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { getEmails } from "../api";

type Item = { path: string; label: string; icon: ReactNode };

const svg = (d: ReactNode) => (
  <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

const navItems: Item[] = [
  { path: "/dashboard", label: "Dashboard", icon: svg(<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>) },
  { path: "/opportunities", label: "Opportunities", icon: svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>) },
  { path: "/applications", label: "Applications", icon: svg(<><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" /></>) },
  { path: "/settings", label: "Settings", icon: svg(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>) },
];

type Health = "checking" | "online" | "offline";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("pa-sidebar");
      if (saved !== null) return saved === "1";
    } catch { /* storage unavailable */ }
    return window.innerWidth < 800;
  });
  const [health, setHealth] = useState<Health>("checking");

  const toggle = () =>
    setCollapsed((c) => {
      try { localStorage.setItem("pa-sidebar", c ? "0" : "1"); } catch { /* ignore */ }
      return !c;
    });

  // Collapse automatically when the window becomes narrow
  useEffect(() => {
    const onResize = () => { if (window.innerWidth < 800) setCollapsed(true); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Real backend check, repeated every minute
  useEffect(() => {
    let alive = true;
    const ping = () =>
      getEmails()
        .then(() => alive && setHealth("online"))
        .catch(() => alive && setHealth("offline"));
    ping();
    const t = setInterval(ping, 60000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const dot = health === "online" ? "bg-[#12b76a] shadow-[0_0_0_4px_rgba(18,183,106,0.16)]"
    : health === "offline" ? "bg-[#f04438] shadow-[0_0_0_4px_rgba(240,68,56,0.16)]"
      : "bg-[#f79009] animate-pulse";
  const statusText = health === "online" ? "Local Transformers.js" : health === "offline" ? "Backend unreachable" : "Checking…";

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col bg-[#101828] py-6 text-white transition-[width] duration-300 ease-out ${collapsed ? "w-[76px] px-3" : "w-[258px] px-4"}`}
    >
      <div className={`flex items-center pb-7 ${collapsed ? "justify-center" : "gap-3 px-1.5"}`}>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-sm font-bold shadow-[0_4px_14px_rgba(124,58,237,0.45)]">
          PA
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="m-0 text-[15px] font-semibold tracking-[-0.01em]">Placement AI</h1>
            <span className="text-[11px] text-[#98a2b3]">Automation dashboard</span>
          </div>
        )}
      </div>

      <nav className="grid gap-1" aria-label="Main">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center rounded-[10px] py-2.5 text-[13px] font-medium no-underline transition-colors ${collapsed ? "justify-center px-0" : "gap-3 px-3.5"
              } ${isActive ? "bg-[#1d2939] text-white" : "text-[#98a2b3] hover:bg-[#182230] hover:text-white"}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-[#a78bfa] transition-opacity ${isActive ? "opacity-100" : "opacity-0"}`} />
                <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-[#c4b5fd]" : ""}`}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto grid gap-3">
        <div className={`flex items-center rounded-xl border border-[#273247] bg-[#151f32] ${collapsed ? "justify-center p-3" : "gap-3 p-3.5"}`} title={collapsed ? `AI Engine: ${statusText}` : undefined}>
          <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
          {!collapsed && (
            <div className="min-w-0">
              <strong className="text-xs font-semibold">AI Engine</strong>
              <p className="m-0 mt-0.5 truncate text-[11px] text-[#8f9aaf]">{statusText}</p>
            </div>
          )}
        </div>

        <button
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`flex items-center rounded-[10px] border-0 bg-transparent py-2 text-[12px] text-[#667085] transition-colors hover:bg-[#182230] hover:text-white ${collapsed ? "justify-center" : "gap-2 px-3.5"}`}
        >
          <svg className={`h-4 w-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 6-6 6 6 6" />
          </svg>
          {!collapsed && "Collapse"}
        </button>
      </div>
    </aside>
  );
}
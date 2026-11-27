import { NavLink } from "react-router-dom";
import type { NavItem } from "../type";


const navItems: NavItem[] = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: "▦",
  },
  {
    path: "/opportunities",
    label: "Opportunities",
    icon: "✉",
  },
  {
    path: "/applications",
    label: "Applications",
    icon: "✓",
  },
  {
    path: "/settings",
    label: "Settings",
    icon: "⚙",
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64.5 min-h-screen bg-[#101828] text-white px-4.5 py-7 flex flex-col shrink-0 max-[800px]:w-19 max-[800px]:px-2.5 max-[800px]:py-5">

      <div className="flex gap-3 items-center px-2.5 pb-8">
        <div className="w-9.5 h-9.5 grid place-items-center rounded-[11px] bg-[#7c3aed] font-extrabold tracking-[-1px] shrink-0">
          PA
        </div>

        <div className="max-[800px]:hidden">
          <h1 className="text-base font-bold m-0">
            Placement AI
          </h1>

          <span className="text-[#98a2b3] text-[11px]">
            Automation Dashboard
          </span>
        </div>
      </div>

      <nav className="grid gap-1.5">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => ` no-underline border-0 bg-transparent text-[#aab4c5] text-left px-3.5 py-3 rounded-[9px] flex gap-3 items-center transition hover:bg-[#1c2537] hover:text-white ${isActive ? "bg-[#1c2537] text-white" : ""} max-[800px]:justify-center max-[800px]:px-0 `} >
            <span className="text-base">
              {item.icon}
            </span>

            <span className="text-[13px] max-[800px]:hidden">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border border-[#273247] bg-[#151f32] rounded-xl p-3.5 flex items-center gap-2.5 max-[800px]:hidden">
        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_0_5px_rgba(34,197,94,0.12)]" />

        <div>
          <strong className="text-xs">
            AI Engine
          </strong>

          <p className="m-0 mt-1 text-[#8f9aaf] text-[10px]">
            Local Transformers.js
          </p>
        </div>
      </div>
    </aside>
  );
}
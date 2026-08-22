import React from "react";
import {
  LayoutDashboard, Mic, BarChart2, Users, HelpCircle, Settings, LogOut, Bot,
} from "lucide-react";

const MAIN_ITEMS = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "interview", icon: Mic, label: "Interview" },
  { id: "insights", icon: BarChart2, label: "Insight" },
  { id: "talent", icon: Users, label: "Talent" },
];

const GENERAL_ITEMS = [
  { id: "faq", icon: HelpCircle, label: "FAQ" },
  { id: "settings", icon: Settings, label: "Setting" },
];

function SidebarItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-left transition-colors ${
        active ? "bg-purple-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );
}

export default function Sidebar({ active, onNavigate, onLogout, user }) {
  return (
    <div className="w-56 bg-gray-950 border-r border-gray-800 p-4 hidden md:flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center">
            <Bot size={16} className="text-white" />
          </div>
          <span className="font-bold text-white text-sm">InterVue AI</span>
        </div>

        <p className="text-[10px] uppercase text-gray-600 font-semibold px-4 mb-2">Main menu</p>
        <div className="space-y-1 mb-6">
          {MAIN_ITEMS.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={active === item.id}
              onClick={() => onNavigate(item.id)}
            />
          ))}
        </div>

        <p className="text-[10px] uppercase text-gray-600 font-semibold px-4 mb-2">General</p>
        <div className="space-y-1">
          {GENERAL_ITEMS.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={active === item.id}
              onClick={() => onNavigate(item.id)}
            />
          ))}
        </div>
      </div>

      <div>
        {user && (
          <div className="flex items-center gap-2.5 px-3 py-2 mb-2 rounded-xl bg-gray-900">
            {user.picture ? (
              <img src={user.picture} alt="" className="w-7 h-7 rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {user.name?.[0]?.toUpperCase() || "?"}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-200 truncate">{user.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <SidebarItem icon={LogOut} label="Log Out" onClick={onLogout} />
      </div>
    </div>
  );
}

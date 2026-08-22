import React from "react";
import Sidebar from "./Sidebar";

export default function PageLayout({ active, onNavigate, onLogout, user, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Sidebar active={active} onNavigate={onNavigate} onLogout={onLogout} user={user} />
      <div className="flex-1 bg-gray-100 rounded-l-3xl p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {(title || subtitle) && (
            <div className="mb-6">
              {title && <h1 className="font-bold text-gray-900 text-xl">{title}</h1>}
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

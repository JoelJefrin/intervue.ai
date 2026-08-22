import React from "react";
import { Construction } from "lucide-react";
import PageLayout from "../components/PageLayout";

export default function ComingSoon({ user, onNavigate, onLogout, active, title, description }) {
  return (
    <PageLayout active={active} onNavigate={onNavigate} onLogout={onLogout} user={user} title={title}>
      <div className="bg-white rounded-3xl p-10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
          <Construction size={22} className="text-purple-600" />
        </div>
        <p className="text-gray-500 text-sm">{description}</p>
      </div>
    </PageLayout>
  );
}

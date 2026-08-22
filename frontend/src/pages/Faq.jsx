import React from "react";
import PageLayout from "../components/PageLayout";

const FAQS = [
  {
    q: "How does adaptive difficulty work?",
    a: "After each answer the AI scores you across five dimensions. Score well and the next question gets harder; struggle and it eases up.",
  },
  {
    q: "Can I use voice instead of typing?",
    a: "Yes — click \"Speak answer\" on the interview screen. It uses your browser's built-in microphone support (Chrome/Edge work best).",
  },
  {
    q: "Where does my score come from?",
    a: "Each answer is evaluated on technical correctness, communication, relevance, structure, and confidence, then combined into an overall score.",
  },
  {
    q: "Can I resume an interview I didn't finish?",
    a: "Yes — open Insight in the sidebar and hit Resume on any in-progress interview.",
  },
  {
    q: "Is my data private?",
    a: "Interviews are tied to your account and stored in the backend's database — only you can see your own history.",
  },
];

export default function Faq({ user, onNavigate, onLogout }) {
  return (
    <PageLayout
      active="faq"
      onNavigate={onNavigate}
      onLogout={onLogout}
      user={user}
      title="FAQ"
      subtitle="Common questions about InterVue AI."
    >
      <div className="bg-white rounded-3xl divide-y divide-gray-100">
        {FAQS.map((item, i) => (
          <details key={i} className="group p-5">
            <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-semibold text-gray-800">
              {item.q}
              <span className="text-gray-300 group-open:rotate-45 transition-transform text-lg">+</span>
            </summary>
            <p className="text-sm text-gray-500 mt-2">{item.a}</p>
          </details>
        ))}
      </div>
    </PageLayout>
  );
}

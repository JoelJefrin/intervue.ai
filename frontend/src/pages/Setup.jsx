import React, { useState } from "react";
import { Bot, Sparkles } from "lucide-react";
import { createInterview } from "../api";

const ROLES = ["Python Developer", "Data Analyst", "Software Engineer", "Full Stack Developer"];
const TYPES = ["Technical", "HR", "Technical + HR"];
const DIFFS = ["Beginner", "Intermediate", "Advanced"];
const DURATIONS = [
  { label: "5 min", questions: 4 },
  { label: "10 min", questions: 6 },
  { label: "15 min", questions: 8 },
];

export default function Setup({ user, onStart }) {
  const [role, setRole] = useState(ROLES[0]);
  const [type, setType] = useState(TYPES[2]);
  const [difficulty, setDifficulty] = useState(DIFFS[1]);
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    setLoading(true);
    setError("");
    try {
      const interview = await createInterview({
        user_id: user.id,
        role,
        interview_type: type,
        difficulty,
        total_questions: duration.questions,
      });
      onStart(interview);
    } catch (e) {
      setError("Couldn't start the interview. Check the backend logs / ANTHROPIC_API_KEY.");
    } finally {
      setLoading(false);
    }
  };

  const Group = ({ label, options, value, render, onChange, cols = 2 }) => (
    <div className="mb-5">
      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{label}</label>
      <div className={`grid grid-cols-${cols} gap-2`}>
        {options.map((opt) => {
          const optLabel = render ? render(opt) : opt;
          const selected = render ? render(value) === optLabel : value === opt;
          return (
            <button
              key={optLabel}
              onClick={() => onChange(opt)}
              className={`text-sm px-3 py-2.5 rounded-xl border text-left ${
                selected
                  ? "border-purple-600 bg-purple-50 text-purple-700 font-medium"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {optLabel}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900">InterVue AI</span>
        </div>
        <p className="text-gray-500 text-sm mb-8">Welcome, {user.name} 👋 — set up your session.</p>

        <Group label="Target role" options={ROLES} value={role} onChange={setRole} cols={2} />
        <Group label="Interview type" options={TYPES} value={type} onChange={setType} cols={3} />
        <Group label="Difficulty" options={DIFFS} value={difficulty} onChange={setDifficulty} cols={3} />
        <Group
          label="Duration"
          options={DURATIONS}
          value={duration}
          onChange={setDuration}
          render={(d) => d.label}
          cols={3}
        />

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        <button
          onClick={start}
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
        >
          <Sparkles size={18} /> {loading ? "Preparing your interview..." : "Start Interview"}
        </button>
      </div>
    </div>
  );
}

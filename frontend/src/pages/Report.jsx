import React from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from "recharts";
import { Bot, CheckCircle2, AlertTriangle, Calendar } from "lucide-react";

export default function Report({ interview, onRestart }) {
  const reportRadar = [
    { subject: "Technical", value: interview.category_scores.technical, fullMark: 100 },
    { subject: "Communication", value: interview.category_scores.communication, fullMark: 100 },
    { subject: "Relevance", value: interview.category_scores.relevance, fullMark: 100 },
    { subject: "Structure", value: interview.category_scores.structure, fullMark: 100 },
    { subject: "Confidence", value: interview.category_scores.confidence, fullMark: 100 },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center">
              <Bot size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">InterVue AI — Report</span>
          </div>
          <button onClick={onRestart} className="text-sm text-purple-600 font-medium hover:underline">
            New interview
          </button>
        </div>

        <div className="bg-white rounded-3xl p-8 mb-6 flex items-center justify-between flex-wrap gap-6">
          <div>
            <p className="text-sm text-gray-500 mb-1">Overall score</p>
            <p className="text-6xl font-extrabold text-gray-900">
              {interview.overall_score}<span className="text-2xl text-gray-400">/100</span>
            </p>
            <p className="text-sm text-gray-500 mt-2">{interview.role} · {interview.interview_type}</p>
          </div>
          <div className="w-56 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={reportRadar} outerRadius={80}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#6b7280" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-3xl p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" /> Strengths
            </h3>
            <div className="space-y-3">
              {interview.strengths.map((s, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold text-emerald-700">{s.title}</p>
                  <p className="text-xs text-gray-500">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-orange-500" /> Areas to improve
            </h3>
            <div className="space-y-3">
              {interview.weaknesses.map((s, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold text-orange-700">{s.title}</p>
                  <p className="text-xs text-gray-500">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-purple-600" /> Your 7-day prep plan
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {interview.prep_plan.map((p) => (
              <div key={p.day} className="bg-gray-50 rounded-2xl p-3">
                <p className="text-xs font-bold text-purple-600 mb-1">DAY {p.day}</p>
                <p className="text-xs font-semibold text-gray-800 mb-2">{p.focus}</p>
                <ul className="text-[11px] text-gray-500 space-y-1 list-disc list-inside">
                  {p.tasks.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react";
import PageLayout from "../components/PageLayout";
import { getHistory } from "../api";

export default function Insights({ user, onNavigate, onLogout, onResume }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getHistory(user.id)
      .then((data) => { if (!cancelled) setHistory(data); })
      .catch(() => { if (!cancelled) setError("Couldn't load your interview history from the backend."); });
    return () => { cancelled = true; };
  }, [user.id]);

  const completed = (history || []).filter((iv) => iv.status === "completed");
  const avgScore = completed.length
    ? Math.round(completed.reduce((s, iv) => s + (iv.overall_score || 0), 0) / completed.length)
    : null;
  const trend =
    completed.length >= 2
      ? completed[0].overall_score - completed[1].overall_score
      : 0;

  return (
    <PageLayout
      active="insights"
      onNavigate={onNavigate}
      onLogout={onLogout}
      user={user}
      title="Insights"
      subtitle="Your performance across past interviews."
    >
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-2 mb-4">{error}</div>
      )}

      {!history && !error && (
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Loader2 size={16} className="animate-spin" /> Loading your history...
        </div>
      )}

      {history && history.length === 0 && (
        <div className="bg-white rounded-3xl p-8 text-center">
          <p className="text-gray-500 text-sm mb-4">You haven't completed an interview yet.</p>
          <button
            onClick={() => onNavigate("dashboard")}
            className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
          >
            Start your first interview
          </button>
        </div>
      )}

      {history && history.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-3xl p-5">
              <p className="text-xs text-gray-400 mb-1">Interviews completed</p>
              <p className="text-3xl font-extrabold text-gray-900">{completed.length}</p>
            </div>
            <div className="bg-white rounded-3xl p-5">
              <p className="text-xs text-gray-400 mb-1">Average score</p>
              <p className="text-3xl font-extrabold text-gray-900">
                {avgScore !== null ? avgScore : "—"}
                {avgScore !== null && <span className="text-base text-gray-400">/100</span>}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-5">
              <p className="text-xs text-gray-400 mb-1">Latest vs previous</p>
              <div className="flex items-center gap-1.5">
                {trend > 0 && <TrendingUp size={20} className="text-emerald-500" />}
                {trend < 0 && <TrendingDown size={20} className="text-red-500" />}
                {trend === 0 && <Minus size={20} className="text-gray-400" />}
                <p className="text-3xl font-extrabold text-gray-900">
                  {trend !== 0 ? `${trend > 0 ? "+" : ""}${trend}` : "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5">
            <p className="font-bold text-gray-900 text-sm mb-4">History</p>
            <div className="space-y-2">
              {history.map((iv) => (
                <div
                  key={iv.id}
                  className="flex items-center justify-between border border-gray-100 rounded-2xl px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{iv.role}</p>
                    <p className="text-xs text-gray-400">
                      {iv.interview_type} · {iv.difficulty} · {iv.qa_pairs.length}/{iv.total_questions} answered
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {iv.status === "completed" ? (
                      <span className="text-sm font-bold text-purple-600">{iv.overall_score}/100</span>
                    ) : (
                      <button
                        onClick={() => onResume(iv)}
                        className="text-xs font-semibold text-purple-600 border border-purple-200 rounded-full px-3 py-1 hover:bg-purple-50"
                      >
                        Resume
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </PageLayout>
  );
}

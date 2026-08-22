import React, { useState, useRef, useEffect } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from "recharts";
import {
  Mic, MicOff, Bot, Send, Volume2, ChevronLeft, Loader2, Bell,
} from "lucide-react";
import { submitAnswer as apiSubmitAnswer } from "../api";
import Sidebar from "../components/Sidebar";

const CAT_LABEL = {
  technical_correctness: "Technical",
  communication: "Communication",
  relevance: "Relevance",
  structure: "Structure",
  confidence: "Confidence",
};
const CATS = Object.keys(CAT_LABEL);

export default function Interview({ interview, setInterview, onComplete, user, onNavigate, onLogout }) {
  const [answer, setAnswer] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [micSupported, setMicSupported] = useState(true);
  const recognitionRef = useRef(null);
  const spokenForRef = useRef(null);
  const chatEndRef = useRef(null);

  const answeredPairs = interview.qa_pairs.filter((q) => q.answer !== null && q.answer !== undefined);
  const currentQA = interview.qa_pairs[interview.qa_pairs.length - 1];

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMicSupported(false); return; }
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setAnswer((prev) => (prev ? prev + " " + text : text));
    };
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    recognitionRef.current = rec;
  }, []);

  useEffect(() => {
    if (!currentQA || !window.speechSynthesis) return;
    if (spokenForRef.current === currentQA.question_number) return;
    spokenForRef.current = currentQA.question_number;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(currentQA.question);
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(u);
  }, [currentQA]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [interview.qa_pairs.length]);

  const toggleListen = () => {
    if (!micSupported || !recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) { /* already started */ }
    }
  };

  const handleSubmit = async () => {
    if (!answer.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setError("");
    try {
      const updated = await apiSubmitAnswer(interview.id, answer.trim());
      setAnswer("");
      setInterview(updated);
      if (updated.status === "completed") {
        onComplete(updated);
      }
    } catch (e) {
      setError("Couldn't submit your answer. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const avgCat = (key) => {
    if (answeredPairs.length === 0) return 0;
    return Math.round((answeredPairs.reduce((s, q) => s + (q[key] || 0), 0) / answeredPairs.length) * 10);
  };
  const radarData = CATS.map((c) => ({ subject: CAT_LABEL[c], value: avgCat(c), fullMark: 100 }));

  const isThinking = !currentQA;
  const showingUnanswered = currentQA && currentQA.answer == null;

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Sidebar active="interview" onNavigate={onNavigate} onLogout={onLogout} user={user} />

      <div className="flex-1 bg-gray-100 rounded-l-3xl p-4 md:p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <ChevronLeft size={18} className="text-gray-400" />
            <h1 className="font-bold text-gray-900 text-lg">Interview for {interview.role}</h1>
            <span className="text-gray-400 text-sm">| {interview.interview_type}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs bg-purple-100 text-purple-700 font-semibold px-3 py-1.5 rounded-full">
              {interview.difficulty} · Q{Math.min(interview.qa_pairs.length, interview.total_questions)}/{interview.total_questions}
            </span>
            <Bell size={18} className="text-gray-400" />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-2 mb-4">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[280px]">
              <div className={`w-24 h-24 rounded-full bg-purple-600 flex items-center justify-center mb-4 ${isSpeaking ? "animate-pulse" : ""}`}>
                <Bot size={44} className="text-white" />
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">
                {isThinking ? "Thinking..." : isSubmitting ? "Analyzing your answer" : isSpeaking ? "Speaking" : "Interview AI"}
              </p>
              {isSubmitting ? (
                <div className="flex items-center gap-2 text-gray-300 text-sm">
                  <Loader2 size={16} className="animate-spin" /> Scoring your response...
                </div>
              ) : (
                <p className="text-white text-center text-lg font-medium max-w-md">
                  {currentQA ? currentQA.question : "Preparing your first question..."}
                </p>
              )}
              {currentQA?.topic && (
                <span className="mt-3 text-[11px] text-purple-300 bg-purple-900/40 px-2.5 py-1 rounded-full">{currentQA.topic}</span>
              )}
            </div>

            <div className="bg-white rounded-3xl p-5 mt-5">
              <div className="flex items-center gap-2 mb-3">
                <Volume2 size={16} className="text-purple-600" />
                <p className="text-sm text-gray-500">Your answer</p>
              </div>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer, or use the mic..."
                disabled={!showingUnanswered || isSubmitting}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-800 min-h-[90px] focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              <div className="flex items-center justify-between mt-3">
                <button
                  onClick={toggleListen}
                  disabled={!micSupported}
                  className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl border ${
                    isListening ? "bg-red-50 border-red-300 text-red-600" : "border-gray-200 text-gray-600"
                  } ${!micSupported ? "opacity-40 cursor-not-allowed" : ""}`}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  {isListening ? "Stop listening" : "Speak answer"}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!answer.trim() || isSubmitting || !showingUnanswered}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-sm font-semibold px-5 py-2 rounded-xl"
                >
                  <Send size={15} /> Submit answer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 mt-5">
              <div className="bg-white rounded-3xl p-5">
                <p className="font-bold text-gray-900 text-sm mb-1">Performance Radar</p>
                <p className="text-xs text-gray-400 mb-2">Live average across answered questions</p>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius={70}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#6b7280" }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.35} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5">
                <p className="font-bold text-gray-900 text-sm mb-1">Round-by-round score</p>
                <p className="text-xs text-gray-400 mb-3">Overall score per question, out of 10</p>
                <div className="space-y-3">
                  {answeredPairs.length === 0 && <p className="text-xs text-gray-400">Answer your first question to see progress.</p>}
                  {answeredPairs.map((q, i) => (
                    <div key={q.question_number}>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Q{i + 1} · {q.topic}</span>
                        <span className="font-semibold text-gray-700">{q.overall.toFixed(1)}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${q.overall >= 7.5 ? "bg-emerald-500" : q.overall >= 5 ? "bg-purple-500" : "bg-red-400"}`}
                          style={{ width: `${q.overall * 10}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 flex flex-col h-[640px]">
            <p className="font-bold text-gray-900 text-sm mb-3 px-1">Transcript</p>
            <div className="flex-1 overflow-y-auto space-y-3 px-1">
              {interview.qa_pairs.map((q) => (
                <div key={q.question_number}>
                  <div className="flex justify-start mb-2">
                    <div className="max-w-[85%] rounded-2xl px-3.5 py-2 text-sm bg-gray-100 text-gray-800">
                      {q.question}
                    </div>
                  </div>
                  {q.answer && (
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl px-3.5 py-2 text-sm bg-purple-600 text-white">
                        {q.answer}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

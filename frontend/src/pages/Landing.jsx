import React, { useState, useEffect, useRef } from "react";
import { Bot, Sparkles } from "lucide-react";
import { devLogin, googleLogin } from "../api";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function Landing({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDevLogin, setShowDevLogin] = useState(!GOOGLE_CLIENT_ID);
  const googleBtnRef = useRef(null);

  const submit = async () => {
    if (!name.trim() || !email.trim()) return;
    setLoading(true);
    setError("");
    try {
      const user = await devLogin(name.trim(), email.trim());
      onLogin(user);
    } catch (e) {
      setError("Couldn't reach the backend. Is it running on http://localhost:8000?");
    } finally {
      setLoading(false);
    }
  };

  // Wire up "Sign in with Google" (Google Identity Services) once the
  // script from index.html has loaded and we have a client ID configured.
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;

    const handleCredentialResponse = async (response) => {
      setLoading(true);
      setError("");
      try {
        const user = await googleLogin(response.credential);
        onLogin(user);
      } catch (e) {
        setError("Google sign-in failed. Check that GOOGLE_CLIENT_ID matches on frontend and backend.");
      } finally {
        setLoading(false);
      }
    };

    const init = () => {
      if (cancelled || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });
      if (googleBtnRef.current) {
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          width: 280,
          text: "continue_with",
        });
      }
    };

    // The GIS script is loaded async in index.html - poll briefly until it's ready.
    if (window.google?.accounts?.id) {
      init();
    } else {
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(interval);
          init();
        }
      }, 100);
      setTimeout(() => clearInterval(interval), 10000);
      return () => { cancelled = true; clearInterval(interval); };
    }

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-purple-600 flex items-center justify-center mx-auto mb-4">
          <Bot size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">InterVue AI</h1>
        <p className="text-sm text-gray-500 mb-8">Your AI-powered interview coach.</p>

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        {GOOGLE_CLIENT_ID && (
          <div className="flex justify-center mb-4">
            <div ref={googleBtnRef} />
          </div>
        )}

        {GOOGLE_CLIENT_ID && !showDevLogin && (
          <button
            onClick={() => setShowDevLogin(true)}
            className="text-xs text-gray-400 hover:text-gray-600 mb-2"
          >
            Use a name/email instead
          </button>
        )}

        {showDevLogin && (
          <>
            {GOOGLE_CLIENT_ID && (
              <div className="flex items-center gap-3 my-4">
                <div className="h-px bg-gray-200 flex-1" />
                <span className="text-[11px] text-gray-400 uppercase">or</span>
                <div className="h-px bg-gray-200 flex-1" />
              </div>
            )}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-purple-300"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-purple-300"
            />

            <button
              onClick={submit}
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              <Sparkles size={16} /> {loading ? "Signing in..." : "Continue"}
            </button>
          </>
        )}

        {!GOOGLE_CLIENT_ID && (
          <p className="text-[11px] text-gray-400 mt-6">
            This is a dev login for local testing. Set{" "}
            <code className="bg-gray-100 px-1 rounded">VITE_GOOGLE_CLIENT_ID</code> (and the
            matching backend <code className="bg-gray-100 px-1 rounded">GOOGLE_CLIENT_ID</code>)
            to enable real "Sign in with Google" — see the README.
          </p>
        )}
      </div>
    </div>
  );
}

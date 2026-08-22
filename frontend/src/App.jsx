import React, { useState } from "react";
import Landing from "./pages/Landing.jsx";
import Setup from "./pages/Setup.jsx";
import Interview from "./pages/Interview.jsx";
import Report from "./pages/Report.jsx";
import Insights from "./pages/Insights.jsx";
import Settings from "./pages/Settings.jsx";
import Faq from "./pages/Faq.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

// Sidebar item id -> screen this app manages internally.
const NAV_TARGETS = {
  dashboard: "setup",
  interview: "interview",
  insights: "insights",
  talent: "talent",
  faq: "faq",
  settings: "settings",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [interview, setInterview] = useState(null);
  const [screen, setScreen] = useState("landing"); // landing | setup | interview | report | insights | settings | faq | talent

  const handleLogout = () => {
    setUser(null);
    setInterview(null);
    setScreen("landing");
  };

  const handleNavigate = (target) => {
    if (target === "interview" && !interview) {
      // Nothing in progress - send them to start a new one instead of a dead screen.
      setScreen("setup");
      return;
    }
    setScreen(NAV_TARGETS[target] || "setup");
  };

  if (screen === "landing" || !user) {
    return (
      <Landing
        onLogin={(u) => {
          setUser(u);
          setScreen("setup");
        }}
      />
    );
  }

  if (screen === "setup") {
    return (
      <Setup
        user={user}
        onStart={(iv) => {
          setInterview(iv);
          setScreen("interview");
        }}
      />
    );
  }

  if (screen === "interview" && interview) {
    return (
      <Interview
        interview={interview}
        setInterview={setInterview}
        onComplete={(iv) => {
          setInterview(iv);
          setScreen("report");
        }}
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
    );
  }

  if (screen === "report" && interview) {
    return (
      <Report
        interview={interview}
        onRestart={() => {
          setInterview(null);
          setScreen("setup");
        }}
      />
    );
  }

  if (screen === "insights") {
    return (
      <Insights
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onResume={(iv) => {
          setInterview(iv);
          setScreen("interview");
        }}
      />
    );
  }

  if (screen === "settings") {
    return (
      <Settings
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onUserUpdate={setUser}
      />
    );
  }

  if (screen === "faq") {
    return <Faq user={user} onNavigate={handleNavigate} onLogout={handleLogout} />;
  }

  if (screen === "talent") {
    return (
      <ComingSoon
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        active="talent"
        title="Talent"
        description="Talent matching (connecting your interview results to open roles) is coming soon."
      />
    );
  }

  return null;
}

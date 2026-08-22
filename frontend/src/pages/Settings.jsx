import React, { useState } from "react";
import { Save, LogOut, Mail, ShieldCheck } from "lucide-react";
import PageLayout from "../components/PageLayout";
import { updateUser } from "../api";

export default function Settings({ user, onNavigate, onLogout, onUserUpdate }) {
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (!name.trim() || name === user.name) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await updateUser(user.id, name.trim());
      onUserUpdate(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError("Couldn't save your changes. Is the backend running?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout
      active="settings"
      onNavigate={onNavigate}
      onLogout={onLogout}
      user={user}
      title="Settings"
      subtitle="Manage your account."
    >
      <div className="bg-white rounded-3xl p-6 mb-5">
        <h3 className="font-bold text-gray-900 text-sm mb-4">Profile</h3>

        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Display name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-purple-300"
        />

        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Email</label>
        <div className="flex items-center gap-2 text-sm text-gray-500 border border-gray-100 bg-gray-50 rounded-xl px-4 py-2.5 mb-1">
          <Mail size={14} /> {user.email}
        </div>
        <p className="text-[11px] text-gray-400 mb-5">
          {user.picture ? "Signed in with Google — email is managed by your Google account." : "Email can't be changed here."}
        </p>

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        <button
          onClick={save}
          disabled={saving || !name.trim() || name === user.name}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
        >
          <Save size={15} /> {saving ? "Saving..." : saved ? "Saved!" : "Save changes"}
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 mb-5">
        <h3 className="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
          <ShieldCheck size={16} className="text-purple-600" /> Sign-in method
        </h3>
        <p className="text-xs text-gray-500">
          {user.picture ? "Google account" : "Dev login (name/email, no password)"}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6">
        <h3 className="font-bold text-gray-900 text-sm mb-2">Log out</h3>
        <p className="text-xs text-gray-500 mb-4">You'll need to sign in again to start or resume an interview.</p>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
        >
          <LogOut size={15} /> Log out
        </button>
      </div>
    </PageLayout>
  );
}

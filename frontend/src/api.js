const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export function devLogin(name, email) {
  return request("/auth/dev-login", {
    method: "POST",
    body: JSON.stringify({ name, email }),
  });
}

export function googleLogin(credential) {
  return request("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  });
}

export function updateUser(userId, name) {
  return request(`/auth/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function createInterview(payload) {
  return request("/interviews/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getInterview(id) {
  return request(`/interviews/${id}`);
}

export function submitAnswer(id, answer) {
  return request(`/interviews/${id}/answer`, {
    method: "POST",
    body: JSON.stringify({ answer }),
  });
}

export function getHistory(userId) {
  return request(`/interviews/history/${userId}`);
}

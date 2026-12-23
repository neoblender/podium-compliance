/* ============================================================================
 * Podium Compliance — Dual-Mode Cloud + Local Demo API Client
 * ============================================================================ */
(function () {
  const LS_STUDIES = "podium_compliance_studies_v1";
  const CADENCE_ADMIN_URL = "https://cadenceclinical-admin.netlify.app";

  const state = {
    mode: "local",
    user: null,
    peerSsoToken: "",
    needsSetup: false,
    envStatus: { aiConfigured: false },
  };

  function decorateSuiteUrl(rawUrl) {
    if (!state.peerSsoToken || !rawUrl) return rawUrl;
    try {
      const u = new URL(rawUrl);
      if (/\.netlify\.app$/i.test(u.hostname) && !u.searchParams.has("sso")) {
        u.searchParams.set("sso", state.peerSsoToken);
        return u.toString();
      }
    } catch (_e) {}
    return rawUrl;
  }

  if (typeof document !== "undefined") {
    document.addEventListener("click", (e) => {
      if (!state.peerSsoToken || !e.target || !e.target.closest) return;
      const a = e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (/^https:\/\/(podium-[a-z0-9-]+|sitepulse-ssu)\.netlify\.app/i.test(href)) {
        a.href = decorateSuiteUrl(href);
      }
    }, true);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function loadLocalStudies() {
    try {
      const raw = localStorage.getItem(LS_STUDIES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (!parsed.some((s) => s.code === "CRD-405") && Array.isArray(window.PC_SAMPLES)) {
            const crd = window.PC_SAMPLES.find((s) => s.code === "CRD-405");
            if (crd) { parsed.push(clone(crd)); saveLocalStudies(parsed); }
          }
          return parsed;
        }
      }
    } catch (_e) { /* ignore */ }
    const seed = clone(window.PC_SAMPLES || []);
    saveLocalStudies(seed);
    return seed;
  }

  function saveLocalStudies(list) {
    try {
      localStorage.setItem(LS_STUDIES, JSON.stringify(list));
    } catch (_e) { /* ignore */ }
  }

  async function checkSession() {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        state.mode = "local";
        state.user = {
          id: "demo-compliance",
          email: "compliance@cadenceclinical.com",
          firstName: "Clinical",
          lastName: "Compliance Lead",
          role: "admin",
          organization: "Cadence Clinical",
          allowedStudyIds: null,
        };
        return { mode: "local", user: state.user, needsSetup: false, envStatus: state.envStatus };
      }
      const data = await res.json();
      state.mode = "cloud";
      state.user = data.user || null;
      if (data.peerSsoToken) state.peerSsoToken = data.peerSsoToken;
      state.needsSetup = Boolean(data.needsSetup);
      state.envStatus = data.envStatus || { aiConfigured: false };
      return { mode: "cloud", user: state.user, needsSetup: state.needsSetup, envStatus: state.envStatus };
    } catch (_err) {
      state.mode = "local";
      state.user = {
        id: "demo-compliance",
        email: "compliance@cadenceclinical.com",
        firstName: "Clinical",
        lastName: "Compliance Lead",
        role: "admin",
        organization: "Cadence Clinical",
        allowedStudyIds: null,
      };
      return { mode: "local", user: state.user, needsSetup: false, envStatus: state.envStatus };
    }
  }

  async function exchangeSso(ssoToken) {
    const res = await fetch("/api/auth/sso-exchange", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ssoToken }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "SSO sign-in failed.");
    state.mode = "cloud";
    state.user = data.user;
    if (data.peerSsoToken) state.peerSsoToken = data.peerSsoToken;
    return data.user;
  }

  async function setupAdmin(payload) {
    const res = await fetch("/api/auth/setup", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Setup failed.");
    state.user = data.user;
    state.needsSetup = false;
    return data.user;
  }

  async function login(email, password) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Sign in failed.");
    state.user = data.user;
    if (data.peerSsoToken) state.peerSsoToken = data.peerSsoToken;
    return data.user;
  }

  async function logout() {
    if (state.mode === "cloud") {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
    }
    state.user = null;
  }

  async function listStudies() {
    if (state.mode !== "cloud") {
      return loadLocalStudies();
    }
    const res = await fetch("/api/studies", { credentials: "include" });
    if (!res.ok) throw new Error("Failed to load compliance studies.");
    const data = await res.json();
    let list = Array.isArray(data.studies) ? data.studies : [];
    const samples = clone(window.PC_SAMPLES || []);
    if (list.length === 0 && samples.length > 0) {
      await fetch("/api/studies?insertOnly=1", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ studies: samples }),
      }).catch(() => {});
      const after = await fetch("/api/studies", { credentials: "include" }).then((r) => r.ok ? r.json() : null).catch(() => null);
      if (after && Array.isArray(after.studies) && after.studies.length > 0) return after.studies;
    } else {
      const crdSample = samples.find((s) => s.code === "CRD-405");
      if (crdSample && !list.some((s) => String(s.code || "").toUpperCase() === "CRD-405")) {
        await fetch("/api/studies?insertOnly=1", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ studies: [crdSample] }),
        }).catch(() => {});
        const refreshed = await fetch("/api/studies", { credentials: "include" }).then((r) => r.ok ? r.json() : null).catch(() => null);
        if (refreshed && Array.isArray(refreshed.studies)) return refreshed.studies;
      }
    }
    return list;
  }

  async function saveStudy(study) {
    const localList = loadLocalStudies();
    const idx = localList.findIndex((s) => s.id === study.id);
    if (idx >= 0) localList[idx] = clone(study);
    else localList.unshift(clone(study));
    saveLocalStudies(localList);

    if (state.mode === "cloud" && state.user && state.user.role !== "read_only") {
      const res = await fetch(`/api/studies/${encodeURIComponent(study.id)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(study),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Cloud save failed.");
      }
    }
    return study;
  }

  async function runAiStream(mode, payload, callbacks) {
    const onStatus = (callbacks && callbacks.onStatus) || function () {};
    const onDelta = (callbacks && callbacks.onDelta) || function () {};
    if (state.mode !== "cloud") {
      return { aiPowered: false, fallback: true };
    }
    try {
      const res = await fetch("/api/ai/compliance", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, payload }),
      });
      if (!res.ok || !res.body) {
        return { aiPowered: false, fallback: true };
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let finalResult = null;
      let streamedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const chunk of parts) {
          const line = chunk.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          try {
            const evt = JSON.parse(line.slice(6));
            if (evt.type === "status") onStatus(evt.message || "Analyzing...");
            else if (evt.type === "delta" && evt.text) {
              streamedText += evt.text;
              onDelta(evt.text, streamedText);
            } else if (evt.type === "result") {
              finalResult = { aiPowered: true, result: evt.result };
            } else if (evt.type === "fallback" || evt.type === "error") {
              return { aiPowered: false, fallback: true, reason: evt.reason || evt.error };
            }
          } catch (_e) { /* ignore malformed chunk */ }
        }
      }
      if (mode === "ask") return { aiPowered: Boolean(streamedText), text: streamedText };
      return finalResult || { aiPowered: false, fallback: true };
    } catch (_err) {
      return { aiPowered: false, fallback: true };
    }
  }

  async function sendSupportMessage(subject, message, studyCode) {
    const u = state.user || {};
    const res = await fetch(`${CADENCE_ADMIN_URL}/api/public/message`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: `${u.firstName || "Compliance"} ${u.lastName || "User"}`.trim(),
        email: u.email || "user@sponsor.com",
        organization: u.organization || "Sponsor Team",
        sourceModule: "Podium Compliance",
        subject: subject || `Question regarding ${studyCode || "RBQM / RACT"}`,
        message,
      }),
    });
    if (!res.ok) throw new Error("Unable to reach Cadence Support Inbox.");
    return res.json();
  }

  window.PC_API = {
    state,
    getPeerSsoToken: () => state.peerSsoToken,
    CADENCE_ADMIN_URL,
    checkSession,
    exchangeSso,
    setupAdmin,
    login,
    logout,
    listStudies,
    saveStudy,
    decorateSuiteUrl,
    runAiStream,
    sendSupportMessage,
  };
})();

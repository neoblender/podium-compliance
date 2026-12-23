/* ============================================================================
 * Podium Compliance — ICH E8(R1) / ICH E6(R3) Quality & Risk Backbone App
 * Views:
 *   1. ctq     — Critical-to-Quality (CtQ) Factors + IB Safety Highlights
 *   2. advisor — Interactive AI Compliance Advisor (Sponsor Risk Interview)
 *   3. ract    — TransCelerate RACT Matrix + Versioned Snapshots
 *   4. qtl_kri — Study-Level QTLs & Site-Level KRIs Studio
 *   5. exports — Risk-Proportionate Plan Directives & Excel/Word/JSON Exports
 *   6. copilot — RBQM & FDA BIMO / EMA GCP Inspection AI Co-Pilot
 * ============================================================================ */
(function () {
  const appState = {
    studies: [],
    activeStudyId: "",
    activeView: "ctq",
    ractCategoryFilter: "ALL",
    copilotHistory: [],
  };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function showToast(msg) {
    const host = document.getElementById("toastHost");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3800);
  }

  function setAiBanner(visible, text) {
    const banner = document.getElementById("aiStatusBanner");
    const txt = document.getElementById("aiStatusText");
    if (!banner || !txt) return;
    if (visible) {
      txt.textContent = text || "Claude Opus 5.5 Compliance Advisor is analyzing...";
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  }

  function openModal(title, html) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    document.getElementById("modalBackdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modalBackdrop").classList.add("hidden");
  }

  function getActiveStudy() {
    return appState.studies.find((s) => s.id === appState.activeStudyId) || appState.studies[0] || null;
  }

  function calcRactScore(row) {
    const i = Number(row.impact) || 1;
    const l = Number(row.likelihood) || 1;
    const d = Number(row.detectability) || 1;
    return i * l * d;
  }

  function ractLevelFromScore(score) {
    if (score >= 15) return { label: "HIGH", cls: "risk-high" };
    if (score >= 8) return { label: "MEDIUM", cls: "risk-med" };
    return { label: "LOW", cls: "risk-low" };
  }

  function residualBadge(level) {
    const norm = String(level || "Low").toUpperCase();
    if (norm.startsWith("HIGH")) return `<span class="risk-pill risk-high">HIGH</span>`;
    if (norm.startsWith("MED")) return `<span class="risk-pill risk-med">MEDIUM</span>`;
    return `<span class="risk-pill risk-low">LOW</span>`;
  }

  function dimClass(dim) {
    const s = String(dim || "").toLowerCase();
    if (s.includes("safety") || s.includes("right")) return "dim-safety";
    if (s.includes("estimand") || s.includes("endpoint")) return "dim-estimand";
    return "dim-ip";
  }

  async function persistActiveStudy(toastMsg) {
    const st = getActiveStudy();
    if (!st) return;
    await window.PC_API.saveStudy(st);
    renderHeaderAndKpis();
    if (toastMsg) showToast(toastMsg);
  }

  // ==========================================================================
  // USDM v3.0 / PODIUM SOURCE INGESTION (?ingestUsdm= OR .usdm.json file)
  // ==========================================================================
  function decodeBase64UrlJson(b64) {
    const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
    const pad = norm + "=".repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const text = new TextDecoder().decode(bytes);
    return JSON.parse(text);
  }

  async function ingestUsdmPackage(pkg) {
    const usdmStudy = pkg && pkg.study ? pkg.study : pkg;
    if (!usdmStudy) throw new Error("Unrecognized USDM v3.0 package.");

    const ver = (Array.isArray(usdmStudy.versions) && usdmStudy.versions[0]) || {};
    const design = (Array.isArray(ver.studyDesigns) && ver.studyDesigns[0]) || {};
    const code = String(usdmStudy.name || usdmStudy.code || "NEW-STUDY").trim();
    const acronym = String(usdmStudy.acronym || usdmStudy.studyName || "").trim();
    const sponsor = String(ver.sponsor || usdmStudy.sponsor || "Sponsor Team").trim();
    const phase = String(ver.studyPhase || usdmStudy.phase || "Phase II/III").trim();
    const protoVer = String(ver.versionIdentifier || "Protocol v1.0").trim();
    const ibVer = String(ver.ibVersionIdentifier || "IB v1.0").trim();
    const ibInfo = design.investigatorBrochureReferenceSafetyInfo || usdmStudy.ibIntelligence || {};
    const estimands = Array.isArray(design.objectivesAndEstimands) ? design.objectivesAndEstimands : [];
    const primaryObj = estimands.find((e) => String(e.level || "").toLowerCase().includes("primary")) || estimands[0] || {};
    const primaryEstimandText = primaryObj.endpoint
      ? `${primaryObj.endpoint} (${primaryObj.estimandPopulation || "ITT"}, ${primaryObj.intercurrentEventStrategy || "Treatment-Policy"})`
      : "Primary Efficacy & Safety Estimand per USDM v3.0";

    const ibHighlights = [];
    if (Array.isArray(ibInfo.rsiKeyRisks)) {
      ibInfo.rsiKeyRisks.forEach((r) => {
        if (typeof r === "string") ibHighlights.push(r);
        else if (r && r.event) ibHighlights.push(`${r.event}: ${r.incidence || ""} — ${r.mitigation || r.monitoring || ""}`.trim());
      });
    }
    if (ibInfo.pkDdiHighlights) ibHighlights.push(`PK / DDI: ${ibInfo.pkDdiHighlights}`);
    if (ibInfo.storageAndHandling) ibHighlights.push(`CMC / Handling: ${ibInfo.storageAndHandling}`);
    if (ibHighlights.length === 0) {
      ibHighlights.push("Reference Safety Information (RSI) & stopping rules synced from Podium Source.");
    }

    // Check if study code already exists -> refresh sourceSync while preserving custom RACT/CtQs
    const existing = appState.studies.find((s) => s.code.toUpperCase() === code.toUpperCase());
    if (existing) {
      existing.acronym = acronym || existing.acronym;
      existing.sponsor = sponsor || existing.sponsor;
      existing.phase = phase || existing.phase;
      existing.plannedSites = Number(design.plannedSites) || existing.plannedSites;
      existing.plannedCountries = Array.isArray(design.plannedCountries)
        ? design.plannedCountries.length
        : (Number(design.plannedCountries) || existing.plannedCountries);
      existing.plannedEnrollment = Number(design.targetEnrollment) || existing.plannedEnrollment;
      existing.sourceSync = {
        syncedFrom: "Podium Source SDR (CDISC USDM v3.0)",
        protocolVersion: protoVer,
        ibVersion: ibVer,
        syncedAt: new Date().toISOString().slice(0, 10),
        primaryEstimand: primaryEstimandText,
        ibSafetyHighlights: ibHighlights,
      };
      appState.activeStudyId = existing.id;
      await window.PC_API.saveStudy(existing);
      showToast(`Synced ${code} (${protoVer} + ${ibVer}) from Podium Source!`);
      return existing;
    }

    // Otherwise create a rich tailored Compliance Backbone from USDM + IB!
    const armsLabel = Array.isArray(design.studyArms)
      ? design.studyArms.map((a) => a.name || a.intervention || "").filter(Boolean).join(" vs. ")
      : "";
    const newStudy = {
      id: `pc_${code.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      code,
      acronym: acronym || "USDM-SYNC",
      sponsor,
      phase,
      therapeuticArea: usdmStudy.officialTitle || "Clinical Development",
      indication: usdmStudy.officialTitle || `${code} Clinical Trial`,
      investigationalProduct: armsLabel || "Investigational Medicinal Product per USDM Arms",
      plannedSites: Number(design.plannedSites) || 45,
      plannedCountries: Array.isArray(design.plannedCountries) ? design.plannedCountries.length : (Number(design.plannedCountries) || 6),
      plannedEnrollment: Number(design.targetEnrollment) || 180,
      sourceSync: {
        syncedFrom: "Podium Source SDR (CDISC USDM v3.0)",
        protocolVersion: protoVer,
        ibVersion: ibVer,
        syncedAt: new Date().toISOString().slice(0, 10),
        primaryEstimand: primaryEstimandText,
        ibSafetyHighlights: ibHighlights,
      },
      executiveSummary: `Quality-by-Design (ICH E8 R1) and Risk-Proportionate Oversight (ICH E6 R3) backbone automatically initialized from Podium Source (${protoVer} + ${ibVer}) protecting ${primaryEstimandText} and IB Reference Safety Information.`,
      ctqFactors: [
        {
          id: uid("ctq"),
          dimension: "Participant Safety & Rights",
          factor: "IB Reference Safety Information (RSI) Surveillance & Stopping Rule Compliance",
          rationale: ibHighlights[0],
          criticalDataOrProcess: "24-hour SAE/AESI reporting, pre-dose safety lab/symptom verification, and valid Informed Consent prior to screening procedures.",
          downstreamPlanLink: "SMP: 24h Medical Monitor Alert | CMP: 100% SDV on ICF & AESIs",
        },
        {
          id: uid("ctq"),
          dimension: "Primary Estimand Reliability",
          factor: `Completeness & Window Adherence for Primary Endpoint: ${primaryObj.endpoint || "Primary Efficacy Measure"}`,
          rationale: "Missing or out-of-window primary assessments degrade statistical power and introduce intercurrent-event bias.",
          criticalDataOrProcess: primaryEstimandText,
          downstreamPlanLink: "CMP: 100% Endpoint Verification | DMP: Automated Visit-Window Check",
        },
        {
          id: uid("ctq"),
          dimension: "IP & Operational Integrity",
          factor: "Investigational Product Storage, Preparation & Blinding/Randomization Integrity",
          rationale: ibInfo.storageAndHandling || "Accurate IRT treatment assignment and cold-chain stability are critical to evaluable exposure.",
          criticalDataOrProcess: `${design.blindingSchema || "Protocol"} randomization via IRT and continuous temperature monitoring.`,
          downstreamPlanLink: "Pharmacy Manual: Accountability & Excursion Gate",
        },
      ],
      advisorQuestions: [
        {
          id: uid("adv"),
          domain: "Site Experience",
          question: `What percentage of planned sites for ${code} have prior experience with this mechanism of action and primary endpoint workflow?`,
          whyItMatters: "Inexperienced sites require earlier first-participant monitoring and scenario-based SIV training.",
          lowOption: ">75% experienced academic/specialty centers",
          modOption: "50%–75% experienced; ~30% new regional sites",
          highOption: "<50% experienced sites",
          selectedTier: "mod",
          notes: "Seeded from Podium Source USDM v3.0 — confirm site experience mix with Clinical Operations.",
        },
        {
          id: uid("adv"),
          domain: "Endpoint Capture",
          question: "How is the primary efficacy endpoint captured and transferred into the clinical database?",
          whyItMatters: "Manual transcription or multi-step vendor uploads heighten missing-data risk.",
          lowOption: "Direct electronic capture / automated central vendor feed",
          modOption: "Portal upload or site worksheet transcribed within 5 business days",
          highOption: "Paper source with delayed batch transcription",
          selectedTier: "mod",
          notes: "",
        },
        {
          id: uid("adv"),
          domain: "IP & Pharmacy",
          question: "Does Investigational Product require complex compounding, ultra-cold storage, or unblinded pharmacist preparation?",
          whyItMatters: "Complex pharmacy steps require dedicated IP monitoring and dual-sign preparation checklists.",
          lowOption: "Room-temperature oral/prefilled kit with simple barcode dispense",
          modOption: "Refrigerated/frozen biologics with standard reconstitution",
          highOption: "Ultra-cold (-80°C), strict diluent lock, or short (<4h) post-prep stability",
          selectedTier: "mod",
          notes: "",
        },
      ],
      ractRows: [
        {
          id: uid("ract"),
          category: "Safety & PV",
          riskStatement: `If IB-identified safety signals (${ibHighlights[0].slice(0, 80)}) are not detected prior to repeat dosing, participant safety may be compromised.`,
          linkedCtq: "IB Reference Safety Information (RSI) Surveillance & Stopping Rule Compliance",
          impact: 3,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Mitigate & Gate",
          mitigationPlan: "Pre-dose safety checklist in EDC + 24h AESI notification to Sponsor Medical Monitor.",
          targetPlanManual: "Safety Management Plan (SMP)",
          residualLevel: "Low",
        },
        {
          id: uid("ract"),
          category: "Primary Endpoint",
          riskStatement: `If primary endpoint assessments (${primaryObj.endpoint || "Primary Endpoint"}) occur outside protocol windows or drop out post-discontinuation, primary estimand validity degrades.`,
          linkedCtq: `Completeness & Window Adherence for Primary Endpoint: ${primaryObj.endpoint || "Primary Efficacy Measure"}`,
          impact: 3,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Central Monitor",
          mitigationPlan: "Automated calendar visit-window reminders + weekly missing-endpoint KRI surveillance.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low",
        },
      ],
      ractSnapshots: [
        {
          version: `v1.0 — Synced from Podium Source (${protoVer})`,
          date: new Date().toISOString().slice(0, 10),
          author: "Podium Source USDM Connector",
          summary: `Auto-initialized from ${protoVer} + ${ibVer}.`,
        },
      ],
      qtls: [
        {
          id: uid("qtl"),
          parameter: `Missing or Non-Evaluable Primary Endpoint Assessments (${primaryObj.endpoint || "Primary Endpoint"})`,
          linkedEstimandOrSafety: primaryEstimandText,
          actionThreshold: "> 5.0% of randomized participants",
          breachLimit: "> 8.5% of randomized participants",
          currentSimulatedValue: "0.0% (Pre-FPI)",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Root-cause investigation, site/vendor CAPA, and CSR documentation if breached.",
        },
      ],
      kris: [
        {
          id: uid("kri"),
          metric: "SAE / AESI Reporting Timeliness (<= 24 Hours)",
          category: "Safety & PV",
          greenRange: "100% <= 24h",
          amberRange: "1 event 24–48h",
          redRange: "Any event > 48h",
          frequency: "Weekly",
          triggeredAction: "Medical Monitor outreach and targeted safety SDR.",
        },
        {
          id: uid("kri"),
          metric: "Median eCRF Entry Lag",
          category: "Data Quality",
          greenRange: "<= 5 days",
          amberRange: "6 – 10 days",
          redRange: "> 10 days",
          frequency: "Bi-weekly",
          triggeredAction: "Targeted remote CRA follow-up.",
        },
      ],
      planDirectives: [
        {
          planName: "Clinical Monitoring Plan (CMP)",
          riskTier: "ICH E6(R3) Risk-Proportionate RBQM",
          sdvSdrRule: "100% SDV/SDR on Informed Consent, Eligibility, Primary Endpoint, SAEs/AESIs, and IP Accountability; 15%–20% risk-based sampling on routine assessments.",
          keyControls: "Early monitoring review after 1st participant screened/randomized at each site; KRI-driven visit frequency.",
          rationale: `Proportional to ${code} USDM v3.0 estimand & IB risk profile.`,
        },
        {
          planName: "Safety Management Plan (SMP)",
          riskTier: "IB RSI Aligned Surveillance",
          sdvSdrRule: "24-hour SAE/AESI reporting and periodic aggregate safety signal review.",
          keyControls: ibHighlights[0],
          rationale: `Aligned with ${ibVer}.`,
        },
      ],
    };

    appState.studies.unshift(newStudy);
    appState.activeStudyId = newStudy.id;
    await window.PC_API.saveStudy(newStudy);
    showToast(`Ingested ${code} (${protoVer} + ${ibVer}) into Podium Compliance!`);
    return newStudy;
  }

  // ==========================================================================
  // DETERMINISTIC + AI CALIBRATION FROM SPONSOR ADVISOR INTERVIEW
  // ==========================================================================
  async function calibrateFromAdvisorInterview() {
    const st = getActiveStudy();
    if (!st) return;

    setAiBanner(true, "Calibrating RACT scores, Study QTLs, Site KRIs & Risk-Proportionate Plan Directives from Sponsor Interview...");

    const aiRes = await window.PC_API.runAiStream(
      "synthesize_ract_qtls_kris",
      {
        code: st.code,
        phase: st.phase,
        indication: st.indication,
        investigationalProduct: st.investigationalProduct,
        sourceSync: st.sourceSync,
        advisorAnswers: st.advisorQuestions,
      },
      {
        onStatus: (msg) => setAiBanner(true, msg),
      }
    );

    if (aiRes.aiPowered && aiRes.result) {
      const r = aiRes.result;
      if (r.executiveSummary) st.executiveSummary = r.executiveSummary;
      if (Array.isArray(r.ctqFactors) && r.ctqFactors.length) st.ctqFactors = r.ctqFactors;
      if (Array.isArray(r.ractRows) && r.ractRows.length) st.ractRows = r.ractRows;
      if (Array.isArray(r.qtls) && r.qtls.length) st.qtls = r.qtls;
      if (Array.isArray(r.kris) && r.kris.length) st.kris = r.kris;
      if (Array.isArray(r.planDirectives) && r.planDirectives.length) st.planDirectives = r.planDirectives;
      setAiBanner(false);
      await persistActiveStudy("Claude Opus 5.5 calibrated RACT, QTLs, KRIs & Plan Directives!");
      appState.activeView = "ract";
      renderAll();
      return;
    }

    // Deterministic ICH E6(R3) calibration engine when running in Local Demo / offline
    const qs = st.advisorQuestions || [];
    const highCount = qs.filter((q) => q.selectedTier === "high").length;
    const lowCount = qs.filter((q) => q.selectedTier === "low").length;

    const domainToCategory = {
      "Site Experience": "Site Operations",
      "Endpoint Capture": "Primary Endpoint",
      "Safety Escalation": "Safety & PV",
      "IP & Pharmacy": "Investigational Product",
      "Eligibility & Biomarker": "Eligibility & Consent",
      "Patient & eCOA": "Primary Endpoint",
      "Vendor Chain": "Data & Vendors",
      "CRO Oversight": "Site Operations",
    };

    qs.forEach((q) => {
      const targetCat = domainToCategory[q.domain] || "";
      const matchingRows = (st.ractRows || []).filter(
        (r) => r.category.toLowerCase().includes(targetCat.toLowerCase().split(" ")[0])
      );
      matchingRows.forEach((row) => {
        if (q.selectedTier === "high") {
          row.likelihood = 3;
          row.detectability = Math.max(2, Number(row.detectability) || 2);
          row.residualLevel = "Medium";
        } else if (q.selectedTier === "low") {
          row.likelihood = Math.min(2, Number(row.likelihood) || 2);
          row.detectability = 1;
          row.residualLevel = "Low";
        } else {
          row.likelihood = 2;
          row.residualLevel = row.impact >= 3 && row.detectability >= 3 ? "Medium" : "Low";
        }
      });

      // If sponsor flagged HIGH risk on a domain not yet elevated, ensure an explicit RACT item exists
      if (q.selectedTier === "high" && matchingRows.length === 0) {
        st.ractRows.unshift({
          id: uid("ract"),
          category: targetCat || "Site Operations",
          riskStatement: `Sponsor Risk Interview flagged High Operational Risk in ${q.domain}: ${q.highOption}.`,
          linkedCtq: (st.ctqFactors[0] && st.ctqFactors[0].factor) || "Core Study Quality",
          impact: 3,
          likelihood: 3,
          detectability: 2,
          controlStrategy: "Intensified RBQM Control",
          mitigationPlan: q.notes
            ? `Targeted control per Sponsor note: ${q.notes}`
            : `Deploy intensified early monitoring, mandatory SIV simulation, and bi-weekly KRI surveillance for ${q.domain}.`,
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Medium",
        });
      }
    });

    // Proportional CMP SDV rule adjustment per ICH E6(R3)
    const cmpDirective = (st.planDirectives || []).find((p) => p.planName.includes("Monitoring Plan"));
    if (cmpDirective) {
      const routineSamplePct = highCount >= 3 ? "35%" : highCount >= 1 ? "25%" : "15%";
      cmpDirective.riskTier =
        highCount >= 3
          ? "Intensified Hybrid RBQM (Elevated Operational Risk)"
          : lowCount >= Math.ceil(qs.length * 0.6)
          ? "Streamlined Central-First RBQM (Strong Electronic Gates)"
          : "ICH E6(R3) Risk-Proportionate Hybrid RBQM";
      cmpDirective.sdvSdrRule = `100% SDV/SDR strictly on Informed Consent, Eligibility, Primary Endpoint, SAEs/AESIs, and IP Accountability; ${routineSamplePct} risk-based sampling on non-critical fields (calibrated from ${highCount} High / ${qs.length - highCount - lowCount} Mod / ${lowCount} Low Advisor responses).`;
    }

    st.ractSnapshots = st.ractSnapshots || [];
    st.ractSnapshots.unshift({
      version: `v1.${st.ractSnapshots.length} — Advisor Recalibration`,
      date: new Date().toISOString().slice(0, 10),
      author: (window.PC_API.state.user && window.PC_API.state.user.firstName) || "Compliance Lead",
      summary: `Recalibrated from ${qs.length} Advisor domains (${highCount} High, ${qs.length - highCount - lowCount} Moderate, ${lowCount} Low).`,
    });

    setAiBanner(false);
    await persistActiveStudy("Recalibrated RACT scores & CMP risk-proportionate directives from Interview!");
    appState.activeView = "ract";
    renderAll();
  }

  // ==========================================================================
  // RENDER HEADER, SIDEBAR & KPI STRIP
  // ==========================================================================
  function renderStudySelect() {
    const sel = document.getElementById("studySelect");
    if (!sel) return;
    sel.innerHTML = appState.studies
      .map(
        (s) =>
          `<option value="${esc(s.id)}" ${s.id === appState.activeStudyId ? "selected" : ""}>${esc(s.code)} · ${esc(s.acronym || s.phase)}</option>`
      )
      .join("");
  }

  function renderHeaderAndKpis() {
    const st = getActiveStudy();
    if (!st) return;

    document.getElementById("hdrPhase").textContent = st.phase || "Clinical Trial";
    document.getElementById("hdrTitle").textContent = `${st.code}${st.acronym ? " · " + st.acronym : ""}`;
    document.getElementById("hdrSponsor").textContent = st.sponsor || "Sponsor";
    document.getElementById("hdrSubtitle").textContent = `${st.indication || ""} — ${st.investigationalProduct || ""}`;

    const sync = st.sourceSync || {};
    document.getElementById("sourceSyncPill").innerHTML = `
      <strong>🔗 ${esc(sync.syncedFrom || "Podium Source SDR")}</strong><br/>
      ${esc(sync.protocolVersion || "Protocol v1.0")} · ${esc(sync.ibVersion || "IB v1.0")}
    `;

    // Counts & RACT breakdown
    const ctqs = st.ctqFactors || [];
    const qs = st.advisorQuestions || [];
    const racts = st.ractRows || [];
    const qtls = st.qtls || [];
    const kris = st.kris || [];

    document.getElementById("badgeCtq").textContent = String(ctqs.length);
    document.getElementById("badgeAdvisor").textContent = String(qs.length);
    document.getElementById("badgeRact").textContent = String(racts.length);
    document.getElementById("badgeQtlKri").textContent = String(qtls.length + kris.length);

    let highInherent = 0;
    let medInherent = 0;
    let lowInherent = 0;
    let highResidual = 0;
    racts.forEach((r) => {
      const sc = calcRactScore(r);
      if (sc >= 15) highInherent++;
      else if (sc >= 8) medInherent++;
      else lowInherent++;
      if (String(r.residualLevel || "").toUpperCase().startsWith("HIGH")) highResidual++;
    });

    const postureLabel =
      highResidual > 0 ? "Action Needed" : highInherent >= 4 ? "High Inherent → Controlled" : "Balanced RBQM";

    document.getElementById("kpiStrip").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">ICH E8(R1) CtQ Factors</div>
        <div class="kpi-val">${ctqs.length}</div>
        <div class="kpi-sub">Safety, Estimand &amp; IP Pillars</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Inherent RACT Profile</div>
        <div class="kpi-val">${highInherent}H / ${medInherent}M / ${lowInherent}L</div>
        <div class="kpi-sub">${racts.length} TransCelerate Risks Scored</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Residual Risk Posture</div>
        <div class="kpi-val" style="color:${highResidual === 0 ? "#059669" : "#dc2626"};">${highResidual} High Residual</div>
        <div class="kpi-sub">${esc(postureLabel)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Study QTLs &amp; Site KRIs</div>
        <div class="kpi-val">${qtls.length} QTL · ${kris.length} KRI</div>
        <div class="kpi-sub">ICH E6(R2)/E6(R3) Thresholds</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Downstream Plan Rules</div>
        <div class="kpi-val">${(st.planDirectives || []).length} Plans</div>
        <div class="kpi-sub">Ready for Podium Plans &amp; Manuals</div>
      </div>
    `;

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === appState.activeView);
    });
  }

  // ==========================================================================
  // STAGE 1: CRITICAL-TO-QUALITY (CtQ) FACTORS
  // ==========================================================================
  function renderCtqView(container, st) {
    const sync = st.sourceSync || {};
    const ibList = Array.isArray(sync.ibSafetyHighlights) ? sync.ibSafetyHighlights : [];

    container.innerHTML = `
      <div class="exec-callout">
        <strong>ICH E8(R1) Quality-by-Design Executive Posture:</strong> ${esc(st.executiveSummary || "")}
        <div style="margin-top:8px;font-size:12.5px;color:#334155;">
          <strong>Primary Estimand Protected:</strong> ${esc(sync.primaryEstimand || "Per Protocol")}
        </div>
        ${
          ibList.length
            ? `<div class="ib-pill-list">
                ${ibList.map((item) => `<span class="ib-alert-chip">📘 IB RSI: ${esc(item)}</span>`).join("")}
               </div>`
            : ""
        }
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>1. Critical-to-Quality (CtQ) Factors (ICH E8 R1)</h2>
            <p>Factors whose integrity directly determines participant protection or reliability of primary trial results — feeding your RACT, QTLs, and Risk-Proportionate Plans.</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" id="btnGotoAdvisor">Next: AI Compliance Advisor &rarr;</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddCtq">+ Add CtQ Factor</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="ctq-grid">
            ${(st.ctqFactors || [])
              .map(
                (c, idx) => `
              <div class="ctq-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="ctq-dim ${dimClass(c.dimension)}">${esc(c.dimension)}</span>
                  <button type="button" class="btn-ghost-xs" style="color:#64748b;border-color:#e2e8f0;" data-del-ctq="${idx}" title="Remove CtQ">&times;</button>
                </div>
                <h3>${esc(c.factor)}</h3>
                <div class="ctq-meta"><strong>Why Critical (Protocol / IB):</strong> ${esc(c.rationale)}</div>
                <div class="ctq-meta"><strong>Critical Data / Process:</strong> ${esc(c.criticalDataOrProcess)}</div>
                <div class="ctq-plan-tag">🔗 ${esc(c.downstreamPlanLink)}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    container.querySelector("#btnGotoAdvisor")?.addEventListener("click", () => {
      appState.activeView = "advisor";
      renderAll();
    });

    container.querySelectorAll("[data-del-ctq]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-del-ctq"));
        st.ctqFactors.splice(idx, 1);
        await persistActiveStudy("Removed CtQ factor.");
        renderCtqView(container, st);
      });
    });

    container.querySelector("#btnAddCtq")?.addEventListener("click", () => {
      openModal(
        "Add Critical-to-Quality (CtQ) Factor",
        `
        <form id="formAddCtq">
          <label class="field">
            <span>ICH E8(R1) Quality Dimension</span>
            <select id="ctqDim" required>
              <option value="Participant Safety & Rights">Participant Safety &amp; Rights</option>
              <option value="Primary Estimand Reliability">Primary Estimand Reliability</option>
              <option value="IP & Operational Integrity">IP &amp; Operational Integrity</option>
            </select>
          </label>
          <label class="field">
            <span>Critical-to-Quality Factor</span>
            <input type="text" id="ctqTitle" required placeholder="e.g., Blinded Central ECG QTcF Adjudication" />
          </label>
          <label class="field">
            <span>Protocol / IB Rationale</span>
            <textarea id="ctqRationale" rows="2" required placeholder="Why would failure here jeopardize participant safety or primary endpoint interpretability?"></textarea>
          </label>
          <label class="field">
            <span>Critical Data or Operational Process</span>
            <textarea id="ctqProcess" rows="2" required placeholder="e.g., Triplicate 12-lead ECG prior to C1D1 & C1D15 peak Cmax"></textarea>
          </label>
          <label class="field">
            <span>Downstream Plan / Manual Control Link</span>
            <input type="text" id="ctqPlanLink" required placeholder="e.g., SMP: QTc >500ms Hold | CMP: 100% SDR" />
          </label>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
            <button type="button" class="btn btn-outline" id="cancelCtqBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">Save CtQ Factor</button>
          </div>
        </form>
        `
      );
      document.getElementById("cancelCtqBtn")?.addEventListener("click", closeModal);
      document.getElementById("formAddCtq")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        st.ctqFactors.push({
          id: uid("ctq"),
          dimension: document.getElementById("ctqDim").value,
          factor: document.getElementById("ctqTitle").value.trim(),
          rationale: document.getElementById("ctqRationale").value.trim(),
          criticalDataOrProcess: document.getElementById("ctqProcess").value.trim(),
          downstreamPlanLink: document.getElementById("ctqPlanLink").value.trim(),
        });
        closeModal();
        await persistActiveStudy("Added Critical-to-Quality factor!");
        renderCtqView(container, st);
      });
    });
  }

  // ==========================================================================
  // STAGE 2: INTERACTIVE AI COMPLIANCE ADVISOR (SPONSOR RISK INTERVIEW)
  // ==========================================================================
  function renderAdvisorView(container, st) {
    const qs = st.advisorQuestions || [];
    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>2. AI Compliance Advisor — Sponsor Operational Risk Interview</h2>
            <p>Protocols and IBs define scientific design, but real-world execution determines operational risk. Select your study's operational reality across each domain to calibrate a risk-proportionate RACT, QTL/KRI set, and Monitoring Plan per ICH E6(R3).</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btnAiGenQuestions">✨ Generate Custom Questions (Opus 5.5)</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnCalibrateRact">⚡ Calibrate RACT, QTLs &amp; Plans from Answers</button>
          </div>
        </div>
        <div class="panel-body">
          ${qs
            .map(
              (q, idx) => `
            <div class="advisor-card">
              <div class="advisor-top">
                <span class="domain-tag">${esc(q.domain)}</span>
                <span style="font-size:11.5px;color:#64748b;">Question ${idx + 1} of ${qs.length}</span>
              </div>
              <h3 style="font-size:15px;">${esc(q.question)}</h3>
              <p class="advisor-why"><strong>Why Compliance Advisor asks this:</strong> ${esc(q.whyItMatters)}</p>
              <div class="tier-options">
                <button type="button" class="tier-btn ${q.selectedTier === "low" ? "selected-low" : ""}" data-qidx="${idx}" data-tier="low">
                  <strong>🟢 LOW OPERATIONAL RISK</strong>
                  <span>${esc(q.lowOption)}</span>
                </button>
                <button type="button" class="tier-btn ${q.selectedTier === "mod" ? "selected-mod" : ""}" data-qidx="${idx}" data-tier="mod">
                  <strong>🟡 MODERATE OPERATIONAL RISK</strong>
                  <span>${esc(q.modOption)}</span>
                </button>
                <button type="button" class="tier-btn ${q.selectedTier === "high" ? "selected-high" : ""}" data-qidx="${idx}" data-tier="high">
                  <strong>🔴 HIGH OPERATIONAL RISK</strong>
                  <span>${esc(q.highOption)}</span>
                </button>
              </div>
              <input type="text" class="advisor-notes" data-note-qidx="${idx}" value="${esc(q.notes || "")}" placeholder="Sponsor team operational context / specific mitigation notes..." />
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    container.querySelectorAll("[data-tier]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-qidx"));
        const tier = btn.getAttribute("data-tier");
        st.advisorQuestions[idx].selectedTier = tier;
        await persistActiveStudy();
        renderAdvisorView(container, st);
      });
    });

    container.querySelectorAll("[data-note-qidx]").forEach((inp) => {
      inp.addEventListener("change", async () => {
        const idx = Number(inp.getAttribute("data-note-qidx"));
        st.advisorQuestions[idx].notes = inp.value;
        await persistActiveStudy("Saved sponsor interview note.");
      });
    });

    container.querySelector("#btnCalibrateRact")?.addEventListener("click", () => {
      calibrateFromAdvisorInterview();
    });

    container.querySelector("#btnAiGenQuestions")?.addEventListener("click", async () => {
      setAiBanner(true, "Claude Opus 5.5 is generating study-specific operational risk questions from your Protocol & IB...");
      const res = await window.PC_API.runAiStream(
        "generate_advisor_questions",
        {
          code: st.code,
          phase: st.phase,
          indication: st.indication,
          investigationalProduct: st.investigationalProduct,
          sourceSync: st.sourceSync,
        },
        { onStatus: (m) => setAiBanner(true, m) }
      );
      setAiBanner(false);
      if (res.aiPowered && res.result && Array.isArray(res.result.questions) && res.result.questions.length) {
        st.advisorQuestions = res.result.questions;
        await persistActiveStudy("Generated custom Claude Opus 5.5 Compliance Advisor questions!");
        renderAdvisorView(container, st);
      } else {
        // Add a fresh contextual operational question in Local Preview mode
        st.advisorQuestions.push({
          id: uid("adv"),
          domain: "Decentralized & Home Health",
          question: `Will ${st.code} permit home-health nursing, local laboratory draws, or direct-to-patient IP shipments for any visits?`,
          whyItMatters: "Hybrid/decentralized elements require PI oversight documentation, local lab normal-range reconciliation, and chain-of-custody verification under ICH E6(R3).",
          lowOption: "100% on-site clinic visits using central laboratory kits only",
          modOption: "Optional local safety labs between cycles with pre-collected reference ranges",
          highOption: "Home-health infusions / mobile nursing + direct-to-patient cold-chain IP",
          selectedTier: "mod",
          notes: "",
        });
        await persistActiveStudy("Added tailored Decentralized / Local Lab interview question!");
        renderAdvisorView(container, st);
      }
    });
  }

  // ==========================================================================
  // STAGE 3: TRANSCELERATE RACT MATRIX
  // ==========================================================================
  function renderRactView(container, st) {
    const rows = st.ractRows || [];
    const categories = ["ALL", ...Array.from(new Set(rows.map((r) => r.category)))];
    const filtered = rows
      .map((r, realIdx) => ({ r, realIdx }))
      .filter((item) => appState.ractCategoryFilter === "ALL" || item.r.category === appState.ractCategoryFilter);

    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>3. TransCelerate RACT — Risk Assessment &amp; Categorization Tool</h2>
            <p>Score Inherent Risk (<strong>Impact 1–3 &times; Likelihood 1–3 &times; Detectability 1–3 = Priority 1–27</strong>), link every risk to an ICH E8(R1) CtQ factor, and assign proportionate controls to downstream plans.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select id="ractCatFilter" class="score-select" style="padding:6px 10px;">
              ${categories
                .map(
                  (c) => `<option value="${esc(c)}" ${c === appState.ractCategoryFilter ? "selected" : ""}>${c === "ALL" ? "All Risk Categories" : esc(c)}</option>`
                )
                .join("")}
            </select>
            <button type="button" class="btn btn-outline btn-sm" id="btnFreezeSnapshot">📸 Save RACT Snapshot</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddRactRow">+ Add Risk Item</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Category &amp; Linked CtQ</th>
                <th style="min-width:250px;">Risk Statement ("If ... then ...")</th>
                <th>Impact</th>
                <th>Likelihood</th>
                <th>Detect.</th>
                <th>Inherent Score</th>
                <th style="min-width:260px;">ICH E6(R3) Risk-Proportionate Mitigation &amp; Control</th>
                <th>Target Plan / Manual</th>
                <th>Residual</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map(({ r, realIdx }) => {
                  const sc = calcRactScore(r);
                  const lvl = ractLevelFromScore(sc);
                  return `
                  <tr>
                    <td>
                      <strong>${esc(r.category)}</strong>
                      <div style="font-size:11px;color:#64748b;margin-top:4px;">🎯 ${esc(r.linkedCtq)}</div>
                    </td>
                    <td>${esc(r.riskStatement)}</td>
                    <td>
                      <select class="score-select" data-ract-idx="${realIdx}" data-field="impact">
                        ${[1, 2, 3].map((n) => `<option value="${n}" ${Number(r.impact) === n ? "selected" : ""}>${n}</option>`).join("")}
                      </select>
                    </td>
                    <td>
                      <select class="score-select" data-ract-idx="${realIdx}" data-field="likelihood">
                        ${[1, 2, 3].map((n) => `<option value="${n}" ${Number(r.likelihood) === n ? "selected" : ""}>${n}</option>`).join("")}
                      </select>
                    </td>
                    <td>
                      <select class="score-select" data-ract-idx="${realIdx}" data-field="detectability">
                        ${[1, 2, 3].map((n) => `<option value="${n}" ${Number(r.detectability) === n ? "selected" : ""}>${n}</option>`).join("")}
                      </select>
                    </td>
                    <td>
                      <span class="risk-pill ${lvl.cls}">${sc} · ${lvl.label}</span>
                    </td>
                    <td>
                      <div style="font-size:11px;font-weight:700;color:#059669;margin-bottom:2px;">${esc(r.controlStrategy || "Mitigate")}</div>
                      <div>${esc(r.mitigationPlan)}</div>
                    </td>
                    <td><span class="plan-chip">${esc(r.targetPlanManual)}</span></td>
                    <td>
                      <select class="score-select" data-ract-idx="${realIdx}" data-field="residualLevel">
                        ${["Low", "Medium", "High"]
                          .map((lv) => `<option value="${lv}" ${String(r.residualLevel || "Low").toLowerCase() === lv.toLowerCase() ? "selected" : ""}>${lv}</option>`)
                          .join("")}
                      </select>
                      <div style="margin-top:4px;">${residualBadge(r.residualLevel)}</div>
                    </td>
                    <td>
                      <button type="button" class="btn-ghost-xs" style="color:#64748b;border-color:#e2e8f0;" data-del-ract="${realIdx}" title="Delete risk">&times;</button>
                    </td>
                  </tr>
                `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>📜 Versioned RACT Audit Trail (ICH E6 R3 Lifecycle Review)</h2>
            <p>Inspection-ready log demonstrating initial pre-FPI risk assessment and ongoing lifecycle recalibration.</p>
          </div>
        </div>
        <div class="panel-body">
          ${(st.ractSnapshots || [])
            .map(
              (sn) => `
            <div style="padding:10px 12px;border-left:3px solid #10b981;background:#f8fafc;margin-bottom:8px;border-radius:0 8px 8px 0;">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;">
                <strong>${esc(sn.version)}</strong>
                <span style="color:#64748b;">${esc(sn.date)} · ${esc(sn.author)}</span>
              </div>
              <div style="font-size:12.5px;color:#334155;margin-top:3px;">${esc(sn.summary)}</div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    container.querySelector("#ractCatFilter")?.addEventListener("change", (e) => {
      appState.ractCategoryFilter = e.target.value;
      renderRactView(container, st);
    });

    container.querySelectorAll("[data-ract-idx]").forEach((sel) => {
      sel.addEventListener("change", async () => {
        const idx = Number(sel.getAttribute("data-ract-idx"));
        const field = sel.getAttribute("data-field");
        st.ractRows[idx][field] = field === "residualLevel" ? sel.value : Number(sel.value);
        await persistActiveStudy("Updated RACT risk score.");
        renderRactView(container, st);
      });
    });

    container.querySelectorAll("[data-del-ract]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-del-ract"));
        st.ractRows.splice(idx, 1);
        await persistActiveStudy("Removed RACT row.");
        renderRactView(container, st);
      });
    });

    container.querySelector("#btnFreezeSnapshot")?.addEventListener("click", async () => {
      const nextNum = (st.ractSnapshots || []).length + 1;
      const highCnt = st.ractRows.filter((r) => calcRactScore(r) >= 15).length;
      const resHigh = st.ractRows.filter((r) => String(r.residualLevel).toUpperCase().startsWith("HIGH")).length;
      st.ractSnapshots = st.ractSnapshots || [];
      st.ractSnapshots.unshift({
        version: `v1.${nextNum - 1} — Periodic RBQM Review`,
        date: new Date().toISOString().slice(0, 10),
        author: (window.PC_API.state.user && window.PC_API.state.user.firstName) || "Compliance Lead",
        summary: `Frozen ${st.ractRows.length} RACT items (${highCnt} High inherent -> ${resHigh} High residual).`,
      });
      await persistActiveStudy("Saved versioned RACT snapshot to audit trail!");
      renderRactView(container, st);
    });

    container.querySelector("#btnAddRactRow")?.addEventListener("click", () => {
      const ctqOpts = (st.ctqFactors || []).map((c) => `<option value="${esc(c.factor)}">${esc(c.factor)}</option>`).join("");
      openModal(
        "Add TransCelerate RACT Risk Item",
        `
        <form id="formAddRact">
          <div class="grid-2">
            <label class="field">
              <span>Risk Category</span>
              <select id="ractCat">
                <option>Safety &amp; PV</option>
                <option>Primary Endpoint</option>
                <option>Eligibility &amp; Consent</option>
                <option>Investigational Product</option>
                <option>Data &amp; Vendors</option>
                <option>Site Operations</option>
              </select>
            </label>
            <label class="field">
              <span>Target Downstream Plan / Manual</span>
              <select id="ractPlan">
                <option>Clinical Monitoring Plan (CMP)</option>
                <option>Safety Management Plan (SMP)</option>
                <option>Data Management Plan (DMP)</option>
                <option>Pharmacy &amp; IP Manual</option>
                <option>Imaging Charter &amp; BICR Manual</option>
                <option>Vendor &amp; CRO Oversight Plan</option>
              </select>
            </label>
          </div>
          <label class="field">
            <span>Linked Critical-to-Quality (CtQ) Factor</span>
            <select id="ractCtq">${ctqOpts || "<option>Core Study Quality</option>"}</select>
          </label>
          <label class="field">
            <span>Risk Statement ("If ..., then ...")</span>
            <textarea id="ractStmt" rows="2" required placeholder="If ..., then ..."></textarea>
          </label>
          <div class="grid-3">
            <label class="field">
              <span>Impact (1–3)</span>
              <select id="ractImp"><option value="3" selected>3 (High)</option><option value="2">2 (Mod)</option><option value="1">1 (Low)</option></select>
            </label>
            <label class="field">
              <span>Likelihood (1–3)</span>
              <select id="ractLik"><option value="3">3 (High)</option><option value="2" selected>2 (Mod)</option><option value="1">1 (Low)</option></select>
            </label>
            <label class="field">
              <span>Detectability (1–3; 3=Hard)</span>
              <select id="ractDet"><option value="3">3 (Hard)</option><option value="2" selected>2 (Mod)</option><option value="1">1 (Easy)</option></select>
            </label>
          </div>
          <label class="field">
            <span>Proportionate Mitigation &amp; Control Plan</span>
            <textarea id="ractMit" rows="2" required placeholder="Specific preventive gate, central edit check, or targeted SDR/SDV control..."></textarea>
          </label>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
            <button type="button" class="btn btn-outline" id="cancelRactBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">Add to RACT</button>
          </div>
        </form>
        `
      );
      document.getElementById("cancelRactBtn")?.addEventListener("click", closeModal);
      document.getElementById("formAddRact")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        st.ractRows.unshift({
          id: uid("ract"),
          category: document.getElementById("ractCat").value,
          riskStatement: document.getElementById("ractStmt").value.trim(),
          linkedCtq: document.getElementById("ractCtq").value,
          impact: Number(document.getElementById("ractImp").value),
          likelihood: Number(document.getElementById("ractLik").value),
          detectability: Number(document.getElementById("ractDet").value),
          controlStrategy: "Mitigate & Monitor",
          mitigationPlan: document.getElementById("ractMit").value.trim(),
          targetPlanManual: document.getElementById("ractPlan").value,
          residualLevel: "Low",
        });
        closeModal();
        await persistActiveStudy("Added risk item to TransCelerate RACT!");
        renderRactView(container, st);
      });
    });
  }

  // ==========================================================================
  // STAGE 4: STUDY-LEVEL QTLs & SITE-LEVEL KRIs STUDIO
  // ==========================================================================
  function renderQtlKriView(container, st) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>4A. Study-Level Quality Tolerance Limits (QTLs — ICH E6 R2 5.0.4 / E6 R3)</h2>
            <p>Pre-specified trial-wide thresholds protecting the primary estimand and participant safety. Crossing an Action Threshold triggers preventative CAPA before a formal QTL Breach occurs (which must be reported in the Clinical Study Report).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnAddQtl">+ Add Study QTL</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Trial-Level QTL Parameter</th>
                <th>Protected Estimand / Safety Pillar</th>
                <th>Warning / Action Threshold</th>
                <th>Formal QTL Breach Limit</th>
                <th>Baseline / Status</th>
                <th>Review Cadence</th>
                <th>Mandatory Escalation &amp; CSR Action</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${(st.qtls || [])
                .map(
                  (q, idx) => `
                <tr>
                  <td><strong>${esc(q.parameter)}</strong></td>
                  <td>${esc(q.linkedEstimandOrSafety)}</td>
                  <td><span class="kri-band band-amber">${esc(q.actionThreshold)}</span></td>
                  <td><span class="kri-band band-red">${esc(q.breachLimit)}</span></td>
                  <td>
                    <span class="kri-band ${String(q.status || "").includes("Watch") ? "band-amber" : "band-green"}">${esc(q.status || "Within Tolerance")}</span>
                    <div style="font-size:11px;color:#64748b;margin-top:3px;">${esc(q.currentSimulatedValue || "")}</div>
                  </td>
                  <td>${esc(q.cadence)}</td>
                  <td>${esc(q.escalationAction)}</td>
                  <td><button type="button" class="btn-ghost-xs" style="color:#64748b;border-color:#e2e8f0;" data-del-qtl="${idx}">&times;</button></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>4B. Site-Level Key Risk Indicators (KRIs — Central RBQM Surveillance)</h2>
            <p>Operational traffic-light signals monitored per investigative site to dynamically adjust CRA monitoring intensity and trigger targeted interventions.</p>
          </div>
          <button type="button" class="btn btn-navy btn-sm" id="btnAddKri">+ Add Site KRI</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Site-Level KRI Metric</th>
                <th>Domain</th>
                <th>🟢 Green (Normal)</th>
                <th>🟡 Amber (Warning)</th>
                <th>🔴 Red (Action Trigger)</th>
                <th>Cadence</th>
                <th>Triggered RBQM Monitoring Action</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${(st.kris || [])
                .map(
                  (k, idx) => `
                <tr>
                  <td><strong>${esc(k.metric)}</strong></td>
                  <td><span class="domain-tag">${esc(k.category)}</span></td>
                  <td><span class="kri-band band-green">${esc(k.greenRange)}</span></td>
                  <td><span class="kri-band band-amber">${esc(k.amberRange)}</span></td>
                  <td><span class="kri-band band-red">${esc(k.redRange)}</span></td>
                  <td>${esc(k.frequency)}</td>
                  <td>${esc(k.triggeredAction)}</td>
                  <td><button type="button" class="btn-ghost-xs" style="color:#64748b;border-color:#e2e8f0;" data-del-kri="${idx}">&times;</button></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-del-qtl]").forEach((b) => {
      b.addEventListener("click", async () => {
        st.qtls.splice(Number(b.getAttribute("data-del-qtl")), 1);
        await persistActiveStudy("Removed QTL.");
        renderQtlKriView(container, st);
      });
    });

    container.querySelectorAll("[data-del-kri]").forEach((b) => {
      b.addEventListener("click", async () => {
        st.kris.splice(Number(b.getAttribute("data-del-kri")), 1);
        await persistActiveStudy("Removed KRI.");
        renderQtlKriView(container, st);
      });
    });

    container.querySelector("#btnAddQtl")?.addEventListener("click", () => {
      openModal(
        "Add Study-Level Quality Tolerance Limit (QTL)",
        `
        <form id="formAddQtl">
          <label class="field"><span>Trial-Level QTL Parameter</span><input type="text" id="qtlParam" required placeholder="e.g., Unblinded Treatment Assignment Disclosure Rate" /></label>
          <label class="field"><span>Protected Estimand / Safety Pillar</span><input type="text" id="qtlLink" required placeholder="e.g., Double-Blind Primary Endpoint Integrity" /></label>
          <div class="grid-2">
            <label class="field"><span>Action Warning Threshold</span><input type="text" id="qtlWarn" required placeholder="e.g., > 1.0% of randomized subjects" /></label>
            <label class="field"><span>Formal Breach Limit</span><input type="text" id="qtlBreach" required placeholder="e.g., > 2.5% of randomized subjects" /></label>
          </div>
          <label class="field"><span>Review Cadence</span><input type="text" id="qtlCadence" value="Monthly Central RBQM Review" required /></label>
          <label class="field"><span>Mandatory Escalation &amp; CSR Action</span><textarea id="qtlAct" rows="2" required placeholder="Convene Quality Governance CAPA; evaluate sensitivity analysis in SAP & report in CSR."></textarea></label>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
            <button type="button" class="btn btn-outline" id="cancelQtl">Cancel</button>
            <button type="submit" class="btn btn-primary">Save QTL</button>
          </div>
        </form>
        `
      );
      document.getElementById("cancelQtl")?.addEventListener("click", closeModal);
      document.getElementById("formAddQtl")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        st.qtls.push({
          id: uid("qtl"),
          parameter: document.getElementById("qtlParam").value.trim(),
          linkedEstimandOrSafety: document.getElementById("qtlLink").value.trim(),
          actionThreshold: document.getElementById("qtlWarn").value.trim(),
          breachLimit: document.getElementById("qtlBreach").value.trim(),
          currentSimulatedValue: "0.0% (Pre-FPI)",
          status: "Within Tolerance",
          cadence: document.getElementById("qtlCadence").value.trim(),
          escalationAction: document.getElementById("qtlAct").value.trim(),
        });
        closeModal();
        await persistActiveStudy("Added Study QTL!");
        renderQtlKriView(container, st);
      });
    });

    container.querySelector("#btnAddKri")?.addEventListener("click", () => {
      openModal(
        "Add Site-Level Key Risk Indicator (KRI)",
        `
        <form id="formAddKri">
          <div class="grid-2">
            <label class="field"><span>KRI Metric Name</span><input type="text" id="kriMetric" required placeholder="e.g., Protocol Deviation Rate per 10 Visits" /></label>
            <label class="field"><span>Category</span><input type="text" id="kriCat" value="Site Operations" required /></label>
          </div>
          <div class="grid-3">
            <label class="field"><span>🟢 Green</span><input type="text" id="kriG" required placeholder="<= 1.0" /></label>
            <label class="field"><span>🟡 Amber</span><input type="text" id="kriA" required placeholder="1.1 – 2.5" /></label>
            <label class="field"><span>🔴 Red</span><input type="text" id="kriR" required placeholder="> 2.5" /></label>
          </div>
          <label class="field"><span>Review Frequency</span><input type="text" id="kriFreq" value="Monthly" required /></label>
          <label class="field"><span>Triggered RBQM Monitoring Action</span><textarea id="kriAct" rows="2" required placeholder="Amber: Remote CRA root-cause review. Red: On-site targeted monitoring & PI retraining."></textarea></label>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
            <button type="button" class="btn btn-outline" id="cancelKri">Cancel</button>
            <button type="submit" class="btn btn-primary">Save KRI</button>
          </div>
        </form>
        `
      );
      document.getElementById("cancelKri")?.addEventListener("click", closeModal);
      document.getElementById("formAddKri")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        st.kris.push({
          id: uid("kri"),
          metric: document.getElementById("kriMetric").value.trim(),
          category: document.getElementById("kriCat").value.trim(),
          greenRange: document.getElementById("kriG").value.trim(),
          amberRange: document.getElementById("kriA").value.trim(),
          redRange: document.getElementById("kriR").value.trim(),
          frequency: document.getElementById("kriFreq").value.trim(),
          triggeredAction: document.getElementById("kriAct").value.trim(),
        });
        closeModal();
        await persistActiveStudy("Added Site KRI!");
        renderQtlKriView(container, st);
      });
    });
  }

  // ==========================================================================
  // STAGE 5: PROPORTIONAL PLAN DIRECTIVES & INSPECTION EXPORTS
  // ==========================================================================
  function renderExportsView(container, st) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>5A. ICH E6(R3) Risk-Proportionate Directives for Study Plans &amp; Manuals</h2>
            <p>Directly derived from your CtQ factors, Compliance Advisor answers, and RACT scores — ready to drive <strong>Podium Plans &amp; Manuals</strong> so every operational control is strictly proportional to risk.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btnExportDirectivesJson">⬇ Download .compliance.json</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnPushToPlansApp">📘 Push Directives to Podium Plans &amp; Manuals &rarr;</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="directives-grid">
            ${(st.planDirectives || [])
              .map(
                (p) => `
              <div class="directive-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                  <span class="plan-chip">${esc(p.planName)}</span>
                  <span style="font-size:11px;font-weight:700;color:#059669;">${esc(p.riskTier)}</span>
                </div>
                <div style="font-size:12.5px;margin-top:8px;"><strong>Proportionate SDV / SDR &amp; Oversight Rule:</strong><br/>${esc(p.sdvSdrRule)}</div>
                ${p.keyControls ? `<div style="font-size:12.5px;margin-top:8px;color:#334155;"><strong>Mandatory Operational Controls:</strong><br/>${esc(p.keyControls)}</div>` : ""}
                <div style="font-size:11.5px;margin-top:8px;color:#64748b;border-top:1px dashed #e2e8f0;padding-top:6px;"><strong>ICH Rationale:</strong> ${esc(p.rationale)}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>5B. eTMF Inspection-Ready Deliverables &amp; Downstream Handoff</h2>
            <p>Generate regulatory-grade documents for Trial Master File Zone 01.04 (Quality &amp; Risk Management) or export structured JSON for downstream plan authoring.</p>
          </div>
        </div>
        <div class="panel-body">
          <div class="export-cards">
            <div class="export-card">
              <div>
                <h3>📊 TransCelerate RACT + QTL/KRI Workbook (<code>.csv</code>)</h3>
                <p style="font-size:12.5px;color:#475569;margin:6px 0 0;">Excel-ready workbook containing all CtQ factors, scored TransCelerate RACT rows, Study QTLs, and Site KRIs.</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="expCsvBtn">⬇ Export RACT &amp; QTL/KRI (.csv)</button>
            </div>
            <div class="export-card">
              <div>
                <h3>📄 ICH E8(R1)/E6(R3) Quality Backbone Report (<code>.doc</code>)</h3>
                <p style="font-size:12.5px;color:#475569;margin:6px 0 0;">Formatted Microsoft Word report with Executive Risk Posture, CtQs, Advisor Q&amp;A Rationale, RACT Table, QTLs, KRIs, and Sign-Off Block.</p>
              </div>
              <button type="button" class="btn btn-navy btn-sm" id="expDocBtn">⬇ Export Word Report (.doc)</button>
            </div>
            <div class="export-card">
              <div>
                <h3>🔗 Canonical Plan Directives (<code>.compliance.json</code>)</h3>
                <p style="font-size:12.5px;color:#475569;margin:6px 0 0;">Structured machine-readable quality &amp; risk payload engineered to auto-populate <strong>Podium Plans &amp; Manuals</strong> (CMP, SMP, DMP, Pharmacy, Vendor).</p>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="expJsonBtn">⬇ Download .compliance.json</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector("#expCsvBtn")?.addEventListener("click", () => exportRactCsv(st));
    container.querySelector("#expDocBtn")?.addEventListener("click", () => exportComplianceWordDoc(st));
    container.querySelector("#expJsonBtn")?.addEventListener("click", () => exportComplianceJson(st));
    container.querySelector("#btnExportDirectivesJson")?.addEventListener("click", () => exportComplianceJson(st));
    container.querySelector("#btnPushToPlansApp")?.addEventListener("click", () => pushToPodiumPlans(st));
  }

  function toBase64UrlUtf8(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function pushToPodiumPlans(st) {
    const compactPayload = {
      schema: "cadence.podium.compliance.v1",
      study: {
        code: st.code,
        acronym: st.acronym,
        sponsor: st.sponsor,
        phase: st.phase,
        indication: st.indication,
        plannedSites: st.plannedSites,
        plannedCountries: st.plannedCountries,
        plannedEnrollment: st.plannedEnrollment,
        sourceSync: st.sourceSync,
      },
      executiveSummary: st.executiveSummary,
      ctqFactors: (st.ctqFactors || []).map((c) => ({ dimension: c.dimension, factor: c.factor })),
      ractRows: (st.ractRows || []).map((r) => ({ category: r.category, impact: r.impact, likelihood: r.likelihood, detectability: r.detectability })),
      qtls: (st.qtls || []).map((q) => ({ parameter: q.parameter })),
      kris: (st.kris || []).map((k) => ({ metric: k.metric })),
      planDirectives: st.planDirectives || [],
    };
    const b64 = toBase64UrlUtf8(compactPayload);
    const launchUrl = window.PC_API.decorateSuiteUrl(`https://podium-plans.netlify.app/?ingestCompliance=${encodeURIComponent(b64)}`);
    window.open(launchUrl, "_blank", "noopener");
    showToast("Launching Podium Plans & Manuals via SSO pre-loaded with CtQs & Risk-Proportionate Directives!");
  }

  // ==========================================================================
  // STAGE 6: RBQM & FDA BIMO / EMA GCP CO-PILOT
  // ==========================================================================
  function renderCopilotView(container, st) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2>✨ Podium Compliance AI Co-Pilot (ICH E8 R1 · ICH E6 R3 · FDA BIMO)</h2>
            <p>Ask Claude Opus 5.5 to stress-test your RACT for blind spots, justify reduced SDV to an inspector, or draft a QTL breach investigation framework for <strong>${esc(st.code)}</strong>.</p>
          </div>
        </div>
        <div class="panel-body">
          <div class="copilot-prompts">
            <button type="button" class="prompt-chip" data-q="How would we defend our targeted SDV strategy vs. 100% SDV during an FDA BIMO or EMA GCP inspection for this study?">🛡️ Defend Targeted SDV to FDA/EMA Inspector</button>
            <button type="button" class="prompt-chip" data-q="Are there any blind spots between our Investigator's Brochure safety profile and our current RACT & QTLs?">🔍 Audit IB Safety vs. RACT Blind Spots</button>
            <button type="button" class="prompt-chip" data-q="Draft an operational action plan if a site triggers Red on two KRIs simultaneously.">🚨 Red KRI Escalation Playbook</button>
            <button type="button" class="prompt-chip" data-q="Summarize how our CtQs and RACT should shape the Clinical Monitoring Plan (CMP) and Safety Management Plan (SMP).">📋 Summarize CMP &amp; SMP Directives</button>
          </div>
          <form id="copilotForm" style="display:flex;gap:10px;margin-bottom:14px;">
            <input type="text" id="copilotInput" class="advisor-notes" style="flex:1;padding:10px 12px;" placeholder="Ask any ICH E8(R1), ICH E6(R3), RACT, QTL, KRI, or inspection readiness question..." required />
            <button type="submit" class="btn btn-primary">Ask Compliance AI</button>
          </form>
          <div id="copilotOutput" class="copilot-answer">Select a quick prompt above or ask a custom compliance question about ${esc(st.code)}.</div>
        </div>
      </div>
    `;

    const runQuestion = async (question) => {
      const out = document.getElementById("copilotOutput");
      out.textContent = "Analyzing live CtQ, RACT, QTL & KRI backbone...";
      const res = await window.PC_API.runAiStream(
        "ask",
        { question, studyContext: st },
        {
          onDelta: (_d, full) => {
            out.textContent = full;
          },
        }
      );
      if (res.aiPowered && res.text) {
        out.textContent = res.text;
        return;
      }
      // Deterministic expert RBQM synthesis for local preview
      const highRisks = (st.ractRows || []).filter((r) => calcRactScore(r) >= 15);
      const cmp = (st.planDirectives || []).find((p) => p.planName.includes("Monitoring")) || {};
      out.textContent = [
        `PODIUM COMPLIANCE RBQM ADVISORY — ${st.code} (${st.acronym || st.phase})`,
        `Synced Source: ${(st.sourceSync && st.sourceSync.protocolVersion) || "Protocol"} + ${(st.sourceSync && st.sourceSync.ibVersion) || "IB"}`,
        ``,
        `1. ICH E8(R1) & E6(R3) Inspection Rationale:`,
        `   • ICH E6(R3) explicitly requires monitoring and quality controls to be proportionate to risks to participant rights/safety and primary estimand reliability (${(st.sourceSync && st.sourceSync.primaryEstimand) || "Primary Endpoint"}).`,
        `   • For ${st.code}, 100% SDV/SDR is preserved strictly where transcription or process failure has high impact (${(st.ctqFactors || []).slice(0, 3).map((c) => c.factor).join("; ")}), while routine low-risk variables use risk-targeted sampling.`,
        ``,
        `2. High-Priority Inherent RACT Drivers (${highRisks.length} High-Scoring Items):`,
        ...highRisks.slice(0, 3).map((r) => `   • [${calcRactScore(r)} pts — ${r.category}] ${r.riskStatement}\n     -> Control (${r.targetPlanManual}): ${r.mitigationPlan}`),
        ``,
        `3. Study QTL & Site KRI Early-Warning Net:`,
        `   • ${(st.qtls || []).length} Trial-level QTLs prevent systemic estimand/safety drift prior to database lock.`,
        `   • ${(st.kris || []).length} Site-level KRIs dynamically escalate CRA on-site/remote visits when Amber/Red thresholds fire.`,
        ``,
        `4. Direct Input to Clinical Monitoring Plan (CMP):`,
        `   • ${cmp.sdvSdrRule || "Risk-proportionate SDV/SDR aligned to CtQs."}`,
      ].join("\n");
    };

    container.querySelectorAll(".prompt-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.getAttribute("data-q");
        document.getElementById("copilotInput").value = q;
        runQuestion(q);
      });
    });

    container.querySelector("#copilotForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("copilotInput").value.trim();
      if (q) runQuestion(q);
    });
  }

  // ==========================================================================
  // EXPORTERS: EXCEL (.csv), WORD (.doc), CANONICAL (.compliance.json)
  // ==========================================================================
  function csvCell(v) {
    return `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  }

  function exportRactCsv(st) {
    const lines = [];
    lines.push([`PODIUM COMPLIANCE — TRANSCELERATE RACT, CtQ, QTL & KRI WORKBOOK`, st.code, st.acronym || "", st.sponsor || ""].map(csvCell).join(","));
    lines.push([`Synced Protocol`, st.sourceSync?.protocolVersion || "", `Synced IB`, st.sourceSync?.ibVersion || ""].map(csvCell).join(","));
    lines.push("");

    lines.push(["SECTION 1: CRITICAL-TO-QUALITY (CtQ) FACTORS (ICH E8 R1)"].map(csvCell).join(","));
    lines.push(["Dimension", "CtQ Factor", "Protocol / IB Rationale", "Critical Data / Process", "Downstream Plan Link"].map(csvCell).join(","));
    (st.ctqFactors || []).forEach((c) => {
      lines.push([c.dimension, c.factor, c.rationale, c.criticalDataOrProcess, c.downstreamPlanLink].map(csvCell).join(","));
    });
    lines.push("");

    lines.push(["SECTION 2: TRANSCELERATE RACT MATRIX"].map(csvCell).join(","));
    lines.push(["Category", "Linked CtQ", "Risk Statement", "Impact (1-3)", "Likelihood (1-3)", "Detectability (1-3)", "Inherent Priority Score", "Inherent Tier", "Control Strategy", "Mitigation Plan", "Target Plan / Manual", "Residual Risk"].map(csvCell).join(","));
    (st.ractRows || []).forEach((r) => {
      const sc = calcRactScore(r);
      lines.push([
        r.category,
        r.linkedCtq,
        r.riskStatement,
        r.impact,
        r.likelihood,
        r.detectability,
        sc,
        ractLevelFromScore(sc).label,
        r.controlStrategy,
        r.mitigationPlan,
        r.targetPlanManual,
        r.residualLevel,
      ].map(csvCell).join(","));
    });
    lines.push("");

    lines.push(["SECTION 3: STUDY-LEVEL QUALITY TOLERANCE LIMITS (QTLs)"].map(csvCell).join(","));
    lines.push(["QTL Parameter", "Protected Estimand / Safety", "Action Warning Threshold", "Formal Breach Limit", "Cadence", "Escalation Action"].map(csvCell).join(","));
    (st.qtls || []).forEach((q) => {
      lines.push([q.parameter, q.linkedEstimandOrSafety, q.actionThreshold, q.breachLimit, q.cadence, q.escalationAction].map(csvCell).join(","));
    });
    lines.push("");

    lines.push(["SECTION 4: SITE-LEVEL KEY RISK INDICATORS (KRIs)"].map(csvCell).join(","));
    lines.push(["KRI Metric", "Category", "Green Band", "Amber Band", "Red Band", "Frequency", "Triggered Monitoring Action"].map(csvCell).join(","));
    (st.kris || []).forEach((k) => {
      lines.push([k.metric, k.category, k.greenRange, k.amberRange, k.redRange, k.frequency, k.triggeredAction].map(csvCell).join(","));
    });

    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${st.code}_TransCelerate_RACT_QTL_KRI.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${st.code}_TransCelerate_RACT_QTL_KRI.csv!`);
  }

  function exportComplianceWordDoc(st) {
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${esc(st.code)} ICH E8(R1)/E6(R3) Quality &amp; Risk Backbone</title>
      <style>
        body { font-family: Calibri, Arial, sans-serif; color: #0f172a; font-size: 10.5pt; }
        h1 { color: #0b1528; border-bottom: 2pt solid #059669; padding-bottom: 4pt; }
        h2 { color: #059669; margin-top: 16pt; }
        table { border-collapse: collapse; width: 100%; margin-top: 6pt; font-size: 9.5pt; }
        th { background: #0b1528; color: #ffffff; padding: 5pt; border: 1pt solid #cbd5e1; text-align: left; }
        td { padding: 5pt; border: 1pt solid #cbd5e1; vertical-align: top; }
        .meta-box { background: #f0fdf4; border: 1pt solid #86efac; padding: 8pt; margin-bottom: 12pt; }
      </style></head>
      <body>
        <p style="color:#059669;font-weight:bold;margin:0;">CADENCE CLINICAL · PODIUM COMPLIANCE · eTMF ZONE 01.04</p>
        <h1>ICH E8(R1) &amp; ICH E6(R3) Study Quality &amp; Risk Management Backbone — ${esc(st.code)} (${esc(st.acronym || "")})</h1>
        <div class="meta-box">
          <p style="margin:2pt 0;"><strong>Sponsor:</strong> ${esc(st.sponsor)} &nbsp;|&nbsp; <strong>Phase:</strong> ${esc(st.phase)} &nbsp;|&nbsp; <strong>Footprint:</strong> ${esc(st.plannedSites)} Sites / ${esc(st.plannedCountries)} Countries / N=${esc(st.plannedEnrollment)}</p>
          <p style="margin:2pt 0;"><strong>Source Basis:</strong> ${esc(st.sourceSync?.protocolVersion || "")} &amp; ${esc(st.sourceSync?.ibVersion || "")} (${esc(st.sourceSync?.syncedFrom || "")})</p>
          <p style="margin:4pt 0 0;"><strong>Executive Risk Posture:</strong> ${esc(st.executiveSummary || "")}</p>
        </div>

        <h2>1. Critical-to-Quality (CtQ) Factors (ICH E8 R1)</h2>
        <table>
          <thead><tr><th>Dimension</th><th>CtQ Factor</th><th>Protocol / IB Rationale</th><th>Critical Data / Process</th><th>Downstream Plan Control</th></tr></thead>
          <tbody>
            ${(st.ctqFactors || [])
              .map(
                (c) => `<tr><td>${esc(c.dimension)}</td><td><strong>${esc(c.factor)}</strong></td><td>${esc(c.rationale)}</td><td>${esc(c.criticalDataOrProcess)}</td><td>${esc(c.downstreamPlanLink)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>

        <h2>2. Sponsor Operational Risk Interview Summary</h2>
        <table>
          <thead><tr><th>Operational Domain</th><th>Compliance Question</th><th>Selected Risk Tier</th><th>Sponsor Notes</th></tr></thead>
          <tbody>
            ${(st.advisorQuestions || [])
              .map((q) => {
                const chosen = q.selectedTier === "high" ? `HIGH: ${q.highOption}` : q.selectedTier === "low" ? `LOW: ${q.lowOption}` : `MODERATE: ${q.modOption}`;
                return `<tr><td>${esc(q.domain)}</td><td>${esc(q.question)}</td><td><strong>${esc(chosen)}</strong></td><td>${esc(q.notes || "—")}</td></tr>`;
              })
              .join("")}
          </tbody>
        </table>

        <h2>3. TransCelerate Risk Assessment &amp; Categorization Tool (RACT)</h2>
        <table>
          <thead><tr><th>Category</th><th>Risk Statement</th><th>I &times; L &times; D</th><th>Inherent</th><th>Mitigation &amp; Control Plan</th><th>Target Plan</th><th>Residual</th></tr></thead>
          <tbody>
            ${(st.ractRows || [])
              .map((r) => {
                const sc = calcRactScore(r);
                return `<tr><td>${esc(r.category)}</td><td>${esc(r.riskStatement)}</td><td>${r.impact}&times;${r.likelihood}&times;${r.detectability}=${sc}</td><td><strong>${ractLevelFromScore(sc).label}</strong></td><td>${esc(r.mitigationPlan)}</td><td>${esc(r.targetPlanManual)}</td><td>${esc(r.residualLevel)}</td></tr>`;
              })
              .join("")}
          </tbody>
        </table>

        <h2>4. Study-Level Quality Tolerance Limits (QTLs)</h2>
        <table>
          <thead><tr><th>Parameter</th><th>Protected Estimand / Safety</th><th>Action Threshold</th><th>Breach Limit</th><th>Cadence</th><th>Escalation Action</th></tr></thead>
          <tbody>
            ${(st.qtls || [])
              .map(
                (q) => `<tr><td><strong>${esc(q.parameter)}</strong></td><td>${esc(q.linkedEstimandOrSafety)}</td><td>${esc(q.actionThreshold)}</td><td>${esc(q.breachLimit)}</td><td>${esc(q.cadence)}</td><td>${esc(q.escalationAction)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>

        <h2>5. Site-Level Key Risk Indicators (KRIs)</h2>
        <table>
          <thead><tr><th>KRI Metric</th><th>Domain</th><th>Green</th><th>Amber</th><th>Red</th><th>Cadence</th><th>Triggered Action</th></tr></thead>
          <tbody>
            ${(st.kris || [])
              .map(
                (k) => `<tr><td><strong>${esc(k.metric)}</strong></td><td>${esc(k.category)}</td><td>${esc(k.greenRange)}</td><td>${esc(k.amberRange)}</td><td>${esc(k.redRange)}</td><td>${esc(k.frequency)}</td><td>${esc(k.triggeredAction)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>

        <h2>6. ICH E6(R3) Risk-Proportionate Directives for Downstream Plans &amp; Manuals</h2>
        <table>
          <thead><tr><th>Target Plan / Manual</th><th>Risk Tier</th><th>Proportionate SDV / SDR &amp; Operational Controls</th><th>Rationale</th></tr></thead>
          <tbody>
            ${(st.planDirectives || [])
              .map(
                (p) => `<tr><td><strong>${esc(p.planName)}</strong></td><td>${esc(p.riskTier)}</td><td>${esc(p.sdvSdrRule)} ${p.keyControls ? "<br/>" + esc(p.keyControls) : ""}</td><td>${esc(p.rationale)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>

        <h2>7. Cross-Functional RBQM Governance Approval</h2>
        <table>
          <thead><tr><th>Role</th><th>Name / Title</th><th>Signature</th><th>Date</th></tr></thead>
          <tbody>
            <tr><td>Clinical Operations / RBQM Lead</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            <tr><td>Sponsor Medical Monitor / Safety</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            <tr><td>Biostatistics &amp; Data Management Lead</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            <tr><td>Clinical Quality Compliance Representative</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
          </tbody>
        </table>
      </body></html>
    `;
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${st.code}_ICH_E8_E6R3_Compliance_Backbone.doc`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${st.code}_ICH_E8_E6R3_Compliance_Backbone.doc!`);
  }

  function exportComplianceJson(st) {
    const payload = {
      schema: "cadence.podium.compliance.v1",
      exportedAt: new Date().toISOString(),
      targetDownstreamModule: "Podium Plans & Manuals",
      study: {
        code: st.code,
        acronym: st.acronym,
        sponsor: st.sponsor,
        phase: st.phase,
        indication: st.indication,
        investigationalProduct: st.investigationalProduct,
        plannedSites: st.plannedSites,
        plannedCountries: st.plannedCountries,
        plannedEnrollment: st.plannedEnrollment,
        sourceSync: st.sourceSync,
      },
      executiveSummary: st.executiveSummary,
      ctqFactors: st.ctqFactors,
      ractRows: st.ractRows,
      qtls: st.qtls,
      kris: st.kris,
      planDirectives: st.planDirectives,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${st.code}_Proportional_Plan_Directives.compliance.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${st.code}_Proportional_Plan_Directives.compliance.json!`);
  }

  // ==========================================================================
  // NEW STUDY / SUPPORT MODALS & MAIN RENDER DISPATCH
  // ==========================================================================
  function openNewStudyModal() {
    openModal(
      "Create Compliance Workspace or Sync USDM v3.0",
      `
      <form id="formNewStudy">
        <div class="grid-2">
          <label class="field"><span>Protocol / Study Code</span><input type="text" id="nsCode" required placeholder="e.g., CNS-108" /></label>
          <label class="field"><span>Acronym</span><input type="text" id="nsAcronym" placeholder="e.g., NEURO-SHIELD" /></label>
        </div>
        <div class="grid-2">
          <label class="field"><span>Sponsor Organization</span><input type="text" id="nsSponsor" required placeholder="e.g., Apex BioTherapeutics" /></label>
          <label class="field"><span>Study Phase</span>
            <select id="nsPhase"><option>Phase I</option><option>Phase II</option><option selected>Phase III</option><option>Phase IV</option></select>
          </label>
        </div>
        <label class="field"><span>Indication</span><input type="text" id="nsInd" required placeholder="e.g., Focal Onset Epilepsy" /></label>
        <label class="field"><span>Investigational Product &amp; Comparator</span><input type="text" id="nsIp" required placeholder="e.g., Oral Kv7 Opener 25 mg BID vs. Placebo" /></label>
        <label class="field"><span>Primary Estimand / Endpoint</span><input type="text" id="nsEst" required placeholder="e.g., 28-Day Seizure Frequency Reduction at Week 16" /></label>
        <label class="field"><span>Key Investigator's Brochure (IB) Reference Safety Risk</span><input type="text" id="nsIb" required placeholder="e.g., Urinary retention & somnolence monitoring" /></label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-outline" id="cancelNewStudy">Cancel</button>
          <button type="submit" class="btn btn-primary">Initialize Quality Backbone</button>
        </div>
      </form>
      `
    );
    document.getElementById("cancelNewStudy")?.addEventListener("click", closeModal);
    document.getElementById("formNewStudy")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pkg = {
        study: {
          name: document.getElementById("nsCode").value.trim(),
          acronym: document.getElementById("nsAcronym").value.trim(),
          officialTitle: document.getElementById("nsInd").value.trim(),
          versions: [
            {
              versionIdentifier: "Protocol v1.0",
              ibVersionIdentifier: "IB Ed. 1.0",
              studyPhase: document.getElementById("nsPhase").value,
              sponsor: document.getElementById("nsSponsor").value.trim(),
              studyDesigns: [
                {
                  studyArms: [{ name: document.getElementById("nsIp").value.trim() }],
                  objectivesAndEstimands: [
                    { level: "Primary", endpoint: document.getElementById("nsEst").value.trim(), estimandPopulation: "ITT", intercurrentEventStrategy: "Treatment-Policy" },
                  ],
                  investigatorBrochureReferenceSafetyInfo: {
                    rsiKeyRisks: [document.getElementById("nsIb").value.trim()],
                  },
                },
              ],
            },
          ],
        },
      };
      closeModal();
      await ingestUsdmPackage(pkg);
      renderAll();
    });
  }

  function openSupportModal() {
    const st = getActiveStudy();
    openModal(
      "💬 Ask Cadence Clinical Compliance & RBQM Support",
      `
      <form id="formSupport">
        <p style="font-size:13px;color:#475569;margin-top:0;">Routes directly to the <strong>Cadence Admin</strong> Support Inbox.</p>
        <label class="field"><span>Subject</span><input type="text" id="supSubj" value="RBQM / RACT Question — ${esc(st ? st.code : "")}" required /></label>
        <label class="field"><span>Your Question</span><textarea id="supMsg" rows="4" required placeholder="How can our Clinical Quality & RBQM team help?"></textarea></label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-outline" id="cancelSup">Cancel</button>
          <button type="submit" class="btn btn-primary">Send to Cadence Team</button>
        </div>
      </form>
      `
    );
    document.getElementById("cancelSup")?.addEventListener("click", closeModal);
    document.getElementById("formSupport")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await window.PC_API.sendSupportMessage(
          document.getElementById("supSubj").value.trim(),
          document.getElementById("supMsg").value.trim(),
          st ? st.code : ""
        );
        closeModal();
        showToast("Message delivered to Cadence Admin Inbox!");
      } catch (err) {
        showToast(err.message || "Could not send message.");
      }
    });
  }

  function renderView() {
    const container = document.getElementById("viewContainer");
    const st = getActiveStudy();
    if (!container || !st) return;

    if (appState.activeView === "ctq") renderCtqView(container, st);
    else if (appState.activeView === "advisor") renderAdvisorView(container, st);
    else if (appState.activeView === "ract") renderRactView(container, st);
    else if (appState.activeView === "qtl_kri") renderQtlKriView(container, st);
    else if (appState.activeView === "exports") renderExportsView(container, st);
    else if (appState.activeView === "copilot") renderCopilotView(container, st);
  }

  function renderAll() {
    renderStudySelect();
    renderHeaderAndKpis();
    renderView();
  }

  // ==========================================================================
  // BOOTSTRAP & AUTH / URL HANDOFF
  // ==========================================================================
  async function bootWorkspace() {
    const u = window.PC_API.state.user || {};
    document.getElementById("authGate").classList.add("hidden");
    document.getElementById("userNameDisplay").textContent = `${u.firstName || "Clinical"} ${u.lastName || ""}`.trim();
    document.getElementById("userOrgDisplay").textContent = u.organization || "Cadence Clinical";
    document.getElementById("modeBadge").textContent = window.PC_API.state.mode === "cloud" ? "Cloud DB" : "Local Preview";

    appState.studies = await window.PC_API.listStudies();
    if (appState.studies.length > 0 && !appState.activeStudyId) {
      appState.activeStudyId = appState.studies[0].id;
    }

    // Check URL handoff ?ingestUsdm=<base64url> from Podium Source!
    const params = new URLSearchParams(window.location.search);
    const ingestParam = params.get("ingestUsdm");
    if (ingestParam) {
      try {
        const parsed = decodeBase64UrlJson(ingestParam);
        await ingestUsdmPackage(parsed);
        params.delete("ingestUsdm");
        const cleanUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
        window.history.replaceState({}, "", cleanUrl);
      } catch (_e) {
        showToast("Could not parse USDM handoff payload.");
      }
    }

    renderAll();
  }

  async function init() {
    document.getElementById("modalCloseBtn")?.addEventListener("click", closeModal);
    document.getElementById("modalBackdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "modalBackdrop") closeModal();
    });

    document.getElementById("studySelect")?.addEventListener("change", (e) => {
      appState.activeStudyId = e.target.value;
      renderAll();
    });

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.activeView = btn.dataset.view;
        renderAll();
      });
    });

    document.getElementById("btnNewStudy")?.addEventListener("click", openNewStudyModal);
    document.getElementById("btnAskSupport")?.addEventListener("click", openSupportModal);

    document.getElementById("btnQuickRactCsv")?.addEventListener("click", () => {
      const st = getActiveStudy();
      if (st) exportRactCsv(st);
    });

    document.getElementById("btnQuickWord")?.addEventListener("click", () => {
      const st = getActiveStudy();
      if (st) exportComplianceWordDoc(st);
    });

    document.getElementById("usdmFileInput")?.addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const txt = await f.text();
        const parsed = JSON.parse(txt);
        await ingestUsdmPackage(parsed);
        renderAll();
      } catch (_err) {
        showToast("Invalid .usdm.json file.");
      }
      e.target.value = "";
    });

    document.getElementById("btnLogout")?.addEventListener("click", async () => {
      await window.PC_API.logout();
      window.location.reload();
    });

    // Check ?sso= token from Cadence Admin / CadenceClinical.com first
    const params = new URLSearchParams(window.location.search);
    const ssoToken = params.get("sso");
    if (ssoToken) {
      try {
        await window.PC_API.exchangeSso(ssoToken);
        params.delete("sso");
        const nextUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
        window.history.replaceState({}, "", nextUrl);
        await bootWorkspace();
        return;
      } catch (err) {
        showToast(err.message || "SSO exchange failed.");
      }
    }

    const session = await window.PC_API.checkSession();
    if (session.mode === "local" || session.user) {
      await bootWorkspace();
      return;
    }

    // Cloud auth gate
    const gate = document.getElementById("authGate");
    const setupFields = document.getElementById("setupFields");
    const authTitle = document.getElementById("authTitle");
    const authSubmit = document.getElementById("authSubmitBtn");
    const authErr = document.getElementById("authError");
    gate.classList.remove("hidden");

    let isSetup = Boolean(session.needsSetup);
    if (isSetup) {
      setupFields.classList.remove("hidden");
      authTitle.textContent = "Initialize Podium Compliance Admin";
      authSubmit.textContent = "Create Admin & Launch";
    }

    document.getElementById("authForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      authErr.classList.add("hidden");
      try {
        const email = document.getElementById("authEmail").value.trim();
        const password = document.getElementById("authPassword").value;
        if (isSetup) {
          await window.PC_API.setupAdmin({
            firstName: document.getElementById("authFirstName").value.trim() || "Admin",
            lastName: document.getElementById("authLastName").value.trim(),
            organization: document.getElementById("authOrg").value.trim() || "Cadence Clinical",
            email,
            password,
          });
        } else {
          await window.PC_API.login(email, password);
        }
        await bootWorkspace();
      } catch (err) {
        authErr.textContent = err.message || "Authentication failed.";
        authErr.classList.remove("hidden");
      }
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();

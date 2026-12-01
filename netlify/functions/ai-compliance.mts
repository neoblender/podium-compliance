import type { Config, Context } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { ensureComplianceTables, getCurrentUser, jsonResponse } from "./_lib/auth.mts";

function extractJson(rawText: string): Record<string, unknown> {
  const trimmed = rawText.trim();
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const cand = fence ? fence[1].trim() : trimmed;
  const first = cand.indexOf("{");
  const last = cand.lastIndexOf("}");
  if (first === -1 || last <= first) throw new Error("AI did not return valid JSON.");
  return JSON.parse(cand.slice(first, last + 1)) as Record<string, unknown>;
}

export default async (req: Request, _context: Context) => {
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);
  await ensureComplianceTables();
  const user = await getCurrentUser(req);
  if (!user) return jsonResponse({ error: "Unauthorized" }, 401);

  if (!Netlify.env.get("ANTHROPIC_API_KEY") && !Netlify.env.get("ANTHROPIC_BASE_URL")) {
    return jsonResponse({ aiPowered: false, error: "Netlify AI Gateway not configured yet." }, 503);
  }

  try {
    const body = (await req.json()) as {
      mode?: "generate_advisor_questions" | "synthesize_ract_qtls_kris" | "ask";
      payload?: Record<string, unknown>;
    };

    const mode = body.mode;
    const payload = body.payload || {};
    const anthropic = new Anthropic();
    const encoder = new TextEncoder();

    if (mode === "ask") {
      const question = String(payload.question || "").trim();
      const systemPrompt = [
        "You are the Podium Compliance AI Advisor (Claude Opus 5.5) by Cadence Clinical — an expert in ICH E8(R1) Critical-to-Quality (CtQ) factors, ICH E6(R2)/E6(R3) Risk-Based Quality Management (RBQM), TransCelerate RACT, Quality Tolerance Limits (QTLs), Key Risk Indicators (KRIs), and FDA BIMO / EMA GCP inspection readiness.",
        "Ground every answer in the live study CtQ, Advisor Interview, RACT, QTL, and KRI profile below.",
        "",
        "LIVE STUDY COMPLIANCE BACKBONE:",
        JSON.stringify(payload.studyContext || {}),
      ].join("\n");

      const readable = new ReadableStream({
        async start(controller) {
          try {
            const stream = anthropic.messages.stream({
              model: "claude-opus-5-5",
              max_tokens: 3000,
              system: systemPrompt,
              messages: [{ role: "user", content: question }],
            });
            for await (const ev of stream) {
              if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "delta", text: ev.delta.text })}\n\n`));
              }
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
            controller.close();
          } catch (err) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", error: err instanceof Error ? err.message : "AI error" })}\n\n`));
            controller.close();
          }
        },
      });
      return new Response(readable, { status: 200, headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache" } });
    }

    let statusLabel = "Claude Opus 5.5 Compliance Advisor is analyzing study risk...";
    let systemPrompt = "";

    if (mode === "generate_advisor_questions") {
      statusLabel = "Claude Opus 5.5 is tailoring operational ICH E8(R1)/E6(R3) Risk Interview questions from your Protocol & IB...";
      systemPrompt = [
        "You are an elite Clinical Quality & ICH E6(R3) RBQM Lead (Claude Opus 5.5).",
        "Based on the study's Protocol and Investigator's Brochure (IB) profile, generate 7 highly specific operational questions to ask the Sponsor Team — probing real-world execution factors NOT visible in the protocol text (e.g., site experience, paper vs eSource endpoint capture, vendor handoffs, pharmacy compounding, decentralized elements, CRO FSP vs full-service).",
        "Return ONLY valid JSON matching:",
        '{"questions":[{"id":"q_1","domain":"Site Experience|Endpoint Capture|IP & Pharmacy|Vendor Chain|Patient & eCOA|CRO Oversight","question":"Clear question to sponsor team","whyItMatters":"1-sentence ICH E8(R1)/E6(R3) rationale","lowOption":"Low-risk operational setup","modOption":"Moderate-risk operational setup","highOption":"High-risk operational setup","selectedTier":"mod","notes":""}]}',
      ].join("\n");
    } else if (mode === "synthesize_ract_qtls_kris") {
      statusLabel = "Claude Opus 5.5 is calibrating CtQs, TransCelerate RACT scores, Study QTLs, Site KRIs & Risk-Proportionate Plan Directives...";
      systemPrompt = [
        "You are an elite Clinical Operations & ICH E8(R1) / ICH E6(R3) RBQM Architect (Claude Opus 5.5).",
        "Given the Protocol + Investigator's Brochure summary AND the Sponsor Team's answers to the Compliance Advisor Interview, synthesize:",
        "1. Critical-to-Quality (CtQ) factors",
        "2. TransCelerate RACT rows (Impact 1-3, Likelihood 1-3, Detectability 1-3, mitigation, downstream plan link, residual risk)",
        "3. Study-level Quality Tolerance Limits (QTLs) with Warning Action Limit and Breach Limit",
        "4. Site-level Key Risk Indicators (KRIs) with Green, Amber, Red thresholds",
        "5. Risk-Proportionate Directives for downstream Study Plans & Manuals (CMP SDV strategy, SMP, DMP, Pharmacy/Lab, Vendor Oversight).",
        "Return ONLY valid JSON matching:",
        JSON.stringify({
          executiveSummary: "2 crisp sentences summarizing overall risk posture and proportional monitoring strategy",
          ctqFactors: [
            { id: "ctq_1", dimension: "Participant Safety & Rights|Primary Estimand Reliability|IP & Operational Integrity", factor: "...", rationale: "...", criticalDataOrProcess: "...", downstreamPlanLink: "CMP: 100% SDV | SMP: 24h Review" }
          ],
          ractRows: [
            { id: "ract_1", category: "Safety & PV|Eligibility & Consent|Primary Endpoint|Investigational Product|Data & Vendors|Site Operations", riskStatement: "If ..., then ...", linkedCtq: "...", impact: 3, likelihood: 2, detectability: 2, controlStrategy: "Mitigate & Monitor", mitigationPlan: "...", targetPlanManual: "Clinical Monitoring Plan (CMP)", residualLevel: "Low|Medium" }
          ],
          qtls: [
            { id: "qtl_1", parameter: "...", linkedEstimandOrSafety: "...", actionThreshold: ">6%", breachLimit: ">10%", cadence: "Monthly Central Review", escalationAction: "..." }
          ],
          kris: [
            { id: "kri_1", metric: "...", category: "Safety|Endpoint|Enrollment|Data Quality", greenRange: "<=5%", amberRange: "5.1% - 10%", redRange: ">10%", frequency: "Bi-weekly", triggeredAction: "..." }
          ],
          planDirectives: [
            { planName: "Clinical Monitoring Plan (CMP)", riskTier: "Targeted RBQM", sdvSdrRule: "100% SDV strictly on Informed Consent, Primary Endpoint, SAEs/DLTs, and IP Dosing; 20% risk-based sampling on routine labs/vitals", rationale: "Proportional to ICH E6(R3) & RACT scores" }
          ]
        }),
      ].join("\n");
    } else {
      return jsonResponse({ error: "Invalid mode" }, 400);
    }

    const readable = new ReadableStream({
      async start(controller) {
        const send = (o: Record<string, unknown>) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(o)}\n\n`));
        send({ type: "status", message: statusLabel });
        let sec = 0;
        const hb = setInterval(() => {
          sec += 3;
          try { send({ type: "status", message: `${statusLabel} (${sec}s)` }); } catch { /* ignore */ }
        }, 3000);

        try {
          const stream = anthropic.messages.stream({
            model: "claude-opus-5-5",
            max_tokens: 3800,
            system: systemPrompt,
            messages: [{ role: "user", content: JSON.stringify(payload).slice(0, 85000) }],
          });
          let full = "";
          for await (const ev of stream) {
            if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") full += ev.delta.text;
          }
          clearInterval(hb);
          send({ type: "result", aiPowered: true, result: extractJson(full) });
          controller.close();
        } catch (err) {
          clearInterval(hb);
          send({ type: "fallback", aiPowered: false, reason: err instanceof Error ? err.message : "AI unavailable" });
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform" },
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : "AI Compliance error" }, 500);
  }
};

export const config: Config = {
  path: "/api/ai/compliance",
  method: ["POST"],
};

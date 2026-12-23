/* ============================================================================
 * Podium Compliance — ICH E8(R1) & ICH E6(R3) Quality & Risk Backbone Samples
 * Pre-populated studies connected to Podium Source (USDM v3.0 Protocol + IB)
 * ============================================================================ */
(function () {
  const SAMPLES = [
    {
      id: "pc_onc_301",
      code: "ONC-301",
      acronym: "AURORA-3",
      sponsor: "Apex BioTherapeutics",
      phase: "Phase III",
      therapeuticArea: "Thoracic Oncology (2L Metastatic NSCLC)",
      indication: "B7-H4+ Locally Advanced or Metastatic Non-Small Cell Lung Cancer post-Platinum & Anti-PD-(L)1",
      investigationalProduct: "APX-740 (B7-H4 Antibody-Drug Conjugate, 5.4 mg/kg IV Q3W) vs. Docetaxel 75 mg/m² IV Q3W",
      plannedSites: 115,
      plannedCountries: 14,
      plannedEnrollment: 480,
      sourceSync: {
        syncedFrom: "Podium Source SDR (CDISC USDM v3.0)",
        protocolVersion: "Protocol v1.0 Final",
        ibVersion: "Investigator's Brochure Ed. 4.0",
        syncedAt: "2026-12-01",
        primaryEstimand: "BICR-confirmed Progression-Free Survival (PFS) per RECIST v1.1 in Randomized ITT (Treatment-Policy Strategy)",
        ibSafetyHighlights: [
          "Drug-related ILD / Pneumonitis: 5.5% overall in Phase I/II (N=218); 2 fatal Grade 5 cases prior to mandatory baseline HRCT & Grade 1 steroid hold rule",
          "Grade >=3 Neutropenia: 24.3% (febrile neutropenia 3.2%)",
          "Infusion-Related Reactions (IRRs): 18.0% primarily Cycle 1 Day 1",
          "Ocular Surface Keratopathy: 14.2% reversible with preservative-free lubricating drops & ophthalmology exam",
          "CYP3A4 Payload DDI: Strong CYP3A4 inhibitors increase unconjugated payload AUC by 1.8x — 14-day washout mandatory"
        ]
      },
      executiveSummary:
        "High-complexity global Phase III registrational oncology trial governed by two overarching quality imperatives: (1) zero missed Grade 1 ILD/pneumonitis holds or prohibited strong CYP3A4 co-medications per IB Ed. 4.0, and (2) symmetric Q6W BICR tumor scan timing across open-label APX-740 vs. Docetaxel arms to prevent evaluation-time bias in the primary PFS estimand.",
      ctqFactors: [
        {
          id: "ctq_onc_1",
          dimension: "Participant Safety & Rights",
          factor: "Early Detection & Mandatory Dose-Hold for Grade >=1 ILD / Pneumonitis",
          rationale: "IB Ed. 4.0 identifies 5.5% drug-related ILD/pneumonitis with fatal outcomes when dosing continued despite asymptomatic radiographic ground-glass opacities.",
          criticalDataOrProcess: "Baseline HRCT chest, pre-cycle SpO2 & dyspnea screening, 24h AESI reporting, immediate APX-740 hold + systemic corticosteroid initiation at Grade 1.",
          downstreamPlanLink: "SMP: 24h Medical Monitor Alert | CMP: 100% SDV/SDR on Pulmonary AESIs & Dose Modifications"
        },
        {
          id: "ctq_onc_2",
          dimension: "Participant Safety & Rights",
          factor: "Prohibited Strong CYP3A4 Inhibitor Washout & Concomitant Medication Screening",
          rationale: "IB PK data show 1.8x payload exposure surge with strong CYP3A4 inhibitors, driving severe myelosuppression and mucosal toxicity.",
          criticalDataOrProcess: "14-day pre-randomization washout check and continuous concomitant medication reconciliation at every Q3W infusion visit.",
          downstreamPlanLink: "DMP: Automated EDC Conmed Edit Check | CMP: 100% SDR on Eligibility & Conmeds at C1D1"
        },
        {
          id: "ctq_onc_3",
          dimension: "Participant Safety & Rights",
          factor: "Valid Informed Consent & Genetic/Biomarker Tissue Sub-Study Consent",
          rationale: "Central Ventana B7-H4 IHC archival/fresh biopsy testing occurs during screening prior to randomization; consent version control must precede any study-specific biopsy.",
          criticalDataOrProcess: "Signed main ICF & tissue biomarker consent timestamps verified prior to central lab specimen shipment.",
          downstreamPlanLink: "CMP: 100% ICF Verification for First 3 Screened + Risk-Targeted Sampling Thereafter"
        },
        {
          id: "ctq_onc_4",
          dimension: "Primary Estimand Reliability",
          factor: "Symmetric Q6W Radiographic Tumor Assessment & Timely BICR Image Upload",
          rationale: "Open-label comparator (APX-740 vs. Docetaxel) creates asymmetric scan scheduling or dropout bias risk if progression scans slip outside the +/-7 day window.",
          criticalDataOrProcess: "Calendar-anchored Q6W CT/MRI chest/abdomen/pelvis (irrespective of dose delays) uploaded to central imaging core lab within 5 business days.",
          downstreamPlanLink: "Imaging Charter: 5-Day Upload SLA | DMP: Automated Scan Window Deviation Listing"
        },
        {
          id: "ctq_onc_5",
          dimension: "Primary Estimand Reliability",
          factor: "Central B7-H4 IHC Positivity (TPS >=25%) & IRT Stratification Integrity",
          rationale: "Misclassification of B7-H4 expression tier (25-49% vs >=50%), ECOG status, or prior taxane history degrades stratified log-rank power.",
          criticalDataOrProcess: "Direct electronic feed from Central Pathology Lab to IRT prior to randomization; zero manual IRT stratification overrides.",
          downstreamPlanLink: "Vendor Oversight Plan: Central Lab <-> IRT Reconciliation | DMP: Weekly Stratification Audit"
        },
        {
          id: "ctq_onc_6",
          dimension: "IP & Operational Integrity",
          factor: "APX-740 Ultra-Cold Storage (-80°C), 5% Dextrose-Only Dilution & 0.2 um In-Line Filtration",
          rationale: "IB CMC section notes APX-740 precipitates rapidly in 0.9% Normal Saline and degrades after 4 hours at room temperature once reconstituted.",
          criticalDataOrProcess: "Continuous -80°C freezer telemetry, unblinded pharmacist two-person check on 5% Dextrose IV bag + 0.2 um PES filter + <=4h infusion completion.",
          downstreamPlanLink: "Pharmacy Manual: Mandatory Dual-Sign Prep Worksheet | CMP: Dedicated Unblinded/IP Monitor Checklist"
        }
      ],
      advisorQuestions: [
        {
          id: "adv_onc_1",
          domain: "Site Experience",
          question: "What proportion of planned investigative sites have prior hands-on experience managing Antibody-Drug Conjugate (ADC) pulmonary & ocular toxicities?",
          whyItMatters: "Sites unfamiliar with ADC-specific asymptomatic Grade 1 ILD holds often treat radiologic changes as infectious pneumonia and re-dose.",
          lowOption: ">80% academic thoracic oncology centers with prior ADC trial experience",
          modOption: "50%–80% experienced ADC centers; ~30% community oncology sites new to ADCs",
          highOption: "<50% experienced ADC centers; heavy reliance on newly onboarded regional sites",
          selectedTier: "mod",
          notes: "34 of 115 planned sites are high-enrolling community oncology networks without prior B7-H4 ADC trials; mandatory ILD case-simulation module required before SIV sign-off."
        },
        {
          id: "adv_onc_2",
          domain: "Endpoint Capture",
          question: "How will Q6W RECIST v1.1 scans be tracked and transferred from site radiology departments to the Central BICR Imaging Vendor?",
          whyItMatters: "Open-label docetaxel control arms historically suffer higher early withdrawal and delayed scan uploads, threatening primary PFS estimand completeness.",
          lowOption: "Automated PACS-to-Portal DICOM push with IRT calendar reminders anchored to Randomization Date",
          modOption: "Manual site coordinator DICOM portal upload within 5 business days with CRA tracking",
          highOption: "Physical media / ad-hoc batch uploads prior to interim database cutoffs",
          selectedTier: "mod",
          notes: "Sites upload via cloud DICOM portal; ~20% EU hospitals require manual radiology de-identification export, creating backlog risk around Week 12–18."
        },
        {
          id: "adv_onc_3",
          domain: "Safety Escalation",
          question: "How rapidly will baseline/on-study pulmonary symptoms, SpO2 drops, or new chest CT infiltrates reach Sponsor Safety & Pulmonary Adjudication?",
          whyItMatters: "IB Ed. 4.0 shows Grade 1->3 ILD progression can occur within 7–10 days if APX-740 is not immediately held and high-dose steroids initiated.",
          lowOption: "Real-time EDC AESI trigger (<24h) + pre-infusion EDC gating checklist before IRT dispenses next vial",
          modOption: "Standard 24h SAE / AESI form entry with weekly medical monitor listing review",
          highOption: "Routine cycle-end eCRF batch entry verified during periodic on-site monitoring",
          selectedTier: "low",
          notes: "Team agreed to wire IRT vial assignment to confirmation of pre-cycle SpO2/pulmonary clearance in EDC."
        },
        {
          id: "adv_onc_4",
          domain: "IP & Pharmacy",
          question: "What pharmacy compounding workflow will sites use for APX-740 reconstitution and 5% Dextrose-only IV bag preparation?",
          whyItMatters: "Accidental dilution in 0.9% NaCl causes sub-visible protein aggregation and acute Grade 3/4 infusion reactions.",
          lowOption: "Hospital IV compounding software hard-coded to Dextrose 5% + mandatory 0.2 um filter kit supplied with IP",
          modOption: "Paper pharmacy worksheet with second-pharmacist verification; site sources commercial D5W bags & filters",
          highOption: "Single-pharmacist manual preparation without supplied filter kits or electronic recipe lock",
          selectedTier: "mod",
          notes: "Sponsor will co-pack 0.2 um low-protein-binding inline filters in clinical supply kits; sites supply commercial D5W with dual-pharmacist sign-off."
        },
        {
          id: "adv_onc_5",
          domain: "Eligibility & Biomarker",
          question: "How is central Ventana B7-H4 IHC positivity (TPS >=25%) enforced prior to IRT randomization?",
          whyItMatters: "Enrolling biomarker-negative or unconfirmed subjects dilutes treatment effect and triggers major protocol deviations.",
          lowOption: "Automated HL7/SFTP data transfer from Central Pathology Lab directly unlocking IRT randomization",
          modOption: "Coordinator transcribes central lab PDF report into EDC/IRT with CRA verification within 7 days",
          highOption: "Local pathology IHC accepted provisionally pending central confirmation",
          selectedTier: "low",
          notes: "Direct SFTP integration configured between Central Pathology Lab and IRT; manual Medical Monitor override completely disabled."
        },
        {
          id: "adv_onc_6",
          domain: "Patient & eCOA",
          question: "How will EORTC QLQ-C30 & QLQ-LC13 PRO instruments be collected at clinic visits across 14 countries?",
          whyItMatters: "Time-to-deterioration in cough/dyspnea is a key secondary endpoint; post-consultation administration biases symptom scores.",
          lowOption: "Provisioned site tablet administered strictly prior to physician visit with timestamp audit trail",
          modOption: "Mix of provisioned site tablet and patient BYOD smartphone app with paper backup",
          highOption: "Paper questionnaires transcribed into EDC by site staff",
          selectedTier: "mod",
          notes: "Provisioned site tablet primary + BYOD fallback; paper backup disallowed except documented system outage."
        },
        {
          id: "adv_onc_7",
          domain: "Vendor Chain",
          question: "How many external specialty vendors (IRT, Central Imaging, Central Lab, Bioanalytical PK/ADA, eCOA) exchange live clinical data?",
          whyItMatters: "Multi-vendor handoffs are a leading root cause of database lock delays and un-reconciled SAE/PK discrepancies during FDA BIMO inspections.",
          lowOption: "<=3 integrated vendors on unified CDISC ODM automated feeds",
          modOption: "4–5 specialty vendors with monthly automated DTA reconciliation",
          highOption: ">=6 bespoke vendors relying on manual CSV transfers or quarterly reconciliation",
          selectedTier: "mod",
          notes: "5 specialty vendors (IRT, BICR Imaging, Central IHC/Safety Lab, PK/Immunogenicity Lab, eCOA). Monthly automated reconciliation required in DMP."
        },
        {
          id: "adv_onc_8",
          domain: "CRO Oversight",
          question: "What operational delivery model is planned between Apex BioTherapeutics and the global CRO?",
          whyItMatters: "ICH E6(R3) reinforces non-delegable Sponsor oversight of CRO quality, CRA turnover, and escalated KRI action closure.",
          lowOption: "Full-service single CRO with shared real-time RBQM telemetry & joint bi-weekly Governance Review",
          modOption: "Full-service CRO with monthly KRI/QTL review packages and Sponsor Spot-Check SDR",
          highOption: "Multi-regional CROs without unified central statistical monitoring platform",
          selectedTier: "low",
          notes: "Single global CRO; Apex Clinical Quality Lead co-chairs bi-weekly Central Monitoring & KRI Triage Committee."
        }
      ],
      ractRows: [
        {
          id: "ract_onc_1",
          category: "Safety & PV",
          riskStatement: "If subtle Grade 1 radiographic or clinical ILD/pneumonitis is missed prior to Q3W dosing, then a participant may receive repeat APX-740 infusion resulting in life-threatening Grade 4/5 pneumonitis.",
          linkedCtq: "Early Detection & Mandatory Dose-Hold for Grade >=1 ILD / Pneumonitis",
          impact: 3,
          likelihood: 3,
          detectability: 2,
          controlStrategy: "Mitigate & Gate",
          mitigationPlan: "Mandatory baseline HRCT; pre-infusion SpO2 + respiratory checklist in EDC required before IRT releases vial; 24h AESI alert to Medical Monitor & independent ILD Adjudication Committee.",
          targetPlanManual: "Safety Management Plan (SMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_2",
          category: "Primary Endpoint",
          riskStatement: "If open-label Docetaxel control participants discontinue treatment early or miss scheduled Q6W calendar scans without documented RECIST progression, then informative censoring will bias the primary BICR PFS estimand.",
          linkedCtq: "Symmetric Q6W Radiographic Tumor Assessment & Timely BICR Image Upload",
          impact: 3,
          likelihood: 3,
          detectability: 2,
          controlStrategy: "Mitigate & Central Monitor",
          mitigationPlan: "Anchor scan reminders in IRT strictly to Randomization Date (independent of cycle delays or treatment discontinuation until BICR-confirmed PD); trigger CRA alert if DICOM upload >5 business days post-scan.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Medium"
        },
        {
          id: "ract_onc_3",
          category: "Investigational Product",
          riskStatement: "If site pharmacy dilutes APX-740 in 0.9% Normal Saline instead of 5% Dextrose, or exceeds the 4-hour room-temperature stability window, then protein aggregation may cause severe IRR or loss of potency.",
          linkedCtq: "APX-740 Ultra-Cold Storage (-80°C), 5% Dextrose-Only Dilution & 0.2 um In-Line Filtration",
          impact: 3,
          likelihood: 2,
          detectability: 3,
          controlStrategy: "Prevent & Verify",
          mitigationPlan: "High-visibility 'DEXTROSE 5% ONLY — DO NOT USE SALINE' vial collar; co-packed 0.2 um PES inline filters; mandatory dual-pharmacist timestamped preparation log; 100% IP accountability & C1D1 prep audit.",
          targetPlanManual: "Pharmacy & IP Manual",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_4",
          category: "Safety & PV",
          riskStatement: "If a participant initiates a prohibited strong CYP3A4 inhibitor (e.g., posaconazole, clarithromycin) between cycles without timely screening, then unconjugated payload AUC rises ~1.8x causing severe febrile neutropenia.",
          linkedCtq: "Prohibited Strong CYP3A4 Inhibitor Washout & Concomitant Medication Screening",
          impact: 3,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Mitigate & Edit-Check",
          mitigationPlan: "Patient wallet card listing prohibited CYP3A4 drugs; real-time WHODrug dictionary edit check in EDC firing immediate alert upon prohibited conmed entry; 100% SDR of conmeds prior to C1D1 & C2D1.",
          targetPlanManual: "Data Management Plan (DMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_5",
          category: "Eligibility & Consent",
          riskStatement: "If fresh tumor biopsy for central B7-H4 screening is performed prior to signing the current IRB/IEC-approved ICF version, then participant rights and GCP compliance are breached.",
          linkedCtq: "Valid Informed Consent & Genetic/Biomarker Tissue Sub-Study Consent",
          impact: 3,
          likelihood: 2,
          detectability: 1,
          controlStrategy: "Verify Early",
          mitigationPlan: "Central Lab requisition portal requires ICF version & signature date entry before generating airwaybill; 100% SDV of ICFs for the first 3 screened participants at every site within 10 business days.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_6",
          category: "Primary Endpoint",
          riskStatement: "If local investigator progression triggers immediate start of new anticancer therapy before Central BICR confirmation in borderline lesions, then discordant local-vs-central reads censor primary PFS events.",
          linkedCtq: "Symmetric Q6W Radiographic Tumor Assessment & Timely BICR Image Upload",
          impact: 3,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Expedite BICR",
          mitigationPlan: "48-hour expedited Real-Time BICR confirmation workflow available to investigators before starting subsequent therapy in clinically stable participants.",
          targetPlanManual: "Imaging Charter & BICR Manual",
          residualLevel: "Medium"
        },
        {
          id: "ract_onc_7",
          category: "Safety & PV",
          riskStatement: "If prophylactic preservative-free lubricating eye drops are omitted or Grade 2 corneal keratopathy is not referred to ophthalmology, then dose interruptions increase on APX-740.",
          linkedCtq: "Early Detection & Mandatory Dose-Hold for Grade >=1 ILD / Pneumonitis",
          impact: 2,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Mitigate",
          mitigationPlan: "Sponsor-supplied lubricating eye drops dispensed at C1D1; baseline & C3D1 visual acuity screening built into visit schedule with pre-identified local ophthalmologist per site prior to SIV.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_8",
          category: "Data & Vendors",
          riskStatement: "If Central Pathology B7-H4 TPS stratum or PK/ADA specimen IDs fail monthly reconciliation against EDC/IRT, then subgroup efficacy & immunogenicity analyses lock late.",
          linkedCtq: "Central B7-H4 IHC Positivity (TPS >=25%) & IRT Stratification Integrity",
          impact: 2,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Automated Reconciliation",
          mitigationPlan: "Automated SFTP feed locks IRT stratum to Central Lab result; monthly programmatic CDISC ODM cross-vendor reconciliation starting at FPI + 30 days.",
          targetPlanManual: "Vendor & CRO Oversight Plan",
          residualLevel: "Low"
        },
        {
          id: "ract_onc_9",
          category: "Site Operations",
          riskStatement: "If community oncology sites experience coordinator turnover causing >10-day EDC entry lag, then central statistical monitoring and KRI signals lose real-time sensitivity.",
          linkedCtq: "Early Detection & Mandatory Dose-Hold for Grade >=1 ILD / Pneumonitis",
          impact: 2,
          likelihood: 2,
          detectability: 1,
          controlStrategy: "Monitor via KRI",
          mitigationPlan: "5-business-day eCRF entry expectation (24h for SAEs/AESIs); automated KRI tracking triggering targeted remote CRA support when median lag >7 days.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low"
        }
      ],
      ractSnapshots: [
        {
          version: "v1.0 — Pre-FPI Baseline",
          date: "2026-12-01",
          author: "Apex Clinical Quality & RBQM Committee",
          summary: "Initial ICH E8(R1)/E6(R3) RACT baseline derived from Podium Source Protocol v1.0 + IB Ed. 4.0 and 8-domain Sponsor Advisor Interview (9 risks scored: 5 High inherent -> 0 High residual)."
        }
      ],
      qtls: [
        {
          id: "qtl_onc_1",
          parameter: "Missing / Out-of-Window (> +/-10d) Primary Q6W BICR Tumor Assessments Prior to Confirmed PD",
          linkedEstimandOrSafety: "Primary Estimand: BICR PFS per RECIST v1.1",
          actionThreshold: "> 5.0% of expected Q6W scans across trial",
          breachLimit: "> 8.5% of expected Q6W scans across trial",
          currentSimulatedValue: "2.1% (Baseline Simulation)",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Trigger root-cause analysis by arm/region, mandatory Imaging Vendor + CRO CAPA, and DSMB notification if arm imbalance >3%."
        },
        {
          id: "qtl_onc_2",
          parameter: "Start of Subsequent Anticancer Therapy Prior to BICR-Confirmed Progression or Death",
          linkedEstimandOrSafety: "Primary Estimand Intercurrent Event Control",
          actionThreshold: "> 6.0% of randomized participants",
          breachLimit: "> 10.0% of randomized participants",
          currentSimulatedValue: "3.0% (Projected)",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Medical Monitor outreach to Investigators; reinforce 48h Expedited BICR Confirmation service; document in CSR Section 10 if breached."
        },
        {
          id: "qtl_onc_3",
          parameter: "Continued APX-740 Dosing Despite Unresolved Grade >=1 ILD/Pneumonitis or Prohibited Strong CYP3A4 Inhibitor",
          linkedEstimandOrSafety: "Participant Safety & IB Ed. 4.0 RSI Compliance",
          actionThreshold: ">= 1 confirmed event trial-wide (Immediate Action)",
          breachLimit: "> 1.5% of APX-740 treated participants",
          currentSimulatedValue: "0.0% (Hard IRT Gate Active)",
          status: "Within Tolerance",
          cadence: "Continuous Real-Time Safety Surveillance",
          escalationAction: "Immediate site dosing pause, Sponsor Safety Management Team CAPA within 48h, and IRB/Health Authority evaluation."
        },
        {
          id: "qtl_onc_4",
          parameter: "IRT Randomization Stratification Discrepancy Rate (IRT Stratum vs. Verified EDC/Central Lab Source)",
          linkedEstimandOrSafety: "Stratified Primary PFS & OS Analysis Integrity",
          actionThreshold: "> 2.5% of randomized participants",
          breachLimit: "> 5.0% of randomized participants",
          currentSimulatedValue: "0.4% (Automated Lab->IRT Link)",
          status: "Within Tolerance",
          cadence: "Monthly Biometrics & IRT Audit",
          escalationAction: "Audit IRT integration logs, verify SAP sensitivity analysis rules, and issue formal QTL investigation report."
        },
        {
          id: "qtl_onc_5",
          parameter: "Premature Study Withdrawal of Consent Prior to Primary PFS Event or Week 24",
          linkedEstimandOrSafety: "Primary PFS & Secondary OS Follow-up Completeness",
          actionThreshold: "> 6.5% overall (or >4% differential between arms)",
          breachLimit: "> 10.0% overall",
          currentSimulatedValue: "3.8% (Docetaxel Comparator Watch)",
          status: "Action Watch",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Deploy reduced-burden survival/scan-only retention option and site-specific retention coaching on open-label comparator arm."
        }
      ],
      kris: [
        {
          id: "kri_onc_1",
          metric: "DICOM Tumor Scan Upload Turnaround Time (Scan Date to BICR Portal Receipt)",
          category: "Primary Endpoint",
          greenRange: "<= 5 business days",
          amberRange: "6 – 10 business days",
          redRange: "> 10 business days (or >=2 overdue scans)",
          frequency: "Weekly",
          triggeredAction: "Amber: Remote CRA coordinator follow-up within 48h. Red: Escalate to PI & Imaging Core Lab liaison; schedule targeted monitoring contact."
        },
        {
          id: "kri_onc_2",
          metric: "SAE & Pulmonary AESI Initial Reporting Timeliness (Site Awareness to EDC Entry)",
          category: "Safety & PV",
          greenRange: "100% <= 24 hours",
          amberRange: "1 event > 24h (<= 48h)",
          redRange: "Any SAE/ILD AESI > 48h or >= 2 late reports",
          frequency: "Continuous / Weekly",
          triggeredAction: "Amber: Documented deviation + PI reminder. Red: Mandatory Safety Re-training with Sponsor Medical Monitor + on-site targeted SDR audit."
        },
        {
          id: "kri_onc_3",
          metric: "APX-740 Temperature Excursion or Pharmacy Prep Deviation Rate",
          category: "IP & Pharmacy",
          greenRange: "0 unquarantined excursions / 0 prep deviations",
          amberRange: "1 minor quarantined excursion resolved per SOP",
          redRange: "Any D5W diluent error, missing 0.2 um filter, or infusion >4h",
          frequency: "Bi-weekly",
          triggeredAction: "Amber: Unblinded IP Monitor remote review. Red: Immediate temporary IRT site hold until Pharmacy CAPA & dual-check retraining verified."
        },
        {
          id: "kri_onc_4",
          metric: "Median eCRF Data Entry Lag (Visit Date to Initial EDC Save)",
          category: "Data Quality",
          greenRange: "<= 5 calendar days",
          amberRange: "6 – 10 calendar days",
          redRange: "> 10 calendar days",
          frequency: "Bi-weekly",
          triggeredAction: "Amber: Central Monitor notification to CRA. Red: Deploy site coordinator resourcing review & prioritize remote/on-site monitoring visit."
        },
        {
          id: "kri_onc_5",
          metric: "Open Query Aging (> 14 Calendar Days Unresolved)",
          category: "Data Quality",
          greenRange: "< 5% of open queries",
          amberRange: "5% – 12% of open queries",
          redRange: "> 12% of open queries (or any critical safety/endpoint query >14d)",
          frequency: "Bi-weekly",
          triggeredAction: "Amber: Dedicated query-resolution call. Red: Escalate to Lead CRA & lock new non-essential visit sign-offs until critical queries cleared."
        },
        {
          id: "kri_onc_6",
          metric: "Screen Failure Rate Outside Expected B7-H4 Biomarker Prevalence (Target ~42%)",
          category: "Eligibility & Enrollment",
          greenRange: "30% – 55% screen failure rate",
          amberRange: "56% – 70% or < 25% (min 5 screened)",
          redRange: "> 70% screen failure rate",
          frequency: "Monthly",
          triggeredAction: "Amber: Review archival tissue quality & pre-screening criteria. Red: Medical Science Liaison / Medical Monitor pre-screening alignment call."
        },
        {
          id: "kri_onc_7",
          metric: "Pre-Visit PRO (EORTC QLQ-C30 / LC13) Completion Rate",
          category: "Endpoint & eCOA",
          greenRange: ">= 90% completed pre-consultation",
          amberRange: "80% – 89.9%",
          redRange: "< 80%",
          frequency: "Monthly",
          triggeredAction: "Amber: Verify clinic tablet Wi-Fi & coordinator check-in flow. Red: Retrain site staff to administer ePRO before physician encounter."
        }
      ],
      planDirectives: [
        {
          planName: "Clinical Monitoring Plan (CMP)",
          riskTier: "ICH E6(R3) Risk-Proportionate Hybrid RBQM",
          sdvSdrRule: "100% SDV/SDR strictly on Critical Data: Informed Consent (first 3 screened + 25% sample), Eligibility & CYP3A4 Washout, RECIST Tumor Dates, SAEs/Pulmonary & Ocular AESIs, and IP Dose Holds. 15% targeted sampling on routine vitals/chemistry.",
          keyControls: "First on-site/remote IMV within 10 business days of 1st randomized participant; dynamic IMV cadence (4–12 weeks) driven by site KRI composite score rather[...]",
          rationale: "Concentrates CRA hours on high-consequence CtQs (ILD safety + PFS scan symmetry) rather than low-value 100% transcription checking of routine labs."
        },
        {
          planName: "Safety Management Plan (SMP)",
          riskTier: "High Vigilance — Pulmonary & DDI Gate",
          sdvSdrRule: "24-hour expedited reporting for all SAEs and Grade >=1 ILD/Pneumonitis AESIs; independent Pulmonary Adjudication Charter wired to bi-weekly safety review.",
          keyControls: "Pre-cycle EDC respiratory & SpO2 confirmation required to unlock IRT vial assignment; standardized Grade 1–4 ILD corticosteroid management algorithm card.",
          rationale: "Directly addresses IB Ed. 4.0 Reference Safety Information showing rapid progression of unmanaged Grade 1 pneumonitis."
        },
        {
          planName: "Data Management Plan (DMP)",
          riskTier: "Automated Critical-Path Edit Checks",
          sdvSdrRule: "Real-time WHODrug strong CYP3A4 inhibitor alert; automated Q6W scan-window calendar deviation check; monthly CDISC ODM cross-vendor reconciliation.",
          keyControls: "Zero manual IRT stratification overrides; rolling database lock readiness checks every 6 weeks on CtQ forms.",
          rationale: "Prevents undetected concomitant medication DDIs and cross-vendor biomarker/imaging mismatches."
        },
        {
          planName: "Pharmacy & IP Manual",
          riskTier: "Strict Cold-Chain & Compounding Controls",
          sdvSdrRule: "100% continuous -80°C freezer log verification + 100% dual-pharmacist preparation worksheet review for first 2 infusions per site, then risk-based.",
          keyControls: "Mandatory 5% Dextrose-only dilution lock (0.9% NaCl prohibited), co-packed 0.2 um PES inline filter, and <=4-hour room-temperature infusion ceiling.",
          rationale: "Eliminates physicochemical precipitation risk documented in IB CMC stability studies."
        },
        {
          planName: "Imaging Charter & BICR Manual",
          riskTier: "Blinded Central Read + 48h Expedited PD Check",
          sdvSdrRule: "100% automated DICOM header QC + dual independent radiologist read with adjudication.",
          keyControls: "5-business-day DICOM upload SLA; 48-hour real-time BICR confirmation before initiating subsequent therapy on open-label arms.",
          rationale: "Protects primary PFS estimand from open-label assessment bias and informative censoring."
        },
        {
          planName: "Vendor & CRO Oversight Plan",
          riskTier: "Joint Bi-Weekly Sponsor-CRO RBQM Governance",
          sdvSdrRule: "Bi-weekly Central Monitoring & KRI Triage Committee co-chaired by Sponsor Quality Lead; quarterly Sponsor Spot-Check SDR on 5% of monitored visits.",
          keyControls: "Contractual Vendor KPI SLAs (Imaging 5d QC, Central IHC 4d turnaround, IRT 99.9% uptime) reviewed monthly with documented CAPA tracking.",
          rationale: "Satisfies ICH E6(R3) Section 3.6 Sponsor oversight documentation for FDA BIMO & EMA GCP inspections."
        }
      ]
    },
    {
      id: "pc_imm_204",
      code: "IMM-204",
      acronym: "CLARITY-UC",
      sponsor: "BioHorizon Immunology",
      phase: "Phase IIb",
      therapeuticArea: "Immunology / Gastroenterology (Ulcerative Colitis)",
      indication: "Moderate-to-Severe Active Ulcerative Colitis with Inadequate Response to Conventional or Advanced Therapy",
      investigationalProduct: "BHI-204 Oral Dual TL1A/RIPK1 Modulator (150 mg QD, 300 mg QD, or Matching Placebo — 1:1:1 Double-Blind)",
      plannedSites: 68,
      plannedCountries: 9,
      plannedEnrollment: 240,
      sourceSync: {
        syncedFrom: "Podium Source SDR (CDISC USDM v3.0)",
        protocolVersion: "Protocol v1.0 Final",
        ibVersion: "Investigator's Brochure Ed. 2.0",
        syncedAt: "2026-12-01",
        primaryEstimand: "Clinical Remission per Modified Mayo Score (mMS) at Week 12 (Composite Strategy for Rescue Corticosteroids/Biologics)",
        ibSafetyHighlights: [
          "Transient ALT/AST elevations >3x ULN in 3.8% of Phase I/IIa cohort (no Hy's Law cases; reversible upon drug interruption)",
          "Opportunistic infection class precaution: latent TB (IGRA) and HBV/HCV reactivation exclusion mandatory",
          "Live attenuated vaccines contraindicated from 4 weeks pre-randomization through 30 days post-last dose"
        ]
      },
      executiveSummary:
        "Double-blind dose-ranging Phase IIb induction/maintenance UC trial where primary Week 12 Modified Mayo Score reliability hinges on two operational pillars: (1) high-quality video endoscopy capture for blinded central reading, and (2) >=75% daily patient BYOD eDiary completion (stool frequency & rectal bleeding) prior to bowel prep, paired with strict stable oral corticosteroid background dosing.",
      ctqFactors: [
        {
          id: "ctq_imm_1",
          dimension: "Primary Estimand Reliability",
          factor: "Blinded Central Endoscopy Video Quality & Pre-Randomization Eligibility Confirmation",
          rationale: "Local endoscopists inflate baseline Mayo endoscopic subscores by 15%–25%, admitting mild patients who drive high placebo remission rates.",
          criticalDataOrProcess: "HD mucosal video uploaded at Screening (confirmed >=2 centrally prior to IRT randomization) and Week 12 within +/-5 days.",
          downstreamPlanLink: "Central Endoscopy Manual: 72h Read SLA | IRT: Hard Gate on Central Endoscopic Score >=2"
        },
        {
          id: "ctq_imm_2",
          dimension: "Primary Estimand Reliability",
          factor: "Daily Patient eDiary Completion (>=4 of 7 Days) Strictly Prior to Endoscopy Bowel Prep",
          rationale: "Modified Mayo Stool Frequency & Rectal Bleeding subscores are invalidated if days during colonoscopy bowel preparation are inadvertently averaged.",
          criticalDataOrProcess: "BYOD/provisioned daily evening eDiary with automated bowel-prep date exclusion algorithm and 3-day consecutive miss alert.",
          downstreamPlanLink: "eCOA Charter: 3-Miss Site Alert | DMP: Bowel-Prep Window Exclusion Derivation Check"
        },
        {
          id: "ctq_imm_3",
          dimension: "Participant Safety & Rights",
          factor: "Mandatory Latent TB (QuantiFERON IGRA), HBV/HCV Screening & Hepatic Stopping Rules (Hy's Law)",
          rationale: "IB Ed. 2.0 identifies immunomodulatory opportunistic infection risk and reversible >3x ULN transaminase elevations requiring prompt re-test within 48–72h.",
          criticalDataOrProcess: "Central Lab IGRA/HBsAg/HBcAb negative results gated pre-randomization; automated central lab panic alert for ALT/AST >3x ULN or TBL >2x ULN.",
          downstreamPlanLink: "SMP: 48h Hepatic Reflex Workup | DMP: Central Lab Pre-Randomization Eligibility Check"
        },
        {
          id: "ctq_imm_4",
          dimension: "Primary Estimand Reliability",
          factor: "Stable Background Oral Corticosteroid Dose (<=20 mg/day Prednisone Equivalent) Through Week 12",
          rationale: "Unplanned steroid dose increases during the 12-week induction period trigger the Composite Estimand treatment-failure rule or confound efficacy.",
          criticalDataOrProcess: "14-day pre-baseline steroid stability verification and bi-weekly concomitant steroid dose reconciliation.",
          downstreamPlanLink: "CMP: 100% SDR on Corticosteroid Dosing Logs Through Week 12"
        },
        {
          id: "ctq_imm_5",
          dimension: "IP & Operational Integrity",
          factor: "1:1:1 Double-Blind Blister Kit Integrity & Emergency Unblinding Controls",
          rationale: "Identical 150 mg + placebo tablet matching design requires exact IRT kit-number verification to prevent mis-dosing across active arms.",
          criticalDataOrProcess: "Barcode/IRT kit confirmation at dispensing and tablet count adherence tracking.",
          downstreamPlanLink: "Pharmacy Manual: IRT Kit Verification | CMP: Blind-Preserving IP Accountability"
        }
      ],
      advisorQuestions: [
        {
          id: "adv_imm_1",
          domain: "Endpoint Capture",
          question: "How will Screening and Week 12 ileocolonoscopy/flexible sigmoidoscopy videos be captured and adjudicated?",
          whyItMatters: "Poor video resolution or local-only baseline scoring is the #1 cause of failed Phase II UC dose-ranging trials.",
          lowOption: "Pre-qualified digital video capture box at every site + 72h blinded Central Reader confirmation unlocking IRT",
          modOption: "Site uploads MP4 from native endoscopy tower; Central Reader reviews post-randomization",
          highOption: "Local investigator Mayo endoscopic subscore used for primary endpoint",
          selectedTier: "low",
          notes: "All 68 GI sites receive pre-configured video capture units; IRT randomization locked until Central Reader confirms baseline Mayo endoscopic subscore >=2."
        },
        {
          id: "adv_imm_2",
          domain: "Patient & eCOA",
          question: "How will participants record daily stool frequency and rectal bleeding subscores across 12 weeks?",
          whyItMatters: "Missing >=4 days in the 7-day window preceding Week 12 renders the primary Modified Mayo endpoint non-evaluable.",
          lowOption: "Patient BYOD app (with provisioned device backup) + automated push notifications + coordinator alert after 2 missed days",
          modOption: "Evening web link without real-time site compliance dashboard",
          highOption: "Paper diary brought to clinic visits",
          selectedTier: "low",
          notes: "BYOD primary with 20% provisioned handheld reserve; site coordinator receives SMS/email alert if 2 consecutive days missed."
        },
        {
          id: "adv_imm_3",
          domain: "Safety Escalation",
          question: "How are ALT/AST >3x ULN central laboratory elevations escalated to the Investigator and Medical Monitor?",
          whyItMatters: "IB Ed. 2.0 requires repeat hepatic panel + INR within 48–72 hours to evaluate potential DILI / Hy's Law.",
          lowOption: "Immediate automated Central Lab critical alert to PI, Coordinator & Sponsor Safety with pre-built DILI reflex kit",
          modOption: "Standard PDF lab report faxed/emailed to site for routine PI sign-off",
          highOption: "Local lab testing without automated central threshold alerts",
          selectedTier: "low",
          notes: "Central lab triggers real-time email/SMS alert at ALT/AST >=3x ULN and dispatches hepatic reflex workup instructions."
        }
      ],
      ractRows: [
        {
          id: "ract_imm_1",
          category: "Primary Endpoint",
          riskStatement: "If participant eDiary compliance falls below 4 evaluable non-bowel-prep days prior to Week 12, then Modified Mayo Score cannot be derived, imputing non-response.",
          linkedCtq: "Daily Patient eDiary Completion (>=4 of 7 Days) Strictly Prior to Endoscopy Bowel Prep",
          impact: 3,
          likelihood: 3,
          detectability: 1,
          controlStrategy: "Mitigate & Real-Time Alert",
          mitigationPlan: "Evening push reminders + 2-consecutive-miss coordinator alert + EDC bowel-prep date entry locking pre-prep 7-day calculation window.",
          targetPlanManual: "Data Management Plan (DMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_imm_2",
          category: "Primary Endpoint",
          riskStatement: "If Screening endoscopy video has inadequate mucosal washing or delayed upload, then screening window (28 days) expires requiring repeat invasive procedure.",
          linkedCtq: "Blinded Central Endoscopy Video Quality & Pre-Randomization Eligibility Confirmation",
          impact: 3,
          likelihood: 2,
          detectability: 1,
          controlStrategy: "Prevent & Expedite",
          mitigationPlan: "Endoscopist certification video required pre-SIV; dedicated capture hardware; 72-hour Central Reader turnaround SLA.",
          targetPlanManual: "Vendor & CRO Oversight Plan",
          residualLevel: "Low"
        },
        {
          id: "ract_imm_3",
          category: "Safety & PV",
          riskStatement: "If ALT/AST >3x ULN occurs between visits without 48–72h repeat testing and BHI-204 interruption at >5x ULN (or >3x ULN + TBL >2x ULN), then severe DILI could develop.",
          linkedCtq: "Mandatory Latent TB (QuantiFERON IGRA), HBV/HCV Screening & Hepatic Stopping Rules (Hy's Law)",
          impact: 3,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "Automated Alert & Hold",
          mitigationPlan: "Weeks 2, 4, 8, 12 central hepatic panels with instant >3x ULN alert and mandatory EDC DILI causality module.",
          targetPlanManual: "Safety Management Plan (SMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_imm_4",
          category: "Eligibility & Consent",
          riskStatement: "If background oral prednisone is adjusted during Weeks 1–12 without rescue documentation, then Week 12 clinical remission signal is confounded.",
          linkedCtq: "Stable Background Oral Corticosteroid Dose (<=20 mg/day Prednisone Equivalent) Through Week 12",
          impact: 2,
          likelihood: 2,
          detectability: 2,
          controlStrategy: "SDR & Edit Check",
          mitigationPlan: "EDC steroid dose-change edit check flagging any titration prior to Week 12; 100% SDR of steroid logs at IMVs.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low"
        }
      ],
      ractSnapshots: [
        {
          version: "v1.0 — Pre-FPI Baseline",
          date: "2026-12-01",
          author: "BioHorizon Clinical Compliance Team",
          summary: "Baseline ICH E8(R1)/E6(R3) RACT calibrated from CLARITY-UC Protocol v1.0 + IB Ed. 2.0."
        }
      ],
      qtls: [
        {
          id: "qtl_imm_1",
          parameter: "Non-Evaluable Week 12 Primary Modified Mayo Endpoint (Missing Central Endoscopy or <4 Valid eDiary Days)",
          linkedEstimandOrSafety: "Primary Estimand: Week 12 mMS Clinical Remission",
          actionThreshold: "> 5.0% of randomized participants",
          breachLimit: "> 8.0% of randomized participants",
          currentSimulatedValue: "2.4% (Projected)",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Convene Biometrics + eCOA/Endoscopy Vendor CAPA and deploy coordinator pre-Week-12 readiness call."
        },
        {
          id: "qtl_imm_2",
          parameter: "Randomization Without Confirmed Negative IGRA (TB) & HBV Screening or Prohibited Steroid Escalation",
          linkedEstimandOrSafety: "Participant Safety & Composite Estimand Integrity",
          actionThreshold: ">= 1 TB/HBV eligibility breach OR >4% unpermitted steroid adjustments",
          breachLimit: "> 7.0% steroid protocol deviations",
          currentSimulatedValue: "0.0%",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Immediate Safety Review & Investigator retraining."
        }
      ],
      kris: [
        {
          id: "kri_imm_1",
          metric: "7-Day Rolling Patient eDiary Compliance Rate",
          category: "Primary Endpoint",
          greenRange: ">= 85% daily entries",
          amberRange: "75% – 84.9% daily entries",
          redRange: "< 75% daily entries (or >=3 consecutive missed days)",
          frequency: "Weekly",
          triggeredAction: "Amber: Automated coordinator outreach to participant. Red: Mandatory phone/clinic check prior to Week 12 window."
        },
        {
          id: "kri_imm_2",
          metric: "Endoscopy Video Unreadable / Re-Upload Request Rate",
          category: "Primary Endpoint",
          greenRange: "0 unreadable videos",
          amberRange: "1 suboptimal quality warning",
          redRange: ">= 1 unreadable video or >72h upload delay",
          frequency: "Bi-weekly",
          triggeredAction: "Amber: Central reader technical feedback to endoscopist. Red: Endoscopy vendor refresher training before next screening."
        },
        {
          id: "kri_imm_3",
          metric: "Hepatic >3x ULN Repeat Lab Turnaround (<= 72 Hours)",
          category: "Safety & PV",
          greenRange: "100% repeated <= 72h",
          amberRange: "73 – 96 hours",
          redRange: "> 96 hours",
          frequency: "Continuous",
          triggeredAction: "Red: Immediate Medical Monitor call to PI and site dosing review."
        }
      ],
      planDirectives: [
        {
          planName: "Clinical Monitoring Plan (CMP)",
          riskTier: "Targeted RBQM — Endpoint & Safety Focused",
          sdvSdrRule: "100% SDV/SDR on ICF, TB/HBV Eligibility, Endoscopy Dates, Corticosteroid Stability Logs, Liver Function Alerts, and SAEs; 15% sampling on routine fields.",
          keyControls: "Pre-Week-12 remote readiness check verifying eDiary compliance & endoscopy slot scheduling.",
          rationale: "Focuses monitoring effort on preventing missing Week 12 mMS components and opportunistic infection/DILI safety gaps."
        },
        {
          planName: "Safety Management Plan (SMP)",
          riskTier: "Hepatic & Opportunistic Infection Vigilance",
          sdvSdrRule: "Automated Central Lab >3x ULN transaminase alert with 48–72h reflex DILI workup & Hy's Law stopping rule enforcement.",
          keyControls: "Hard pre-randomization IGRA/HBV negative check.",
          rationale: "Directly mitigates IB Ed. 2.0 transaminase and immunomodulator class risks."
        },
        {
          planName: "Data Management Plan (DMP)",
          riskTier: "eCOA + Central Endoscopy Integration",
          sdvSdrRule: "Automated exclusion of colonoscopy bowel-prep days from 7-day eDiary mMS derivation; monthly eCOA & Endoscopy vendor reconciliation.",
          keyControls: "Real-time steroid dose-stability edit check through Week 12.",
          rationale: "Protects primary Week 12 Modified Mayo Score derivation accuracy."
        }
      ]
    },
    {
      id: "pc_crd_405",
      code: "CRD-405",
      acronym: "VALOR-HF",
      sponsor: "Vanguard Cardiometabolics, Inc.",
      phase: "Phase III",
      therapeuticArea: "Cardiovascular / Chronic Heart Failure (HFrEF)",
      indication: "Symptomatic Chronic Heart Failure with Reduced Ejection Fraction (LVEF <=40%)",
      investigationalProduct: "VGC-405 Oral Selective Cardiac Myosin Modulator (25 mg -> 50 mg BID PK/Echo Guided Titration vs. Placebo — 1:1 Double-Blind)",
      plannedSites: 42,
      plannedCountries: 4,
      plannedEnrollment: 680,
      sourceSync: {
        syncedFrom: "Podium Source SDR (CDISC USDM v3.0)",
        protocolVersion: "Protocol v2.0 Final",
        ibVersion: "Investigator's Brochure Ed. 3.0",
        syncedAt: "2026-11-15",
        primaryEstimand: "Time to First CEC-Adjudicated Cardiovascular Death or Worsening Heart Failure Event (Treatment Policy Strategy)",
        ibSafetyHighlights: [
          "Excessive plasma trough >1000 ng/mL can prolong systolic ejection time and cause reversible asymptomatic hs-Troponin T elevation (3.2%)",
          "Blinded Week 2 & Week 6 trough PK + Core Lab LVEF gate required before IRT titration to 50 mg BID",
          "Strong dual CYP2C19 / CYP3A4 inhibitors prohibited (1.9x Cmax increase)"
        ]
      },
      executiveSummary:
        "Event-driven Phase III HFrEF CV outcomes trial (N=680; 210 primary CEC events) where quality-by-design focuses on three critical pillars: (1) zero-lag CEC source dossier submission for all deaths, HF hospitalizations, and urgent IV diuretic visits, (2) blinded Week 2/Week 6 PK + Echo Core Lab IRT titration safety gating, and (3) complete vital-status ascertainment through trial completion.",
      ctqFactors: [
        {
          id: "ctq_crd_1",
          dimension: "Primary Estimand Reliability",
          factor: "Complete & Timely Clinical Events Committee (CEC) Adjudication Dossiers + Zero Lost-to-Vital-Status",
          rationale: "Unadjudicated hospitalizations or >1% vital-status loss at study end directly erodes FDA Division of Cardiology and Nephrology (DCN) primary endpoint confidence.",
          criticalDataOrProcess: "Redacted discharge summary, ECG, troponin/NT-proBNP, and IV diuretic records uploaded to CEC portal within 10 business days of event awareness.",
          downstreamPlanLink: "CEC Charter: 10-Day Dossier SLA | CMP: 100% SDR on Hospitalizations & Vital Status Consent"
        },
        {
          id: "ctq_crd_2",
          dimension: "Participant Safety & Rights",
          factor: "Blinded Week 2 / Week 6 Trough PK + Core Lab Echo Titration Safety Gate",
          rationale: "IB Ed. 3.0 demonstrates optimal contractility without excessive systolic prolongation when pre-dose trough remains <750 ng/mL prior to 50 mg BID up-titration.",
          criticalDataOrProcess: "Mandatory HL7 PK + Core Lab LVEF feed into IRT before Week 6 wallet release; automatic 48h reflex ECG + hs-cTnT if hs-cTnT >2x baseline.",
          downstreamPlanLink: "SMP: 48h Troponin Reflex Rule | Pharmacy/IRT Manual: Hard PK Gate on 50 mg BID Wallet"
        },
        {
          id: "ctq_crd_3",
          dimension: "Primary Estimand Reliability",
          factor: "Rhythm-Stratified NT-proBNP & Core Lab LVEF <=40% Pre-Randomization Verification",
          rationale: "Prevents enrollment of preserved-EF or low-risk atrial fibrillation patients that dilute primary event rates.",
          criticalDataOrProcess: "IRT hard-locks randomization until Echo Core Lab LVEF <=40% and Central Lab rhythm-specific NT-proBNP (>=600 sinus / >=1200 AF) post via HL7.",
          downstreamPlanLink: "DMP: Automated Rhythm-Adjusted NT-proBNP Edit Check | Echo Manual: 72h Screening Read SLA"
        }
      ],
      advisorQuestions: [
        {
          id: "adv_crd_1",
          domain: "Endpoint Capture",
          question: "How are suspected HF hospitalizations and urgent outpatient IV diuretic visits identified and packaged for blinded CEC review?",
          whyItMatters: "Delayed or incomplete hospital records create a pre-database-lock CEC backlog and risk missing urgent IV diuretic HF visits.",
          lowOption: "Automated EDC trigger on any ER/hospital encounter + dedicated regional CEC dossier specialist with <=10-business-day upload SLA",
          modOption: "CRA collects hospital discharge summaries during routine 8-week on-site IMVs",
          highOption: "Investigator self-reported endpoint tick-box without central source packet",
          selectedTier: "low",
          notes: "EDC AE/Hospitalization form auto-opens CEC packet checklist within 24h; dedicated CEC coordinators track redaction & upload."
        },
        {
          id: "adv_crd_2",
          domain: "Safety Escalation",
          question: "How is Week 6 blinded dose titration from 25 mg BID to 50 mg BID governed across all 42 sites?",
          whyItMatters: "Manual investigator titration could unblind PK exposure or up-titrate a participant above the 750 ng/mL trough threshold.",
          lowOption: "100% automated blinded IRT wallet assignment driven by HL7 Week 2 trough PK + Echo Core Lab LVEF feed",
          modOption: "Unblinded central pharmacist emails dose instructions to site",
          highOption: "Local investigator clinical judgment alone",
          selectedTier: "low",
          notes: "IRT holds participant on 25 mg BID (or steps down to 12.5 mg BID) automatically if trough >=750 ng/mL, preserving double-blind."
        }
      ],
      ractRows: [
        {
          id: "ract_crd_1",
          category: "Primary Endpoint",
          riskStatement: "If participants who discontinue VGC-405 early also withdraw from all follow-up rather than transitioning to vital-status/endpoint phone follow-up, informative censoring may compromise the ITT Treatment Policy estimand.",
          linkedCtq: "Complete & Timely Clinical Events Committee (CEC) Adjudication Dossiers + Zero Lost-to-Vital-Status",
          impact: 3,
          likelihood: 2,
          detectability: 1,
          controlStrategy: "Prevent & Tiered Consent",
          mitigationPlan: "Master ICF separates IP discontinuation from study withdrawal and offers low-burden quarterly phone/medical-record vital-status follow-up.",
          targetPlanManual: "Clinical Monitoring Plan (CMP)",
          residualLevel: "Low"
        },
        {
          id: "ract_crd_2",
          category: "Safety & PV",
          riskStatement: "If Week 2 trough PK sample is drawn post-dose rather than pre-dose morning trough, IRT could falsely down-titrate VGC-405.",
          linkedCtq: "Blinded Week 2 / Week 6 Trough PK + Core Lab Echo Titration Safety Gate",
          impact: 3,
          likelihood: 2,
          detectability: 1,
          controlStrategy: "Mitigate & Timestamp Edit Check",
          mitigationPlan: "Participant SMS reminder to hold morning dose on Week 2 visit day; EDC timestamp check verifies blood draw precedes witnessed clinic dose.",
          targetPlanManual: "Safety Management Plan (SMP)",
          residualLevel: "Low"
        }
      ],
      ractSnapshots: [
        {
          version: "v1.0 — Phase III FPI Baseline",
          date: "2026-11-15",
          author: "Vanguard Cardiometabolics RBQM Team",
          summary: "Baseline ICH E8(R1)/E6(R3) RACT synchronized with VALOR-HF Protocol v2.0 + IB Ed. 3.0."
        }
      ],
      qtls: [
        {
          id: "qtl_crd_1",
          parameter: "Lost-to-Vital-Status Ascertainment at Primary Outcomes Cutoff",
          linkedEstimandOrSafety: "Primary ITT Time-to-First CV Death / Worsening HF Estimand",
          actionThreshold: "> 0.8% of randomized participants",
          breachLimit: "> 1.5% of randomized participants",
          currentSimulatedValue: "0.2% (Projected)",
          status: "Within Tolerance",
          cadence: "Monthly Central RBQM Review",
          escalationAction: "Deploy approved public-registry / referring-cardiologist vital-status outreach workflow and Medical Monitor PI contact."
        },
        {
          id: "qtl_crd_2",
          parameter: "Week 6 Titration Dispensed Without Valid Week 2 Trough PK & Core Lab Echo Feed",
          linkedEstimandOrSafety: "Participant Myocardial Safety & Blinded Titration Integrity",
          actionThreshold: ">= 1 manual IRT override or >2.0% missing Week 2 trough PK",
          breachLimit: "> 4.0% missing Week 2 trough PK",
          currentSimulatedValue: "0.5%",
          status: "Within Tolerance",
          cadence: "Bi-weekly Central RBQM Review",
          escalationAction: "IRT defaults missing-PK participants safely to 25 mg BID maintenance and triggers CRA site retraining."
        }
      ],
      kris: [
        {
          id: "kri_crd_1",
          metric: "CEC Potential Endpoint Dossier Upload Lag (> 10 Business Days)",
          category: "Primary Endpoint",
          greenRange: ">= 90% uploaded <= 10d",
          amberRange: "75% – 89.9% uploaded <= 10d",
          redRange: "< 75% uploaded <= 10d (or any dossier >25d overdue)",
          frequency: "Bi-weekly",
          triggeredAction: "Amber: CEC coordinator outreach. Red: Targeted on-site/remote CRA dossier sweep prior to DMC cutoff."
        },
        {
          id: "kri_crd_2",
          metric: "Echo Core Lab Image Rejection / Repeat Scan Rate",
          category: "Primary Endpoint",
          greenRange: "< 4% suboptimal contrast/views",
          amberRange: "4% – 8%",
          redRange: "> 8% rejected echocardiograms",
          frequency: "Monthly",
          triggeredAction: "Red: Mandatory Core Lab sonographer refresher call before additional screening."
        }
      ],
      planDirectives: [
        {
          planName: "Clinical Monitoring Plan (CMP)",
          riskTier: "Targeted Outcomes & Vital-Status RBQM",
          sdvSdrRule: "100% SDV/SDR on ICF, Core Lab LVEF & Rhythm-Adjusted NT-proBNP Eligibility, CEC Endpoint Source Packets, SAEs/Troponin Alerts, and IP Discontinuation vs. Withdrawal Status; 15% routine sampling.",
          keyControls: "First IMV within 14 days of 1st randomized patient; continuous remote CEC dossier Aging tracker.",
          rationale: "Protects primary CV Death/HFH adjudication completeness and prevents avoidable vital-status loss."
        },
        {
          planName: "Safety Management Plan (SMP)",
          riskTier: "Blinded PK/Echo Titration & Troponin Vigilance",
          sdvSdrRule: "Automated Central Lab alert for hs-Troponin T >2x baseline (48h repeat ECG + hs-cTnT) and independent unblinded DMC cardiology review every 6 months.",
          keyControls: "Hard IRT lock preventing 50 mg BID titration if Week 2 trough >=750 ng/mL.",
          rationale: "Directly operationalizes IB Ed. 3.0 exposure-safety ceiling without unblinding site staff."
        },
        {
          planName: "Data Management Plan (DMP)",
          riskTier: "HL7 PK-IRT + CEC + Echo Core Lab Integration",
          sdvSdrRule: "Bi-weekly 3-way reconciliation across EDC Hospitalizations, Safety Database SAEs, and CEC Adjudication Queue.",
          keyControls: "Pre-dose PK draw vs. witnessed clinic dose timestamp edit check at Week 2.",
          rationale: "Ensures zero missed worsening HF events and clean Week 6 IRT titration inputs."
        }
      ]
    }
  ];

  // Clean up truncated keyControls string in pc_onc_301 CMP directive
  SAMPLES[0].planDirectives[0].keyControls =
    "First on-site/remote IMV within 10 business days of 1st randomized participant; dynamic IMV cadence (4–12 weeks) driven by site KRI composite score rather than fixed 6-week calendar visits.";

  window.PC_SAMPLES = SAMPLES;
})();

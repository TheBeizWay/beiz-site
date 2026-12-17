(function () {
  // Optional n8n webhook URL — paste your n8n Production Webhook URL here when ready.
  // When empty, enquiries gracefully open a pre-formatted confidential email and copyable brief.
  window.BEIZ_WEBHOOK_URL = window.BEIZ_WEBHOOK_URL || "";

  // Mobile menu toggle
  var btn = document.getElementById('mobileMenuBtn');
  var menu = document.getElementById('mobileMenu');
  var iconOpen = document.getElementById('menuIconOpen');
  var iconClose = document.getElementById('menuIconClose');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var isHidden = menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden', !isHidden);
        iconClose.classList.toggle('hidden', isHidden);
      }
    });
  }

  // 1. Interactive Managed Pod Control Architecture (/services/)
  var podData = {
    boundary: {
      stage: "Stage 01 — Client ERP & Data Boundary",
      title: "Least-Privilege Access & Zero Unattended Payments",
      objective: "Isolate operational data processing from payment release authority so no single person or automation can move funds.",
      control: "Role-based access in Xero, NetSuite, or MYOB with read/prepare permissions only. Bank payment batch release stays strictly with your onshore directors.",
      never: "No shared credentials, no unattended payment execution, and no unlogged bulk exports.",
      evidence: "Monthly user-access review log and exception register signed off prior to board pack distribution."
    },
    governance: {
      stage: "Stage 02 — Access & APP 8 Governance Layer",
      title: "Privacy Act APP 8 & APP 1.7–1.9 Guardrails",
      objective: "Ensure any cross-border specialist support and automated workflow meets Australian Privacy Act obligations.",
      control: "Documented APP 8 cross-border accountability, encrypted VDI/workspace controls, and deterministic validation rules before any AI-assisted summarisation.",
      never: "No client PII or bank files pasted into public generative AI models; no undocumented black-box scoring.",
      evidence: "Maintained AI & Data Flow Register aligned to APP 1.7–1.9 (commenced 10 December 2026) and APP 8 contractual clauses."
    },
    pod: {
      stage: "Stage 03 — Dedicated Specialist Execution Pod",
      title: "Continuous Delivery Without Executive Bottlenecks",
      objective: "Remove repetitive reconciliations, data hygiene, and reporting assembly from your CFO and senior finance leads.",
      control: "Dedicated vetted finance and data specialists operating inside standard operating procedures with daily variance checks and documented working papers.",
      never: "No rotating anonymous freelancers and no undocumented spreadsheet macros.",
      evidence: "Standardised close checklist, automated reconciliation variance logs, and full working-paper trail."
    },
    signoff: {
      stage: "Stage 04 — Principal CA & GAICD Sign-Off",
      title: "Australian Principal Accountability & Board Readiness",
      objective: "Deliver board-grade assurance that numbers, controls, and technology risk have been reviewed by an Australian Chartered Accountant.",
      control: "Purav Mehta (CA ANZ with Certificate of Public Practice, GAICD) reviews material exceptions, signs off executive packs, and leads quarterly board or partner briefings.",
      never: "No junior-only handoffs and no Big Four partner vanishing act after the pitch.",
      evidence: "Principal review memo, board-ready commentary, backed by Chubb Elite III Professional Indemnity including Cyber & Privacy Infringement Liability."
    }
  };

  function selectPod(key) {
    var d = podData[key];
    if (!d) return;
    document.querySelectorAll('.pod-node').forEach(function (el) {
      el.classList.toggle('pod-active', el.getAttribute('data-pod') === key);
    });
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('podDetailStage', d.stage);
    set('podDetailTitle', d.title);
    set('podDetailObjective', d.objective);
    set('podDetailControl', d.control);
    set('podDetailNever', d.never);
    set('podDetailEvidence', d.evidence);
  }

  document.querySelectorAll('.pod-node').forEach(function (el) {
    el.addEventListener('click', function () {
      selectPod(el.getAttribute('data-pod'));
    });
  });
  selectPod('boundary');

  // 2. Executive Benchmark Modeller (/services/)
  var profiles = {
    fintech: {
      label: "Growing Fintech / Non-Bank Lender (20–50 staff)",
      inhouseRole: "Senior Finance Systems & Controls Manager",
      inhouseCost: "$205k–$235k / yr (base, super, recruitment & on-costs)",
      inhouseLag: "12–16 weeks to recruit & onboard",
      inhouseRisk: "Single-person dependency; still requires external AI/Privacy counsel",
      podDeploy: "Operational within 14 days under Principal CA/GAICD oversight",
      podOutcome: "Target close cut to 3–4 business days + APP 1.7–1.9 & AML/CTF readiness",
      podContinuity: "Specialist pod continuity + Principal accountability; scoped privately"
    },
    group: {
      label: "Multi-Entity Private Group (50–120 staff)",
      inhouseRole: "Group Financial Controller + Systems Analyst (2 FTE)",
      inhouseCost: "$340k–$390k / yr combined fully loaded cost",
      inhouseLag: "16–20 weeks across two specialist hires",
      inhouseRisk: "Fragmented intercompany spreadsheets & ungoverned Copilot rollout",
      podDeploy: "Phased 30-60-90 day consolidation & control architecture",
      podOutcome: "Unified multi-entity board pack + automated supplier & bank controls",
      podContinuity: "Dedicated execution pod + quarterly board governance briefings"
    },
    firm: {
      label: "Mid-Tier Accounting / Advisory Firm (15–40 staff)",
      inhouseRole: "Internal AI / Automation Lead + Practice Operations Manager",
      inhouseCost: "$190k–$225k / yr fully loaded",
      inhouseLag: "10–14 weeks; scarce hybrid CA + technology talent",
      inhouseRisk: "Partners exposed to unregulated AI usage & client data leakage",
      podDeploy: "Immediate practice diagnostic + partner workshop + workflow build",
      podOutcome: "Governed AI workflows, client-side QA tools & APP 8 pod controls",
      podContinuity: "Principal-to-Partner engagement with zero client-poaching conflict"
    }
  };

  function updateBenchmark() {
    var sel = document.getElementById('benchProfile');
    var days = document.getElementById('benchCloseDays');
    if (!sel || !days) return;
    var p = profiles[sel.value] || profiles.fintech;
    var closeDays = parseInt(days.value, 10) || 8;
    var daysValEl = document.getElementById('benchCloseDaysVal');
    if (daysValEl) daysValEl.textContent = closeDays + " business days";

    var savedDays = Math.max(2, closeDays - 3);
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('bmInhouseRole', p.inhouseRole);
    set('bmInhouseCost', p.inhouseCost);
    set('bmInhouseLag', p.inhouseLag);
    set('bmInhouseRisk', p.inhouseRisk);
    set('bmPodDeploy', p.podDeploy);
    set('bmPodOutcome', p.podOutcome + " (reclaiming ~" + savedDays + " days each month-end).");
    set('bmPodContinuity', p.podContinuity);
  }

  var benchProfileEl = document.getElementById('benchProfile');
  var benchCloseEl = document.getElementById('benchCloseDays');
  if (benchProfileEl) benchProfileEl.addEventListener('change', updateBenchmark);
  if (benchCloseEl) benchCloseEl.addEventListener('input', updateBenchmark);
  updateBenchmark();

  // 3. Private Controls Lab — 60-Second APP 1.7–1.9 & Controls Diagnostic (/lab/)
  var diagQuestions = [
    { id: "q1", label: "APP 1.7–1.9 Automated Decision-Making", gap: "No documented Privacy Policy disclosure or register for automated decisions affecting individuals (commenced 10 Dec 2026)." },
    { id: "q2", label: "Copilot & Shadow AI Data Controls", gap: "Staff can paste client, payroll, or financial records into ungoverned AI tools without DLP or policy guardrails." },
    { id: "q3", label: "Payment & Supplier Masterfile Segregation", gap: "Same user or unverified workflow can alter supplier bank details and prepare payment batches." },
    { id: "q4", label: "Month-End Close & Exception Trail", gap: "Month-end reconciliations exceed 5 business days or rely on undocumented manual spreadsheets." },
    { id: "q5", label: "APP 8 Offshore & Third-Party Oversight", gap: "Offshore or third-party finance support lacks documented APP 8 accountability and least-privilege access." },
    { id: "q6", label: "Board AI & Cyber Governance Reporting", gap: "Board lacks a quarterly AI risk register, control testing evidence, and cyber/privacy incident playbook." }
  ];
  var diagState = { q1: 0, q2: 0, q3: 1, q4: 0, q5: 1, q6: 0 }; // 0 = Exposure, 1 = Partial, 2 = Defensible

  function renderDiagnostic() {
    var scoreEl = document.getElementById('diagScoreLabel');
    var tierEl = document.getElementById('diagTierBadge');
    var summaryEl = document.getElementById('diagSummaryText');
    var gapsList = document.getElementById('diagGapsList');
    var roadmapEl = document.getElementById('diagRoadmap');
    if (!scoreEl || !gapsList) return;

    var total = 0;
    var gaps = [];
    diagQuestions.forEach(function (q) {
      var val = diagState[q.id];
      total += val;
      if (val < 2) {
        gaps.push({
          severity: val === 0 ? "High Priority" : "Strengthen",
          label: q.label,
          text: q.gap
        });
      }
      document.querySelectorAll('[data-q="' + q.id + '"]').forEach(function (b) {
        b.classList.toggle('diag-selected', parseInt(b.getAttribute('data-val'), 10) === val);
      });
    });

    var pct = Math.round((total / (diagQuestions.length * 2)) * 100);
    scoreEl.textContent = pct + "% Controls Readiness (" + total + " / " + (diagQuestions.length * 2) + ")";

    if (pct < 45) {
      tierEl.textContent = "Material Board Exposure";
      summaryEl.textContent = "Your current environment carries unmitigated exposure across Privacy Act APP 1.7–1.9, AI data handling, or financial control segregation. Recommend an immediate 14-day Controls Diagnostic before scaling automation.";
    } else if (pct < 80) {
      tierEl.textContent = "Transitional Governance";
      summaryEl.textContent = "Foundational processes exist, but manual bottlenecks and partial AI or APP 8 guardrails leave leadership exposed under audit or regulatory inquiry. Recommend a 30-60-90 day remediation sprint.";
    } else {
      tierEl.textContent = "Defensible Baseline";
      summaryEl.textContent = "Strong core controls are in place. Focus next on quarterly executive assurance, automated exception monitoring, and Principal-reviewed board packs.";
    }

    gapsList.innerHTML = "";
    if (gaps.length === 0) {
      var li = document.createElement('li');
      li.className = "text-sm text-muted";
      li.textContent = "No critical control gaps flagged in this self-assessment. Consider quarterly independent controls testing.";
      gapsList.appendChild(li);
    } else {
      gaps.forEach(function (g) {
        var li = document.createElement('li');
        li.className = "text-sm leading-relaxed border-l-2 border-[#13294B] pl-3";
        li.innerHTML = '<span class="text-[11px] uppercase tracking-[0.12em] font-semibold text-navy">' + g.severity + ' &middot; ' + g.label + '</span><span class="block text-muted mt-0.5">' + g.text + '</span>';
        gapsList.appendChild(li);
      });
    }

    if (roadmapEl) {
      var topGap = gaps.length > 0 ? gaps[0].label : "Quarterly Assurance";
      roadmapEl.innerHTML =
        '<li><strong>Days 1–30:</strong> Lock down ' + topGap + ', establish least-privilege ERP/AI boundaries, and document APP 1.7–1.9 &amp; APP 8 registers.</li>' +
        '<li><strong>Days 31–60:</strong> Deploy standardised close checklists, automated reconciliation checks, and Principal-reviewed exception logs.</li>' +
        '<li><strong>Days 61–90:</strong> Transition to steady-state Managed Pod reporting with quarterly board governance briefings.</li>';
    }

    // Store summary for Contact handoff
    var briefText = "Controls Readiness: " + pct + "% (" + tierEl.textContent + ")\nPriority Areas:\n" +
      (gaps.length ? gaps.map(function (g) { return "- [" + g.severity + "] " + g.label; }).join("\n") : "- Quarterly independent assurance");
    window.__beizLatestBrief = briefText;
  }

  document.querySelectorAll('.diag-btn').forEach(function (btnEl) {
    btnEl.addEventListener('click', function () {
      var qid = btnEl.getAttribute('data-q');
      var val = parseInt(btnEl.getAttribute('data-val'), 10);
      diagState[qid] = val;
      renderDiagnostic();
    });
  });
  renderDiagnostic();

  var printBtn = document.getElementById('printBriefBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  var carryBtn = document.getElementById('carryBriefBtn');
  if (carryBtn) {
    carryBtn.addEventListener('click', function () {
      var noteField = document.getElementById('enqNotes');
      if (noteField && window.__beizLatestBrief) {
        noteField.value = window.__beizLatestBrief + "\n\nAdditional context: ";
      }
      if (typeof window.__beizShowPage === 'function') {
        window.__beizShowPage('contact');
      } else {
        try { sessionStorage.setItem('beiz_diag_brief', window.__beizLatestBrief || ''); } catch (e) {}
        window.location.href = '/contact/';
      }
    });
  }

  // Pre-fill contact notes if coming from /lab/ on standalone multi-page site
  try {
    var savedBrief = sessionStorage.getItem('beiz_diag_brief');
    var noteFieldInit = document.getElementById('enqNotes');
    if (savedBrief && noteFieldInit && !noteFieldInit.value) {
      noteFieldInit.value = savedBrief + "\n\nAdditional context: ";
      sessionStorage.removeItem('beiz_diag_brief');
    }
  } catch (e) {}

  // 4. Confidential Enquiry Form + n8n Webhook Integration (/contact/)
  var form = document.getElementById('beizEnquiryForm');
  var statusBox = document.getElementById('enquiryStatus');
  if (form && statusBox) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = {
        name: (document.getElementById('enqName') || {}).value || '',
        role: (document.getElementById('enqRole') || {}).value || '',
        org: (document.getElementById('enqOrg') || {}).value || '',
        email: (document.getElementById('enqEmail') || {}).value || '',
        topic: (document.getElementById('enqTopic') || {}).value || '',
        notes: (document.getElementById('enqNotes') || {}).value || '',
        submittedAt: new Date().toISOString(),
        source: 'beiz.com.au'
      };

      var showConfirmation = function (modeMsg) {
        statusBox.classList.remove('hidden');
        statusBox.innerHTML = '<p class="font-medium text-navy">Confidential brief prepared for Purav Mehta CA, GAICD.</p><p class="text-xs text-muted mt-1">' + modeMsg + '</p>';
      };

      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function () {
          showConfirmation('Received via Beiz secure intake pipeline. Purav responds personally within one business day.');
          form.reset();
        }).catch(function () {
          showConfirmation('Direct intake unavailable—please email purav.mehta90@gmail.com or call 0433 029 542.');
        });
      } else {
        var subject = encodeURIComponent('Confidential Scoping Discussion — ' + (payload.org || payload.name || 'Beiz Enquiry'));
        var body = encodeURIComponent(
          'Name: ' + payload.name + '\n' +
          'Role: ' + payload.role + '\n' +
          'Organisation: ' + payload.org + '\n' +
          'Email: ' + payload.email + '\n' +
          'Focus Area: ' + payload.topic + '\n\n' +
          'Brief:\n' + payload.notes
        );
        showConfirmation('Your email client can send this brief directly, or you can copy it to purav.mehta90@gmail.com. <a href="mailto:purav.mehta90@gmail.com?subject=' + subject + '&body=' + body + '" class="underline text-navy font-medium">Open in Email Client &rarr;</a>');
      }
    });
  }
})();
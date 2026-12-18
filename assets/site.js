(function () {
  window.BEIZ_WEBHOOK_URL = window.BEIZ_WEBHOOK_URL || "";

  var btn = document.getElementById('mobileMenuBtn');
  var menu = document.getElementById('mobileMenu');
  var iconOpen = document.getElementById('menuIconOpen');
  var iconClose = document.getElementById('menuIconClose');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var isHidden = menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
      menu.setAttribute('aria-hidden', String(isHidden));
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden', !isHidden);
        iconClose.classList.toggle('hidden', isHidden);
      }
    });
  }

  // 0. Live Finance & AI Control Simulator (/lab/)
  var simPresets = {
    bec: {
      label: "Scenario 01: Xero BSB-Change Blind Spot & Pre-ABA Hold",
      text: "Xero contact edit detected: Apex Logistics Pty Ltd supplier bank details updated to BSB 062-998 Account 44819201 by AP user (Xero notified editor only). URGENT: release invoice #INV-8842 ($48,500) in today's 4pm ABA batch."
    },
    dlp: {
      label: "Scenario 02: Shadow AI / Read-Only DLP Containment",
      text: "Summarise this Q4 payroll variance and draft an email to the board: Staff member J. Smith (TFN 482 910 334), BSB 082-057 Acct 77319022, bonus $32,000. Paste full client debtor ledger attached below."
    },
    app: {
      label: "Scenario 03: Post-10 Dec 2026 APP 1.7–1.9 Enforcement Trigger",
      text: "Use Excel credit-scoring macro and automated ERP/AI workflow to auto-decline trade credit and screen job candidates with light human sign-off. Website privacy policy has not been updated since 2023."
    },
    nhi: {
      label: "Scenario 04: Non-Human Identity (NHI) & Copilot SharePoint Exposure",
      text: "Enable Microsoft 365 Copilot and Power Automate connector with inherited All-Staff SharePoint read access across /Finance/Payroll-2026 and unrotated Xero API service account token (admin scope)."
    }
  };

  function runControlScan(rawText) {
    var outBox = document.getElementById('simResults');
    var statusBadge = document.getElementById('simStatusBadge');
    if (!outBox || !statusBadge) return;

    var text = rawText || "";
    var findings = [];

    // Deterministic Rule 1: Australian BSB / Bank Account change + urgency
    var hasBsb = /\b\d{3}[-\s]?\d{3}\b/.test(text);
    var hasUrgentBank = /(update.*bank|bank details|bsb|account|wire|release invoice|urgent)/i.test(text);
    if (hasBsb && hasUrgentBank) {
      findings.push({
        level: "CRITICAL BLOCK",
        rule: "Payment & Supplier Masterfile Control",
        detail: "Closes Xero's single-user bank-change notification gap. Detected BSB/account edit ahead of ABA batch upload: payment held and independent out-of-band director verification alert triggered before funds move."
      });
    }

    // Deterministic Rule 2: TFN / Sensitive Payroll PII in AI prompt
    var hasTfn = /\b\d{3}\s?\d{3}\s?\d{3}\b/.test(text);
    var hasAiLeak = /(tfn|payroll|debtor ledger|paste|summarise|copilot|chatgpt|prompt)/i.test(text);
    if (hasTfn || (hasAiLeak && hasBsb)) {
      findings.push({
        level: "DLP REDACTION",
        rule: "Shadow AI & Privacy Data Loss Prevention",
        detail: "Detected Australian Tax File Number (TFN), payroll, or bank identifiers headed for an external LLM. Blocked under read-only Copilot DLP boundary so production ERP and payroll data never leaves your governed tenant."
      });
    }

    // Deterministic Rule 3: Privacy Act APP 1.7–1.9 Automated Decision-Making
    var hasAdm = /(auto-decline|automated.*scoring|credit-scoring|screen.*candidates|without manual review|automated decision)/i.test(text);
    if (hasAdm) {
      findings.push({
        level: "REGULATORY HOLD",
        rule: "Australian Privacy Act APP 1.7–1.9 (Commenced 10 Dec 2026)",
        detail: "Live law since 10 Dec 2026 (OAIC infringement notices up to 1,000 penalty units). Covers spreadsheets, ERP rules, and AI tools unless extensive human oversight applies. Immediate Automated Decision Register and Privacy Policy update required."
      });
    }

    // Deterministic Rule 4: Non-Human Identity (NHI) & Over-Permissioned Copilot / SharePoint
    var hasNhi = /(sharepoint|api token|service account|power automate|inherited.*access|admin scope|all-staff.*payroll)/i.test(text);
    if (hasNhi) {
      findings.push({
        level: "NHI / ACCESS HOLD",
        rule: "ASD Essentials (15 Oct 2026) & Copilot Least-Privilege Control",
        detail: "Detected over-permissioned service account, unrotated ERP API token, or inherited SharePoint finance/payroll access ahead of Copilot deployment. Remediate folder inheritance and enforce read-only scoped tokens before activation."
      });
    }

    if (findings.length === 0) {
      statusBadge.textContent = "NO CRITICAL TRIGGERS DETECTED";
      statusBadge.className = "px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]";
      outBox.innerHTML = '<p class="text-sm text-muted">No deterministic BEC fraud, TFN/DLP leakage, or APP 1.7–1.9 triggers detected in the current text. Try selecting one of the three real-world scenarios above or editing the text to include a BSB, TFN, or automated decision rule.</p>';
      return;
    }

    statusBadge.textContent = findings.length + " CONTROL INTERVENTION" + (findings.length > 1 ? "S" : "") + " TRIGGERED";
    statusBadge.className = "px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]";

    outBox.innerHTML = findings.map(function (f) {
      return '<div class="border-l-2 border-[#991B1B] bg-[#FEF2F2]/60 p-4">' +
        '<p class="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#991B1B]">' + f.level + ' &middot; ' + f.rule + '</p>' +
        '<p class="text-sm text-[#14171A] mt-1 leading-relaxed">' + f.detail + '</p>' +
        '</div>';
    }).join("");
  }

  var simInput = document.getElementById('simInput');
  var simRunBtn = document.getElementById('simRunBtn');
  if (simInput) {
    document.querySelectorAll('.sim-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-sim');
        var preset = simPresets[key];
        if (!preset) return;
        document.querySelectorAll('.sim-tab').forEach(function (t) {
          t.classList.toggle('sim-active', t === tab);
        });
        simInput.value = preset.text;
        runControlScan(preset.text);
      });
    });
    if (simRunBtn) {
      simRunBtn.addEventListener('click', function () { runControlScan(simInput.value); });
    }
    simInput.value = simPresets.bec.text;
    runControlScan(simPresets.bec.text);
  }

  // 1. Interactive Managed Pod Control Architecture (/services/)
  var podData = {
    boundary: {
      stage: "Stage 01. Client ERP and Data Boundary",
      title: "Least-Privilege Access and Zero Unattended Payments",
      objective: "Separate operational data processing from payment release authority so no single user or automation can move funds.",
      control: "Role-based access in Xero, NetSuite, or MYOB with prepare-only permissions. Bank payment batch release stays strictly with your onshore directors.",
      never: "No shared credentials, no unattended payment execution, and no unlogged bulk exports.",
      evidence: "Monthly user-access review log and exception register signed off before board pack distribution."
    },
    governance: {
      stage: "Stage 02. Access and APP 8 Governance Layer",
      title: "Privacy Act APP 8 and APP 1.7–1.9 Guardrails",
      objective: "Ensure cross-border specialist support and automated workflows meet Australian Privacy Act obligations.",
      control: "Documented APP 8 cross-border accountability, encrypted workspace controls, and deterministic validation rules before any AI-assisted summarisation.",
      never: "No client PII or bank files pasted into public AI models, and no undocumented black-box scoring.",
      evidence: "Maintained AI and Data Flow Register aligned to APP 1.7–1.9 (commenced 10 December 2026) and APP 8 clauses."
    },
    pod: {
      stage: "Stage 03. Dedicated Specialist Execution Pod",
      title: "Continuous Delivery Without Executive Bottlenecks",
      objective: "Remove repetitive reconciliations, data hygiene, and reporting assembly from your CFO and senior finance leads.",
      control: "Dedicated vetted finance and data specialists working to documented standard operating procedures with daily variance checks.",
      never: "No rotating anonymous freelancers and no undocumented spreadsheet macros.",
      evidence: "Standardised close checklist, automated reconciliation variance logs, and full working-paper trail."
    },
    signoff: {
      stage: "Stage 04. Principal CA and GAICD Sign-Off",
      title: "Australian Principal Accountability and Board Readiness",
      objective: "Provide board-grade assurance that numbers, controls, and technology risk are reviewed by an Australian Chartered Accountant.",
      control: "Purav Mehta (CA ANZ with Certificate of Public Practice, GAICD) reviews material exceptions, signs off executive packs, and leads quarterly briefings.",
      never: "No junior-only handoffs and no partner disappearing after the initial pitch.",
      evidence: "Principal review memo and board commentary, backed by Chubb Elite III Professional Indemnity including Cyber and Privacy Liability."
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
    el.addEventListener('click', function () { selectPod(el.getAttribute('data-pod')); });
  });
  selectPod('boundary');

  // 2. Executive Benchmark Modeller (/services/)
  var profiles = {
    growth: {
      inhouseRole: "Senior Finance Systems and Controls Manager",
      inhouseCost: "$270k–$340k per year (CFO / Finance Systems lead incl. super, payroll tax &amp; recruitment)",
      inhouseLag: "12–16 weeks to recruit and onboard",
      inhouseRisk: "Single-person dependency; still requires external AI and Privacy counsel",
      podDeploy: "Operational within 14 days under Principal CA and GAICD oversight",
      podOutcome: "Target 3–4 day close, Payday Super clearing checks, and post-10 Dec APP 1.7–1.9 readiness",
      podContinuity: "Specialist pod continuity and Principal accountability, scoped privately"
    },
    group: {
      inhouseRole: "Group Financial Controller plus Systems Analyst (2 FTE)",
      inhouseCost: "$360k–$420k+ per year combined fully loaded cost (incl. super &amp; payroll tax)",
      inhouseLag: "16–20 weeks across two specialist hires",
      inhouseRisk: "Fragmented intercompany spreadsheets and ungoverned Copilot rollout",
      podDeploy: "Phased 30-60-90 day consolidation and control architecture",
      podOutcome: "Unified multi-entity board pack with automated supplier and bank controls",
      podContinuity: "Dedicated execution pod plus quarterly board governance briefings"
    },
    firm: {
      inhouseRole: "Internal AI Automation Lead plus Practice Operations Manager",
      inhouseCost: "$190k–$225k per year fully loaded",
      inhouseLag: "10–14 weeks; scarce hybrid CA and technology talent",
      inhouseRisk: "Partners exposed to unregulated AI usage and client data leakage",
      podDeploy: "Immediate practice diagnostic, partner workshop, and workflow build",
      podOutcome: "Governed AI workflows, client-side QA tools, and APP 8 pod controls",
      podContinuity: "Principal-to-Partner engagement with zero client-poaching conflict"
    }
  };

  function updateBenchmark() {
    var sel = document.getElementById('benchProfile');
    var days = document.getElementById('benchCloseDays');
    if (!sel || !days) return;
    var p = profiles[sel.value] || profiles.growth;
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
    set('bmPodOutcome', p.podOutcome + " (reclaiming roughly " + savedDays + " days each month-end).");
    set('bmPodContinuity', p.podContinuity);
  }

  var benchProfileEl = document.getElementById('benchProfile');
  var benchCloseEl = document.getElementById('benchCloseDays');
  if (benchProfileEl) benchProfileEl.addEventListener('change', updateBenchmark);
  if (benchCloseEl) benchCloseEl.addEventListener('input', updateBenchmark);
  updateBenchmark();

  // 3. Private Controls Lab Diagnostic (/lab/)
  var diagQuestions = [
    { id: "q1", label: "APP 1.7–1.9 Automated Decision-Making", gap: "No documented Privacy Policy disclosure or register for automated decisions affecting individuals (commenced 10 Dec 2026)." },
    { id: "q2", label: "Copilot and Shadow AI Data Controls", gap: "Staff can paste client, payroll, or financial records into ungoverned AI tools without DLP or policy guardrails." },
    { id: "q3", label: "Payment and Supplier Masterfile Segregation", gap: "Same user or unverified workflow can alter supplier bank details and prepare payment batches." },
    { id: "q4", label: "Month-End Close and Exception Trail", gap: "Month-end reconciliations exceed 5 business days or rely on undocumented manual spreadsheets." },
    { id: "q5", label: "APP 8 Offshore and Third-Party Oversight", gap: "Offshore or third-party finance support lacks documented APP 8 accountability and least-privilege access." },
    { id: "q6", label: "Board AI and Cyber Governance Reporting", gap: "Board lacks a quarterly AI risk register, control testing evidence, and cyber incident playbook." }
  ];
  var diagState = { q1: 0, q2: 0, q3: 1, q4: 0, q5: 1, q6: 0 };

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
        gaps.push({ severity: val === 0 ? "High Priority" : "Strengthen", label: q.label, text: q.gap });
      }
      document.querySelectorAll('[data-q="' + q.id + '"]').forEach(function (b) {
        b.classList.toggle('diag-selected', parseInt(b.getAttribute('data-val'), 10) === val);
      });
    });

    var pct = Math.round((total / (diagQuestions.length * 2)) * 100);
    scoreEl.textContent = pct + "% Controls Readiness (" + total + " / " + (diagQuestions.length * 2) + ")";

    if (pct < 45) {
      tierEl.textContent = "Material Board Exposure";
      summaryEl.textContent = "Your current environment carries unmitigated exposure across Privacy Act APP 1.7–1.9, AI data handling, or financial control segregation. Recommend a 14-day Controls Diagnostic before scaling automation.";
    } else if (pct < 80) {
      tierEl.textContent = "Transitional Governance";
      summaryEl.textContent = "Foundational processes exist, but manual bottlenecks and partial AI or APP 8 guardrails leave leadership exposed under regulatory inquiry. Recommend a 30-60-90 day remediation sprint.";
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
        li.className = "text-sm leading-relaxed border-l-2 border-[#0F3D3E] pl-3";
        li.innerHTML = '<span class="text-[11px] uppercase tracking-[0.12em] font-semibold text-navy">' + g.severity + ' &middot; ' + g.label + '</span><span class="block text-muted mt-0.5">' + g.text + '</span>';
        gapsList.appendChild(li);
      });
    }

    if (roadmapEl) {
      var topGap = gaps.length > 0 ? gaps[0].label : "Quarterly Assurance";
      roadmapEl.innerHTML =
        '<li><strong>Days 1–30:</strong> Lock down ' + topGap + ', establish least-privilege ERP and AI boundaries, and document APP 1.7–1.9 and APP 8 registers.</li>' +
        '<li><strong>Days 31–60:</strong> Deploy standardised close checklists, automated reconciliation checks, and Principal-reviewed exception logs.</li>' +
        '<li><strong>Days 61–90:</strong> Transition to steady-state Managed Pod reporting with quarterly board governance briefings.</li>';
    }

    var briefText = "Controls Readiness: " + pct + "% (" + tierEl.textContent + ")\nPriority Areas:\n" +
      (gaps.length ? gaps.map(function (g) { return "- [" + g.severity + "] " + g.label; }).join("\n") : "- Quarterly independent assurance");
    window.__beizLatestBrief = briefText;
  }

  document.querySelectorAll('.diag-btn').forEach(function (btnEl) {
    btnEl.addEventListener('click', function () {
      diagState[btnEl.getAttribute('data-q')] = parseInt(btnEl.getAttribute('data-val'), 10);
      renderDiagnostic();
    });
  });
  renderDiagnostic();

  var printBtn = document.getElementById('printBriefBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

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

  try {
    var savedBrief = sessionStorage.getItem('beiz_diag_brief');
    var noteFieldInit = document.getElementById('enqNotes');
    if (savedBrief && noteFieldInit && !noteFieldInit.value) {
      noteFieldInit.value = savedBrief + "\n\nAdditional context: ";
      sessionStorage.removeItem('beiz_diag_brief');
    }
  } catch (e) {}

  // 4. Confidential Enquiry Form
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
        statusBox.innerHTML = '<p class="font-medium text-navy">Confidential brief prepared for Beiz Data &amp; Accounting.</p><p class="text-xs text-muted mt-1">' + modeMsg + '</p>';
      };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function () {
          showConfirmation('Received via Beiz secure intake pipeline. Our Principal responds personally within one business day.');
          form.reset();
        }).catch(function () {
          showConfirmation('Direct intake unavailable. Please email purav.mehta90@gmail.com or call 0433 029 542.');
        });
      } else {
        var subject = encodeURIComponent('Confidential Scoping Discussion: ' + (payload.org || payload.name || 'Beiz Enquiry'));
        var body = encodeURIComponent(
          'Name: ' + payload.name + '\nRole: ' + payload.role + '\nOrganisation: ' + payload.org +
          '\nEmail: ' + payload.email + '\nFocus Area: ' + payload.topic + '\n\nBrief:\n' + payload.notes
        );
        showConfirmation('Send this brief directly via your email client, or write to purav.mehta90@gmail.com. <a href="mailto:purav.mehta90@gmail.com?subject=' + subject + '&body=' + body + '" class="underline text-navy font-medium">Open in Email Client &rarr;</a>');
      }
    });
  }

  // 5. Interactive 90-Second Walkthrough Player (Homepage)
  var walkSteps = [
    {
      tag: "00:00 / Chapter 01",
      title: "Silent Xero BSB Change Intercepted in 4 Seconds",
      desc: "When an AP user edits a supplier's BSB in Xero, Xero only emails the editor. Our self-hosted n8n webhook detects the contact update, pauses the pre-ABA batch, and pings your director out-of-band for dual approval.",
      lines: [
        '<p><span class="text-accent font-semibold">[WEBHOOK]</span> Xero Contact Updated: Apex Logistics Pty Ltd</p>',
        '<p><span class="text-[#991B1B] font-semibold">[DIFF]</span> BSB changed 062-000 &rarr; 062-998 (Editor-only alert gap detected)</p>',
        '<p><span class="text-accent font-semibold">[ACTION]</span> ABA Batch Held &middot; Director SMS/Slack Dual-Approval Sent</p>'
      ]
    },
    {
      tag: "00:30 / Chapter 02",
      title: "Shadow AI & TFN Paste Blocked Before Leaving Tenant",
      desc: "Staff pasting payroll CSVs or client trial balances into unmanaged public LLMs exposes TFNs and breaches Privacy Act APP 8. Our read-only Microsoft 365 Copilot DLP boundary intercepts PII automatically.",
      lines: [
        '<p><span class="text-accent font-semibold">[DLP SCAN]</span> Prompt intercepted: Q4 Payroll &amp; TFN 482-910-334</p>',
        '<p><span class="text-[#991B1B] font-semibold">[BLOCK]</span> External LLM egress denied &middot; Read-only ERP scope enforced</p>',
        '<p><span class="text-accent font-semibold">[LOGGED]</span> Event written to monthly Board &amp; ASD Essentials Evidence Pack</p>'
      ]
    },
    {
      tag: "01:00 / Chapter 03",
      title: "APP 1.7–1.9 Register & 48-Hour Client Response SLA",
      desc: "Every automated credit, HR, or finance workflow is mapped to your post-10 December 2026 Automated Decision Register. Client enquiries trigger an automated 48-hour n8n SLA timer so zero leads slip through.",
      lines: [
        '<p><span class="text-accent font-semibold">[REGISTER]</span> APP 1.7–1.9 disclosure verified &middot; Human oversight logged</p>',
        '<p><span class="text-accent font-semibold">[N8N SLA]</span> New enquiry logged &middot; 48-hour response timer armed</p>',
        '<p><span class="text-accent font-semibold">[CHECK]</span> If unreplied at 48h &rarr; Auto-reminder + Principal escalation sent</p>'
      ]
    }
  ];
  var currentWalk = 0;
  function renderWalk(idx) {
    currentWalk = idx % walkSteps.length;
    var s = walkSteps[currentWalk];
    var set = function (id, val, isHtml) {
      var el = document.getElementById(id);
      if (el) { if (isHtml) el.innerHTML = val; else el.textContent = val; }
    };
    set('walkChapterTag', s.tag, false);
    set('walkTitle', s.title, false);
    set('walkDesc', s.desc, false);
    set('walkTerminal', s.lines.join(''), true);
    document.querySelectorAll('.chapter-btn').forEach(function (b) {
      b.classList.toggle('chapter-active', parseInt(b.getAttribute('data-chapter'), 10) === currentWalk);
    });
  }
  document.querySelectorAll('.chapter-btn').forEach(function (b) {
    b.addEventListener('click', function () { renderWalk(parseInt(b.getAttribute('data-chapter'), 10)); });
  });
  var walkNextBtn = document.getElementById('walkNextBtn');
  if (walkNextBtn) walkNextBtn.addEventListener('click', function () { renderWalk(currentWalk + 1); });

  // 6. Homepage Quick-Email & 48-Hour SLA Form
  var selectedQuickTopic = "Xero BSB & .ABA Watchdog";
  document.querySelectorAll('.quick-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      selectedQuickTopic = chip.getAttribute('data-topic') || selectedQuickTopic;
      document.querySelectorAll('.quick-chip').forEach(function (c) {
        c.classList.toggle('chip-active', c === chip);
        if (c !== chip) { c.classList.add('bg-white', 'text-navy'); } else { c.classList.remove('bg-white', 'text-navy'); }
      });
    });
  });
  var qForm = document.getElementById('quickEnquiryForm');
  var qStatus = document.getElementById('quickEnquiryStatus');
  if (qForm && qStatus) {
    qForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var qEmail = (document.getElementById('qEmail') || {}).value || '';
      var qOrg = (document.getElementById('qOrg') || {}).value || '';
      var payload = { email: qEmail, org: qOrg, topic: selectedQuickTopic, slaHours: 48, submittedAt: new Date().toISOString(), source: 'beiz.com.au/quick-enquire' };
      var showQ = function (msg) { qStatus.classList.remove('hidden'); qStatus.innerHTML = msg; };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
          .then(function () { showQ('<strong class="text-navy">Received.</strong> Automated 48-hour SLA timer armed. If we do not reply within 48 hours, n8n sends an automatic follow-up and escalates to our Principal.'); qForm.reset(); })
          .catch(function () { showQ('Direct pipeline unavailable. Email <a class="underline text-accent" href="mailto:purav.mehta90@gmail.com">purav.mehta90@gmail.com</a> directly.'); });
      } else {
        var sub = encodeURIComponent('Beiz Scoping (' + selectedQuickTopic + ')' + (qOrg ? ' - ' + qOrg : ''));
        var bdy = encodeURIComponent('Hi Purav,\n\nI would like to discuss: ' + selectedQuickTopic + '\nOrganisation: ' + (qOrg || 'Not specified') + '\nReply Email: ' + qEmail + '\n');
        showQ('<strong class="text-navy">Ready to send.</strong> <a class="underline text-accent font-semibold" href="mailto:purav.mehta90@gmail.com?subject=' + sub + '&body=' + bdy + '">Open pre-filled email now &rarr;</a> (Connect your n8n webhook URL in assets/site.js to activate automatic 48-hour follow-up reminders.)');
      }
    });
  }

})();

(function () {
  // Leave blank and the forms open an email draft. Paste a tested Apps Script or n8n URL here to send enquiries directly
  // (then change the button labels on / and /contact/ back to "Send"). The receiver must answer {"ok":true}.
  window.BEIZ_WEBHOOK_URL = window.BEIZ_WEBHOOK_URL || "";

  // Mobile Menu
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

  // Official ATO Mod-11 9-digit TFN Check-Digit Validator
  function validateAtoTfn(str) {
    var weights = [1, 4, 3, 7, 5, 8, 6, 9, 10];
    var matches = str.match(/\b\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g) || [];
    var validTfns = [];
    matches.forEach(function (m) {
      var digits = m.replace(/\D/g, '').split('').map(Number);
      if (digits.length === 9) {
        var sum = 0;
        for (var i = 0; i < 9; i++) sum += digits[i] * weights[i];
        if (sum % 11 === 0) validTfns.push(m);
      }
    });
    return validTfns;
  }

  // Real Australian .ABA (CEMTEX Type-1 Detail Record) & BSB Validator
  function parseAbaOrBsb(str) {
    var lines = str.split(/\r?\n/);
    var abaDetailCount = 0;
    var bsbs = [];
    lines.forEach(function (line) {
      // Standard CEMTEX .aba Type-1 payment detail line starts with '1' followed by BSB (NNN-NNN)
      if (/^1\d{3}-\d{3}/.test(line) && line.length >= 60) {
        abaDetailCount++;
        bsbs.push(line.slice(1, 8));
      }
    });
    var inlineBsbs = str.match(/\b\d{3}-\d{3}\b/g) || [];
    inlineBsbs.forEach(function (b) { if (bsbs.indexOf(b) === -1) bsbs.push(b); });
    return { abaDetailCount: abaDetailCount, bsbs: bsbs };
  }

  var simPresets = {
    scam: {
      text: "1062-998 44819201 500004850000APEX LOGISTICS PTY LTD          INV-8842          082-057 77319022BEIZ CLIENT     \nNote: Supplier bank details changed in Xero to BSB 062-998 today before 4pm payment run."
    },
    ai: {
      text: "Summarise staff payroll bonuses in ChatGPT: J. Smith (TFN 123 456 782), BSB 082-057, bonus $32,000. Full client payroll sheet attached."
    },
    law: {
      text: "Turn on our new AI tool to automatically reject loan applications and job applicants without a human reviewing the decision. Our website privacy policy was last updated in 2023."
    },
    access: {
      text: "Turn on Microsoft Copilot for all staff. Currently the All-Staff SharePoint folder includes /Finance/Staff-Salaries-2026 and an unrotated admin Xero API key."
    }
  };

  function runVerifiedScan(rawText) {
    var outBox = document.getElementById('simResults');
    var statusBadge = document.getElementById('simStatusBadge');
    if (!outBox || !statusBadge) return;
    var text = rawText || "";
    var findings = [];

    var bankCheck = parseAbaOrBsb(text);
    if (bankCheck.abaDetailCount > 0 || (bankCheck.bsbs.length > 0 && /(change.*bank|bank details|payment run|urgent|xero|invoice)/i.test(text))) {
      var abaNote = bankCheck.abaDetailCount > 0
        ? "Detected " + bankCheck.abaDetailCount + " Australian bank payment file (CEMTEX Type-1) record with BSB " + bankCheck.bsbs[0] + ". "
        : "Detected BSB " + bankCheck.bsbs[0] + " with payment change language. ";
      findings.push({
        tag: "HOLD THIS PAYMENT",
        title: "Supplier Bank-Change & Payment File Check Triggered",
        detail: abaNote + "Hold the payment until the business owner confirms the details by phone, using a number already on file."
      });
    }

    var validTfns = validateAtoTfn(text);
    if (validTfns.length > 0) {
      findings.push({
        tag: "ATO MOD-11 TFN MATCH",
        title: "Valid Australian Tax File Number Blocked (" + validTfns[0] + ")",
        detail: "Passed the official ATO Mod-11 check-digit test. Private payroll and TFN data is blocked from leaving your Australian tenant into public AI tools."
      });
    } else if (/(chatgpt|public ai|payroll sheet|client list)/i.test(text)) {
      findings.push({
        tag: "DATA PROTECTION",
        title: "Sensitive Finance Prompt Flagged for Public AI",
        detail: "Detected payroll or client data referenced alongside a public AI tool. Use a governed read-only Microsoft 365 tenant instead."
      });
    }

    if (/(automatically reject|auto-decline|without a human|privacy policy.*2023)/i.test(text)) {
      findings.push({
        tag: "PRIVACY ACT APP 1.7–1.9",
        title: "Automated Decision Disclosure Required (Live 10 Dec 2026)",
        detail: "Under Australia's Privacy Act APP 1.7–1.9 (in force since 10 December 2026), your privacy policy must say when software uses personal information to make decisions that could significantly affect people. Ask your lawyer how it applies to you."
      });
    }

    if (/(salaries|sharepoint|api key|copilot.*all staff|admin)/i.test(text)) {
      findings.push({
        tag: "ACCESS LOCKED",
        title: "Over-Permissioned AI / Folder Access Detected",
        detail: "Before activating Microsoft Copilot or AI connectors, remove inherited All-Staff access on finance/salary folders and scope ERP API keys to least privilege."
      });
    }

    if (findings.length === 0) {
      statusBadge.textContent = "ALL CLEAR";
      statusBadge.className = "font-mono-tabular px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]";
      outBox.innerHTML = '<p class="text-sm text-muted">No valid ATO Mod-11 TFN, bank payment file anomaly, or Privacy Act trigger detected. (Random 9-digit numbers that fail the ATO Mod-11 check-digit formula will not trigger false alarms.)</p>';
      return;
    }

    statusBadge.textContent = findings.length + " RISK" + (findings.length > 1 ? "S" : "") + " CAUGHT";
    statusBadge.className = "font-mono-tabular px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]";
    outBox.innerHTML = findings.map(function (f) {
      return '<div class="border-l-2 border-[#991B1B] bg-[#FEF2F2]/70 p-4">' +
        '<p class="font-mono-tabular text-[10px] uppercase tracking-[0.12em] font-semibold text-[#991B1B]">' + f.tag + '</p>' +
        '<p class="text-sm font-semibold text-navy mt-1">' + f.title + '</p>' +
        '<p class="text-xs sm:text-sm text-muted mt-1 leading-relaxed">' + f.detail + '</p>' +
        '</div>';
    }).join("");
  }

  var simInput = document.getElementById('simInput');
  var simRunBtn = document.getElementById('simRunBtn');
  if (simInput) {
    document.querySelectorAll('.sim-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-sim');
        var preset = simPresets[{ bec: 'scam', dlp: 'ai', app: 'law', nhi: 'access' }[key] || key];
        if (!preset) return;
        document.querySelectorAll('.sim-tab').forEach(function (t) { t.classList.toggle('sim-active', t === tab); });
        simInput.value = preset.text;
        runVerifiedScan(preset.text);
      });
    });
    if (simRunBtn) simRunBtn.addEventListener('click', function () { runVerifiedScan(simInput.value); });
    simInput.value = simPresets.scam.text;
    runVerifiedScan(simPresets.scam.text);
  }

  // 2. Interactive 3-Step Walkthrough Player
  var walkSteps = [
    {
      tag: "Step 01 of 03",
      title: "Stop Fake Supplier Bank Changes Before Money Leaves",
      desc: "In Xero, if someone edits a supplier's bank account, Xero only emails the person who made the edit. Our smart automation spots the change and alerts the business owner before you pay the bill.",
      lines: [
        '<p><span class="text-accent font-semibold">[CAUGHT]</span> Supplier bank details changed in Xero for Apex Logistics</p>',
        '<p><span class="text-[#991B1B] font-semibold">[HELD]</span> $48,500 bill flagged: hold until checked</p>',
        '<p><span class="text-accent font-semibold">[SAFE]</span> Business owner alerted to verify out-of-band first</p>'
      ]
    },
    {
      tag: "Step 02 of 03",
      title: "Let Your Team Use AI Without Leaking Private Data",
      desc: "Your staff want to use AI to save time, but pasting payroll or client Tax File Numbers into public ChatGPT creates immediate exposure. We set up private, read-only AI workspaces that block leaks automatically.",
      lines: [
        '<p><span class="text-accent font-semibold">[MOD-11]</span> Valid Australian Tax File Number detected in prompt</p>',
        '<p><span class="text-[#991B1B] font-semibold">[BLOCKED]</span> Private data kept safely inside your Australian tenant</p>',
        '<p><span class="text-accent font-semibold">[LOGGED]</span> Clean monthly safety report saved for your board</p>'
      ]
    },
    {
      tag: "Step 03 of 03",
      title: "Work Towards a 4-Day Close",
      desc: "We design and build your Xero, n8n, and Power BI close workflows, Payday Super exception checks, and approval boundaries so your internal team or bookkeeper can work towards a clean 4-day close.",
      lines: [
        '<p><span class="text-accent font-semibold">[BOOKS]</span> Close checklist complete, with Principal CA review</p>',
        '<p><span class="text-accent font-semibold">[PRIVACY]</span> APP 1.7–1.9 Automated Decision Register kept current</p>',
        '<p><span class="text-accent font-semibold">[REPLY]</span> Direct Principal response within 2 business days</p>'
      ]
    }
  ];
  var curWalk = 0;
  function renderWalk(idx) {
    curWalk = idx % walkSteps.length;
    var s = walkSteps[curWalk];
    var set = function (id, val, isHtml) {
      var el = document.getElementById(id);
      if (el) { if (isHtml) el.innerHTML = val; else el.textContent = val; }
    };
    set('walkChapterTag', s.tag, false);
    set('walkTitle', s.title, false);
    set('walkDesc', s.desc, false);
    set('walkTerminal', s.lines.join(''), true);
    document.querySelectorAll('.chapter-btn').forEach(function (b) {
      b.classList.toggle('chapter-active', parseInt(b.getAttribute('data-chapter'), 10) === curWalk);
    });
  }
  document.querySelectorAll('.chapter-btn').forEach(function (b) {
    b.addEventListener('click', function () { renderWalk(parseInt(b.getAttribute('data-chapter'), 10)); });
  });
  var walkNextBtn = document.getElementById('walkNextBtn');
  if (walkNextBtn) walkNextBtn.addEventListener('click', function () { renderWalk(curWalk + 1); });

  // 3. Honest Quick-Email Form (Direct mailto when webhook is unset; webhook POST when configured)
  var selectedQuickTopic = "Stop Payment Scams";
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
      var payload = { name: qOrg || 'Website enquiry', email: qEmail, organisation: qOrg, message: 'Quick enquiry: ' + selectedQuickTopic, page: '/', topic: selectedQuickTopic, submittedAt: new Date().toISOString(), source: 'beiz.com.au' };
      var showQ = function (msg) { qStatus.classList.remove('hidden'); qStatus.innerHTML = msg; };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
          .then(function (r) { return r.json(); })
          .then(function (res) { if (!res || !res.ok) throw new Error('not sent'); showQ('<strong class="text-navy">Enquiry received.</strong> Our Principal responds personally within 2 business days.'); qForm.reset(); })
          .catch(function () { showQ('Please email <a class="underline text-accent" href="mailto:hello@beiz.com.au">hello@beiz.com.au</a> directly.'); });
      } else {
        var sub = encodeURIComponent('Beiz Enquiry: ' + selectedQuickTopic + (qOrg ? ' (' + qOrg + ')' : ''));
        var bdy = encodeURIComponent('Hi Beiz team,\n\nI would like help with: ' + selectedQuickTopic + '\nBusiness: ' + (qOrg || 'Not specified') + '\nReply Email: ' + qEmail + '\n');
        var mailUrl = 'mailto:hello@beiz.com.au?subject=' + sub + '&body=' + bdy;
        window.location.href = mailUrl;
        showQ('<strong class="text-navy">Now press send in your email app.</strong> If it did not open, <a class="underline text-accent font-semibold" href="' + mailUrl + '">click here to send to hello@beiz.com.au &rarr;</a>');
      }
    });
  }

  // 4. Cyber Readiness Check (/cyber/)
  var cyberChecks = document.querySelectorAll('.cyber-chk');
  if (cyberChecks.length > 0) {
    function updateCyberScore() {
      var checked = 0;
      cyberChecks.forEach(function (c) { if (c.checked) checked++; });
      var valEl = document.getElementById('cyberScoreVal');
      var tierEl = document.getElementById('cyberScoreTier');
      var msgEl = document.getElementById('cyberScoreMsg');
      if (valEl) valEl.textContent = checked + " / " + cyberChecks.length;
      if (checked <= 1) {
        if (tierEl) { tierEl.textContent = "At High Risk"; tierEl.className = "font-editorial text-xl text-[#991B1B] mt-1"; }
        if (msgEl) msgEl.textContent = "Your business is exposed to fake invoice scams, staff leaking data into AI, or privacy compliance gaps. We aim to lock down the basics in 14 days.";
      } else if (checked <= 3) {
        if (tierEl) { tierEl.textContent = "Partially Protected"; tierEl.className = "font-editorial text-xl text-navy mt-1"; }
        if (msgEl) msgEl.textContent = "You have some basics covered, but gaps in Xero bank alerts or AI permissions could still expose your accounts or complicate cyber insurance renewal.";
      } else {
        if (tierEl) { tierEl.textContent = "Well Protected"; tierEl.className = "font-editorial text-xl text-[#166534] mt-1"; }
        if (msgEl) msgEl.textContent = "Strong setup. A quick quarterly check keeps your board and cyber insurer confident.";
      }
    }
    cyberChecks.forEach(function (c) { c.addEventListener('change', updateCyberScore); });
    updateCyberScore();
  }

  // 1. Interactive Managed Pod Control Architecture (/services/)
  var podData = {
    boundary: {
      stage: "Stage 01. Client ERP and Data Boundary",
      title: "Least-Privilege Access and Zero Unattended Payments",
      objective: "Separate operational data processing from payment release authority so no single user or automation can move funds.",
      control: "Role-based access in Xero, NetSuite, or MYOB with prepare-only permissions. Bank payment batch release stays strictly with your onshore directors.",
      never: "No shared credentials, no unattended payment execution, and no unlogged bulk exports.",
      evidence: "Monthly user-access review log and exception register reviewed before the board pack goes out."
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
      stage: "Stage 04. Principal CA and GAICD Review",
      title: "Australian Principal Accountability and Board Readiness",
      objective: "Make sure numbers, controls, and technology risk are reviewed by an Australian Chartered Accountant.",
      control: "Purav Mehta (CA ANZ with Certificate of Public Practice, GAICD) reviews material exceptions, reviews executive packs, and leads quarterly briefings.",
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
      inhouseCost: "One salary plus super, payroll tax and recruitment. Systems accountants: median about $130,000 base on SEEK (October 2026).",
      inhouseLag: "Time to advertise, wait out a notice period and onboard.",
      inhouseRisk: "Single-person dependency; still requires external AI and Privacy counsel",
      podDeploy: "Target: set up within 14 days, led by our Principal",
      podOutcome: "Target 3–4 day close, Payday Super clearing checks, and support with APP 1.7–1.9",
      podContinuity: "Specialist pod continuity and Principal accountability, scoped privately"
    },
    group: {
      inhouseRole: "Group Financial Controller plus Systems Analyst (2 FTE)",
      inhouseCost: "Two salaries plus super, payroll tax and recruitment.",
      inhouseLag: "Two searches, two notice periods and onboarding.",
      inhouseRisk: "Fragmented intercompany spreadsheets and ungoverned Copilot rollout",
      podDeploy: "Phased 30-60-90 day consolidation and control architecture",
      podOutcome: "Unified multi-entity board pack with automated supplier and bank controls",
      podContinuity: "Dedicated execution pod plus quarterly board governance briefings"
    },
    firm: {
      inhouseRole: "Internal AI Automation Lead plus Practice Operations Manager",
      inhouseCost: "One or two salaries plus super, payroll tax and recruitment.",
      inhouseLag: "Time to find someone with both accounting and technology skills.",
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
    var savedDays = Math.max(0, closeDays - 4);
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('bmInhouseRole', p.inhouseRole);
    set('bmInhouseCost', p.inhouseCost);
    set('bmInhouseLag', p.inhouseLag);
    set('bmInhouseRisk', p.inhouseRisk);
    set('bmPodDeploy', p.podDeploy);
    set('bmPodOutcome', p.podOutcome + (savedDays ? " (a 4-day close would save about " + savedDays + (savedDays === 1 ? " day" : " days") + " a month)." : "."));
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
      tierEl.textContent = "Needs Attention";
      summaryEl.textContent = "Your current environment carries unmitigated exposure across Privacy Act APP 1.7–1.9, AI data handling, or financial control segregation. Recommend a 14-day Controls Diagnostic before scaling automation.";
    } else if (pct < 80) {
      tierEl.textContent = "Transitional Governance";
      summaryEl.textContent = "Foundational processes exist, but manual bottlenecks and partial AI or APP 8 guardrails leave gaps. Recommend a 30-60-90 day remediation sprint.";
    } else {
      tierEl.textContent = "Defensible Baseline";
      summaryEl.textContent = "Strong core controls are in place. Focus next on quarterly executive reviews, automated exception monitoring, and Principal-reviewed board packs.";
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
      var topGap = gaps.length > 0 ? gaps[0].label : "quarterly reviews";
      roadmapEl.innerHTML =
        '<li><strong>Days 1–30:</strong> Lock down ' + topGap + ', establish least-privilege ERP and AI boundaries, and document APP 1.7–1.9 and APP 8 registers.</li>' +
        '<li><strong>Days 31–60:</strong> Deploy standardised close checklists, automated reconciliation checks, and Principal-reviewed exception logs.</li>' +
        '<li><strong>Days 61–90:</strong> Transition to steady-state Managed Pod reporting with quarterly board governance briefings.</li>';
    }

    var briefText = "Controls Readiness: " + pct + "% (" + tierEl.textContent + ")\nPriority Areas:\n" +
      (gaps.length ? gaps.map(function (g) { return "- [" + g.severity + "] " + g.label; }).join("\n") : "- Quarterly independent review");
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
        try { sessionStorage.setItem('beiz_diag_brief', window.__beizLatestBrief || ''); } catch (e) {}
        window.location.href = '/contact/';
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

  // 5. Contact Form (/contact/)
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
        submittedAt: new Date().toISOString()
      };
      payload.organisation = payload.org; payload.page = '/contact/';
      payload.message = 'Role: ' + payload.role + '\n\n' + (payload.notes || 'No details given');
      var showConfirmation = function (modeMsg) {
        statusBox.classList.remove('hidden');
        statusBox.innerHTML = '<p class="font-medium text-navy">' + (window.BEIZ_WEBHOOK_URL ? 'Your enquiry' : 'Now press send in your email app.') + '</p><p class="text-xs text-muted mt-1">' + modeMsg + '</p>';
      };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
          .then(function (r) { return r.json(); })
          .then(function (res) { if (!res || !res.ok) throw new Error('not sent'); showConfirmation('Received. Our Principal responds personally within 2 business days.'); form.reset(); })
          .catch(function () { showConfirmation('Please email hello@beiz.com.au or call 0433 029 542.'); });
      } else {
        var subject = encodeURIComponent('Beiz Scoping Call: ' + (payload.org || payload.name || 'Enquiry'));
        var body = encodeURIComponent('Name: ' + payload.name + '\nRole: ' + payload.role + '\nCompany: ' + payload.org + '\nEmail: ' + payload.email + '\nTopic: ' + payload.topic + '\n\nDetails:\n' + payload.notes);
        var mailUrl = 'mailto:hello@beiz.com.au?subject=' + subject + '&body=' + body;
        window.location.href = mailUrl;
        showConfirmation('<a href="' + mailUrl + '" class="underline text-accent font-semibold">Click here if it did not open &rarr;</a> Or email hello@beiz.com.au directly.');
      }
    });
  }
})();
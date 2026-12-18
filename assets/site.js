
(function () {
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
        tag: "PAYMENT BLOCKED",
        title: "Supplier Bank-Change & Payment File Check Triggered",
        detail: abaNote + "Payment paused pending out-of-band confirmation by the business owner before release."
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
        detail: "Under Australia's Privacy Act APP 1.7–1.9 (enforceable by the OAIC via s 80UB infringement notices and s 13K civil penalties), software or AI making significant decisions about individuals must be disclosed in your Privacy Policy."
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
        var preset = simPresets[key];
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
      desc: "In Xero, if someone edits a supplier's bank account, Xero only emails the person who made the edit. Our smart automation spots the change in seconds and alerts the business owner before you pay the bill.",
      lines: [
        '<p><span class="text-accent font-semibold">[CAUGHT]</span> Supplier bank details changed in Xero for Apex Logistics</p>',
        '<p><span class="text-[#991B1B] font-semibold">[HELD]</span> $48,500 payment paused automatically</p>',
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
      title: "The Automated Engine for a 4-Day Close",
      desc: "We design and build your Xero, n8n, and Power BI close workflows, Payday Super exception checks, and approval boundaries so your internal team or bookkeeper closes cleanly in 4 days without daily firefighting.",
      lines: [
        '<p><span class="text-accent font-semibold">[BOOKS]</span> Month-end closed in 4 days with Principal CA sign-off</p>',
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
      var payload = { email: qEmail, org: qOrg, topic: selectedQuickTopic, submittedAt: new Date().toISOString(), source: 'beiz.com.au' };
      var showQ = function (msg) { qStatus.classList.remove('hidden'); qStatus.innerHTML = msg; };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
          .then(function () { showQ('<strong class="text-navy">Enquiry received.</strong> Our Principal responds personally within 2 business days.'); qForm.reset(); })
          .catch(function () { showQ('Please email <a class="underline text-accent" href="mailto:hello@beiz.com.au">hello@beiz.com.au</a> directly.'); });
      } else {
        var sub = encodeURIComponent('Beiz Enquiry: ' + selectedQuickTopic + (qOrg ? ' (' + qOrg + ')' : ''));
        var bdy = encodeURIComponent('Hi Beiz team,\n\nI would like help with: ' + selectedQuickTopic + '\nBusiness: ' + (qOrg || 'Not specified') + '\nReply Email: ' + qEmail + '\n');
        var mailUrl = 'mailto:hello@beiz.com.au?subject=' + sub + '&body=' + bdy;
        window.location.href = mailUrl;
        showQ('<strong class="text-navy">Email draft opened.</strong> If your email app did not open automatically, <a class="underline text-accent font-semibold" href="' + mailUrl + '">click here to send to hello@beiz.com.au &rarr;</a>');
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
        if (msgEl) msgEl.textContent = "Your business is exposed to fake invoice scams, staff leaking data into AI, or privacy compliance gaps. Let's lock down your basics in 14 days.";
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
      var showConfirmation = function (modeMsg) {
        statusBox.classList.remove('hidden');
        statusBox.innerHTML = '<p class="font-medium text-navy">Enquiry ready for Beiz Data &amp; Accounting.</p><p class="text-xs text-muted mt-1">' + modeMsg + '</p>';
      };
      if (window.BEIZ_WEBHOOK_URL) {
        fetch(window.BEIZ_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
          .then(function () { showConfirmation('Received. Our Principal responds personally within 2 business days.'); form.reset(); })
          .catch(function () { showConfirmation('Please email hello@beiz.com.au or call 0433 029 542.'); });
      } else {
        var subject = encodeURIComponent('Beiz Scoping Call: ' + (payload.org || payload.name || 'Enquiry'));
        var body = encodeURIComponent('Name: ' + payload.name + '\nRole: ' + payload.role + '\nCompany: ' + payload.org + '\nEmail: ' + payload.email + '\nTopic: ' + payload.topic + '\n\nDetails:\n' + payload.notes);
        var mailUrl = 'mailto:hello@beiz.com.au?subject=' + subject + '&body=' + body;
        window.location.href = mailUrl;
        showConfirmation('<a href="' + mailUrl + '" class="underline text-accent font-semibold">Click here if your email app did not open automatically &rarr;</a>');
      }
    });
  }
})();
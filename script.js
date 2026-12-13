/* ==========================================================================
   Sahil Kumar Thakur — Dynamic Portfolio Interactive Engine
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  const state = {
    theme: localStorage.getItem("skt-theme") || "dark",
    fxHigh: !prefersReducedMotion && localStorage.getItem("skt-fx") !== "minimal",
    activeSkill: null,
  };

  /* ------------------------------------------------------------------------
     1. Theme & FX Intensity Controls
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const fxToggle = document.getElementById("fxToggle");
  const fxLabel = document.getElementById("fxLabel");

  function applyTheme(theme) {
    state.theme = theme;
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("skt-theme", theme);
  }

  function applyFxMode(high) {
    state.fxHigh = high;
    document.body.classList.toggle("fx-minimal", !high);
    if (fxLabel) fxLabel.textContent = high ? "FX: High" : "FX: Calm";
    localStorage.setItem("skt-fx", high ? "high" : "minimal");
    if (!high) {
      document.querySelectorAll(".tilt-card").forEach((el) => {
        el.style.transform = "";
      });
    }
  }

  applyTheme(state.theme);
  applyFxMode(state.fxHigh);

  themeToggle?.addEventListener("click", () => {
    const next = state.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    showToast(`Switched to ${next === "dark" ? "Obsidian Dark" : "Alabaster Light"} theme`);
  });

  fxToggle?.addEventListener("click", () => {
    applyFxMode(!state.fxHigh);
    showToast(state.fxHigh ? "Dynamic FX set to High" : "Dynamic FX set to Calm mode");
  });

  /* ------------------------------------------------------------------------
     2. Interactive Neural Constellation Canvas (with Click Ripples)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("neuralCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let width = 0;
  let height = 0;
  let nodes = [];
  const ripples = [];
  const pointer = { x: null, y: null, radius: 155 };

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    const targetCount = state.fxHigh
      ? Math.min(82, Math.max(28, Math.floor((width * height) / 18000)))
      : 22;
    nodes = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: Math.random() * 2 + 1.2,
    }));
  }

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  window.addEventListener("click", (e) => {
    if (!state.fxHigh) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 160, alpha: 0.55 });
  });

  function renderCanvas() {
    if (!ctx || prefersReducedMotion) return;
    ctx.clearRect(0, 0, width, height);

    const isDark = state.theme === "dark";
    const nodeColor = isDark ? "rgba(56, 189, 248, 0.72)" : "rgba(2, 132, 199, 0.55)";
    const lineRgb = isDark ? "0, 229, 163" : "5, 150, 105";
    const speedFactor = state.fxHigh ? 1 : 0.35;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * speedFactor;
      n.y += n.vy * speedFactor;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      if (state.fxHigh && pointer.x !== null) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pointer.radius && dist > 1) {
          const pull = ((pointer.radius - dist) / pointer.radius) * 0.02;
          n.x += dx * pull;
          n.y += dy * pull;
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * (isDark ? 0.24 : 0.16);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (state.fxHigh && pointer.x !== null) {
        const pDist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (pDist < pointer.radius) {
          const alpha = (1 - pDist / pointer.radius) * 0.35;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Ripple shockwaves
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 4.5;
      rp.alpha *= 0.94;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${lineRgb}, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (rp.r >= rp.maxR || rp.alpha <= 0.02) {
        ripples.splice(i, 1);
      }
    }

    requestAnimationFrame(renderCanvas);
  }

  resizeCanvas();
  requestAnimationFrame(renderCanvas);

  /* ------------------------------------------------------------------------
     3. Custom Magnetic Cursor & Spotlight Hover Tracking
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    document.body.classList.add("custom-cursor-active");

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    const interactiveSelector = "a, button, input, textarea, .skill-card";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add("hovering");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove("hovering");
      }
    });
  }

  // Spotlight radial coordinates + 3D Perspective Tilt + Magnetic pull
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      if (card.classList.contains("tilt-card") && state.fxHigh && isFinePointer) {
        const rotateY = ((x / rect.width) - 0.5) * 9;
        const rotateX = ((0.5 - (y / rect.height))) * 9;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      if (card.classList.contains("tilt-card")) {
        card.style.transform = "";
      }
    });
  });

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        if (!state.fxHigh) return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Typewriter Role Rotator & Text Scramble
     ------------------------------------------------------------------------ */
  const typedRoleEl = document.getElementById("typedRole");
  const roles = [
    "AI & Data Science Enthusiast",
    "Web Developer & Maintainer",
    "C & Python Problem Solver",
    "B.Tech @ JECRC Jaipur (2026–2030)",
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tickTypewriter() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tickTypewriter, 1900);
          return;
        }
        setTimeout(tickTypewriter, 52);
      } else {
        charIdx--;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickTypewriter, 320);
          return;
        }
        setTimeout(tickTypewriter, 28);
      }
    }
    setTimeout(tickTypewriter, 2200);
  }

  const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%";
  function scrambleElement(el) {
    if (el.dataset.scrambled || prefersReducedMotion || !state.fxHigh) return;
    el.dataset.scrambled = "true";
    const finalStr = el.dataset.text || el.textContent;
    let frame = 0;
    const totalFrames = 22;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * finalStr.length);
      let out = "";
      for (let i = 0; i < finalStr.length; i++) {
        if (finalStr[i] === " ") {
          out += " ";
        } else if (i < lockedCount) {
          out += finalStr[i];
        } else {
          out += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(timer);
        el.textContent = finalStr;
      }
    }, 28);
  }

  /* ------------------------------------------------------------------------
     5. Scroll Progress, Navbar Spy, Counters, Reveal & Timeline Beam
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");
  const timeline = document.getElementById("timeline");
  const timelineProgress = document.getElementById("timelineProgress");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "true";
    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const duration = 1200;
    const start = performance.now();

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add("revealed");

        target.querySelectorAll(".counter").forEach(animateCounter);
        target.querySelectorAll(".scramble-text").forEach(scrambleElement);
        if (target.classList.contains("scramble-text")) scrambleElement(target);

        revealObserver.unobserve(target);
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll("[data-reveal]").forEach((el, idx) => {
    el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
    revealObserver.observe(el);
  });

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    navbar?.classList.toggle("scrolled", window.scrollY > 24);

    // Timeline beam progress
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.65;
      const ratio = (viewMid - rect.top) / rect.height;
      const clamped = Math.max(0, Math.min(1, ratio));
      timelineProgress.style.height = `${(clamped * 100).toFixed(1)}%`;
    }

    // Active section nav spy
    let currentId = "";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile Menu */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinksContainer = document.getElementById("navLinks");
  mobileMenuBtn?.addEventListener("click", () => {
    const open = navLinksContainer.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinksContainer?.classList.remove("open");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  /* ------------------------------------------------------------------------
     6. Project Filtering, Skill Cross-Highlighting & Case Study Modal
     ------------------------------------------------------------------------ */
  const filterPills = document.querySelectorAll(".filter-pill");
  const projectCards = document.querySelectorAll(".project-card");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => {
        p.classList.remove("active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");

      const filter = pill.dataset.filter;
      projectCards.forEach((card) => {
        const cats = (card.dataset.categories || "").split(" ");
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden-card", !match);
      });
    });
  });

  // Skill click cross-highlights related projects
  const skillCards = document.querySelectorAll(".skill-card");
  skillCards.forEach((card) => {
    card.addEventListener("click", () => {
      const skill = (card.dataset.skill || "").toLowerCase();
      if (state.activeSkill === skill) {
        state.activeSkill = null;
        skillCards.forEach((s) => s.classList.remove("active-skill"));
        projectCards.forEach((p) => p.classList.remove("skill-highlight"));
        showToast("Cleared skill filter");
        return;
      }

      state.activeSkill = skill;
      skillCards.forEach((s) => s.classList.toggle("active-skill", s === card));

      let matchCount = 0;
      projectCards.forEach((p) => {
        const skillsAttr = (p.dataset.skills || "").toLowerCase();
        const isMatch = skillsAttr.includes(skill);
        p.classList.toggle("skill-highlight", isMatch);
        if (isMatch) matchCount++;
      });

      if (matchCount > 0) {
        showToast(`Highlighted ${matchCount} project(s) using ${card.dataset.skill}`);
      } else {
        showToast(`${card.dataset.skill} is part of Sahil's active AI & Data Science toolkit`);
      }
    });
  });

  const projectDetails = {
    edixpro: {
      date: "OCT 2026",
      title: "EdixPro",
      role: "Beginner Video Editing Software · College Club Tool",
      liveUrl: "https://luminary-studio-ai-native-video-creation-nle.ai.studio",
      body: `<p>Built a dedicated video editing web tool tailored for college club members who were brand new to video editing.</p>
             <p><strong>Workflow &amp; Ownership:</strong> Started by gathering user requirements directly from club members about what made existing editors intimidating. Synthesized the UI and core editing experience using Google AI Studio and Claude, then maintained the platform regularly to diagnose and fix user-reported issues.</p>`,
      tags: ["Web Development", "Google AI Studio", "Claude", "User Discovery", "Maintenance"],
    },
    anjali: {
      date: "SEP 2026",
      title: "Anjali Textile Jaipur",
      role: "Commercial Business & Product Showcase Website",
      liveUrl: "https://anjali-textile-jaipur.ai.studio/",
      body: `<p>Designed and launched a clean web presence for a Jaipur-based textile business to showcase its product catalog online.</p>
             <p><strong>Workflow &amp; Ownership:</strong> Collected structured information about the business and its textile offerings, built the site rapidly with Google AI Studio and Claude, and performed routine maintenance checks to keep everything running smoothly.</p>`,
      tags: ["Web Development", "Business Discovery", "Google AI Studio", "Claude", "Ongoing QA"],
    },
    saloni: {
      date: "AUG 2026",
      title: "Saloni Commerce",
      role: "Commerce Web Platform",
      liveUrl: "https://saloni-textile.ai.studio/",
      body: `<p>Developed a dedicated commercial website presenting business details and product lines cleanly for customers.</p>
             <p><strong>Workflow &amp; Ownership:</strong> Gathered initial business requirements, translated product details into responsive web pages using Google AI Studio and Claude, and maintained the deployment with regular issue checks.</p>`,
      tags: ["Web Development", "Product Catalog", "Google AI Studio", "Claude"],
    },
    "c-lab": {
      date: "AUG 2026 – PRESENT",
      title: "C Language & Competitive Programming Lab",
      role: "Foundational Programming & Logic Drills",
      body: `<p>Continuous hands-on coding track building minor utility projects in C alongside solving logical Competitive Programming (CP) challenges.</p>
             <p><strong>Focus Areas:</strong> Strengthening algorithmic thinking, control flow, arrays/strings, functions, and clean problem decomposition as a foundation for Data Structures, Algorithms, AI, and Data Science.</p>`,
      tags: ["C Programming", "Competitive Programming", "Logic Building", "Algorithms"],
    },
  };

  const projectModal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalDate = document.getElementById("modalDate");
  const modalTitle = document.getElementById("modalTitle");
  const modalRole = document.getElementById("modalRole");
  const modalBody = document.getElementById("modalBody");
  const modalTags = document.getElementById("modalTags");
  const modalActions = document.getElementById("modalActions");

  function openProjectModal(key) {
    const data = projectDetails[key];
    if (!data || !projectModal) return;
    modalDate.textContent = data.date;
    modalTitle.textContent = data.title;
    modalRole.textContent = data.role;
    modalBody.innerHTML = data.body;
    modalTags.innerHTML = data.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    if (modalActions) {
      modalActions.innerHTML = data.liveUrl
        ? `<a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary"><span>Visit Live Project</span><span aria-hidden="true">↗</span></a>`
        : "";
    }
    projectModal.hidden = false;
  }

  document.querySelectorAll(".open-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
  });

  modalClose?.addEventListener("click", () => (projectModal.hidden = true));
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) projectModal.hidden = true;
  });

  /* ------------------------------------------------------------------------
     7. Interactive Command Terminal (Ctrl+K)
     ------------------------------------------------------------------------ */
  const terminalModal = document.getElementById("terminalModal");
  const terminalToggle = document.getElementById("terminalToggle");
  const heroTerminalBtn = document.getElementById("heroTerminalBtn");
  const terminalClose = document.getElementById("terminalClose");
  const terminalForm = document.getElementById("terminalForm");
  const terminalInput = document.getElementById("terminalInput");
  const terminalOutput = document.getElementById("terminalOutput");

  function appendTermLine(text, cls = "") {
    if (!terminalOutput) return;
    const div = document.createElement("div");
    div.className = `term-line ${cls}`;
    div.textContent = text;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function openTerminal() {
    if (!terminalModal) return;
    terminalModal.hidden = false;
    if (terminalOutput && terminalOutput.childElementCount === 0) {
      appendTermLine("Welcome to Sahil Kumar Thakur's Interactive Resume Shell.", "term-ok");
      appendTermLine("Type 'help' to see available commands.", "term-muted");
    }
    setTimeout(() => terminalInput?.focus(), 40);
  }

  function closeTerminal() {
    if (terminalModal) terminalModal.hidden = true;
  }

  terminalToggle?.addEventListener("click", openTerminal);
  heroTerminalBtn?.addEventListener("click", openTerminal);
  terminalClose?.addEventListener("click", closeTerminal);
  terminalModal?.addEventListener("click", (e) => {
    if (e.target === terminalModal) closeTerminal();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (terminalModal?.hidden) openTerminal();
      else closeTerminal();
    } else if (e.key === "Escape") {
      if (projectModal && !projectModal.hidden) projectModal.hidden = true;
      if (terminalModal && !terminalModal.hidden) closeTerminal();
    }
  });

  const termCommands = {
    help: () => [
      "Available commands:",
      "  about     — Career objective & profile",
      "  exams     — JEE Mains, JEE Advanced & NFSU results",
      "  projects  — List built projects & academic work",
      "  skills    — Programming & AI stack",
      "  education — School & B.Tech timeline",
      "  awards    — Extra-curriculars & medals",
      "  contact   — Email, phone & location",
      "  theme     — Toggle Dark / Light theme",
      "  fx        — Toggle High / Calm FX mode",
      "  goto <id> — Jump to section (about, projects, skills, education, awards, contact)",
      "  clear     — Clear terminal screen",
    ],
    about: () => [
      "Sahil Kumar Thakur — B.Tech (2026–2030) @ JECRC Jaipur.",
      "Goal: Dive into Artificial Intelligence, Data Science & emerging tech; build impactful real-world projects and scalable tools.",
    ],
    exams: () => [
      "• JEE Mains: 93.54 percentile",
      "• JEE Advanced: 91 marks",
      "• NFSU Cybersecurity Admission Entrance Exam: Cracked",
    ],
    projects: () => [
      "1. EdixPro (Oct 2026) — https://luminary-studio-ai-native-video-creation-nle.ai.studio",
      "2. Anjali Textile Jaipur (Sep 2026) — https://anjali-textile-jaipur.ai.studio/",
      "3. Saloni Commerce (Aug 2026) — https://saloni-textile.ai.studio/",
      "4. Academic C Lab (Aug 2026–Present) — Minor C projects & CP logic exercises.",
    ],
    skills: () => [
      "Languages & Web: C Programming, Python, Web Development",
      "AI Stack: Gemini (Google AI Studio), Claude, ChatGPT",
    ],
    education: () => [
      "• B.Tech (2026–2030) — Jaipur Engineering College And Research Centre",
      "• Class XII CBSE Science (2025) — Maheshwari Public School, Jaipur — 88.00%",
      "• Class X CBSE (2023) — Maheshwari Public School, Jaipur — 87.00%",
    ],
    awards: () => [
      "• Awarded Best Reader in School (Class 12th)",
      "• Medal in Inter-School Running Marathon",
      "• Medal in Inter-School Kho-Kho Tournament",
      "• Active in Quizzes, Debates & School Event Volunteering",
    ],
    contact: () => [
      "Email: sahilkumarthakur202627@gmail.com",
      "Phone: +91 8905938588",
      "City: Jaipur, Rajasthan, India",
    ],
  };

  terminalForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = (terminalInput?.value || "").trim();
    if (!raw) return;
    appendTermLine(`guest@sahil:~$ ${raw}`, "term-cmd");
    terminalInput.value = "";

    const parts = raw.toLowerCase().split(/\s+/);
    const cmd = parts[0];

    if (cmd === "clear") {
      terminalOutput.innerHTML = "";
      return;
    }
    if (cmd === "theme") {
      const next = state.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      appendTermLine(`Theme switched to ${next}.`, "term-ok");
      return;
    }
    if (cmd === "fx") {
      applyFxMode(!state.fxHigh);
      appendTermLine(`FX intensity set to ${state.fxHigh ? "High" : "Calm"}.`, "term-ok");
      return;
    }
    if (cmd === "goto") {
      const targetId = parts[1];
      const sec = targetId ? document.getElementById(targetId) : null;
      if (sec) {
        closeTerminal();
        sec.scrollIntoView({ behavior: "smooth" });
      } else {
        appendTermLine("Usage: goto <about|projects|skills|education|awards|contact>", "term-muted");
      }
      return;
    }

    if (termCommands[cmd]) {
      termCommands[cmd]().forEach((line) => appendTermLine(line));
    } else {
      appendTermLine(`Command not found: '${cmd}'. Type 'help' for commands.`, "term-muted");
    }
  });

  /* ------------------------------------------------------------------------
     8. Copy-to-Clipboard + Particle Spark Burst + Toast + Contact Form
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function spawnSparks(x, y) {
    if (!state.fxHigh || prefersReducedMotion) return;
    const colors = ["#00e5a3", "#38bdf8", "#818cf8", "#f59e0b"];
    for (let i = 0; i < 14; i++) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = colors[i % colors.length];
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const dist = 28 + Math.random() * 44;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;

      spark.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { transform: `translate(${tx}px, ${ty}px) scale(0.2)`, opacity: 0 },
        ],
        { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      ).onfinish = () => spark.remove();
    }
  }

  document.querySelectorAll(".copy-trigger").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const text = btn.dataset.copy;
      const label = btn.dataset.label || "Text";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copied: ${text}`);
      } catch {
        showToast(`${label}: ${text}`);
      }
      spawnSparks(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
    });
  });

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const msg = document.getElementById("senderMessage").value.trim();

    if (!name || !email || !msg) {
      if (formStatus) formStatus.textContent = "Please fill in your name, email, and message.";
      return;
    }

    if (formStatus) {
      formStatus.textContent = `Thanks, ${name}! Opening your mail draft or feel free to email sahilkumarthakur202627@gmail.com directly.`;
    }
    showToast("Message ready to send!");
    const mailto = `mailto:sahilkumarthakur202627@gmail.com?subject=${encodeURIComponent(
      `Portfolio Contact from ${name}`
    )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${msg}`)}`;
    window.location.href = mailto;
    contactForm.reset();
  });

  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

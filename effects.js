/* Visual effects for My Download Manager. No libraries. Respects reduced-motion. */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* 1. Reading progress bar */
  const bar = document.getElementById("scroll-progress");
  if (bar) {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight || 1;
      bar.style.width = (el.scrollTop / max) * 100 + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. Scroll reveal with staggered delays */
  const revealSel = ".feature, .step, .shot, .stat, details, .price-card, .trust span, .eyebrow, h2, .sub";
  const revealItems = $$(revealSel).filter((el) => !el.closest(".modal-bg"));
  const perParent = new Map();
  revealItems.forEach((el) => {
    el.classList.add("reveal");
    if (el.matches(".feature, .shot, .stat, .step, .price-card")) el.classList.add("hang");
    const parent = el.parentElement;
    const i = perParent.get(parent) || 0;
    el.style.setProperty("--d", i * 90 + "ms");
    perParent.set(parent, i + 1);
  });
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("in"));
  }

  /* 3. Count-up numbers in the hero stats */
  if (!reduce && "IntersectionObserver" in window) {
    $$(".stat strong").forEach((el) => {
      const original = el.textContent;
      const m = original.match(/(\d+)/);
      if (!m) return;
      const target = parseInt(m[1], 10);
      const prefix = original.slice(0, m.index);
      const suffix = original.slice(m.index + m[1].length);
      el.textContent = prefix + "0" + suffix;
      const countUp = () => {
        const start = performance.now();
        const dur = 1400;
        const step = (now) => {
          const k = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          el.textContent = prefix + Math.round(target * eased) + suffix;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      const io = new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
          countUp();
          obs.disconnect();
        }
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* 4. Subtle 3D tilt on cards (mouse only) */
  if (!reduce && finePointer) {
    $$(".feature, .shot, .stat").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        const rx = (y / r.height - 0.5) * -6;
        const ry = (x / r.width - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* 5. Magnetic buttons (mouse only) */
  if (!reduce && finePointer) {
    $$(".btn-primary, .btn-pk").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.25;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 6. Particle network in the hero */
  const canvas = document.getElementById("hero-canvas");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, pts = [], visible = true;
    const count = () => (window.innerWidth < 600 ? 32 : 62);

    const resize = () => {
      const box = canvas.parentElement.getBoundingClientRect();
      w = box.width;
      h = box.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: count() }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const frame = () => {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        for (const p of pts) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.fillStyle = "rgba(165, 180, 252, 0.85)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i], b = pts[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 120) {
              ctx.strokeStyle = `rgba(103, 232, 249, ${(1 - d / 120) * 0.35})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(frame);
    };

    resize();
    frame();
    window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      }).observe(canvas);
    }
  }

  /* 7. Highlight the menu item for the section in view */
  const links = $$('.nav-links a[href^="#"]');
  const linkFor = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const secIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const a = linkFor.get(e.target.id);
          if (a && e.isIntersecting) {
            links.forEach((l) => l.classList.remove("active"));
            a.classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    linkFor.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) secIO.observe(section);
    });
  }
})();

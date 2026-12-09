/* =========================================================
   Dr. Qamar’s Lab — shared interactions
   ========================================================= */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  /* ---------- Sticky header ---------- */
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Back to top ---------- */
  const toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    const toggleToTop = () => {
      toTop.classList.toggle("is-visible", window.scrollY > 700);
    };
    toggleToTop();
    window.addEventListener("scroll", toggleToTop, { passive: true });
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile navigation ---------- */
  if (navToggle && nav) {
    const closeNav = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("nav-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeNav();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px -20px 0px" }
      );
      revealItems.forEach((item) => observer.observe(item));

      // Fallback for fast scrolling / programmatic jumps: reveal anything
      // whose top edge has passed the furthest scroll position reached.
      let revealFrame = null;
      let maxScroll = window.scrollY;
      const revealPassed = () => {
        revealFrame = null;
        maxScroll = Math.max(maxScroll, window.scrollY);
        const trigger = maxScroll + window.innerHeight * 0.96;
        revealItems.forEach((item) => {
          if (item.classList.contains("is-visible")) return;
          const docTop = item.getBoundingClientRect().top + window.scrollY;
          if (docTop < trigger) {
            item.classList.add("is-visible");
            observer.unobserve(item);
          }
        });
      };
      window.addEventListener(
        "scroll",
        () => {
          if (!revealFrame) revealFrame = requestAnimationFrame(revealPassed);
        },
        { passive: true }
      );
      window.addEventListener("resize", revealPassed, { passive: true });
      window.addEventListener("load", revealPassed);
      revealPassed();
    }
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString("en-US") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString("en-US") + suffix;
      return;
    }
    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (!prefersReducedMotion) {
      counters.forEach((el) => {
        el.textContent = "0" + (el.dataset.suffix || "");
      });
    }
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------- Copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      const original = button.textContent;
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Copied";
      } catch (error) {
        const input = document.createElement("input");
        input.value = value;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        button.textContent = "Copied";
      }
      setTimeout(() => {
        button.textContent = original;
      }, 1800);
    });
  });

  /* ---------- Contact form (mailto, no backend) ---------- */
  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const topic = String(data.get("topic") || "Website enquiry").trim();
      const message = String(data.get("message") || "").trim();
      const status = contactForm.querySelector("[data-form-status]");

      if (!name || !email || !message) {
        if (status) {
          status.textContent = "Please complete your name, email and message.";
          status.style.color = "#b42318";
          status.classList.add("is-visible");
        }
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        if (status) {
          status.textContent = "Please enter a valid email address.";
          status.style.color = "#b42318";
          status.classList.add("is-visible");
        }
        return;
      }

      const subject = encodeURIComponent(`[Dr. Qamar’s Lab] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}\n`
      );
      window.location.href = `mailto:qamar.abbas@put.poznan.pl?subject=${subject}&body=${body}`;

      if (status) {
        status.textContent = "Opening your email client… If nothing happens, write to qamar.abbas@put.poznan.pl.";
        status.style.color = "#0f8a5f";
        status.classList.add("is-visible");
      }
    });
  }

  /* ---------- Year in footer ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Ion canvas (hero) ---------- */
  const canvas = document.getElementById("ion-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let running = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(22, Math.min(48, Math.round((width * height) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        alpha: 0.18 + Math.random() * 0.45,
      }));
    };

    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      // Soft links between nearby ions
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 118) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(97, 204, 255, ${0.07 * (1 - dist / 118)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        gradient.addColorStop(0, `rgba(159, 220, 255, ${p.alpha})`);
        gradient.addColorStop(0.4, `rgba(0, 170, 255, ${p.alpha * 0.55})`);
        gradient.addColorStop(1, "rgba(0, 170, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(220, 245, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(draw);
    };

    resize();
    draw();

    let resizeTimer;
    const scheduleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    };

    window.addEventListener("resize", scheduleResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleResize);
    }
    if ("ResizeObserver" in window && canvas.parentElement) {
      new ResizeObserver(scheduleResize).observe(canvas.parentElement);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else if (!running) {
        running = true;
        draw();
      }
    });
  }

  /* ---------- Offset for cross-page anchor links ---------- */
  const initialHash = window.location.hash;
  if (initialHash && initialHash !== "#main") {
    const target = document.querySelector(initialHash);
    if (target) {
      const applyOffset = () => {
        const top = target.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top, behavior: "auto" });
      };
      window.addEventListener("load", applyOffset);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(applyOffset);
      }
    }
  }

  /* ---------- Smooth in-page offset for anchored links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    if (link.classList.contains("skip-link")) return;
    link.addEventListener("click", (event) => {
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      try {
        history.pushState(null, "", href);
      } catch (error) {
        /* file:// or restricted contexts */
      }
    });
  });
})();

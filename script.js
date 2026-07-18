document.addEventListener("DOMContentLoaded", () => {

  /* ==========================================================
     YEAR
     ========================================================== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ==========================================================
     NAVBAR SCROLL STATE
     ========================================================== */
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");

  const onScroll = () => {
    const scrolled = window.scrollY > 40;
    navbar.classList.toggle("scrolled", scrolled);
    backToTop.classList.toggle("is-visible", window.scrollY > 700);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ==========================================================
     MOBILE NAV
     ========================================================== */
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const closeMobileMenu = () => {
    mobileMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
  });

  /* ==========================================================
     ACTIVE SECTION HIGHLIGHT
     ========================================================== */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = Array.from(navLinks)
    .map(link => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove("active"));
        link.classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

  sections.forEach(sec => sectionObserver.observe(sec));

  /* ==========================================================
     SCROLL REVEAL
     ========================================================== */
  const revealEls = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ==========================================================
     ANIMATED COUNTERS
     ========================================================== */
  const counters = document.querySelectorAll(".stat-number");
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(c => counterObserver.observe(c));

  /* ==========================================================
     RIPPLE BUTTONS
     ========================================================== */
  document.querySelectorAll(".ripple").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
      btn.style.setProperty("--y", `${e.clientY - rect.top}px`);
      btn.classList.remove("is-rippling");
      // force reflow to restart animation
      void btn.offsetWidth;
      btn.classList.add("is-rippling");
    });
  });

  /* ==========================================================
     CURSOR GLOW (desktop only)
     ========================================================== */
  const cursorGlow = document.querySelector(".cursor-glow");
  if (cursorGlow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("mousemove", (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  /* ==========================================================
     BMI CALCULATOR
     ========================================================== */
  const bmiForm = document.getElementById("bmiForm");
  const bmiValue = document.getElementById("bmiValue");
  const bmiCategory = document.getElementById("bmiCategory");
  const bmiRingFill = document.getElementById("bmiRingFill");
  const RING_CIRCUMFERENCE = 326.7;

  const bmiCategories = [
    { max: 18.5, label: "Underweight", ratio: 0.25 },
    { max: 25, label: "Healthy range", ratio: 0.55 },
    { max: 30, label: "Above healthy range", ratio: 0.8 },
    { max: Infinity, label: "Well above healthy range", ratio: 1 }
  ];

  if (bmiForm) {
    bmiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const heightCm = parseFloat(document.getElementById("bmiHeight").value);
      const weightKg = parseFloat(document.getElementById("bmiWeight").value);
      if (!heightCm || !weightKg) return;

      const heightM = heightCm / 100;
      const bmi = weightKg / (heightM * heightM);
      const rounded = Math.round(bmi * 10) / 10;

      const match = bmiCategories.find(c => bmi < c.max);
      bmiValue.textContent = rounded.toFixed(1);
      bmiCategory.textContent = match.label;

      const offset = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * match.ratio);
      bmiRingFill.style.strokeDashoffset = offset;
    });
  }

  /* ==========================================================
     PRICING TOGGLE (Monthly / Yearly)
     ========================================================== */
  const pricingToggle = document.getElementById("pricingToggle");
  const toggleLabels = document.querySelectorAll(".toggle-label");
  const priceValues = document.querySelectorAll(".price-value");

  if (pricingToggle) {
    pricingToggle.addEventListener("click", () => {
      const isYearly = pricingToggle.getAttribute("aria-checked") !== "true";
      pricingToggle.setAttribute("aria-checked", String(isYearly));

      toggleLabels[0].dataset.active = String(!isYearly);
      toggleLabels[1].dataset.active = String(isYearly);

      priceValues.forEach(val => {
        val.style.opacity = "0";
        setTimeout(() => {
          val.textContent = isYearly ? val.dataset.yearly : val.dataset.monthly;
          val.style.opacity = "1";
        }, 200);
      });
    });
  }

  /* ==========================================================
     TESTIMONIALS SLIDER (auto-rotating)
     ========================================================== */
  const testiTrack = document.getElementById("testiTrack");
  const testiDotsWrap = document.getElementById("testiDots");
  const testiCards = testiTrack ? Array.from(testiTrack.children) : [];
  let testiIndex = 0;
  let testiTimer;

  const renderDots = () => {
    testiDotsWrap.innerHTML = "";
    testiCards.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", `Show testimonial ${i + 1}`);
      if (i === testiIndex) dot.classList.add("is-active");
      dot.addEventListener("click", () => goToTesti(i));
      testiDotsWrap.appendChild(dot);
    });
  };

  const goToTesti = (i) => {
    testiIndex = i;
    testiTrack.style.transform = `translateX(-${i * 100}%)`;
    Array.from(testiDotsWrap.children).forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === i);
    });
    resetTestiTimer();
  };

  const nextTesti = () => {
    goToTesti((testiIndex + 1) % testiCards.length);
  };

  const resetTestiTimer = () => {
    clearInterval(testiTimer);
    testiTimer = setInterval(nextTesti, 5500);
  };

  if (testiTrack && testiCards.length) {
    renderDots();
    resetTestiTimer();
  }

  /* ==========================================================
     FAQ ACCORDION
     ========================================================== */
  document.querySelectorAll(".faq-item").forEach(item => {
    const question = item.querySelector(".faq-question");
    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      document.querySelectorAll(".faq-item").forEach(other => {
        other.classList.remove("is-open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ==========================================================
     NEWSLETTER FORM (front-end only feedback)
     ========================================================== */
  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector("input");
      const button = newsletterForm.querySelector("button");
      const original = button.textContent;
      button.textContent = "Subscribed ✓";
      input.value = "";
      setTimeout(() => { button.textContent = original; }, 2200);
    });
  }

  /* ==========================================================
     HERO PARALLAX
     ========================================================== */
  const heroImageWrap = document.querySelector(".hero-image-wrap");
  if (heroImageWrap && window.matchMedia("(min-width: 901px)").matches) {
    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroImageWrap.style.transform = `translateY(${scrollY * 0.12}px)`;
      }
    }, { passive: true });
  }

});

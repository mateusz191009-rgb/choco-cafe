/* ═══════════════════════════════════════════════
   CHOCO CAFÉ — Interaktionen & Animationen
   ═══════════════════════════════════════════════ */

// ─────────────── Preloader ───────────────
window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");
  setTimeout(() => {
    preloader.classList.add("is-done");
    document.body.classList.add("is-loaded");
    setTimeout(() => preloader.remove(), 1000);
  }, 1100);
});

// ─────────────── Custom Cursor ───────────────
const dot = document.getElementById("cursorDot");
const ring = document.getElementById("cursorRing");
if (window.matchMedia("(pointer: fine)").matches) {
  let mx = -100, my = -100, rx = -100, ry = -100;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  (function followRing() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(followRing);
  })();

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("[data-cursor-view]")) {
      ring.classList.add("is-view");
      ring.classList.remove("is-hover");
    } else if (e.target.closest("[data-cursor], a, button")) {
      ring.classList.add("is-hover");
      ring.classList.remove("is-view");
    } else {
      ring.classList.remove("is-hover", "is-view");
    }
  });
}

// ─────────────── Nav: Scroll-Zustand + Progress ───────────────
const nav = document.getElementById("nav");
const progress = document.getElementById("scrollProgress");

window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${(window.scrollY / max) * 100}%`;
  applyParallax();
}, { passive: true });

// ─────────────── Mobile Nav ───────────────
const burger = document.getElementById("navBurger");
const navLinks = document.getElementById("navLinks");
function setNav(open) {
  burger.classList.toggle("is-open", open);
  navLinks.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);
  burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
}
burger.addEventListener("click", () => setNav(!navLinks.classList.contains("is-open")));
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => setNav(false))
);

// ─────────────── Reveal on Scroll (gestaffelt) ───────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

function observeReveals() {
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((el, i) => {
    el.style.setProperty("--d", `${(i % 4) * 0.09}s`);
    revealObserver.observe(el);
  });
}
observeReveals();

// ─────────────── Menü-Filter ───────────────
const filterBtns = document.querySelectorAll("#menuFilters .pill");
const cards = document.querySelectorAll(".menu-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const filter = btn.dataset.filter;

    cards.forEach((card) => {
      const show = filter === "all" || card.dataset.cat === filter;
      if (show) {
        card.classList.remove("is-gone");
        requestAnimationFrame(() =>
          requestAnimationFrame(() => card.classList.remove("is-hidden"))
        );
      } else {
        card.classList.add("is-hidden");
        setTimeout(() => card.classList.add("is-gone"), 320);
      }
    });
  });
});

// ─────────────── Counter ───────────────
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1400;
      const start = performance.now();

      (function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      })(start);

      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach((el) => counterObserver.observe(el));

// ─────────────── Parallax (Scroll) ───────────────
const parallaxEls = document.querySelectorAll("[data-parallax]");
function applyParallax() {
  parallaxEls.forEach((el) => {
    const speed = parseFloat(el.dataset.parallax);
    const rect = el.getBoundingClientRect();
    const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
    el.style.translate = `0 ${-offset}px`;
  });
}
applyParallax();

// ─────────────── Lightbox (mit Blättern & Swipe) ───────────────
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const galleryItems = [...document.querySelectorAll(".gallery-item")];
let galleryIndex = 0;

function showLightbox(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const img = galleryItems[galleryIndex].querySelector("img");
  const caption = galleryItems[galleryIndex].querySelector("figcaption");
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = caption ? caption.textContent : "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

galleryItems.forEach((item, i) =>
  item.addEventListener("click", () => showLightbox(i))
);

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
lightboxClose.addEventListener("click", closeLightbox);
document.getElementById("lightboxPrev").addEventListener("click", () => showLightbox(galleryIndex - 1));
document.getElementById("lightboxNext").addEventListener("click", () => showLightbox(galleryIndex + 1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showLightbox(galleryIndex - 1);
  if (e.key === "ArrowRight") showLightbox(galleryIndex + 1);
});

let swipeStartX = null;
lightbox.addEventListener("touchstart", (e) => { swipeStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", (e) => {
  if (swipeStartX === null) return;
  const dx = e.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(dx) > 50) showLightbox(galleryIndex + (dx < 0 ? 1 : -1));
  swipeStartX = null;
}, { passive: true });

// ─────────────── Magnetische Buttons ───────────────
if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ─────────────── Öffnungsstatus (10–20 Uhr, täglich) ───────────────
function updateOpenStatus() {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  const isOpen = hour >= 10 && hour < 20;
  let text;
  if (isOpen) {
    text = hour >= 19 ? "Jetzt geöffnet · schließt um 20 Uhr" : "Jetzt geöffnet · bis 20 Uhr";
  } else {
    text = hour >= 8 && hour < 10 ? "Öffnet heute um 10 Uhr" : "Gerade geschlossen · täglich ab 10 Uhr";
  }
  document.querySelectorAll("[data-open-status]").forEach((el) => {
    el.classList.toggle("is-open", isOpen);
    el.querySelector(".open-text").textContent = text;
  });
}
updateOpenStatus();
setInterval(updateOpenStatus, 60000);

// ─────────────── 3D-Tilt auf Menü-Karten ───────────────
if (window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
  document.querySelectorAll(".menu-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transition = "transform 0.12s ease-out, box-shadow 0.45s";
      card.style.transform =
        `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-8px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transition = "";
      card.style.transform = "";
    });
  });
}

// ─────────────── Schoko-Konfetti ───────────────
const BURST_EMOJI = ["🍫", "🍓", "🍪", "🥞", "✨"];
function chocoBurst(x, y) {
  if (reducedMotion) return;
  for (let i = 0; i < 16; i++) {
    const bit = document.createElement("span");
    bit.className = "burst-bit";
    bit.textContent = BURST_EMOJI[i % BURST_EMOJI.length];
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    document.body.appendChild(bit);
    const angle = Math.random() * Math.PI * 2;
    const dist = 55 + Math.random() * 95;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist + 46;
    bit.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.5) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${(0.9 + Math.random() * 0.7).toFixed(2)}) rotate(${Math.round(Math.random() * 180 - 90)}deg)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    ).onfinish = () => bit.remove();
  }
}
document.querySelectorAll("[data-burst], .about-badge").forEach((el) => {
  el.addEventListener("click", (e) => chocoBurst(e.clientX, e.clientY));
});

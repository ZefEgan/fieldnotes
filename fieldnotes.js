(function ensureRoughEdgeFilter() {
  if (document.getElementById("rough-edge")) return;
  const wrap = document.createElement("div");
  wrap.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <filter id="rough-edge" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022 0.032" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="6.2" xChannelSelector="R" yChannelSelector="G" result="warped" />
        <feGaussianBlur in="warped" stdDeviation="0.35" />
      </filter>
    </defs>
  </svg>`;
  const svg = wrap.firstElementChild;
  if (svg) document.body.appendChild(svg);
})();

// Theme toggle
const root = document.documentElement;
const btn = document.getElementById("themeToggle");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const saved = localStorage.getItem("theme");

function applyTheme(theme) {
  const isDark = theme === "dark";
  root.setAttribute("data-theme", theme);
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  btn.setAttribute("aria-label", label);
  btn.setAttribute("title", label);
}

applyTheme(saved || (prefersDark ? "dark" : "light"));

btn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
});

// Reveal full-screen textboxes on scroll
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.25 }
);

document.querySelectorAll(".step-box").forEach((box) => {
  observer.observe(box);
});

// Require a click on the map before wheel-zooming inside the iframe
const mapContainers = document.querySelectorAll("[data-map-lock]");

function deactivateAllMaps(exceptContainer = null) {
  mapContainers.forEach((container) => {
    if (container !== exceptContainer) {
      container.classList.remove("is-active");
    }
  });
}

mapContainers.forEach((container) => {
  const overlay = container.querySelector(".map-lock-overlay");
  const lockBtn = container.querySelector(".map-lock-btn");

  const activate = () => {
    deactivateAllMaps(container);
    container.classList.add("is-active");
  };

  overlay.addEventListener("click", activate);
  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate();
    }
  });

  lockBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    container.classList.remove("is-active");
  });
});

document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-map-lock]")) {
    deactivateAllMaps();
  }
});

// Full-screen lightbox for side-by-side images
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(img) {
  const figure = img.closest("figure");
  const caption = figure ? figure.querySelector("figcaption") : null;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = caption ? caption.textContent : "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

// Fieldnotes horizontal film strip controls + lightbox support
document.querySelectorAll(".story-filmstrip").forEach((strip) => {
  const track = strip.querySelector(".filmstrip-track");
  const prevBtn = strip.querySelector('[data-filmstrip-dir="-1"]');
  const nextBtn = strip.querySelector('[data-filmstrip-dir="1"]');

  const scrollStep = () => Math.max(280, Math.round(track.clientWidth * 0.72));

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -scrollStep(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: scrollStep(), behavior: "smooth" });
  });
});

document.querySelectorAll(".filmstrip-item img").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img));
});

document.querySelectorAll(".story-media img").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img));
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

// 35mm negative-border film strip controls + lightbox support
document.querySelectorAll(".story-filmstrip-negative").forEach((strip) => {
  const track = strip.querySelector(".film-ribbon");
  const prevBtn = strip.querySelector('[data-neg-dir="-1"]');
  const nextBtn = strip.querySelector('[data-neg-dir="1"]');
  const scrollStep = () => Math.max(320, Math.round(track.clientWidth * 0.75));

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -scrollStep(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: scrollStep(), behavior: "smooth" });
  });
});

document.querySelectorAll(".film-frame").forEach((frame) => {
  frame.addEventListener("click", () => {
    const img = frame.querySelector("img");
    if (img) openLightbox(img);
  });
});

// Hide broken-image icons inside film gates while keeping frame proportions
document.querySelectorAll(".film-gate img").forEach((img) => {
  const gate = img.closest(".film-gate");
  const markBroken = () => gate && gate.classList.add("is-broken");
  const markLoaded = () => gate && gate.classList.remove("is-broken");
  img.addEventListener("error", markBroken);
  img.addEventListener("load", markLoaded);
  if (img.complete && img.naturalWidth === 0) {
    markBroken();
  }
});

// Borderless uniform-height horizontal gallery controls + lightbox support
document.querySelectorAll(".story-gallery-clean").forEach((strip) => {
  const track = strip.querySelector(".gallery-clean-track");
  const prevBtn = strip.querySelector('[data-clean-dir="-1"]');
  const nextBtn = strip.querySelector('[data-clean-dir="1"]');
  const scrollStep = () => Math.max(280, Math.round(track.clientWidth * 0.72));

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      track.scrollBy({ left: -scrollStep(), behavior: "smooth" });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      track.scrollBy({ left: scrollStep(), behavior: "smooth" });
    });
  }
});

document.querySelectorAll(".gallery-clean-item img").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img));
});

// Hide any borderless strip frame whose image is missing or fails to load
document.querySelectorAll(".gallery-clean-item").forEach((item) => {
  const img = item.querySelector("img");
  if (!img || !img.getAttribute("src") || !img.getAttribute("src").trim()) {
    item.classList.add("is-empty");
    return;
  }
  const hideItem = () => item.classList.add("is-empty");
  const showItem = () => item.classList.remove("is-empty");
  img.addEventListener("error", hideItem);
  img.addEventListener("load", showItem);
  if (img.complete && img.naturalWidth === 0) {
    hideItem();
  }
});

(() => {
  // 1. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal-section");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Immediately reveal hero on load
  const hero1 = document.getElementById("hero-1");
  if (hero1) hero1.classList.add("is-visible");

  // 2. Active Section Tracker for HUD Rail & Mobile Bottom Nav
  const navDots = Array.from(document.querySelectorAll(".hud-dot"));
  const mobileNavItems = Array.from(document.querySelectorAll(".mb-nav-item"));
  const trackedIds = ["hero-1", "about-me", "on-stage-1", "drag-blue", "drag-red", "on-stage-2", "live-videos", "posters", "contact"];

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navDots.forEach((d) => d.classList.toggle("active", d.getAttribute("href") === `#${id}`));
          // Map subsections to nearest mobile bottom tab
          let mbTarget = id;
          if (id === "drag-blue" || id === "drag-red" || id === "on-stage-2") mbTarget = "on-stage-1";
          if (id === "posters") mbTarget = "live-videos";
          mobileNavItems.forEach((m) => m.classList.toggle("active", m.dataset.section === mbTarget));
        }
      });
    },
    { threshold: 0.25 }
  );
  trackedIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  // 3. Subtle Mouse Parallax & 3D Tilt (Fine-pointer / non-touch devices only)
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (isFinePointer) {
    document.querySelectorAll(".parallax-stage .hero-frame").forEach((frame) => {
      const img = frame.querySelector(".hero-base");
      frame.addEventListener("mousemove", (e) => {
        const rect = frame.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        if (img) {
          img.style.transform = `scale(1.015) translate3d(${(-nx * 10).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0)`;
        }
      });
      frame.addEventListener("mouseleave", () => {
        if (img) {
          img.style.transform = "scale(1) translate3d(0, 0, 0)";
        }
      });
    });

    // 4. 3D Tilt + Glare on Event Posters
    document.querySelectorAll(".poster-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        const rx = ((py - 50) / 50) * -4;
        const ry = ((px - 50) / 50) * 4;
        card.style.setProperty("--mx", `${px.toFixed(1)}%`);
        card.style.setProperty("--my", `${py.toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.02)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 5. Ambient Particle Motes (lighter count on mobile for 60fps scroll)
  const moteCount = isFinePointer ? 20 : 10;
  function spawnMotes(containerId, colors, count) {
    const container = document.getElementById(containerId);
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const mote = document.createElement("span");
      mote.className = "particle-mote";
      const size = 3 + (i % 5) * 2;
      const color = colors[i % colors.length];
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(i * 37) % 94 + 3}%`;
      mote.style.top = `${60 + ((i * 19) % 36)}%`;
      mote.style.background = color;
      mote.style.boxShadow = `0 0 ${size * 3}px ${color}`;
      mote.style.setProperty("--dur", `${5 + (i % 4) * 1.6}s`);
      mote.style.setProperty("--delay", `${-(i * 0.7)}s`);
      mote.style.setProperty("--dx", `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 15))}px`);
      mote.style.setProperty("--dy", `${-(20 + (i % 25))}px`);
      container.appendChild(mote);
    }
  }
  spawnMotes("blue-particles", ["rgba(29, 141, 255, 0.85)", "rgba(155, 110, 255, 0.8)", "rgba(255, 255, 255, 0.85)"], moteCount);
  spawnMotes("red-particles", ["rgba(255, 166, 35, 0.85)", "rgba(255, 65, 54, 0.8)", "rgba(255, 235, 160, 0.9)"], moteCount);

  // 6. Native Video Players (Auto-preview in viewport + Play/Pause + Mute/Unmute)
  const videoCards = document.querySelectorAll(".video-card");
  videoCards.forEach((card) => {
    const video = card.querySelector("video");
    const playBtn = card.querySelector(".video-play-overlay");
    const muteBtn = card.querySelector(".video-mute-btn");
    if (!video) return;

    const syncUI = () => {
      if (video.paused) {
        card.classList.remove("is-playing");
        if (playBtn) playBtn.innerHTML = '<span class="play-triangle">▶</span>';
      } else {
        card.classList.add("is-playing");
        if (playBtn) playBtn.innerHTML = '<span class="play-triangle">❚❚</span>';
      }
    };

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        video.muted = !video.muted;
        muteBtn.textContent = video.muted ? (video.id === "video-1" ? "🔇 MUTED" : "🔇") : (video.id === "video-1" ? "🔊 SOUND ON" : "🔊");
        if (!video.muted && video.paused) {
          video.play().catch(() => {});
        }
      });
    }

    video.addEventListener("play", syncUI);
    video.addEventListener("pause", syncUI);
  });

  // Auto-play muted previews when scrolled into view
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target.querySelector("video");
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.35 }
  );
  videoCards.forEach((c) => videoObserver.observe(c));

  // 7. Interactive Lightbox for Stage Galleries & Posters
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  const lbCounter = document.getElementById("lb-counter");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  let activeItems = [];
  let activeIndex = 0;

  function renderLightbox() {
    const item = activeItems[activeIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent = item.caption;
    lbCounter.textContent = `${activeIndex + 1} / ${activeItems.length}`;
  }

  function openLightbox(galleryName, index) {
    const triggers = Array.from(document.querySelectorAll(`.lightbox-trigger[data-gallery="${galleryName}"]`));
    activeItems = triggers.map((el) => {
      const img = el.querySelector("img");
      return {
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt") || "",
        caption: el.dataset.caption || "",
      };
    });
    activeIndex = Math.max(0, Math.min(index, activeItems.length - 1));
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".lightbox-trigger").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(el.dataset.gallery, Number(el.dataset.index || 0));
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => {
    activeIndex = (activeIndex - 1 + activeItems.length) % activeItems.length;
    renderLightbox();
  });
  lbNext.addEventListener("click", () => {
    activeIndex = (activeIndex + 1) % activeItems.length;
    renderLightbox();
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") lbPrev.click();
    if (e.key === "ArrowRight") lbNext.click();
  });

  // Touch Swipe Navigation in Lightbox
  let touchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  lightbox.addEventListener(
    "touchend",
    (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        if (dx > 0) lbPrev.click();
        else lbNext.click();
      }
    },
    { passive: true }
  );

  // 8. Copy-to-Clipboard & Press Bio Toast
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  const OFFICIAL_BIO = [
    "STAGE NAME: DJ BHANU",
    "GENRES OF MUSIC: OPEN-FORMAT",
    "",
    "Active since 2022, DJ Bhanu may be a new name in the industry, but he's already making a strong impression with his dynamic sets and fresh, energetic sound. His open-format style allows him to adapt to a wide range of crowds and events, from high-energy parties to chill lounge nights.",
    "",
    "Top venues performed across Vietnam: Dom Nha Trang, The Pumm Central, LIT Garden, Khalil Lounge, Zbeach, Manché – Đà Lạt, The Night – Đà Lạt, Yasaka Club Nha Trang, Hangout Nha Trang.",
    "",
    "Booking: LAVANTUAN0501@GMAIL.COM | 076 948 5631 | Bhanu (DJ Bhanu)",
  ].join("\n");

  [document.getElementById("copy-bio-btn"), document.getElementById("copy-bio-btn-mobile")].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      navigator.clipboard?.writeText(OFFICIAL_BIO).then(
        () => showToast("OFFICIAL PRESS BIO COPIED"),
        () => showToast("COPY READY — CHECK CLIPBOARD PERMISSION")
      );
    });
  });

  document.querySelectorAll(".copy-inline-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copy || "";
      navigator.clipboard?.writeText(val).then(
        () => showToast(`COPIED: ${val}`),
        () => showToast(val)
      );
    });
  });
})();

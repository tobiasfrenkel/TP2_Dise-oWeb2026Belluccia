/* ================================================================
   TRASTES — scripts.js
   Toda la interactividad del sitio, organizada por sección.
   Sin dependencias externas: JS vanilla.
================================================================ */

document.addEventListener("DOMContentLoaded", () => {

  /* ============================================================
     HEADER — sombra/borde al hacer scroll
  ============================================================ */
  const header = document.getElementById("site-header");
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ============================================================
     NAV MOBILE — abrir/cerrar menú off-canvas
  ============================================================ */
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");

  function setNavOpen(isOpen) {
    mobileNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  navToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.contains("is-open");
    setNavOpen(!isOpen);
  });

  // Cerrar el menú mobile al navegar a una sección
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });

  /* ============================================================
     REVEAL ON SCROLL — aparición suave de bloques al entrar
     en viewport. Se aplica a título de secciones y mosaicos.
  ============================================================ */
  const revealTargets = document.querySelectorAll(
    ".about-mosaic, .about-bottom, .courses-row, .parts-row, .impact-top, .values-row, .process-strip"
  );
  revealTargets.forEach((el) => el.setAttribute("data-reveal", ""));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -10% 0px" }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));

  /* ============================================================
     SECCIÓN 5 — CURSOS: cards con expansión al hover/focus
     Solo una card activa a la vez (la primera por defecto).
  ============================================================ */
  const courseCards = document.querySelectorAll(".course-card");

  function activateCourse(card) {
    courseCards.forEach((c) => c.classList.toggle("is-active", c === card));
  }

  courseCards.forEach((card) => {
    card.addEventListener("mouseenter", () => activateCourse(card));
    card.addEventListener("focus", () => activateCourse(card));
    card.addEventListener("click", () => activateCourse(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateCourse(card);
        card.querySelector(".course-cta")?.click();
      }
    });
  });

  /* ============================================================
     SECCIÓN 6 — PARTES DE LA GUITARRA
     Inyecta el SVG (fetch) para poder manipular sus grupos
     internos por id (head, neck, bridge, soundhole, body) y
     sincronizarlos con la lista de la derecha.
  ============================================================ */
  const diagramHost = document.getElementById("partsDiagram");
  const partsList = document.getElementById("partsList");

  if (diagramHost) {
    fetch("../assets/icons/guitar-diagram.svg")
      .then((res) => res.text())
      .then((svgMarkup) => {
        diagramHost.innerHTML = svgMarkup;
        const svg = diagramHost.querySelector("svg");
        if (!svg) return;

        const groupIds = ["head", "neck", "bridge", "soundhole", "body"];
        const groups = {};
        groupIds.forEach((id) => {
          groups[id] = svg.querySelector(`#${id}`);
        });

        function highlight(targetId) {
          groupIds.forEach((id) => {
            const g = groups[id];
            if (!g) return;
            const isTarget = id === targetId;
            g.setAttribute("data-active", isTarget ? "true" : "false");
            g.setAttribute("data-dim", targetId && !isTarget ? "true" : "false");
          });
        }

        function clearHighlight() {
          groupIds.forEach((id) => {
            const g = groups[id];
            if (!g) return;
            g.removeAttribute("data-active");
            g.removeAttribute("data-dim");
          });
        }

        // Estado inicial: resalta el item marcado como is-open en el HTML
        const initiallyOpen = partsList.querySelector(".part-item.is-open");
        if (initiallyOpen) highlight(initiallyOpen.dataset.target);

        // Sincroniza hover/click de la lista con el diagrama
        partsList.querySelectorAll(".part-item").forEach((item) => {
          const target = item.dataset.target;

          item.addEventListener("mouseenter", () => highlight(target));
          item.addEventListener("mouseleave", () => {
            const open = partsList.querySelector(".part-item.is-open");
            highlight(open ? open.dataset.target : null);
          });

          item.addEventListener("click", () => {
            partsList.querySelectorAll(".part-item").forEach((i) => i.classList.remove("is-open"));
            item.classList.add("is-open");
            highlight(target);
          });

          item.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              item.click();
            }
          });

          item.setAttribute("tabindex", "0");
        });
      })
      .catch(() => {
        // Si falla el fetch (p. ej. abierto como file:// sin servidor),
        // dejamos el contenedor vacío sin romper el resto de la página.
        diagramHost.setAttribute("aria-hidden", "true");
      });
  }

  /* ============================================================
     SECCIÓN 4 — VIDEO ANCHO: reproducir in-place al hacer click
     Sustituye el poster por un <video> autoplay con controles.
  ============================================================ */
  const videoTrigger = document.getElementById("videoWideTrigger");
  if (videoTrigger) {
    videoTrigger.addEventListener("click", () => {
      const frame = videoTrigger.parentElement;
      const video = document.createElement("video");
      video.src = "../assets/videos/taller-loop.mp4"; // PLACEHOLDER: reemplazar por video real
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      frame.innerHTML = "";
      frame.appendChild(video);
    });
  }

  /* ============================================================
     SMOOTH SCROLL + cierre de header offset
     (scroll-behavior:smooth ya cubre la mayoría; este bloque
     solo evita que el header fijo tape el título de destino)
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerHeight = header.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight + 1;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

});

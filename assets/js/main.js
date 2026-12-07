const body = document.body;
const english = document.documentElement.lang === "en";

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  const eventDate = contactForm.querySelector("#date");
  const stayArrival = contactForm.querySelector("#stay-arrival");
  const stayDeparture = contactForm.querySelector("#stay-departure");
  const dateFields = [eventDate, stayArrival, stayDeparture];
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  dateFields.filter(Boolean).forEach(field => { field.min = localToday; });
  const validateStayDates = () => {
    if (!stayArrival || !stayDeparture) return;
    const invalid = !stayDeparture.disabled && stayArrival.value && stayDeparture.value
      && stayDeparture.valueAsNumber <= stayArrival.valueAsNumber;
    stayDeparture.setCustomValidity(invalid
      ? (english ? "Check-out must be after check-in." : "Le départ doit être après l’arrivée.")
      : "");
  };
  [stayArrival, stayDeparture].filter(Boolean).forEach(field => {
    field.addEventListener("input", validateStayDates);
    field.addEventListener("change", validateStayDates);
  });
  const requestType = contactForm.querySelector("#request-type");
  const requestGuidance = contactForm.querySelector("#request-guidance");
  if (requestType && requestGuidance) {
    const room = "Location de salle";
    const event = "Événement privé";
    const professional = "Événement professionnel";
    const stay = "Hébergement";
    const typeByProject = new Map([
      ["salle", room], ["sejour", stay]
    ]);
    const suggestions = new Map([
      [room, english ? "Tell us what you are planning, your estimated guest count and any equipment or layout needs." : "Précisez le type d’événement, le nombre approximatif d’invités et vos besoins en équipement ou en aménagement."],
      [event, english ? "Tell us what you are celebrating, your estimated guest count and any accommodation needs." : "Indiquez ce que vous fêtez, le nombre approximatif d’invités et si vous avez besoin d’hébergements."],
      [professional, english ? "Tell us about your event, your estimated guest count and any accessibility or equipment needs." : "Précisez le format, le nombre de participants et vos besoins d’accès ou d’équipement."],
      [stay, english ? "Add any details that would help us plan your stay, such as your preferred room." : "Ajoutez les précisions utiles pour votre séjour, par exemple la chambre qui vous intéresse."]
    ]);
    const defaultGuidance = requestGuidance.textContent;
    const intent = new URLSearchParams(window.location.search).get("projet");
    const project = intent === "visite" ? "evenement" : intent;
    const preset = typeByProject.get(project);
    if (!requestType.value && preset && Array.from(requestType.options).some(option => option.value === preset)) requestType.value = preset;
    const updateContactFields = () => {
      const isStay = requestType.value === stay;
      for (const field of dateFields.filter(Boolean)) {
        const hidden = (field === eventDate) === isStay;
        field.closest(".form-row").hidden = hidden;
        field.disabled = hidden;
      }
      validateStayDates();
      requestGuidance.textContent = suggestions.get(requestType.value) || (
        !requestType.value && project === "evenement"
          ? (english ? "Choose private event, professional event or show, then tell us your preferred date and estimated guest count." : "Choisissez événement privé, professionnel ou spectacle, puis indiquez la date envisagée et le nombre approximatif d’invités.")
          : defaultGuidance
      );
    };
    requestType.addEventListener("change", updateContactFields);
    window.addEventListener("pageshow", updateContactFields);
    updateContactFields();
    const dateFallback = contactForm.querySelector("#date-fallback");
    if (dateFallback) dateFallback.hidden = true;
  }
  for (const field of contactForm.querySelectorAll('input[type="text"][required], textarea[required]')) {
    const validateText = () => {
      const isBlank = field.value.length > 0 && field.value.trim().length === 0;
      field.setCustomValidity(isBlank ? (document.documentElement.lang === "en" ? "Please complete this field." : "Veuillez renseigner ce champ.") : "");
    };
    field.addEventListener("input", validateText);
    field.addEventListener("change", validateText);
    validateText();
  }
}

body.classList.add("js-enabled");

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])"
].join(",");

const getFocusable = (root) => Array.from(root.querySelectorAll(focusableSelector))
  .filter((element) => element.offsetParent !== null || element === document.activeElement);

const trapFocus = (event, container) => {
  if (event.key !== "Tab") return;

  const focusable = getFocusable(container);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (!container.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  const desktopNavQuery = window.matchMedia("(min-width: 921px)");
  const firstMenuLink = siteNav.querySelector("a");

  const closeMenu = ({ restoreFocus = false } = {}) => {
    if (!siteNav.classList.contains("is-open")) return;
    siteNav.classList.remove("is-open");
    body.classList.remove("is-menu-open");
    navToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) navToggle.focus();
  };

  const openMenu = () => {
    siteNav.classList.add("is-open");
    body.classList.add("is-menu-open");
    navToggle.setAttribute("aria-expanded", "true");
    if (firstMenuLink) firstMenuLink.focus();
  };

  navToggle.addEventListener("click", () => {
    if (siteNav.classList.contains("is-open")) {
      closeMenu({ restoreFocus: true });
    } else {
      openMenu();
    }
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.matches("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (
      siteNav.classList.contains("is-open") &&
      !siteNav.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!siteNav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeMenu({ restoreFocus: true });
      return;
    }

    trapFocus(event, siteNav);
  });

  const closeMenuOnDesktop = () => {
    if (desktopNavQuery.matches) closeMenu();
  };

  if (typeof desktopNavQuery.addEventListener === "function") {
    desktopNavQuery.addEventListener("change", closeMenuOnDesktop);
  } else {
    desktopNavQuery.addListener(closeMenuOnDesktop);
  }
}

const currentPage = body.dataset.page;
if (currentPage) {
  document.querySelectorAll(`[data-nav="${currentPage}"]`).forEach((link) => {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  });
}

const stickyCta = document.querySelector(".mobile-sticky-cta");
if (stickyCta) {
  const blockers = [
    document.querySelector(".site-footer"),
    ...document.querySelectorAll(".hero-actions, .event-hero-copy, .cta-band")
  ].filter(Boolean);
  const visibleBlockers = new Set();
  let isBlocked = false;

  const isInViewport = (element) => {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  };

  const updateStickyCta = () => {
    const hasVisibleBlocker = isBlocked || blockers.some(isInViewport);
    const shouldShow = window.scrollY > 160 && !hasVisibleBlocker;
    stickyCta.classList.toggle("is-visible", shouldShow);
    stickyCta.setAttribute("aria-hidden", String(!shouldShow));
  };

  if ("IntersectionObserver" in window && blockers.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleBlockers.add(entry.target);
        else visibleBlockers.delete(entry.target);
      });
      isBlocked = visibleBlockers.size > 0;
      updateStickyCta();
    }, { rootMargin: "0px", threshold: 0.01 });
    blockers.forEach((element) => observer.observe(element));
  }

  window.addEventListener("scroll", updateStickyCta, { passive: true });
  updateStickyCta();
}

const preloadImage = (src) => {
  if (!src) return;
  const image = new Image();
  image.decoding = "async";
  image.src = src;
};

const largestSrcFromPicture = (container) => {
  const source = container.querySelector("source[type='image/webp']");
  if (source && source.srcset) {
    const candidates = source.srcset.split(",").map((candidate) => candidate.trim().split(/\s+/)[0]);
    const lastCandidate = candidates[candidates.length - 1];
    if (lastCandidate) return new URL(lastCandidate, document.baseURI).href;
  }

  const image = container.querySelector("img");
  return image ? image.src : "";
};

const heroCarousel = document.querySelector(".hero-carousel");
if (heroCarousel) {
  const slides = Array.from(heroCarousel.querySelectorAll(".hero-slide"));
  const previousButton = heroCarousel.querySelector(".hero-carousel-prev");
  const nextButton = heroCarousel.querySelector(".hero-carousel-next");
  const dotsWrapper = heroCarousel.querySelector(".hero-carousel-dots");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (slides.length && dotsWrapper) {
    let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    let autoplayId;
    let isPointerInside = false;
    let isFocusInside = false;
    let touchStartX = 0;
    let touchStartY = 0;

    if (activeIndex < 0) activeIndex = 0;

    const dots = slides.map((slide, index) => {
      slide.setAttribute("aria-hidden", String(index !== activeIndex));

      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", english ? `Show photo ${index + 1}` : `Afficher la photo ${index + 1}`);
      dot.addEventListener("click", () => {
        showSlide(index);
        restartAutoplay();
      });
      dotsWrapper.appendChild(dot);
      return dot;
    });

    const updateDots = () => {
      dots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
        dot.setAttribute("aria-pressed", String(isActive));
      });
    };

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === activeIndex;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
      });
      updateDots();
    }

    const nextSlide = () => showSlide(activeIndex + 1);
    const previousSlide = () => showSlide(activeIndex - 1);

    const stopAutoplay = () => {
      if (autoplayId) {
        window.clearInterval(autoplayId);
        autoplayId = undefined;
      }
    };

    const startAutoplay = () => {
      if (
        autoplayId ||
        reduceMotion.matches ||
        slides.length < 2 ||
        isPointerInside ||
        isFocusInside ||
        document.hidden
      ) return;
      autoplayId = window.setInterval(nextSlide, 5000);
    };

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (slides.length < 2) {
      [previousButton, nextButton, dotsWrapper].forEach((control) => {
        if (control) control.hidden = true;
      });
    } else if (previousButton && nextButton) {
      previousButton.addEventListener("click", () => {
        previousSlide();
        restartAutoplay();
      });
      nextButton.addEventListener("click", () => {
        nextSlide();
        restartAutoplay();
      });
    }

    heroCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        previousSlide();
        restartAutoplay();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        nextSlide();
        restartAutoplay();
      }
    });

    heroCarousel.addEventListener("mouseenter", () => {
      isPointerInside = true;
      stopAutoplay();
    });
    heroCarousel.addEventListener("mouseleave", () => {
      isPointerInside = false;
      startAutoplay();
    });
    heroCarousel.addEventListener("focusin", () => {
      isFocusInside = true;
      stopAutoplay();
    });
    heroCarousel.addEventListener("focusout", (event) => {
      isFocusInside = heroCarousel.contains(event.relatedTarget);
      startAutoplay();
    });
    heroCarousel.addEventListener("touchstart", (event) => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      stopAutoplay();
    }, { passive: true });
    heroCarousel.addEventListener("touchend", (event) => {
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) nextSlide();
        else previousSlide();
      }

      restartAutoplay();
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", restartAutoplay);
    } else {
      reduceMotion.addListener(restartAutoplay);
    }

    showSlide(activeIndex);
    startAutoplay();
  }
}

const galleryButtons = Array.from(document.querySelectorAll(".gallery-item"));
if (galleryButtons.length) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Photo agrandie");
  lightbox.setAttribute("aria-describedby", "lightbox-counter lightbox-caption");
  lightbox.setAttribute("aria-hidden", "true");

  const closeButton = document.createElement("button");
  closeButton.className = "lightbox-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", english ? "Close photo" : "Fermer la photo");
  closeButton.textContent = "\u00d7";

  const previousButton = document.createElement("button");
  previousButton.className = "lightbox-nav lightbox-prev";
  previousButton.type = "button";
  previousButton.setAttribute("aria-label", english ? "Show previous photo" : "Afficher la photo précédente");
  previousButton.textContent = "\u2039";

  const nextButton = document.createElement("button");
  nextButton.className = "lightbox-nav lightbox-next";
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", english ? "Show next photo" : "Afficher la photo suivante");
  nextButton.textContent = "\u203a";

  const frame = document.createElement("div");
  frame.className = "lightbox-frame";

  const lightboxImage = document.createElement("img");
  lightboxImage.alt = "";
  lightboxImage.decoding = "async";

  const counter = document.createElement("p");
  counter.id = "lightbox-counter";
  counter.className = "lightbox-counter";
  counter.setAttribute("aria-live", "polite");
  counter.setAttribute("aria-atomic", "true");

  const caption = document.createElement("p");
  caption.id = "lightbox-caption";
  caption.className = "lightbox-caption";

  const meta = document.createElement("div");
  meta.className = "lightbox-meta";
  meta.append(counter, caption);

  frame.append(lightboxImage, meta);
  lightbox.append(closeButton, previousButton, frame, nextButton);
  document.body.appendChild(lightbox);

  const images = galleryButtons.map((button) => {
    const image = button.querySelector("img");
    return {
      alt: image ? image.alt : "",
      button,
      src: largestSrcFromPicture(button)
    };
  });

  let activeLightboxTrigger;
  let activeIndex = 0;
  let activePointerId;
  let scrollPosition = 0;
  let swipeStartX = 0;
  let swipeStartY = 0;
  const preloadedLightboxUrls = new Set();

  const hasCaption = (text) => {
    const normalized = text.trim();
    return normalized && !/^(image|photo|photos?|galerie)$/i.test(normalized);
  };

  const lockLightboxScroll = () => {
    scrollPosition = window.scrollY || document.documentElement.scrollTop;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.classList.add("is-lightbox-open");
    body.style.position = "fixed";
    body.style.top = `-${scrollPosition}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
  };

  const unlockLightboxScroll = () => {
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    body.classList.remove("is-lightbox-open");
    body.style.removeProperty("position");
    body.style.removeProperty("top");
    body.style.removeProperty("left");
    body.style.removeProperty("right");
    body.style.removeProperty("width");
    body.style.removeProperty("padding-right");
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, scrollPosition);
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
  };

  const preloadLightboxImage = (src) => {
    if (!src || preloadedLightboxUrls.has(src)) return;
    preloadedLightboxUrls.add(src);
    preloadImage(src);
  };

  const preloadLightboxNeighbors = () => {
    if (images.length < 2) return;
    preloadLightboxImage(images[(activeIndex + 1) % images.length].src);
    preloadLightboxImage(images[(activeIndex - 1 + images.length) % images.length].src);
  };

  const updateLightbox = () => {
    const image = images[activeIndex];
    if (lightboxImage.src !== image.src) lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    counter.textContent = `${activeIndex + 1} / ${images.length}`;
    caption.textContent = hasCaption(image.alt) ? image.alt : "";
    caption.hidden = !caption.textContent;
    preloadLightboxNeighbors();
  };

  const openLightbox = (index, trigger) => {
    activeIndex = index;
    activeLightboxTrigger = trigger;
    updateLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lockLightboxScroll();

    const hasSeveralImages = images.length > 1;
    previousButton.hidden = !hasSeveralImages;
    nextButton.hidden = !hasSeveralImages;
    closeButton.focus();
  };

  const closeLightbox = ({ restoreFocus = true } = {}) => {
    if (!lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    caption.textContent = "";
    caption.hidden = true;
    unlockLightboxScroll();
    if (restoreFocus && activeLightboxTrigger) {
      try {
        activeLightboxTrigger.focus({ preventScroll: true });
      } catch (error) {
        activeLightboxTrigger.focus();
      }
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollPosition);
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    }
    activeLightboxTrigger = undefined;
  };

  const showLightboxImage = (index) => {
    activeIndex = (index + images.length) % images.length;
    updateLightbox();
  };

  galleryButtons.forEach((button, index) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      openLightbox(index, button);
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  previousButton.addEventListener("click", () => showLightboxImage(activeIndex - 1));
  nextButton.addEventListener("click", () => showLightboxImage(activeIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  const handleSwipe = (deltaX, deltaY) => {
    if (images.length < 2) return;
    if (Math.abs(deltaX) > 52 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      if (deltaX < 0) showLightboxImage(activeIndex + 1);
      else showLightboxImage(activeIndex - 1);
    }
  };

  if (window.PointerEvent) {
    lightbox.addEventListener("pointerdown", (event) => {
      if (!lightbox.classList.contains("is-open") || event.target.closest("button")) return;
      activePointerId = event.pointerId;
      swipeStartX = event.clientX;
      swipeStartY = event.clientY;
      try {
        if (lightbox.setPointerCapture) lightbox.setPointerCapture(activePointerId);
      } catch (error) {
        activePointerId = event.pointerId;
      }
    });

    lightbox.addEventListener("pointerup", (event) => {
      if (activePointerId !== event.pointerId) return;
      handleSwipe(event.clientX - swipeStartX, event.clientY - swipeStartY);
      try {
        if (lightbox.releasePointerCapture && lightbox.hasPointerCapture(activePointerId)) {
          lightbox.releasePointerCapture(activePointerId);
        }
      } catch (error) {
        activePointerId = undefined;
      }
      activePointerId = undefined;
    });

    lightbox.addEventListener("pointercancel", () => {
      activePointerId = undefined;
    });
  } else {
    lightbox.addEventListener("touchstart", (event) => {
      const touch = event.changedTouches[0];
      swipeStartX = touch.clientX;
      swipeStartY = touch.clientY;
    }, { passive: true });

    lightbox.addEventListener("touchend", (event) => {
      const touch = event.changedTouches[0];
      handleSwipe(touch.clientX - swipeStartX, touch.clientY - swipeStartY);
    }, { passive: true });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeLightbox();
      return;
    }

    if (event.key === "ArrowLeft" && images.length > 1) {
      event.preventDefault();
      showLightboxImage(activeIndex - 1);
      return;
    }

    if (event.key === "ArrowRight" && images.length > 1) {
      event.preventDefault();
      showLightboxImage(activeIndex + 1);
      return;
    }

    trapFocus(event, lightbox);
  });
}

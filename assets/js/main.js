/**
 * BidCraft Studio — Client-side Interactions
 * Handles:
 * 1. Dynamic footer copyright year
 * 2. Header scroll elevation state
 * 3. WCAG 1.4.13 Affiliate hover/focus/click popover with Escape dismissal
 * 4. Accessible mobile slide-over navigation drawer
 * 5. Blog category filtering with live count
 * 6. FAQ Expand All / Collapse All controls
 * 7. Contact form validation (Indian +91 phone check) with static-demo notice
 */
(function () {
  "use strict";

  /* 1. Dynamic Copyright Year */
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = currentYear;
  });

  /* 2. Sticky Header Elevation */
  const header = document.querySelector(".site-header");
  if (header) {
    const syncHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };
    syncHeaderState();
    window.addEventListener("scroll", syncHeaderState, { passive: true });
  }

  /* 3. WCAG 1.4.13 Affiliate Popover */
  const affiliateItem = document.querySelector("[data-affiliate-nav]");
  const affiliateBtn = document.querySelector("[data-affiliate-trigger]");

  if (affiliateItem && affiliateBtn) {
    const setAffiliateOpen = function (open) {
      affiliateItem.classList.toggle("is-open", open);
      affiliateBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        affiliateItem.classList.remove("is-dismissed");
      }
    };

    const dismissAffiliate = function () {
      affiliateItem.classList.add("is-dismissed");
      affiliateItem.classList.remove("is-open");
      affiliateBtn.setAttribute("aria-expanded", "false");
    };

    affiliateBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      const isCurrentlyOpen =
        affiliateItem.classList.contains("is-open") &&
        !affiliateItem.classList.contains("is-dismissed");
      if (isCurrentlyOpen) {
        dismissAffiliate();
      } else {
        setAffiliateOpen(true);
      }
    });

    affiliateItem.addEventListener("pointerenter", function () {
      affiliateItem.classList.remove("is-dismissed");
      affiliateBtn.setAttribute("aria-expanded", "true");
    });

    affiliateItem.addEventListener("pointerleave", function () {
      if (!affiliateItem.classList.contains("is-open")) {
        affiliateItem.classList.remove("is-dismissed");
        affiliateBtn.setAttribute("aria-expanded", "false");
      }
    });

    affiliateItem.addEventListener("focusin", function () {
      if (!affiliateItem.classList.contains("is-dismissed")) {
        affiliateBtn.setAttribute("aria-expanded", "true");
      }
    });

    affiliateItem.addEventListener("focusout", function (event) {
      if (!affiliateItem.contains(event.relatedTarget)) {
        affiliateItem.classList.remove("is-open");
        affiliateItem.classList.remove("is-dismissed");
        affiliateBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("click", function (event) {
      if (!affiliateItem.contains(event.target)) {
        affiliateItem.classList.remove("is-open");
        affiliateItem.classList.remove("is-dismissed");
        affiliateBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        dismissAffiliate();
      }
    });
  }

  /* 4. Accessible Mobile Slide-Over Drawer */
  const drawerToggle = document.querySelector("[data-drawer-open]");
  const drawerClose = document.querySelector("[data-drawer-close]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  const backdrop = document.querySelector("[data-drawer-backdrop]");
  let lastFocused = null;

  const setDrawerOpen = function (open) {
    if (!drawer || !backdrop || !drawerToggle) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    drawerToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("drawer-open", open);

    if (open) {
      lastFocused = document.activeElement;
      const closeBtn = drawer.querySelector("[data-drawer-close]");
      if (closeBtn) closeBtn.focus();
    } else if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  if (drawerToggle && drawer && backdrop) {
    drawerToggle.addEventListener("click", function () {
      setDrawerOpen(true);
    });
    if (drawerClose) {
      drawerClose.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }
    backdrop.addEventListener("click", function () {
      setDrawerOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });
  }

  /* Mobile Drawer Affiliate Disclosure Toggle */
  const mobileAffiliateBtn = document.querySelector("[data-mobile-affiliate-toggle]");
  const mobileAffiliateBox = document.querySelector("[data-mobile-affiliate-box]");
  if (mobileAffiliateBtn && mobileAffiliateBox) {
    mobileAffiliateBtn.addEventListener("click", function () {
      const expanded = mobileAffiliateBtn.getAttribute("aria-expanded") === "true";
      mobileAffiliateBtn.setAttribute("aria-expanded", String(!expanded));
      mobileAffiliateBox.hidden = expanded;
    });
  }

  /* 5. Blog Category Filter with Live Count */
  const filterButtons = document.querySelectorAll("[data-blog-filter]");
  const blogCards = document.querySelectorAll("[data-blog-category]");
  const blogCountEl = document.querySelector("[data-blog-count]");

  if (filterButtons.length > 0 && blogCards.length > 0) {
    const applyFilter = function (category) {
      let visibleCount = 0;
      blogCards.forEach(function (card) {
        const cardCat = card.getAttribute("data-blog-category");
        const matches = category === "all" || cardCat === category;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      filterButtons.forEach(function (btn) {
        btn.setAttribute(
          "aria-pressed",
          String(btn.getAttribute("data-blog-filter") === category)
        );
      });

      if (blogCountEl) {
        blogCountEl.textContent =
          "Showing " +
          visibleCount +
          (visibleCount === 1 ? " article" : " articles");
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-blog-filter") || "all");
      });
    });

    applyFilter("all");
  }

  /* 6. FAQ Expand All / Collapse All */
  const expandAllBtn = document.querySelector("[data-faq-expand]");
  const collapseAllBtn = document.querySelector("[data-faq-collapse]");
  const faqItems = document.querySelectorAll(".faq-item");

  if (expandAllBtn && faqItems.length > 0) {
    expandAllBtn.addEventListener("click", function () {
      faqItems.forEach(function (item) {
        item.open = true;
      });
    });
  }

  if (collapseAllBtn && faqItems.length > 0) {
    collapseAllBtn.addEventListener("click", function () {
      faqItems.forEach(function (item) {
        item.open = false;
      });
    });
  }

  /* 7. Client-Side Contact Form Validation (Static Demo Notice) */
  const contactForm = document.querySelector("#bidcraft-contact-form");
  if (contactForm) {
    const statusBox = document.querySelector("#form-status");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const indianPhonePattern = /^(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;

    const setFieldError = function (fieldId, message) {
      const input = document.getElementById(fieldId);
      const errorEl = document.getElementById(fieldId + "-error");
      if (!input || !errorEl) return;
      input.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", String(Boolean(message)));
      errorEl.textContent = message;
    };

    const validateField = function (fieldId) {
      const input = document.getElementById(fieldId);
      if (!input) return true;
      const val = input.value.trim();

      if (fieldId === "fullName") {
        if (val.length < 2) {
          setFieldError(fieldId, "Please enter your full name (at least 2 characters).");
          return false;
        }
      } else if (fieldId === "email") {
        if (!emailPattern.test(val)) {
          setFieldError(fieldId, "Please enter a valid work or personal email address.");
          return false;
        }
      } else if (fieldId === "phone") {
        const cleaned = val.replace(/[()]/g, "");
        if (!indianPhonePattern.test(cleaned)) {
          setFieldError(fieldId, "Enter a valid Indian mobile number (e.g., +91 98450 72319).");
          return false;
        }
      } else if (fieldId === "monthlySpend") {
        if (!val) {
          setFieldError(fieldId, "Please select your approximate monthly ad spend band.");
          return false;
        }
      } else if (fieldId === "service") {
        if (!val) {
          setFieldError(fieldId, "Please choose the primary paid media service you need.");
          return false;
        }
      } else if (fieldId === "message") {
        if (val.length < 20) {
          setFieldError(fieldId, "Share at least 20 characters about your current ad goals or challenges.");
          return false;
        }
      }

      setFieldError(fieldId, "");
      return true;
    };

    const fields = ["fullName", "email", "phone", "monthlySpend", "service", "message"];
    fields.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("blur", function () {
          validateField(id);
        });
        el.addEventListener("input", function () {
          if (el.classList.contains("is-invalid")) {
            validateField(id);
          }
        });
      }
    });

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      let allValid = true;
      let firstInvalid = null;

      fields.forEach(function (id) {
        const valid = validateField(id);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = document.getElementById(id);
        }
      });

      if (!allValid) {
        if (statusBox) statusBox.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameVal = document.getElementById("fullName").value.trim();
      const serviceEl = document.getElementById("service");
      const serviceText = serviceEl.options[serviceEl.selectedIndex].text;

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.innerHTML =
          "<strong>Inquiry validated (static demo preview)</strong><br>" +
          "Thank you, " +
          escapeHtml(nameVal) +
          ". Your details for <em>" +
          escapeHtml(serviceText) +
          "</em> passed client-side validation. Because this website runs as a static HTML/CSS/JS preview without a connected backend mail server, no message was transmitted automatically. To reach Siddharth Nair directly, email <a href=\"mailto:hello@bidcraftstudio.in\">hello@bidcraftstudio.in</a> or call <a href=\"tel:+919845072319\">+91 98450 72319</a>.";
        statusBox.focus();
      }

      contactForm.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();

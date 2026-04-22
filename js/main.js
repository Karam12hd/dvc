(function () {
  "use strict";

  var btnDownload = null;
  var btnCopy = null;
  var hint = null;
  var toast = null;
  var header = null;
  var spotlight = null;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2800);
  }

  function setHint(text) {
    if (hint) hint.textContent = text;
  }

  function applySiteConfig(cfg) {
    btnDownload = document.getElementById("btn-download");
    var lockedMsg = document.getElementById("download-locked-msg");
    var extraWrap = document.getElementById("extra-downloads-wrap");
    var staffWrap = document.getElementById("download-staff-wrap");
    var dm = (cfg && cfg.downloadMain) || {};

    if (btnDownload) {
      var labelEl = btnDownload.querySelector(".btn-label");
      if (labelEl && dm.label) labelEl.textContent = dm.label;

      if (dm.enabled !== false) {
        btnDownload.classList.remove("btn-disabled");
        btnDownload.removeAttribute("aria-disabled");
        if (dm.url) btnDownload.setAttribute("href", dm.url);
        if (dm.filename) btnDownload.setAttribute("download", dm.filename);
        else btnDownload.removeAttribute("download");
        if (lockedMsg) lockedMsg.hidden = true;
      } else {
        btnDownload.classList.add("btn-disabled");
        btnDownload.setAttribute("aria-disabled", "true");
        btnDownload.removeAttribute("href");
        btnDownload.removeAttribute("download");
        if (lockedMsg) lockedMsg.hidden = false;
      }
    }

    if (extraWrap) {
      var extras = ((cfg && cfg.extraLinks) || []).filter(function (l) {
        return l.enabled !== false && l.url && String(l.url).trim() !== "" && String(l.url).trim() !== "#";
      });
      if (!extras.length) {
        extraWrap.hidden = true;
        extraWrap.innerHTML = "";
      } else {
        extraWrap.hidden = false;
        extraWrap.innerHTML =
          '<p class="extra-downloads-title">روابط تحميل إضافية</p><div class="extra-downloads-list"></div>';
        var list = extraWrap.querySelector(".extra-downloads-list");
        for (var i = 0; i < extras.length; i++) {
          var li = extras[i];
          var a = document.createElement("a");
          a.className = "btn btn-ghost shine";
          a.href = li.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = li.label || "تحميل";
          list.appendChild(a);
        }
      }
    }

    if (staffWrap) {
      var staff = ((cfg && cfg.downloadStaff) || []).filter(function (s) {
        return s.canDownload && (s.name || s.discordUrl);
      });
      if (!staff.length) {
        staffWrap.hidden = true;
        staffWrap.innerHTML = "";
      } else {
        staffWrap.hidden = false;
        staffWrap.innerHTML =
          '<h3 class="download-staff-title">فريق التحميل</h3><div class="staff-grid"></div>';
        var grid = staffWrap.querySelector(".staff-grid");
        for (var j = 0; j < staff.length; j++) {
          var p = staff[j];
          var card = document.createElement("div");
          card.className = "staff-card";
          var av = document.createElement("div");
          av.className = "staff-card-avatar";
          if (p.avatarUrl && String(p.avatarUrl).trim()) {
            var im = document.createElement("img");
            im.src = p.avatarUrl.trim();
            im.alt = p.name || "";
            im.referrerPolicy = "no-referrer";
            im.onerror = function () {
              im.remove();
              av.textContent = (p.name || "?").slice(0, 2).toUpperCase();
            };
            av.appendChild(im);
          } else {
            av.textContent = (p.name || "?").slice(0, 2).toUpperCase();
          }
          var body = document.createElement("div");
          body.className = "staff-card-body";
          var h = document.createElement("h3");
          h.textContent = p.name || "—";
          body.appendChild(h);
          if (p.discordUrl && String(p.discordUrl).trim()) {
            var l = document.createElement("a");
            l.href = p.discordUrl.trim();
            l.target = "_blank";
            l.rel = "noopener noreferrer";
            l.textContent = "Discord →";
            body.appendChild(l);
          }
          card.appendChild(av);
          card.appendChild(body);
          grid.appendChild(card);
        }
      }
    }
  }

  function initReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length || prefersReducedMotion) {
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.add("is-visible");
      }
      return;
    }

    var stagger = 0;
    for (var j = 0; j < nodes.length; j++) {
      nodes[j].setAttribute("data-stagger", String(stagger % 9));
      stagger++;
    }

    var io = new IntersectionObserver(
      function (entries) {
        for (var k = 0; k < entries.length; k++) {
          if (entries[k].isIntersecting) {
            entries[k].target.classList.add("is-visible");
            io.unobserve(entries[k].target);
          }
        }
      },
      { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.1 }
    );

    for (var m = 0; m < nodes.length; m++) {
      io.observe(nodes[m]);
    }
  }

  function initParallax() {
    if (prefersReducedMotion) return;
    var orbs = document.querySelector(".bg-orbs");
    if (!orbs) return;

    var raf = null;
    var mx = 0;
    var my = 0;

    window.addEventListener(
      "mousemove",
      function (e) {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = null;
          orbs.style.transform =
            "translate3d(" + (mx * 10).toFixed(1) + "px," + (my * 8).toFixed(1) + "px,0)";
        });
      },
      { passive: true }
    );
  }

  function initSpotlight() {
    if (prefersReducedMotion || !spotlight) return;
    window.addEventListener(
      "mousemove",
      function (e) {
        spotlight.style.setProperty("--sx", e.clientX + "px");
        spotlight.style.setProperty("--sy", e.clientY + "px");
      },
      { passive: true }
    );
  }

  function initHeaderScroll() {
    if (!header) return;
    function tick() {
      header.classList.toggle("is-scrolled", window.scrollY > 28);
    }
    window.addEventListener("scroll", tick, { passive: true });
    tick();
  }

  var TILT_SEL =
    ".trust-card,.bento-card,.card,.lux-panel,.app-banner,.showcase-frame,.faq-item,.staff-card,.btn,.fab-download,.cta-inner,.nav a,.extra-downloads-list a";

  function initTiltHome() {
    if (prefersReducedMotion || !document.body.classList.contains("page-home")) return;
    document.body.classList.add("tilt-on");

    var last = null;
    var mq720 = window.matchMedia("(max-width: 720px)");

    function fabBase() {
      return mq720.matches ? "translateX(-50%) " : "";
    }

    function clearTilt(el) {
      if (!el) return;
      if (el.classList.contains("fab-download") && mq720.matches) {
        el.style.transform = "translateX(-50%)";
      } else {
        el.style.transform = "";
      }
    }

    function resolveTiltTarget(fromEl) {
      var raw = fromEl && fromEl.closest ? fromEl.closest(TILT_SEL) : null;
      if (!raw) return null;
      if (raw.closest("main") || raw.closest(".site-header") || raw.classList.contains("fab-download")) {
        return raw;
      }
      return null;
    }

    function onMove(e) {
      var t = resolveTiltTarget(e.target);
      if (!t) {
        if (last) clearTilt(last);
        last = null;
        return;
      }
      if (last && last !== t) clearTilt(last);
      last = t;

      var rect = t.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      var ry = (px * 13).toFixed(2);
      var rx = (-py * 11).toFixed(2);
      var lift = t.matches(".nav a, .btn, .fab-download") ? -3 : -6;
      var sc = t.matches(".nav a, .btn") ? 1.02 : 1.01;
      var fb = t.classList.contains("fab-download") ? fabBase() : "";
      var extra = t.classList.contains("showcase-frame") ? " translateZ(6px)" : "";
      t.style.transform =
        fb +
        "perspective(920px) rotateX(" +
        rx +
        "deg) rotateY(" +
        ry +
        "deg) translateY(" +
        lift +
        "px) scale3d(" +
        sc +
        "," +
        sc +
        ",1)" +
        extra;
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener(
      "pointerleave",
      function (e) {
        if (e.target === document.documentElement && last) {
          clearTilt(last);
          last = null;
        }
      },
      true
    );
  }

  function bindDownloadUi(cfg) {
    btnDownload = document.getElementById("btn-download");
    btnCopy = document.getElementById("btn-copy-link");
    hint = document.getElementById("download-hint");
    toast = document.getElementById("toast");

    if (btnDownload) {
      var href = btnDownload.getAttribute("href") || "";
      setHint(
        href
          ? "الرابط النسبي: " + href + " — افتح الموقع من مجلد المشروع ليعمل التحميل."
          : "التحميل الرئيسي معطّل من الإعدادات."
      );

      btnDownload.addEventListener("click", function (e) {
        if (btnDownload.classList.contains("btn-disabled")) {
          e.preventDefault();
          showToast("التحميل مغلق في إعدادات الموقع.");
          return;
        }
        var fn = (cfg && cfg.downloadMain && cfg.downloadMain.filename) || "DvcCleanerSetup.exe";
        showToast("جاري تحميل " + fn + "… إن لم يبدأ، انسخه يدوياً من مجلد Cleaner.");
      });
    }

    if (btnCopy && btnDownload) {
      btnCopy.addEventListener("click", function () {
        var href = btnDownload.getAttribute("href") || "";
        if (!href || btnDownload.classList.contains("btn-disabled")) {
          showToast("لا يوجد رابط نشط للنسخ.");
          return;
        }
        var url = "";
        try {
          url = new URL(href, window.location.href).href;
        } catch (e) {
          url =
            window.location.origin +
            window.location.pathname.replace(/index\.html$/i, "") +
            href;
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            function () {
              showToast("تم نسخ رابط التحميل.");
            },
            function () {
              showToast("تعذر النسخ — انسخ الرابط يدوياً من شريط العنوان.");
            }
          );
        } else {
          showToast("المتصفح لا يدعم النسخ التلقائي.");
        }
      });
    }
  }

  async function boot() {
    header = document.getElementById("site-header");
    spotlight = document.getElementById("spotlight");

    var cfg = {
      downloadMain: { enabled: true, url: "../DvcCleanerSetup.exe", label: "تحميل الأداة", filename: "" }
    };
    try {
      if (window.SiteConfig) cfg = await SiteConfig.getConfig();
    } catch (e) {}

    applySiteConfig(cfg);
    bindDownloadUi(cfg);

    initReveal();
    initParallax();
    initSpotlight();
    initHeaderScroll();
    initTiltHome();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

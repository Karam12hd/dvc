(function () {
  "use strict";

  function initials(name) {
    if (!name) return "?";
    var p = name.trim().split(/\s+/);
    if (p.length >= 2) return (p[0][0] + p[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  function renderFounder(f) {
    var wrap = document.createElement("article");
    wrap.className = "founder-card";

    var avOuter = document.createElement("div");
    avOuter.className = "founder-avatar-wrap";

    if (f.avatarUrl && f.avatarUrl.trim()) {
      var img = document.createElement("img");
      img.src = f.avatarUrl.trim();
      img.alt = f.name || "";
      img.referrerPolicy = "no-referrer";
      img.onerror = function () {
        img.remove();
        var fb = document.createElement("span");
        fb.className = "founder-initials";
        fb.textContent = initials(f.name);
        avOuter.appendChild(fb);
      };
      avOuter.appendChild(img);
    } else {
      var ini = document.createElement("span");
      ini.className = "founder-initials";
      ini.textContent = initials(f.name);
      avOuter.appendChild(ini);
    }

    var h = document.createElement("h2");
    h.className = "founder-name";
    h.textContent = f.name || "—";

    var a = document.createElement("a");
    a.className = "founder-discord";
    a.href = f.discordUrl && f.discordUrl.trim() ? f.discordUrl.trim() : "#";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Discord";

    wrap.appendChild(avOuter);
    wrap.appendChild(h);
    wrap.appendChild(a);
    return wrap;
  }

  async function boot() {
    var root = document.getElementById("founders-root");
    if (!root || !window.SiteConfig) return;

    var cfg = await SiteConfig.getConfig();
    root.innerHTML = "";
    var list = (cfg.founders || []).slice(0, 2);
    if (!list.length) {
      root.textContent = "لا يوجد مؤسسون في الإعدادات.";
      return;
    }
    for (var i = 0; i < list.length; i++) {
      root.appendChild(renderFounder(list[i]));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

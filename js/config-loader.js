/**
 * إعدادات الموقع: القراءة من localStorage أو من data/site-config.json
 * window.SiteConfig.getConfig() / saveConfig() / clearStorage()
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "dvc_site_config_v1";
  var JSON_PATH = "data/site-config.json";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function builtInDefault() {
    return {
      version: 1,
      downloadMain: {
        enabled: true,
        url: "../DvcCleanerSetup.exe",
        label: "تحميل الأداة",
        filename: "DvcCleanerSetup.exe"
      },
      extraLinks: [],
      founders: [
        {
          id: "f1",
          name: "iRfx",
          discordUrl: "https://discord.com/users/",
          avatarUrl: ""
        },
        {
          id: "f2",
          name: "iRex",
          discordUrl: "https://discord.com/users/",
          avatarUrl: ""
        }
      ],
      downloadStaff: []
    };
  }

  function normalize(cfg) {
    var d0 = builtInDefault().downloadMain;
    if (!cfg.downloadMain || typeof cfg.downloadMain !== "object") {
      cfg.downloadMain = Object.assign({}, d0);
    } else {
      cfg.downloadMain = Object.assign({}, d0, cfg.downloadMain);
    }
    if (!Array.isArray(cfg.extraLinks)) cfg.extraLinks = [];
    if (!Array.isArray(cfg.founders)) cfg.founders = [];
    if (cfg.founders.length > 2) cfg.founders = cfg.founders.slice(0, 2);
    if (!Array.isArray(cfg.downloadStaff)) cfg.downloadStaff = [];
    if ("adminPassword" in cfg) delete cfg.adminPassword;
    return cfg;
  }

  async function fetchJsonFile() {
    var urls = [JSON_PATH, "./" + JSON_PATH.replace(/^\.\//, "")];
    try {
      urls.push(new URL(JSON_PATH, window.location.href).href);
    } catch (e0) {}
    var lastErr = null;
    for (var u = 0; u < urls.length; u++) {
      try {
        var res = await fetch(urls[u], { cache: "no-store" });
        if (res && res.ok) return normalize(await res.json());
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("config fetch failed");
  }

  async function getConfig() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) {}
    try {
      return await fetchJsonFile();
    } catch (e2) {
      return builtInDefault();
    }
  }

  function saveConfig(cfg) {
    cfg = normalize(deepClone(cfg));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  }

  function clearStorage() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function newId(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  global.SiteConfig = {
    STORAGE_KEY: STORAGE_KEY,
    JSON_PATH: JSON_PATH,
    getConfig: getConfig,
    saveConfig: saveConfig,
    clearStorage: clearStorage,
    defaultConfig: builtInDefault,
    normalize: function (cfg) {
      return normalize(deepClone(cfg || {}));
    },
    newId: newId
  };
})(typeof window !== "undefined" ? window : this);

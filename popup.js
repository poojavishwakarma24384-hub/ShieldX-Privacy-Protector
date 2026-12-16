
"use strict";

const AD_DOMAINS = [
  "doubleclick.net",
  "googlesyndication.com",
  "googleadservices.com",
  "adservice.google.com",
  "adnxs.com",
  "advertising.com",
  "adform.net",
  "taboola.com",
  "outbrain.com",
  "popads.net",
  "popcash.net",
  "exoclick.com",
  "adsterra.com",
  "adskeeper.co.uk",
  "revcontent.com"
];

const TRACKER_DOMAINS = [
  "google-analytics.com",
  "googletagmanager.com",
  "analytics.google.com",
  "facebook.net",
  "connect.facebook.net",
  "hotjar.com",
  "segment.io",
  "segment.com",
  "mixpanel.com",
  "amplitude.com",
  "clarity.ms",
  "mouseflow.com",
  "quantserve.com",
  "scorecardresearch.com",
  "matomo.org"
];

const MAX_CUSTOM = 100;
const MAX_ACTIVITY = 40;
const RESOURCE_TYPES = [
  "script", "image", "xmlhttprequest",
  "sub_frame", "ping", "media", "font", "other"
];

const DEFAULTS = {
  enabled: true,
  adsEnabled: true,
  trackersEnabled: true,
  customDomains: [],
  activity: []
};

let state = { ...DEFAULTS };
let runtimeAvailable = false;
let toastTimer;

const $ = id => document.getElementById(id);

function defaults() {
  return JSON.parse(JSON.stringify(DEFAULTS));
}

function normalizeDomain(value) {
  let domain = String(value || "").trim().toLowerCase();

  if (!domain || domain.length > 253) return null;

  if (
    domain.includes("://") ||
    /[/:@?#\s]/.test(domain)
  ) return null;

  domain = domain.replace(/\.$/, "");

  const valid = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain);

  return valid ? domain : null;
}

function cleanDomains(items) {
  const output = [];
  const seen = new Set();

  for (const item of Array.isArray(items) ? items : []) {
    const domain = normalizeDomain(item);
    if (domain && !seen.has(domain)) {
      seen.add(domain);
      output.push(domain);
    }
    if (output.length >= MAX_CUSTOM) break;
  }
  return output;
}

async function loadState() {
  if (globalThis.chrome?.storage?.local) {
    try {
      const result = await chrome.storage.local.get("shieldXSettings");
      return {
        ...defaults(),
        ...(result.shieldXSettings || {})
      };
    } catch (error) {
      console.warn("Chrome storage read:", error);
    }
  }

  try {
    const saved = localStorage.getItem("shieldXSettings");
    return { ...defaults(), ...(saved ? JSON.parse(saved) : {}) };
  } catch {
    return defaults();
  }
}

async function persistState() {
  const data = {
    ...state,
    customDomains: [...state.customDomains],
    activity: [...state.activity]
  };

  if (globalThis.chrome?.storage?.local) {
    try {
      await chrome.storage.local.set({ shieldXSettings: data });
      return true;
    } catch (error) {
      console.warn("Chrome storage write:", error);
    }
  }

  try {
    localStorage.setItem("shieldXSettings", JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function addActivity(message) {
  state.activity.unshift({
    message,
    time: new Date().toISOString()
  });
  state.activity = state.activity.slice(0, MAX_ACTIVITY);
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function hasDNR() {
  return Boolean(
    globalThis.chrome?.declarativeNetRequest?.updateDynamicRules
  );
}

function managedRuleIds() {
  const ids = [1];
  for (let i = 0; i < AD_DOMAINS.length; i++) ids.push(10 + i);
  for (let i = 0; i < TRACKER_DOMAINS.length; i++) ids.push(100 + i);
  for (let i = 0; i < MAX_CUSTOM; i++) ids.push(1000 + i);
  return ids;
}

function makeRule(id, domain) {
  return {
    id,
    priority: 1,
    action: { type: "block" },
    condition: {
      urlFilter: "||" + domain + "^",
      resourceTypes: RESOURCE_TYPES
    }
  };
}

function buildRules() {
  const rules = [];
  if (!state.enabled) return rules;

  if (state.adsEnabled) {
    AD_DOMAINS.forEach((domain, i) =>
      rules.push(makeRule(10 + i, domain))
    );
  }

  if (state.trackersEnabled) {
    TRACKER_DOMAINS.forEach((domain, i) =>
      rules.push(makeRule(100 + i, domain))
    );
  }

  state.customDomains.forEach((domain, i) =>
    rules.push(makeRule(1000 + i, domain))
  );

  return rules;
}

async function applyRules() {
  if (!hasDNR()) {
    runtimeAvailable = false;
    return { ok: false, reason: "Browser extension API unavailable in Preview." };
  }

  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: managedRuleIds(),
      addRules: buildRules()
    });
    runtimeAvailable = true;
    return { ok: true, count: buildRules().length };
  } catch (error) {
    runtimeAvailable = false;
    return { ok: false, reason: error.message || "Rule update failed." };
  }
}

function renderDomains() {
  const container = $("domainList");
  container.replaceChildren();

  if (!state.customDomains.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No custom domains added.";
    container.appendChild(empty);
    return;
  }

  state.customDomains.forEach(domain => {
    const row = document.createElement("div");
    row.className = "domain-item";

    const name = document.createElement("span");
    name.textContent = domain;

    const remove = document.createElement("button");
    remove.className = "remove-btn";
    remove.textContent = "REMOVE";
    remove.type = "button";

    remove.addEventListener("click", async () => {
      state.customDomains = state.customDomains.filter(d => d !== domain);
      addActivity("Removed custom domain: " + domain);
      await saveAndRefresh();
      showToast("Domain removed");
    });

    row.append(name, remove);
    container.appendChild(row);
  });
}

function renderActivity() {
  const container = $("activityList");
  container.replaceChildren();

  if (!state.activity.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No recent configuration activity.";
    container.appendChild(empty);
    return;
  }

  state.activity.forEach(entry => {
    const row = document.createElement("div");
    row.className = "activity-item";

    const message = document.createElement("span");
    message.textContent = entry.message;

    const time = document.createElement("small");
    const date = new Date(entry.time);
    time.textContent = Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleString();

    row.append(message, time);
    container.appendChild(row);
  });
}

function updateUI() {
  const enabled = state.enabled;

  $("protectionTitle").textContent =
    enabled ? "Protection Enabled" : "Protection Disabled";

  $("protectionDescription").textContent =
    enabled
      ? "Your selected protection settings are enabled."
      : "ShieldX protection is switched off.";

  $("toggleProtection").textContent =
    enabled ? "Disable Protection" : "Enable Protection";

  $("statusDot").classList.toggle("active", enabled);
  $("statusDot").classList.toggle("inactive", !enabled);
  $("statusText").textContent = enabled ? "Protection ON" : "Protection OFF";

  $("adsToggle").checked = state.adsEnabled;
  $("trackersToggle").checked = state.trackersEnabled;

  $("adCount").textContent = AD_DOMAINS.length;
  $("trackerCount").textContent = TRACKER_DOMAINS.length;
  $("customCount").textContent = state.customDomains.length;

  $("runtimeNote").textContent = runtimeAvailable
    ? "Browser rules applied in extension runtime."
    : "Preview mode: actual browser blocking is unavailable.";

  renderDomains();
  renderActivity();
}

async function saveAndRefresh() {
  updateUI();
  const saved = await persistState();
  const result = await applyRules();

  if (!saved) {
    showToast("Could not save settings in this preview.");
  }

  if (result.ok) {
    $("runtimeNote").textContent = "Browser rules applied: " + result.count;
  } else {
    $("runtimeNote").textContent = "Preview / unavailable: " + result.reason;
  }
}

async function addDomain() {
  const input = $("domainInput");
  const domain = normalizeDomain(input.value);

  if (!domain) {
    showToast("Enter a valid domain, e.g. example.com");
    return;
  }

  if (AD_DOMAINS.includes(domain) || TRACKER_DOMAINS.includes(domain)) {
    showToast("Already included in a built-in category");
    return;
  }

  if (state.customDomains.includes(domain)) {
    showToast("Domain already exists");
    return;
  }

  if (state.customDomains.length >= MAX_CUSTOM) {
    showToast("Custom list limit reached");
    return;
  }

  state.customDomains.push(domain);
  addActivity("Added custom domain: " + domain);
  input.value = "";
  await saveAndRefresh();
  showToast("Domain added");
}

async function toggleProtection() {
  state.enabled = !state.enabled;
  addActivity(state.enabled ? "Protection enabled" : "Protection disabled");
  await saveAndRefresh();
  showToast(state.enabled ? "Protection enabled" : "Protection disabled");
}

async function changeCategory(key, enabled) {
  state[key] = enabled;
  addActivity(
    (key === "adsEnabled" ? "Ad blocking " : "Tracker blocking ") +
    (enabled ? "enabled" : "disabled")
  );
  await saveAndRefresh();
}

function exportData() {
  return {
    format: "ShieldX Settings",
    version: "4.0.1",
    exportedAt: new Date().toISOString(),
    settings: {
      enabled: state.enabled,
      adsEnabled: state.adsEnabled,
      trackersEnabled: state.trackersEnabled,
      customDomains: state.customDomains
    }
  };
}

function showExportPanel() {
  const json = JSON.stringify(exportData(), null, 2);
  $("exportText").value = json;
  $("exportPanel").hidden = false;
  $("exportPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast("Backup prepared. Choose Copy JSON or Try Download.");
}

function tryDownloadExport() {
  const json = $("exportText").value;
  if (!json) {
    showToast("Prepare the export first");
    return;
  }

  try {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "shieldx-settings.json";
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 2000);

    showToast("Download requested. Check your Downloads folder.");
  } catch (error) {
    showToast("Download unavailable. Use Copy JSON instead.");
  }
}

async function copyExport() {
  const text = $("exportText").value;
  if (!text) {
    showToast("Prepare the export first");
    return;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      $("exportText").focus();
      $("exportText").select();
      const copied = document.execCommand("copy");
      if (!copied) throw new Error("Copy not supported");
    }
    showToast("JSON copied. Paste it into a file.");
  } catch {
    $("exportText").focus();
    $("exportText").select();
    showToast("Text selected. Long-press and choose Copy.");
  }
}

async function importSettings(file) {
  try {
    if (file.size > 100000) throw new Error("File is too large");

    const parsed = JSON.parse(await file.text());
    const settings = parsed.settings || parsed;

    if (
      !settings ||
      typeof settings.enabled !== "boolean" ||
      typeof settings.adsEnabled !== "boolean" ||
      typeof settings.trackersEnabled !== "boolean" ||
      !Array.isArray(settings.customDomains)
    ) {
      throw new Error("Invalid ShieldX settings file");
    }

    state.enabled = settings.enabled;
    state.adsEnabled = settings.adsEnabled;
    state.trackersEnabled = settings.trackersEnabled;
    state.customDomains = cleanDomains(settings.customDomains);

    addActivity("Imported settings backup");
    await saveAndRefresh();
    showToast("Settings imported");
  } catch (error) {
    showToast(error.message || "Import failed");
  }
}

function attachEvents() {
  $("toggleProtection").addEventListener("click", toggleProtection);

  $("adsToggle").addEventListener("change", e =>
    changeCategory("adsEnabled", e.target.checked)
  );

  $("trackersToggle").addEventListener("change", e =>
    changeCategory("trackersEnabled", e.target.checked)
  );

  $("addDomain").addEventListener("click", addDomain);

  $("domainInput").addEventListener("keydown", e => {
    if (e.key === "Enter") addDomain();
  });

  $("clearActivity").addEventListener("click", async () => {
    state.activity = [];
    await saveAndRefresh();
    showToast("Activity cleared");
  });

  $("exportBtn").addEventListener("click", showExportPanel);
  $("copyExport").addEventListener("click", copyExport);
  $("downloadExport").addEventListener("click", tryDownloadExport);

  $("importBtn").addEventListener("click", () => $("importFile").click());

  $("importFile").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (file) await importSettings(file);
    e.target.value = "";
  });
}

async function initialize() {
  state = await loadState();
  state.customDomains = cleanDomains(state.customDomains);

  if (!Array.isArray(state.activity)) state.activity = [];
  state.activity = state.activity.slice(0, MAX_ACTIVITY);

  attachEvents();
  updateUI();

  const result = await applyRules();

  $("runtimeNote").textContent = result.ok
    ? "Browser rules applied: " + result.count
    : "Preview mode: " + result.reason;

  await persistState();
}

document.addEventListener("DOMContentLoaded", initialize);

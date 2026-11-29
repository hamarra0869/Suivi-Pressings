(() => {
  "use strict";

  const STORAGE_KEY = "vdi_pressing_deposits";
  const FEEDBACK_KEY = "vdi_pressing_feedback_prompted";
  const COUNTER_KEY = "vdi_pressing_ticket_counter";
  const SETTINGS_KEY = "dekrou_settings";
  const DEVICE_KEY = "dekrou_device_id";
  const LICENCE_KEY = "dekrou_licence";
  const CREATED_KEY = "dekrou_created_count";
  const BACKUP_DATE_KEY = "dekrou_last_backup";
  const BACKUP_CHANGES_KEY = "dekrou_changes_since_backup";
  const BACKUP_EVERY_DAYS = 7;
  const BACKUP_EVERY_CHANGES = 15;
  const FEEDBACK_AFTER = 3;
  const PHONE_PREFIX = "225";
  const APP_NAME = "DEKROU PRESSING";

  const FREE_DEPOSITS = 30;

  // Clé publique ECDSA P-256 (vérification des licences uniquement)
  const LICENCE_PUBLIC_KEY = {"kty":"EC","crv":"P-256","x":"OAeK5MPyvWiCSujyWAJojirhR4C8Fa1P8ElWBFv3D-k","y":"KHtUZZTWA3MwFx1k3xM1Dz_kZFAfFkJKqQSFgWabmSQ"};
  const LICENCE_PREFIX = "DEKROU-PRO|";

  const $ = (id) => document.getElementById(id);
  const el = {
    form: $("depositForm"),
    name: $("clientName"),
    phone: $("clientPhone"),
    items: $("itemsDescription"),
    total: $("totalAmount"),
    advance: $("advanceAmount"),
    pickup: $("pickupDate"),
    balance: $("balanceDisplay"),
    ticket: $("ticketNumberDisplay"),
    list: $("depositsContainer"),
    search: $("searchInput"),
    filterBar: $("filterBar"),
    viewHome: $("viewHome"),
    viewNew: $("viewNew"),
    statTodo: $("statTodo"),
    statReady: $("statReady"),
    statBalance: $("statBalance"),
    licenceBadge: $("licenceBadge"),
    modal: $("feedbackModal"),
    settingsModal: $("settingsModal"),
    settingsForm: $("settingsForm"),
    setName: $("setName"),
    setPhone: $("setPhone"),
    setAddress: $("setAddress"),
    settingsLicenceStatus: $("settingsLicenceStatus"),
    importFile: $("importFile"),
    headerName: $("headerPressingName"),
    licenceModal: $("licenceModal"),
    licenceStatus: $("licenceStatus"),
    licenceForm: $("licenceForm"),
    licenceInput: $("licenceKeyInput"),
    deviceIdDisplay: $("deviceIdDisplay"),
    trialBanner: $("trialBanner"),
    trialText: $("trialText"),
    backupBanner: $("backupBanner"),
    backupText: $("backupText"),
    banner: $("pwaBanner"),
    toast: $("toastNotification"),
    toastMsg: $("toastMessage"),
  };

  const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  const fmtMoney = (n) => fcfa.format(n) + " FCFA";

  let deposits = [];
  let currentTicket = "";
  let deferredPrompt = null;
  let toastTimer = null;
  let settings = {};
  let isPro = false;
  let currentView = "home";
  let currentFilter = "active";

  // Utilitaires
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

  const toISODate = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // AAAA-MM-JJ -> JJ/MM/AAAA
  const fmtDate = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  const amount = (input) => Math.max(0, Math.round(parseFloat(input.value) || 0));
  const digitsOnly = (s) => String(s).replace(/\D/g, "");

  // Numéros ivoiriens à 10 chiffres (+225 / 00225 acceptés)
  function normalizePhone(raw) {
    let d = digitsOnly(raw);
    if (d.startsWith("00" + PHONE_PREFIX)) d = d.slice(5);
    else if (d.length > 10 && d.startsWith(PHONE_PREFIX)) d = d.slice(3);
    return d.length === 10 ? PHONE_PREFIX + d : null;
  }

  const prettyPhone = (full) => {
    const local = String(full || "").replace(new RegExp("^" + PHONE_PREFIX), "");
    return local ? "+225 " + local.replace(/(\d{2})(?=\d)/g, "$1 ") : "";
  };

  function showToast(message, kind = "info") {
    el.toastMsg.textContent = message;
    el.toast.classList.toggle("bg-red-700", kind === "error");
    el.toast.classList.toggle("bg-slate-900", kind !== "error");
    el.toast.classList.remove("opacity-0", "pointer-events-none", "translate-y-4");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add("opacity-0", "pointer-events-none", "translate-y-4");
    }, 3500);
  }

  // Stockage
  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deposits));
      localStorage.setItem(BACKUP_CHANGES_KEY, String((parseInt(localStorage.getItem(BACKUP_CHANGES_KEY), 10) || 0) + 1));
      refreshBackupBanner();
      return true;
    } catch (e) {
      showToast("Stockage plein ou indisponible : données non sauvegardées.", "error");
      return false;
    }
  }

  function loadDeposits() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      deposits = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      deposits = [];
    }
  }

  // Réglages du pressing
  function loadSettings() {
    try {
      const v = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      settings = v && typeof v === "object" ? v : {};
    } catch (e) {
      settings = {};
    }
    el.headerName.textContent = settings.name || "Gestion des dépôts";
  }

  function openSettings() {
    el.setName.value = settings.name || "";
    el.setPhone.value = settings.phone || "";
    el.setAddress.value = settings.address || "";
    openModal(el.settingsModal);
  }

  function saveSettings(e) {
    e.preventDefault();
    const name = el.setName.value.trim();
    if (!name) {
      showToast("Indiquez le nom de votre pressing.", "error");
      el.setName.focus();
      return;
    }
    settings = { name, phone: el.setPhone.value.trim(), address: el.setAddress.value.trim() };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    loadSettings();
    closeModals();
    showToast("Réglages enregistrés.");
  }

  // Licence PRO
  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!/^DKX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(id || "")) {
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O/1/I ambigus
      const bytes = crypto.getRandomValues(new Uint8Array(8));
      const c = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
      id = `DKX-${c.slice(0, 4)}-${c.slice(4)}`;
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  function b64urlToBytes(s) {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
    return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  }

  async function verifyLicence(deviceId, key) {
    const m = /^PRO-([A-Za-z0-9_-]{86})$/.exec(String(key || "").replace(/\s+/g, ""));
    if (!m || !window.crypto || !crypto.subtle) return false;
    try {
      const pub = await crypto.subtle.importKey(
        "jwk", LICENCE_PUBLIC_KEY, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]
      );
      return await crypto.subtle.verify(
        { name: "ECDSA", hash: "SHA-256" }, pub, b64urlToBytes(m[1]),
        new TextEncoder().encode(LICENCE_PREFIX + deviceId)
      );
    } catch (e) {
      return false;
    }
  }

  const createdCount = () => parseInt(localStorage.getItem(CREATED_KEY), 10) || 0;
  const remainingFree = () => Math.max(0, FREE_DEPOSITS - createdCount());

  function refreshLicenceUI() {
    const left = remainingFree();
    // Bandeau d'essai : seulement quand il reste peu de dépôts gratuits (le badge en haut suffit avant)
    el.trialBanner.classList.toggle("hidden", isPro || left > 5);
    el.trialText.textContent = left > 0
      ? `Version d'essai : ${left} dépôt${left > 1 ? "s" : ""} gratuit${left > 1 ? "s" : ""} restant${left > 1 ? "s" : ""}`
      : "Essai terminé";
    el.licenceBadge.textContent = isPro ? "PRO" : left > 0 ? `Essai · ${left}` : "Essai terminé";
    el.licenceBadge.classList.toggle("bg-emerald-500", isPro);
    el.licenceBadge.classList.toggle("bg-white/15", !isPro);
    el.settingsLicenceStatus.textContent = isPro ? "PRO active" : `Essai, ${left} dépôt${left > 1 ? "s" : ""} restant${left > 1 ? "s" : ""}`;
    el.licenceStatus.textContent = isPro
      ? "Licence PRO active sur cet appareil : dépôts illimités."
      : `Version d'essai : ${left} dépôt(s) gratuit(s) restant(s). Envoyez l'identifiant ci-dessous pour recevoir votre clé.`;
    el.licenceForm.classList.toggle("hidden", isPro);
  }

  function openLicence() {
    el.deviceIdDisplay.textContent = getDeviceId();
    el.licenceInput.value = "";
    refreshLicenceUI();
    openModal(el.licenceModal);
  }

  function requestLicence() {
    const msg =
      `Bonjour, je souhaite activer la licence PRO de Dekrou Pressing.\n\n` +
      `Pressing : ${settings.name || "(non renseigné)"}\n` +
      (settings.phone ? `Téléphone : ${settings.phone}\n` : "") +
      (settings.address ? `Adresse : ${settings.address}\n` : "") +
      `Identifiant appareil : ${getDeviceId()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  async function activateLicence() {
    const key = el.licenceInput.value.replace(/\s+/g, "");
    if (await verifyLicence(getDeviceId(), key)) {
      localStorage.setItem(LICENCE_KEY, key);
      isPro = true;
      refreshLicenceUI();
      showToast("Licence PRO activée.");
      setTimeout(closeModals, 1200);
    } else {
      showToast("Clé invalide pour cet appareil.", "error");
    }
  }

  async function checkLicence() {
    isPro = await verifyLicence(getDeviceId(), localStorage.getItem(LICENCE_KEY));
    refreshLicenceUI();
  }

  // Sauvegarde / restauration
  function buildBackup() {
    return {
      app: "dekrou-pressing",
      version: 1,
      exportedAt: new Date().toISOString(),
      deposits,
      settings,
      deviceId: getDeviceId(),
      licence: localStorage.getItem(LICENCE_KEY) || "",
      ticketCounter: localStorage.getItem(COUNTER_KEY) || "",
      createdCount: createdCount(),
    };
  }

  function markBackedUp() {
    localStorage.setItem(BACKUP_DATE_KEY, new Date().toISOString());
    localStorage.setItem(BACKUP_CHANGES_KEY, "0");
    refreshBackupBanner();
  }

  // Partage natif sur mobile, téléchargement sinon
  async function exportData() {
    const json = JSON.stringify(buildBackup(), null, 2);
    const base = `sauvegarde-${(settings.name || "pressing").replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}-${toISODate(new Date())}`;

    if (navigator.canShare) {
      const candidates = [
        new File([json], base + ".json", { type: "application/json" }),
        new File([json], base + ".txt", { type: "text/plain" }),
      ];
      const file = candidates.find((f) => navigator.canShare({ files: [f] }));
      if (file) {
        try {
          await navigator.share({
            files: [file],
            title: "Sauvegarde pressing",
            text: "Sauvegarde de mes fiches (à garder, ne pas supprimer).",
          });
          markBackedUp();
          showToast("Sauvegarde envoyée.");
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return; // partage annulé
        }
      }
    }

    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    a.download = base + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    markBackedUp();
    showToast("Sauvegarde téléchargée.");
  }

  function refreshBackupBanner() {
    if (!el.backupBanner) return;
    const last = localStorage.getItem(BACKUP_DATE_KEY);
    const changes = parseInt(localStorage.getItem(BACKUP_CHANGES_KEY), 10) || 0;
    const days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 86400000) : null;
    const due = deposits.length > 0 && (
      changes >= BACKUP_EVERY_CHANGES ||
      (days === null ? changes >= 3 : days >= BACKUP_EVERY_DAYS && changes > 0)
    );
    el.backupBanner.classList.toggle("hidden", !due);
    if (due) {
      el.backupText.textContent = days === null
        ? "Aucune sauvegarde : si vous perdez ce téléphone, vous perdez vos fiches."
        : `Dernière sauvegarde il y a ${days} jour${days > 1 ? "s" : ""} (${changes} modification${changes > 1 ? "s" : ""} depuis).`;
    }
  }

  const isValidDeposit = (d) =>
    d && typeof d === "object" && typeof d.id === "string" && typeof d.name === "string" &&
    typeof d.items === "string" && Number.isFinite(d.total) && Number.isFinite(d.balance);

  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { data = null; }
      if (!data || data.app !== "dekrou-pressing" || !Array.isArray(data.deposits)) {
        showToast("Fichier de sauvegarde invalide.", "error");
        return;
      }
      const clean = data.deposits.filter(isValidDeposit).map((d) => ({
        id: d.id, ticket: String(d.ticket || ""), name: d.name, phone: String(d.phone || "").replace(/\D/g, ""),
        items: d.items, total: Math.max(0, d.total), advance: Math.max(0, Number(d.advance) || 0),
        balance: Math.max(0, d.balance), pickupDate: String(d.pickupDate || ""), createdAt: String(d.createdAt || ""),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(d.readyAt || "") ? { readyAt: d.readyAt } : {}),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(d.pickedAt || "") ? { pickedAt: d.pickedAt } : {}),
      }));
      if (!confirm(`Restaurer ${clean.length} fiche(s) ? Les fiches actuelles de ce téléphone seront remplacées.`)) return;

      deposits = clean;
      persist();
      if (data.settings && typeof data.settings === "object") {
        const st = data.settings;
        settings = { name: String(st.name || ""), phone: String(st.phone || ""), address: String(st.address || "") };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      }
      if (/^DKX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(data.deviceId || "")) localStorage.setItem(DEVICE_KEY, data.deviceId);
      if (data.licence) localStorage.setItem(LICENCE_KEY, String(data.licence));
      if (/^\d+$/.test(data.ticketCounter || "")) localStorage.setItem(COUNTER_KEY, data.ticketCounter);
      const restoredCount = Math.max(createdCount(), parseInt(data.createdCount, 10) || 0, clean.length);
      localStorage.setItem(CREATED_KEY, String(restoredCount));

      markBackedUp();
      loadSettings();
      await checkLicence();
      refreshTicket();
      renderDeposits();
      closeModals();
      showToast(`${clean.length} fiche(s) restaurée(s).`);
    };
    reader.readAsText(file);
    el.importFile.value = "";
  }

  // Ticket séquentiel
  function peekNextTicket() {
    let n = parseInt(localStorage.getItem(COUNTER_KEY), 10);
    if (!Number.isFinite(n)) {
      n = deposits.reduce((max, d) => {
        const v = parseInt(String(d.ticket || "").replace(/\D/g, ""), 10);
        return Number.isFinite(v) && v > max ? v : max;
      }, 1000);
    }
    return n + 1;
  }

  function refreshTicket() {
    currentTicket = `TICK-${peekNextTicket()}`;
    el.ticket.textContent = currentTicket;
  }

  function commitTicket() {
    localStorage.setItem(COUNTER_KEY, currentTicket.replace(/\D/g, ""));
  }

  // Navigation entre l'accueil et la saisie
  function showView(name) {
    currentView = name;
    el.viewHome.classList.toggle("hidden", name !== "home");
    el.viewNew.classList.toggle("hidden", name !== "new");
    window.scrollTo(0, 0);
  }

  function openNew() {
    if (currentView === "new") return;
    closeModals();
    showView("new");
    history.pushState({ v: "new" }, "");
    refreshTicket();
    syncPickupChips();
    calculateBalance();
  }

  function showHome() {
    showView("home");
    renderDeposits();
  }

  // Retour : ferme la saisie (bouton de l'application ou bouton retour du téléphone)
  function goBack() {
    showHome();
    if (history.state && history.state.v === "new") history.back();
  }

  window.addEventListener("popstate", () => {
    if (currentView === "new") showHome();
  });

  // Formulaire
  function setDefaultPickupDate() {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    el.pickup.value = toISODate(d);
    el.pickup.min = toISODate(new Date());
    syncPickupChips();
  }

  // Raccourcis de date : Demain, +2, +3, +7 jours
  function setPickupIn(days) {
    const d = new Date();
    d.setDate(d.getDate() + Number(days));
    el.pickup.value = toISODate(d);
    syncPickupChips();
  }

  function syncPickupChips() {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const picked = el.pickup.value ? new Date(el.pickup.value + "T00:00:00") : null;
    const diff = picked ? Math.round((picked - start) / 86400000) : -1;
    document.querySelectorAll('[data-action="pickup-in"]').forEach((b) => {
      b.classList.toggle("chip-filter-on", Number(b.dataset.id) === diff);
    });
  }

  function calculateBalance() {
    const total = amount(el.total);
    const advance = amount(el.advance);
    el.balance.textContent = fmtMoney(Math.max(0, total - advance));
    el.advance.classList.toggle("border-red-600", advance > total && total > 0);
  }

  function resetForm() {
    el.form.reset();
    el.balance.textContent = fmtMoney(0);
    el.advance.classList.remove("border-red-600");
    setDefaultPickupDate();
    refreshTicket();
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!settings.name) {
      showToast("Indiquez d'abord le nom de votre pressing.", "error");
      openSettings();
      return;
    }
    if (!isPro && remainingFree() <= 0) {
      openLicence();
      return;
    }

    const name = el.name.value.trim();
    const items = el.items.value.trim();
    const total = amount(el.total);
    const advance = amount(el.advance);
    const pickupDate = el.pickup.value;
    const phone = normalizePhone(el.phone.value);

    if (!name || !items || total <= 0) {
      showToast("Veuillez remplir le nom, les articles et le montant.", "error");
      (!name ? el.name : !items ? el.items : el.total).focus();
      return;
    }
    if (!phone) {
      showToast("Numéro WhatsApp invalide (10 chiffres attendus).", "error");
      el.phone.focus();
      return;
    }
    if (advance > total) {
      showToast("L'avance ne peut pas dépasser le montant total.", "error");
      el.advance.focus();
      return;
    }

    const deposit = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ticket: currentTicket,
      name,
      phone,
      items,
      total,
      advance,
      balance: total - advance,
      pickupDate,
      createdAt: new Date().toLocaleDateString("fr-FR"),
    };

    deposits.unshift(deposit);
    if (!persist()) {
      deposits.shift();
      return;
    }
    commitTicket();
    localStorage.setItem(CREATED_KEY, String(createdCount() + 1));
    refreshLicenceUI();

    sendWhatsAppReceipt(deposit);
    resetForm();
    goBack();
    showToast("Dépôt enregistré.");

    if (deposits.length >= FEEDBACK_AFTER && !localStorage.getItem(FEEDBACK_KEY)) {
      localStorage.setItem(FEEDBACK_KEY, "true");
      setTimeout(() => openModal(el.modal), 800);
    }
  }

  // WhatsApp
  function sendWhatsAppReceipt(dep) {
    const shop = settings.name || APP_NAME;
    const lines = [
      `*${shop}*`,
      `Reçu de dépôt ${dep.ticket}`,
      ``,
      `Client : ${dep.name}`,
      `Articles : ${dep.items}`,
      ``,
      `Total : ${fmtMoney(dep.total)}`,
      `Avance : ${fmtMoney(dep.advance)}`,
      `*Reste à payer : ${fmtMoney(dep.balance)}*`,
      ``,
      `Retrait prévu le ${fmtDate(dep.pickupDate)}`,
      [settings.address, settings.phone].filter(Boolean).join(" · "),
      ``,
      `Merci de présenter ce reçu au retrait.`,
      `_Vos coordonnées servent uniquement au suivi de ce dépôt (loi n° 2013-450)._`,
      `_Reçu Dekrou Pressing_`,
    ];
    const msg = lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");

    const phone = digitsOnly(dep.phone);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function sendReadyMessage(id) {
    const dep = findDeposit(id);
    if (!dep) return;
    const first = !dep.readyAt;
    const shop = settings.name || APP_NAME;
    const lines = [
      `Bonjour ${dep.name},`,
      ``,
      first
        ? `Votre linge est prêt chez *${shop}*.`
        : `Votre linge vous attend chez *${shop}* depuis le ${fmtDate(dep.readyAt)}.`,
      ``,
      `Ticket : ${dep.ticket}`,
      `Articles : ${dep.items}`,
      dep.balance > 0 ? `*Reste à payer au retrait : ${fmtMoney(dep.balance)}*` : `Déjà réglé, rien à payer.`,
      ``,
      [settings.address, settings.phone].filter(Boolean).join(" · "),
      `Merci de présenter votre ticket au retrait.`,
    ];
    const msg = lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");

    window.open(`https://wa.me/${digitsOnly(dep.phone)}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    if (first) {
      dep.readyAt = toISODate(new Date());
      persist();
      renderDeposits();
    }
    showToast(first ? "Client prévenu : linge prêt." : "Rappel envoyé.");
  }

  // Liste
  const stateOf = (d) => (d.pickedAt ? "picked" : d.readyAt ? "ready" : "todo");
  const isLate = (d, today) => !d.pickedAt && !!d.pickupDate && d.pickupDate < today;

  const initialsOf = (name) =>
    String(name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase() || "?";

  function depositCard(dep, today) {
    const st = stateOf(dep);
    const paid = dep.balance === 0;
    const late = isLate(dep, today);
    const id = escapeHtml(dep.id);

    const statePill =
      st === "picked" ? `<span class="pill-picked">Remis le ${fmtDate(dep.pickedAt).slice(0, 5)}</span>`
      : st === "ready" ? `<span class="pill-ready">Prêt le ${fmtDate(dep.readyAt).slice(0, 5)}</span>`
      : `<span class="pill-todo">À traiter</span>`;
    const latePill = late ? `<span class="pill-late">En retard</span>` : "";

    const btn = (action, label, cls) => `<button type="button" data-action="${action}" data-id="${id}" class="${cls}">${label}</button>`;

    let primary = "";
    if (st === "todo") primary = btn("ready", "Linge prêt : prévenir le client", "btn-whatsapp w-full");
    else if (st === "ready") primary = paid
      ? btn("pickup", "Remis au client", "btn-primary w-full")
      : btn("settle", `Encaisser ${fmtMoney(dep.balance)}`, "btn-primary w-full");

    const secondary = [
      st === "ready" ? btn("ready", "Relancer", "btn-secondary btn-sm") : "",
      !paid && st !== "ready" ? btn("settle", "Encaisser", "btn-secondary btn-sm") : "",
      st === "ready" && !paid ? btn("pickup", "Remis", "btn-secondary btn-sm") : "",
      btn("resend", "Reçu", "btn-secondary btn-sm"),
      btn("delete", "Supprimer", "btn-danger btn-sm ml-auto"),
    ].join("");

    return `
      <article class="card p-4">
        <div class="flex items-start gap-3">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[15px] font-bold text-blue-800" aria-hidden="true">${escapeHtml(initialsOf(dep.name))}</span>
          <div class="min-w-0 flex-1">
            <h4 class="break-words text-base font-bold leading-snug">${escapeHtml(dep.name)}</h4>
            <p class="font-mono text-[12px] text-slate-500">${escapeHtml(dep.ticket)}</p>
            ${dep.phone ? `<p class="text-[13px] tabular-nums text-slate-500">${escapeHtml(prettyPhone(dep.phone))}</p>` : ""}
          </div>
          <div class="shrink-0 text-right">
            <span class="block text-[12px] text-slate-500">${paid ? "Payé" : "Reste"}</span>
            <span class="text-base font-bold tabular-nums ${paid ? "text-emerald-700" : "text-slate-900"}">${paid ? fmtMoney(dep.total) : fmtMoney(dep.balance)}</span>
          </div>
        </div>

        <p class="mt-3 line-clamp-2 whitespace-pre-line break-words text-[14px] text-slate-700">${escapeHtml(dep.items)}</p>

        <div class="mt-3 flex flex-wrap items-center gap-2">
          ${statePill}${latePill}
          <span class="text-[13px] ${late ? "font-medium text-red-700" : "text-slate-500"}">Retrait ${fmtDate(dep.pickupDate)}</span>
        </div>

        ${primary ? `<div class="mt-3">${primary}</div>` : ""}
        <div class="mt-2 flex flex-wrap items-center gap-2">${secondary}</div>
      </article>`;
  }

  function matchesFilter(d, filter, today) {
    switch (filter) {
      case "ready": return stateOf(d) === "ready";
      case "late": return isLate(d, today);
      case "unpaid": return d.balance > 0;
      case "picked": return stateOf(d) === "picked";
      default: return stateOf(d) !== "picked";
    }
  }

  const EMPTY_TEXT = {
    active: "Aucun dépôt en cours.",
    ready: "Aucun linge prêt en attente de retrait.",
    late: "Aucun retrait en retard.",
    unpaid: "Rien à encaisser.",
    picked: "Aucun dépôt remis pour l'instant.",
  };

  function renderDeposits() {
    const today = toISODate(new Date());
    const q = el.search.value.trim().toLowerCase();
    const qDigits = digitsOnly(q);

    // Une recherche porte sur tous les dépôts, quel que soit le filtre
    const visible = q
      ? deposits.filter((d) =>
          `${d.ticket} ${d.name} ${d.items}`.toLowerCase().includes(q) ||
          (qDigits.length >= 2 && String(d.phone || "").includes(qDigits)))
      : deposits.filter((d) => matchesFilter(d, currentFilter, today));

    el.statTodo.textContent = deposits.filter((d) => stateOf(d) === "todo").length;
    el.statReady.textContent = deposits.filter((d) => stateOf(d) === "ready").length;
    el.statBalance.textContent = fcfa.format(deposits.reduce((s, d) => s + (d.balance || 0), 0));

    el.filterBar.querySelectorAll("[data-id]").forEach((b) => {
      b.classList.toggle("chip-filter-on", !q && b.dataset.id === currentFilter);
    });

    if (visible.length) {
      el.list.innerHTML = visible.map((d) => depositCard(d, today)).join("");
    } else if (!deposits.length) {
      el.list.innerHTML = `
        <div class="card px-6 py-10 text-center">
          <p class="text-base font-bold">Aucun dépôt pour l'instant</p>
          <p class="mx-auto mt-1 max-w-xs text-sm text-slate-500">Enregistrez le premier dépôt : le client reçoit son reçu sur WhatsApp.</p>
          <button type="button" data-action="new" class="btn-primary mt-5">Nouveau dépôt</button>
        </div>`;
    } else {
      el.list.innerHTML = `<div class="py-10 text-center text-sm text-slate-500">${q ? "Aucun résultat." : EMPTY_TEXT[currentFilter]}</div>`;
    }
  }

  function findDeposit(id) {
    return deposits.find((d) => d.id === id);
  }

  function settleDeposit(id) {
    const dep = findDeposit(id);
    if (!dep || !confirm(`Encaisser ${fmtMoney(dep.balance)} de ${dep.name} ?`)) return;
    dep.advance = dep.total;
    dep.balance = 0;
    persist();
    renderDeposits();
    showToast("Paiement enregistré.");
  }

  function markPicked(id) {
    const dep = findDeposit(id);
    if (!dep) return;
    if (dep.balance > 0 && !confirm(`Il reste ${fmtMoney(dep.balance)} à payer. Marquer comme remis quand même ?`)) return;
    dep.pickedAt = toISODate(new Date());
    persist();
    renderDeposits();
    showToast("Dépôt remis au client.");
  }

  function deleteDeposit(id) {
    const dep = findDeposit(id);
    if (!dep || !confirm(`Supprimer la fiche ${dep.ticket} (${dep.name}) ?`)) return;
    deposits = deposits.filter((d) => d.id !== id);
    persist();
    renderDeposits();
    showToast("Fiche supprimée.");
  }

  // Modale retours
  function openModal(m) {
    closeModals();
    m.classList.remove("hidden");
  }
  function closeModals() {
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  }

  function sendFeedbackWhatsApp() {
    const msg = `Bonjour, voici mon avis sur l'application Dekrou Pressing :\n\n`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    closeModals();
  }

  // PWA
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el.banner.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => el.banner.classList.add("hidden"));

  async function installPWA() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    el.banner.classList.add("hidden");
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  // Événements
  const actions = {
    "install": installPWA,
    "open-feedback": () => openModal(el.modal),
    "close-modal": closeModals,
    "open-settings": openSettings,
    "open-licence": openLicence,
    "request-licence": requestLicence,
    "activate-licence": activateLicence,
    "export": exportData,
    "import": () => el.importFile.click(),
    "send-feedback": sendFeedbackWhatsApp,
    "resend": (id) => { const d = findDeposit(id); if (d) sendWhatsAppReceipt(d); },
    "settle": settleDeposit,
    "ready": sendReadyMessage,
    "pickup": markPicked,
    "delete": deleteDeposit,
    "new": openNew,
    "back": goBack,
    "go-home": () => { if (currentView !== "home") goBack(); else window.scrollTo({ top: 0, behavior: "smooth" }); },
    "filter": (f) => { el.search.value = ""; currentFilter = f; renderDeposits(); },
    "pickup-in": setPickupIn,
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (btn && actions[btn.dataset.action]) actions[btn.dataset.action](btn.dataset.id);
    else if (e.target.classList.contains("modal")) closeModals();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
  });

  el.form.addEventListener("submit", handleSubmit);
  el.settingsForm.addEventListener("submit", saveSettings);
  el.importFile.addEventListener("change", () => importData(el.importFile.files[0]));
  el.total.addEventListener("input", calculateBalance);
  el.advance.addEventListener("input", calculateBalance);
  el.search.addEventListener("input", renderDeposits);
  el.pickup.addEventListener("input", syncPickupChips);

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) { loadDeposits(); renderDeposits(); }
    if (e.key === COUNTER_KEY) refreshTicket();
    if (e.key === SETTINGS_KEY) loadSettings();
    if (e.key === LICENCE_KEY || e.key === CREATED_KEY) checkLicence();
  });

  // Démarrage
  loadSettings();
  loadDeposits();
  if (localStorage.getItem(CREATED_KEY) === null) localStorage.setItem(CREATED_KEY, String(deposits.length));
  renderDeposits();
  checkLicence();
  refreshBackupBanner();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (!settings.name) setTimeout(openSettings, 400);
  refreshTicket();
  setDefaultPickupDate();
  registerServiceWorker();
})();

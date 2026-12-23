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
  const DRAFT_KEY = "dekrou_draft";
  const SNAP_KEY = "dekrou_snapshots";
  const DAMAGED_PREFIX = "dekrou_damaged_";
  const LOCK_KEY = "dekrou_lock";
  const LOCK_FAILS_KEY = "dekrou_lock_fails";
  const BACKUP_KEY_KEY = "dekrou_backup_key";
  const LOCK_AFTER_MS = 5 * 60 * 1000;
  const LOCK_ITERATIONS = 150000;
  const BACKUP_ITERATIONS = 310000;
  const EVENING_HOUR = 17;
  const DRAFT_MAX_AGE_MS = 12 * 3600 * 1000;

  // Tarifs d'exemple (à régler par chaque pressing dans Réglages)
  const DEFAULT_CATALOG = [
    ["Chemise", 500], ["Pantalon", 600], ["T-shirt", 400], ["Polo", 500],
    ["Robe", 1000], ["Jupe", 600], ["Veste", 1500], ["Costume", 2500],
    ["Boubou", 1500], ["Drap", 1000], ["Couverture", 2000], ["Rideau", 1500],
  ].map(([name, price]) => ({ name, price }));
  const PHONE_PREFIX = "225";
  const APP_NAME = "DEKROU PRESSING";
  // Numéro WhatsApp qui reçoit les demandes de licence et les avis (ex. "2250700000000").
  // Vide : WhatsApp demande à l'utilisateur de choisir un contact.
  const SUPPORT_WHATSAPP = "";
  const IOS_HELP_KEY = "dekrou_ios_help_seen";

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
    catalogGrid: $("catalogGrid"),
    catalogHint: $("catalogHint"),
    customRow: $("customRow"),
    customName: $("customName"),
    customPrice: $("customPrice"),
    cartRecap: $("cartRecap"),
    cartClear: $("cartClear"),
    clientNames: $("clientNames"),
    setCatalog: $("setCatalog"),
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
    backupTitle: $("backupTitle"),
    backupBtn: $("backupBtn"),
    restoreModal: $("restoreModal"),
    restoreInfo: $("restoreInfo"),
    restoreMergeBtn: $("restoreMergeBtn"),
    restoreMergeHelp: $("restoreMergeHelp"),
    restoreReplaceBox: $("restoreReplaceBox"),
    undoRestoreBtn: $("undoRestoreBtn"),
    damagedModal: $("damagedModal"),
    viewLock: $("viewLock"),
    lockForm: $("lockForm"),
    lockLabel: $("lockLabel"),
    lockInput: $("lockInput"),
    lockError: $("lockError"),
    lockBtn: $("lockBtn"),
    lockForgot: $("lockForgot"),
    lockHelp: $("lockHelp"),
    pinModal: $("pinModal"),
    pinForm: $("pinForm"),
    pinCurrentBox: $("pinCurrentBox"),
    pinCurrent: $("pinCurrent"),
    pinNew: $("pinNew"),
    pinRepeat: $("pinRepeat"),
    pinOffBtn: $("pinOffBtn"),
    pinRecoveryBox: $("pinRecoveryBox"),
    pinRecovery: $("pinRecovery"),
    pinStatus: $("pinStatus"),
    backupPassStatus: $("backupPassStatus"),
    backupPassModal: $("backupPassModal"),
    backupPassForm: $("backupPassForm"),
    backupPassNew: $("backupPassNew"),
    backupPassRepeat: $("backupPassRepeat"),
    openBackupModal: $("openBackupModal"),
    openBackupForm: $("openBackupForm"),
    openBackupPass: $("openBackupPass"),
    formTitle: $("formTitle"),
    submitBtn: $("submitBtn"),
    editSteps: $("editSteps"),
    editStepsList: $("editStepsList"),
    bannerText: $("pwaBannerText"),
    bannerBtn: $("pwaBannerBtn"),
    damagedBtn: $("damagedBtn"),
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
  let cart = [];            // [{ name, price, qty }]
  let totalManual = false;  // true si le total a été modifié à la main
  let autoPhone = "";       // numéro rempli automatiquement (pas tapé par l'utilisateur)
  let editingId = null;     // fiche en cours de modification (null : nouveau dépôt)
  let editingText = null;   // texte d'origine d'une ancienne fiche sans articles détaillés
  let locked = false;       // true tant que le code secret n'est pas tapé
  let pendingModal = null;  // fenêtre à montrer après le code secret
  let storageLocked = false; // true si des fiches illisibles n'ont pas pu être mises de côté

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

  function hideToast() {
    clearTimeout(toastTimer);
    el.toast.classList.add("opacity-0", "pointer-events-none", "translate-y-4");
  }

  // Stockage
  const trySet = (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  };

  function persist() {
    if (storageLocked) {
      showToast("Récupérez d'abord vos anciennes fiches (Réglages) : rien n'a été enregistré.", "error");
      return false;
    }
    if (!trySet(STORAGE_KEY, JSON.stringify(deposits))) {
      showToast("Téléphone plein : rien n'a été enregistré.", "error");
      return false;
    }
    trySet(BACKUP_CHANGES_KEY, String((parseInt(localStorage.getItem(BACKUP_CHANGES_KEY), 10) || 0) + 1));
    refreshBackupBanner();
    return true;
  }

  // Modifie les fiches et les enregistre ; si l'enregistrement échoue, tout revient comme avant
  function change(fn) {
    const before = JSON.stringify(deposits);
    fn();
    const ok = persist();
    if (!ok) deposits = JSON.parse(before);
    renderDeposits();
    return ok;
  }

  function loadDeposits() {
    const raw = localStorage.getItem(STORAGE_KEY) || "[]";
    let list = null;
    try { list = JSON.parse(raw); } catch (e) { /* illisible : traité ci-dessous */ }
    deposits = (Array.isArray(list) ? list : [])
      .filter((d) => d && typeof d === "object" && typeof d.id === "string" && typeof d.name === "string");
    if (Array.isArray(list) && deposits.length === list.length) return;
    // Données abîmées : on garde l'original de côté avant toute nouvelle écriture
    if (trySet(DAMAGED_PREFIX + Date.now(), raw)) trySet(STORAGE_KEY, JSON.stringify(deposits));
    else storageLocked = true;
    setTimeout(() => openModal(el.damagedModal), 600);
  }

  const damagedKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(DAMAGED_PREFIX)).sort();

  async function exportDamaged() {
    const raw = storageLocked
      ? localStorage.getItem(STORAGE_KEY)
      : damagedKeys().map((k) => localStorage.getItem(k)).join("\n\n");
    if (!raw) return;
    const res = await deliverFile(`fiches-abimees-${toISODate(new Date())}.txt`, "text/plain", raw, "Fiches abîmées");
    if (res === "cancelled") return;
    storageLocked = false;
    showToast("Copie des fiches abîmées envoyée.");
  }

  // Catalogue d'articles
  const getCatalog = () => (Array.isArray(settings.catalog) ? settings.catalog : DEFAULT_CATALOG);

  function sanitizeCatalog(list) {
    return (Array.isArray(list) ? list : [])
      .map((c) => ({ name: String((c && c.name) || "").trim().slice(0, 40), price: Math.max(0, Math.round(Number(c && c.price) || 0)) }))
      .filter((c) => c.name)
      .slice(0, 60);
  }

  // "Chemise : 500" ou "Chemise 500" -> { name, price }
  function parseCatalog(text) {
    return sanitizeCatalog(String(text).split("\n").map((line) => {
      const m = /^\s*(.*?\S)\s*[:=]?\s*(\d[\d\s.]*)\s*(?:fcfa|f)?\s*$/i.exec(line);
      return m ? { name: m[1].replace(/[:=]\s*$/, "").trim(), price: parseInt(m[2].replace(/\D/g, ""), 10) } : null;
    }).filter(Boolean));
  }

  // Lignes non vides qui ne donnent pas un article et un prix
  const badCatalogLines = (text) => String(text).split("\n").map((l) => l.trim()).filter((l) => l && !parseCatalog(l).length);

  const catalogToText = (list) => list.map((c) => `${c.name} : ${c.price}`).join("\n");

  // Panier
  const cartTotal = () => cart.reduce((s, l) => s + l.price * l.qty, 0);
  const qtyOf = (name, price) => cart.filter((l) => l.name === name && l.price === price).reduce((s, l) => s + l.qty, 0);

  function addToCart(name, price, qty = 1) {
    const line = cart.find((l) => l.name === name && l.price === price);
    if (line) line.qty += qty; else cart.push({ name, price, qty });
    cartChanged();
  }

  function removeFromCart(name, price) {
    const i = cart.findIndex((l) => l.name === name && l.price === price);
    if (i < 0) return;
    cart[i].qty -= 1;
    if (cart[i].qty <= 0) cart.splice(i, 1);
    cartChanged();
  }

  function cartChanged() {
    const corrected = totalManual && el.total.value !== String(cartTotal());
    totalManual = false;
    el.total.value = cart.length ? String(cartTotal()) : "";
    if (corrected && cart.length) showToast(`Total recalculé : ${fmtMoney(cartTotal())}. Corrigez-le à la fin si besoin.`);
    renderCart();
    calculateBalance();
    saveDraft();
  }

  const haptic = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* ignoré */ } };

  function renderCart() {
    const catalog = getCatalog();
    el.catalogHint.classList.toggle("hidden", Array.isArray(settings.catalog));
    el.catalogGrid.innerHTML = catalog.map((c, i) => {
      const q = qtyOf(c.name, c.price);
      return `
        <div class="rounded-2xl border p-2.5 ${q ? "border-blue-700 bg-blue-50" : "border-slate-200 bg-white"}">
          <button type="button" data-action="add" data-id="${i}" class="block min-h-[44px] w-full text-left">
            <span class="block text-[15px] font-bold leading-tight">${escapeHtml(c.name)}</span>
            <span class="block text-[13px] tabular-nums text-slate-500">${fcfa.format(c.price)} FCFA</span>
          </button>
          <div class="mt-1 flex items-center justify-between">
            <button type="button" data-action="sub" data-id="${i}" aria-label="Retirer ${escapeHtml(c.name)}" class="flex h-11 w-11 items-center justify-center rounded-full border text-2xl leading-none ${q ? "border-slate-300 bg-white text-slate-800" : "border-slate-200 bg-slate-50 text-slate-300"}">−</button>
            <span class="text-xl font-bold tabular-nums ${q ? "text-blue-800" : "text-slate-300"}">${q}</span>
            <button type="button" data-action="add" data-id="${i}" aria-label="Ajouter ${escapeHtml(c.name)}" class="flex h-11 w-11 items-center justify-center rounded-full bg-blue-800 text-2xl leading-none text-white">+</button>
          </div>
        </div>`;
    }).join("");

    // Lignes hors catalogue (ajoutées à la main) : on les retire d'un geste
    const lines = cart.map((l, i) => `
      <div class="flex items-center justify-between gap-2">
        <span class="min-w-0 break-words">${l.qty} × ${escapeHtml(l.name)}</span>
        <span class="flex shrink-0 items-center gap-2">
          <span class="font-semibold tabular-nums">${fmtMoney(l.price * l.qty)}</span>
          <button type="button" data-action="drop" data-id="${i}" aria-label="Retirer la ligne ${escapeHtml(l.name)}" class="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700">✕</button>
        </span>
      </div>`).join("");
    el.cartRecap.innerHTML = lines;
    el.cartRecap.classList.toggle("hidden", !cart.length);
    el.cartClear.classList.toggle("hidden", !cart.length);
  }

  function addCustomItem() {
    const name = el.customName.value.trim();
    const price = amount(el.customPrice);
    if (!name) { showToast("Indiquez le nom de l'article.", "error"); el.customName.focus(); return; }
    addToCart(name, price);
    el.customName.value = "";
    el.customPrice.value = "";
    el.customRow.classList.add("hidden");
    haptic();
  }

  // Brouillon : on ne perd rien si un appel interrompt la saisie
  function saveDraft() {
    if (editingId) return; // une modification ne remplace pas le brouillon du prochain dépôt
    try {
      const draft = {
        ts: Date.now(), name: el.name.value, phone: el.phone.value, note: el.items.value,
        advance: el.advance.value, pickup: el.pickup.value, cart, total: el.total.value, totalManual, autoPhone,
      };
      const empty = !draft.name && !draft.phone && !draft.note && !cart.length && !draft.advance;
      if (empty) localStorage.removeItem(DRAFT_KEY); else localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) { /* stockage indisponible : on continue sans brouillon */ }
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignoré */ }
  }

  function restoreDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (!d || Date.now() - d.ts > DRAFT_MAX_AGE_MS) { clearDraft(); return; }
      el.name.value = String(d.name || "");
      el.phone.value = String(d.phone || "");
      el.items.value = String(d.note || "");
      el.advance.value = String(d.advance || "");
      if (/^\d{4}-\d{2}-\d{2}$/.test(d.pickup || "") && d.pickup >= toISODate(new Date())) el.pickup.value = d.pickup;
      cart = sanitizeLines(d.cart);
      totalManual = !!d.totalManual;
      el.total.value = String(d.total || "");
      autoPhone = String(d.autoPhone || "");
    } catch (e) { clearDraft(); }
  }

  function sanitizeLines(list) {
    return (Array.isArray(list) ? list : [])
      .map((l) => ({
        name: String((l && l.name) || "").slice(0, 40),
        price: Math.max(0, Math.round(Number(l && l.price) || 0)),
        qty: Math.max(1, Math.min(999, Math.round(Number(l && l.qty) || 1))),
      }))
      .filter((l) => l.name);
  }

  const composeItems = (lines, note) =>
    lines.map((l) => `${l.qty} × ${l.name}`).join(", ") + (note ? (lines.length ? " — " : "") + note : "");

  // Clients connus : proposer leur numéro quand on retape un nom
  function knownClients() {
    const seen = new Map();
    for (const d of deposits) {
      const key = d.name.trim().toLowerCase();
      if (!key) continue;
      if (!seen.has(key)) seen.set(key, { name: d.name, phone: d.phone || "" });
      else if (d.phone && d.phone !== seen.get(key).phone) seen.get(key).phone = ""; // homonymes : ne pas deviner
    }
    return seen;
  }

  function refreshClientList() {
    el.clientNames.innerHTML = Array.from(knownClients().values()).slice(0, 60)
      .map((c) => `<option value="${escapeHtml(c.name)}"></option>`).join("");
  }

  function onNameInput() {
    const known = knownClients().get(el.name.value.trim().toLowerCase());
    // Le nom a changé : un numéro rempli automatiquement ne doit pas rester sur un autre client
    if (autoPhone && el.phone.value === autoPhone) el.phone.value = "";
    autoPhone = "";
    if (known && known.phone && !el.phone.value.trim()) {
      autoPhone = known.phone.replace(new RegExp("^" + PHONE_PREFIX), "");
      el.phone.value = autoPhone;
    }
    saveDraft();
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
    renderCart();
  }

  function openSettings() {
    el.setName.value = settings.name || "";
    el.setPhone.value = settings.phone || "";
    el.setAddress.value = settings.address || "";
    el.setCatalog.value = catalogToText(getCatalog());
    refreshUndoButton();
    el.pinStatus.textContent = readLock() ? "Activé" : "Désactivé";
    el.backupPassStatus.textContent = readBackupKey() ? "Changer" : "À choisir";
    el.damagedBtn.classList.toggle("hidden", !storageLocked && !damagedKeys().length);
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
    const catalogText = el.setCatalog.value.trim();
    const catalog = parseCatalog(catalogText);
    const bad = badCatalogLines(catalogText);
    if (bad.length) {
      showToast(`Prix manquant ou non compris : « ${bad[0].slice(0, 40)} ». Exemple : Chemise : 500`, "error");
      el.setCatalog.focus();
      return;
    }
    settings = { name, phone: el.setPhone.value.trim(), address: el.setAddress.value.trim(), catalog };
    if (!trySet(SETTINGS_KEY, JSON.stringify(settings))) {
      showToast("Téléphone plein : réglages non enregistrés.", "error");
      return;
    }
    loadSettings();
    closeModals();
    showToast("Réglages enregistrés.");
  }

  // Dérivation d'un code ou mot de passe (PBKDF2) : on ne garde jamais le texte tapé
  const bytesToB64 = (buf) => btoa(Array.from(new Uint8Array(buf), (b) => String.fromCharCode(b)).join(""));
  const b64ToBytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const randomB64 = (n) => bytesToB64(crypto.getRandomValues(new Uint8Array(n)));

  async function derive(secret, saltB64, iterations) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveBits"]);
    return bytesToB64(await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: b64ToBytes(saltB64), iterations }, base, 256));
  }

  // Code secret à l'ouverture
  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }

  const readLock = () => {
    const l = readJson(LOCK_KEY);
    return l && l.pinSalt && l.pinHash && l.recSalt && l.recHash ? l : null;
  };

  const lockWaitSeconds = () => {
    const f = readJson(LOCK_FAILS_KEY);
    return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0;
  };

  // Renvoie "" si le code est bon, sinon le message à afficher. Au bout de 5 erreurs, il faut patienter.
  async function checkCode(text, kind) {
    const lock = readLock();
    if (!lock) return "";
    const wait = lockWaitSeconds();
    if (wait) return `Trop d'essais. Réessayez dans ${wait} secondes.`;
    const n = ((readJson(LOCK_FAILS_KEY) || {}).n || 0) + 1;
    // Essai compté avant la vérification : fermer l'application ne le fait pas oublier
    trySet(LOCK_FAILS_KEY, JSON.stringify({ n, until: n >= 5 ? Date.now() + Math.min(900, 30 * 2 ** (n - 5)) * 1000 : 0 }));
    if (await derive(text, lock[kind + "Salt"], lock.iterations) === lock[kind + "Hash"]) {
      localStorage.removeItem(LOCK_FAILS_KEY);
      return "";
    }
    return n >= 5 ? `Trop d'essais. Réessayez dans ${lockWaitSeconds()} secondes.` : kind === "pin" ? "Code incorrect." : "Code de secours incorrect.";
  }

  let recoveryMode = false;

  function setRecoveryMode(on) {
    recoveryMode = on;
    el.lockLabel.textContent = on ? "Code de secours" : "Code secret";
    el.lockInput.value = "";
    el.lockInput.type = on ? "text" : "password";
    el.lockInput.inputMode = on ? "text" : "numeric";
    el.lockInput.maxLength = on ? 20 : 6;
    el.lockForgot.textContent = on ? "Revenir au code secret" : "Code oublié ?";
    el.lockHelp.classList.toggle("hidden", !on);
    el.lockError.classList.add("hidden");
  }

  function lockApp() {
    if (locked || !readLock()) return;
    closeModals();
    locked = true;
    setRecoveryMode(false);
    showView(currentView);
    el.lockInput.focus();
  }

  function unlockApp() {
    locked = false;
    el.lockInput.value = "";
    showView(currentView);
    if (pendingModal) { const m = pendingModal; pendingModal = null; openModal(m); }
  }

  async function submitLock(e) {
    e.preventDefault();
    if (el.lockBtn.disabled) return;
    const text = recoveryMode ? el.lockInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : el.lockInput.value.trim();
    if (!text) { el.lockInput.focus(); return; }
    el.lockBtn.disabled = true;
    try {
      const error = await checkCode(text, recoveryMode ? "rec" : "pin");
      el.lockError.textContent = error;
      el.lockError.classList.toggle("hidden", !error);
      el.lockInput.value = "";
      if (error) { el.lockInput.focus(); return; }
      if (recoveryMode) {
        localStorage.removeItem(LOCK_KEY);
        pendingModal = null;
        unlockApp();
        openPin();
        showToast("Ancien code supprimé. Choisissez-en un nouveau.");
      } else unlockApp();
    } finally {
      el.lockBtn.disabled = false;
    }
  }

  let pendingLock = null;

  function openPin() {
    pendingLock = null;
    el.pinForm.reset();
    el.pinForm.classList.remove("hidden");
    el.pinRecoveryBox.classList.add("hidden");
    el.pinCurrentBox.classList.toggle("hidden", !readLock());
    el.pinOffBtn.classList.toggle("hidden", !readLock());
    openModal(el.pinModal);
  }

  async function submitPin(e) {
    e.preventDefault();
    const pin = el.pinNew.value.trim();
    if (!/^\d{4,6}$/.test(pin)) { showToast("Choisissez un code de 4 à 6 chiffres.", "error"); el.pinNew.focus(); return; }
    if (pin !== el.pinRepeat.value.trim()) { showToast("Les deux codes sont différents.", "error"); el.pinRepeat.focus(); return; }
    const error = await checkCode(el.pinCurrent.value.trim(), "pin");
    if (error) { showToast(error, "error"); return; }
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const rec = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => alphabet[b % 32]).join("");
    const pinSalt = randomB64(16), recSalt = randomB64(16);
    pendingLock = {
      iterations: LOCK_ITERATIONS, pinSalt, recSalt,
      pinHash: await derive(pin, pinSalt, LOCK_ITERATIONS), recHash: await derive(rec, recSalt, LOCK_ITERATIONS),
    };
    el.pinForm.reset();
    hideToast(); // un ancien message ne doit pas cacher le code de secours
    el.pinRecovery.textContent = rec.replace(/(.{4})(?=.)/g, "$1-");
    el.pinForm.classList.add("hidden");
    el.pinRecoveryBox.classList.remove("hidden");
  }

  function confirmPin() {
    if (!pendingLock) return;
    const ok = trySet(LOCK_KEY, JSON.stringify(pendingLock));
    pendingLock = null;
    el.pinRecovery.textContent = "";
    closeModals();
    showToast(ok ? "Code secret activé." : "Téléphone plein : code non enregistré.", ok ? "info" : "error");
  }

  async function disablePin() {
    const error = await checkCode(el.pinCurrent.value.trim(), "pin");
    if (error) { showToast(error, "error"); el.pinCurrent.focus(); return; }
    localStorage.removeItem(LOCK_KEY);
    closeModals();
    showToast("Code secret désactivé.");
  }

  // Sauvegarde protégée : AES-256-GCM. La clé (pas le mot de passe) reste sur ce téléphone pour ne pas le redemander.
  const readBackupKey = () => {
    const k = readJson(BACKUP_KEY_KEY);
    return k && k.salt && k.key && k.iterations ? k : null;
  };
  const cleanPassword = (s) => String(s).normalize("NFKC").trim();
  const aesKey = (b64, use) => crypto.subtle.importKey("raw", b64ToBytes(b64), "AES-GCM", false, [use]);

  async function encryptBackup(backup, k) {
    const iv = randomB64(12);
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv: b64ToBytes(iv) }, await aesKey(k.key, "encrypt"),
      new TextEncoder().encode(JSON.stringify(backup)));
    return { app: backup.app, version: 3, encrypted: true, exportedAt: backup.exportedAt, iterations: k.iterations, salt: k.salt, iv, data: bytesToB64(data) };
  }

  // Renvoie la sauvegarde en clair, ou null si le mot de passe est faux ou le fichier abîmé
  async function decryptBackup(file, keyB64) {
    try {
      const buf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(file.iv) }, await aesKey(keyB64, "decrypt"), b64ToBytes(file.data));
      return JSON.parse(new TextDecoder().decode(buf));
    } catch (e) { return null; }
  }

  let exportAfterPassword = false;

  function openBackupPass(thenExport) {
    exportAfterPassword = thenExport === true;
    el.backupPassForm.reset();
    openModal(el.backupPassModal);
  }

  async function submitBackupPass(e) {
    e.preventDefault();
    const pass = cleanPassword(el.backupPassNew.value);
    if (pass.length < 6) { showToast("Choisissez au moins 6 caractères.", "error"); el.backupPassNew.focus(); return; }
    if (pass !== cleanPassword(el.backupPassRepeat.value)) { showToast("Les deux mots de passe sont différents.", "error"); el.backupPassRepeat.focus(); return; }
    const salt = randomB64(16);
    const key = await derive(pass, salt, BACKUP_ITERATIONS);
    if (!trySet(BACKUP_KEY_KEY, JSON.stringify({ salt, iterations: BACKUP_ITERATIONS, key }))) {
      showToast("Téléphone plein : mot de passe non enregistré.", "error");
      return;
    }
    el.backupPassForm.reset();
    closeModals();
    showToast("Mot de passe enregistré.");
    if (exportAfterPassword) { exportAfterPassword = false; await exportData(); }
  }

  let encryptedFile = null;

  async function submitOpenBackup(e) {
    e.preventDefault();
    if (!encryptedFile) return;
    const file = encryptedFile;
    const key = await derive(cleanPassword(el.openBackupPass.value), file.salt, file.iterations);
    const data = await decryptBackup(file, key);
    if (!data) { showToast("Mot de passe incorrect, ou fichier abîmé.", "error"); el.openBackupPass.focus(); return; }
    // Nouveau téléphone : les prochaines sauvegardes gardent le même mot de passe
    if (!deposits.length && !readBackupKey()) trySet(BACKUP_KEY_KEY, JSON.stringify({ salt: file.salt, iterations: file.iterations, key }));
    encryptedFile = null;
    el.openBackupForm.reset();
    closeModals();
    await previewBackup(data);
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
    el.licenceStatus.textContent += " Une licence = un téléphone. Pour changer d'appareil, restaurez votre sauvegarde dessus.";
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
    window.open(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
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
      version: 2,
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
  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function exportData() {
    const backupKey = readBackupKey();
    if (!backupKey) { openBackupPass(true); return; }
    const backup = buildBackup();
    // Somme de contrôle : détecte un fichier abîmé ou modifié à la restauration
    if (window.crypto && crypto.subtle) backup.checksum = await sha256Hex(JSON.stringify(backup.deposits));
    const json = JSON.stringify(await encryptBackup(backup, backupKey), null, 2);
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

  const BACKUP_TONES = {
    green: { box: "border-emerald-200 bg-emerald-50", title: "text-emerald-900", text: "text-emerald-800", btn: "border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50" },
    amber: { box: "border-amber-200 bg-amber-50", title: "text-amber-900", text: "text-amber-800", btn: "bg-amber-600 text-white hover:bg-amber-700" },
    red: { box: "border-red-200 bg-red-50", title: "text-red-900", text: "text-red-800", btn: "bg-red-700 text-white hover:bg-red-800" },
  };

  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

  function refreshBackupBanner() {
    if (!el.backupBanner) return;
    const n = deposits.length;
    el.backupBanner.classList.toggle("hidden", n === 0);
    if (!n) return;

    const now = new Date();
    const last = localStorage.getItem(BACKUP_DATE_KEY);
    const lastDate = last ? new Date(last) : null;
    const changes = parseInt(localStorage.getItem(BACKUP_CHANGES_KEY), 10) || 0;
    const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const days = lastDate && !isNaN(lastDate) ? Math.round((startOf(now) - startOf(lastDate)) / 86400000) : null;
    const since = changes ? `${plural(changes, "modification", "modifications")} depuis.` : "Tout est à jour.";

    let tone, title, text;
    if (days === null) {
      tone = changes >= 3 ? "red" : "amber";
      title = "Aucune sauvegarde";
      text = "Si vous perdez ce téléphone, vous perdez vos fiches.";
    } else if (days >= BACKUP_EVERY_DAYS && changes > 0) {
      tone = "red";
      title = `Pas sauvegardé depuis ${days} jours`;
      text = `${plural(changes, "modification non sauvegardée", "modifications non sauvegardées")}.`;
    } else if (changes >= BACKUP_EVERY_CHANGES) {
      tone = "amber";
      title = "Pensez à sauvegarder";
      text = `${plural(changes, "modification", "modifications")} depuis la dernière sauvegarde.`;
    } else if (now.getHours() >= EVENING_HOUR && changes > 0 && days > 0) {
      tone = "amber";
      title = "Fin de journée : sauvegardez";
      text = "Gardez une copie des fiches d'aujourd'hui.";
    } else {
      tone = "green";
      title = days === 0 ? "Sauvegardé aujourd'hui" : days === 1 ? "Sauvegardé hier" : `Sauvegardé il y a ${days} jours`;
      text = since;
    }

    const t = BACKUP_TONES[tone];
    el.backupBanner.className = `flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${t.box}`;
    el.backupTitle.className = `text-[14px] font-bold ${t.title}`;
    el.backupText.className = `text-[12.5px] ${t.text}`;
    el.backupBtn.className = `btn btn-sm shrink-0 ${t.btn}`;
    el.backupTitle.textContent = title;
    el.backupText.textContent = text;
  }

  const isValidDeposit = (d) =>
    d && typeof d === "object" && typeof d.id === "string" && typeof d.name === "string" &&
    typeof d.items === "string" && Number.isFinite(d.total) && Number.isFinite(d.balance);

  const cleanDeposit = (d) => ({
    id: d.id, ticket: String(d.ticket || ""), name: d.name, phone: String(d.phone || "").replace(/\D/g, ""),
    items: d.items, total: Math.max(0, d.total), advance: Math.max(0, Number(d.advance) || 0),
    balance: Math.max(0, d.balance), pickupDate: String(d.pickupDate || ""), createdAt: String(d.createdAt || ""),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(d.readyAt || "") ? { readyAt: d.readyAt } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(d.pickedAt || "") ? { pickedAt: d.pickedAt } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(d.paidAt || "") ? { paidAt: d.paidAt } : {}),
    ...(Number.isFinite(d.settledAmount) && d.settledAmount > 0 ? { settledAmount: d.settledAmount } : {}),
    ...(Array.isArray(d.lines) && d.lines.length ? { lines: sanitizeLines(d.lines) } : {}),
    ...(typeof d.note === "string" && d.note ? { note: d.note.slice(0, 200) } : {}),
  });

  const fmtDateTime = (d) => d.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  let pendingRestore = null;

  // Étape 1 : lire et contrôler le fichier, puis montrer un aperçu avant toute modification
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { data = null; }
      if (data && data.app === "dekrou-pressing" && data.encrypted === true) {
        const valid = [data.salt, data.iv, data.data].every((v) => typeof v === "string" && /^[A-Za-z0-9+/]+=*$/.test(v)) &&
          Number.isInteger(data.iterations) && data.iterations > 0 && data.iterations <= 2000000;
        if (!valid) { showToast("Fichier de sauvegarde invalide.", "error"); return; }
        // Sauvegarde faite sur ce téléphone : inutile de redemander le mot de passe
        const mine = readBackupKey();
        const known = mine && mine.salt === data.salt ? await decryptBackup(data, mine.key) : null;
        if (known) { await previewBackup(known); return; }
        encryptedFile = data;
        el.openBackupForm.reset();
        openModal(el.openBackupModal);
        return;
      }
      await previewBackup(data);
    };
    reader.readAsText(file);
    el.importFile.value = "";
  }

  // Contrôle du contenu puis aperçu
  async function previewBackup(data) {
    if (!data || data.app !== "dekrou-pressing" || !Array.isArray(data.deposits)) {
      showToast("Fichier de sauvegarde invalide.", "error");
      return;
    }
    if (data.checksum && window.crypto && crypto.subtle) {
      const sum = await sha256Hex(JSON.stringify(data.deposits));
      if (sum !== data.checksum) {
        showToast("Fichier abîmé ou modifié : restauration refusée.", "error");
        return;
      }
    }
    const clean = data.deposits.filter(isValidDeposit).map(cleanDeposit);
    if (!clean.length) {
      showToast("Aucune fiche dans ce fichier.", "error");
      return;
    }
    pendingRestore = { data, clean };
    openRestoreModal();
  }

  function openRestoreModal() {
    const { data, clean } = pendingRestore;
    const have = new Set(deposits.map((d) => d.id));
    const toAdd = clean.filter((d) => !have.has(d.id)).length;
    const when = data.exportedAt ? new Date(data.exportedAt) : null;
    const lines = [
      `Sauvegarde du ${when && !isNaN(when) ? fmtDateTime(when) : "(date inconnue)"}`,
      `${plural(clean.length, "fiche", "fiches")} dans le fichier`,
      `${plural(deposits.length, "fiche", "fiches")} sur ce téléphone`,
    ];
    if (deposits.length) {
      lines.push(toAdd ? `${plural(toAdd, "fiche serait ajoutée", "fiches seraient ajoutées")}.` : "Rien à ajouter : tout est déjà sur ce téléphone.");
    }
    el.restoreInfo.textContent = lines.join("\n");
    const empty = deposits.length === 0;
    el.restoreMergeBtn.textContent = empty ? "Restaurer" : "Fusionner avec mes fiches";
    el.restoreMergeHelp.classList.toggle("hidden", empty);
    el.restoreReplaceBox.classList.toggle("hidden", empty);
    openModal(el.restoreModal);
  }

  // Copie de sécurité des fiches actuelles avant toute restauration (les 2 dernières sont gardées)
  function readSnapshots() {
    try {
      const list = JSON.parse(localStorage.getItem(SNAP_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function takeSnapshot() {
    if (!deposits.length) return true;
    try {
      const list = readSnapshots();
      list.unshift({
        ts: Date.now(), count: deposits.length, deposits, counter: localStorage.getItem(COUNTER_KEY) || "",
        settings, deviceId: getDeviceId(), licence: localStorage.getItem(LICENCE_KEY) || "",
      });
      localStorage.setItem(SNAP_KEY, JSON.stringify(list.slice(0, 2)));
      return true;
    } catch (e) { return false; }
  }

  function refreshUndoButton() {
    const snap = readSnapshots()[0];
    el.undoRestoreBtn.classList.toggle("hidden", !snap);
    if (snap) el.undoRestoreBtn.textContent = `Annuler la dernière restauration (${plural(snap.count, "fiche", "fiches")} avant)`;
  }

  // Étape 2 : appliquer, en fusionnant (sans rien effacer) ou en remplaçant
  async function applyRestore(mode) {
    if (!pendingRestore) return;
    const { data, clean } = pendingRestore;
    const hadData = deposits.length > 0;
    // La licence du fichier n'est reprise que si elle est valide et si ce téléphone n'en a pas déjà une
    const adoptLicence = !isPro && !!data.licence && /^DKX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(data.deviceId || "") &&
      await verifyLicence(data.deviceId, data.licence);
    if (!takeSnapshot() && hadData &&
        !confirm("Impossible de garder une copie de vos fiches actuelles pour annuler. Continuer quand même ?")) return;

    const replace = mode === "replace" || !hadData;
    const have = new Set(deposits.map((d) => d.id));
    const extra = clean.filter((d) => !have.has(d.id));
    const added = replace ? clean.length : extra.length;
    const before = deposits;
    deposits = replace ? clean : [...deposits, ...extra].sort((a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
    if (!persist()) {
      deposits = before;
      if (hadData) trySet(SNAP_KEY, JSON.stringify(readSnapshots().slice(1)));
      return;
    }

    if (replace) {
      if (data.settings && typeof data.settings === "object") {
        const st = data.settings;
        settings = {
          name: String(st.name || ""), phone: String(st.phone || ""), address: String(st.address || ""),
          ...(Array.isArray(st.catalog) ? { catalog: sanitizeCatalog(st.catalog) } : {}),
        };
        trySet(SETTINGS_KEY, JSON.stringify(settings));
      }
    } else {
      // Réglages : on ne complète que ce qui manque sur ce téléphone
      const st = data.settings && typeof data.settings === "object" ? data.settings : {};
      const merged = { ...settings };
      if (!merged.name && st.name) { merged.name = String(st.name); merged.phone = String(st.phone || ""); merged.address = String(st.address || ""); }
      if (!Array.isArray(merged.catalog) && Array.isArray(st.catalog)) merged.catalog = sanitizeCatalog(st.catalog);
      settings = merged;
      trySet(SETTINGS_KEY, JSON.stringify(settings));
    }
    if (adoptLicence) {
      trySet(DEVICE_KEY, data.deviceId);
      trySet(LICENCE_KEY, String(data.licence));
    }

    const backupCounter = /^\d+$/.test(data.ticketCounter || "") ? parseInt(data.ticketCounter, 10) : 0;
    const currentCounter = parseInt(localStorage.getItem(COUNTER_KEY), 10) || 0;
    if (backupCounter || currentCounter) localStorage.setItem(COUNTER_KEY, String(Math.max(backupCounter, currentCounter)));
    localStorage.setItem(CREATED_KEY, String(Math.max(createdCount(), parseInt(data.createdCount, 10) || 0, deposits.length)));
    if (replace) markBackedUp();

    pendingRestore = null;
    loadSettings();
    await checkLicence();
    refreshTicket();
    renderDeposits();
    refreshBackupBanner();
    refreshUndoButton();
    closeModals();
    showToast(replace
      ? `${plural(added, "fiche restaurée", "fiches restaurées")}.`
      : added ? `${plural(added, "fiche ajoutée", "fiches ajoutées")}.` : "Rien à ajouter.");
  }

  async function undoRestore() {
    const list = readSnapshots();
    const snap = list[0];
    if (!snap) return;
    if (!confirm(`Revenir à vos ${plural(snap.count, "fiche", "fiches")} d'avant la restauration (${fmtDateTime(new Date(snap.ts))}) ?`)) return;
    const before = deposits;
    deposits = (Array.isArray(snap.deposits) ? snap.deposits : []).filter(isValidDeposit);
    if (!persist()) { deposits = before; return; }
    // Réglages et licence d'avant la restauration (absents des copies faites par les anciennes versions)
    if (snap.settings) trySet(SETTINGS_KEY, JSON.stringify(snap.settings));
    if (snap.deviceId) {
      trySet(DEVICE_KEY, snap.deviceId);
      if (snap.licence) trySet(LICENCE_KEY, snap.licence); else localStorage.removeItem(LICENCE_KEY);
    }
    if (/^\d+$/.test(snap.counter || "")) localStorage.setItem(COUNTER_KEY, snap.counter);
    list.shift();
    trySet(SNAP_KEY, JSON.stringify(list));
    loadSettings();
    await checkLicence();
    refreshTicket();
    renderDeposits();
    refreshUndoButton();
    closeModals();
    showToast("Restauration annulée.");
  }

  // Exports lisibles : tableau (Excel / Google Sheets) et récapitulatif du jour
  const csvCell = (v) => {
    let t = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; // un nom saisi ne doit pas s'exécuter comme une formule
    return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };

  async function deliverFile(name, mime, text, title) {
    const file = new File([text], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title });
        return "shared";
      } catch (e) {
        if (e && e.name === "AbortError") return "cancelled";
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return "downloaded";
  }

  const shopSlug = () => (settings.name || "pressing").replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase();

  async function exportCsv() {
    if (!deposits.length) { showToast("Aucune fiche à exporter.", "error"); return; }
    const label = { todo: "À traiter", ready: "Prêt", picked: "Remis" };
    const localPhone = (p) => String(p || "").replace(new RegExp("^" + PHONE_PREFIX), "").replace(/(\d{2})(?=\d)/g, "$1 ");
    const head = ["Ticket", "Date de dépôt", "Client", "Téléphone", "Articles", "Total (FCFA)", "Avance (FCFA)", "Reste (FCFA)", "Retrait prévu", "Prêt le", "Remis le", "Statut"];
    const rows = deposits.map((d) => [
      d.ticket, d.createdAt, d.name, localPhone(d.phone), d.items, d.total, d.advance, d.balance,
      d.pickupDate ? fmtDate(d.pickupDate) : "", d.readyAt ? fmtDate(d.readyAt) : "", d.pickedAt ? fmtDate(d.pickedAt) : "",
      label[stateOf(d)],
    ]);
    // Séparateur ; et BOM : s'ouvre correctement dans Excel en français
    const csv = "\ufeff" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
    const res = await deliverFile(`fiches-${shopSlug()}-${toISODate(new Date())}.csv`, "text/csv", csv, "Fiches du pressing");
    if (res !== "cancelled") showToast(res === "shared" ? "Tableau envoyé." : "Tableau téléchargé.");
  }

  const createdISO = (d) => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d.createdAt || "");
    return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
  };

  function dailyRecap() {
    const today = toISODate(new Date());
    const created = deposits.filter((d) => createdISO(d) === today);
    const initialAdvance = (d) => Math.max(0, d.advance - (d.settledAmount || 0));
    const cash = created.reduce((s, d) => s + initialAdvance(d), 0) +
      deposits.filter((d) => d.paidAt === today).reduce((s, d) => s + (d.settledAmount || 0), 0);
    const ready = deposits.filter((d) => stateOf(d) === "ready").length;
    const late = deposits.filter((d) => isLate(d, today)).length;
    const owed = deposits.reduce((s, d) => s + (d.balance || 0), 0);
    const msg = [
      `*Récap du ${fmtDate(today)}*`,
      `*${settings.name || APP_NAME}*`,
      ``,
      `Dépôts reçus : ${created.length} (${fmtMoney(created.reduce((s, d) => s + d.total, 0))})`,
      `Encaissé aujourd'hui : ${fmtMoney(cash)}`,
      `Linge prêt à retirer : ${ready}`,
      `Retraits en retard : ${late}`,
      `Reste à encaisser (total) : ${fmtMoney(owed)}`,
    ].join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

    // Ticket séquentiel
  function peekNextTicket() {
    // Toujours au-dessus du compteur et des tickets existants : jamais deux fois le même numéro
    return deposits.reduce((max, d) => {
      const v = parseInt(String(d.ticket || "").replace(/\D/g, ""), 10);
      return Number.isFinite(v) && v > max ? v : max;
    }, parseInt(localStorage.getItem(COUNTER_KEY), 10) || 1000) + 1;
  }

  function refreshTicket() {
    currentTicket = `TICK-${peekNextTicket()}`;
    el.ticket.textContent = currentTicket;
  }

  function commitTicket() {
    trySet(COUNTER_KEY, currentTicket.replace(/\D/g, ""));
  }

  // Navigation entre l'accueil et la saisie
  function showView(name) {
    currentView = name;
    el.viewLock.classList.toggle("hidden", !locked);
    el.viewHome.classList.toggle("hidden", locked || name !== "home");
    el.viewNew.classList.toggle("hidden", locked || name !== "new");
    window.scrollTo(0, 0);
  }

  function openNew() {
    if (currentView === "new") return;
    closeModals();
    showView("new");
    history.pushState({ v: "new" }, "");
    el.pickup.min = toISODate(new Date());
    refreshTicket();
    refreshClientList();
    renderCart();
    syncPickupChips();
    calculateBalance();
  }

  // Modifier une fiche : même écran que la saisie, rempli avec la fiche
  function openEdit(id) {
    const dep = findDeposit(id);
    if (!dep) return;
    openNew();
    editingId = id;
    cart = sanitizeLines(dep.lines);
    autoPhone = "";

    el.name.value = dep.name;
    el.phone.value = String(dep.phone || "").replace(new RegExp("^" + PHONE_PREFIX), "");
    el.items.value = cart.length ? dep.note || "" : dep.items;
    editingText = cart.length ? null : { shown: el.items.value, original: dep.items };
    el.total.value = String(dep.total);
    totalManual = dep.total !== cartTotal();
    el.advance.value = dep.advance ? String(dep.advance) : "";
    el.pickup.value = dep.pickupDate || "";
    el.ticket.textContent = dep.ticket;
    el.formTitle.textContent = "Modifier la fiche";
    el.submitBtn.textContent = "Enregistrer";
    renderCart();
    syncPickupChips();
    calculateBalance();
    renderEditSteps();
  }

  function endEdit() {
    editingId = null;
    editingText = null;
    el.formTitle.textContent = "Nouveau dépôt";
    el.submitBtn.textContent = "Enregistrer et envoyer";
    el.editSteps.classList.add("hidden");
    clearForm();
    restoreDraft();
    renderCart();
    syncPickupChips();
    calculateBalance();
  }

  // Étapes touchées par erreur : chacune s'annule ici
  function renderEditSteps() {
    const dep = findDeposit(editingId);
    if (!dep) return;
    const btn = (step, label) => `<button type="button" data-action="undo-step" data-id="${step}" class="btn-secondary w-full">${label}</button>`;
    const html = [
      dep.pickedAt ? btn("picked", "Annuler « Remis au client »") : "",
      dep.paidAt && dep.settledAmount > 0 ? btn("settled", `Annuler l'encaissement de ${fmtMoney(dep.settledAmount)}`) : "",
      dep.readyAt && !dep.pickedAt ? btn("ready", "Annuler « Linge prêt »") : "",
    ].join("");
    el.editStepsList.innerHTML = html;
    el.editSteps.classList.toggle("hidden", !html);
  }

  function undoStep(step) {
    const dep = findDeposit(editingId);
    if (!dep) return;
    const question = {
      picked: "Remettre cette fiche parmi les dépôts en cours ?",
      settled: `Annuler l'encaissement de ${fmtMoney(dep.settledAmount || 0)} ? Cette somme redeviendra à payer.`,
      ready: "Remettre cette fiche dans « À traiter » ?",
    }[step];
    if (!question || !confirm(question)) return;
    const ok = change(() => {
      if (step === "picked") delete dep.pickedAt;
      if (step === "ready") delete dep.readyAt;
      if (step === "settled") {
        dep.advance = Math.max(0, dep.advance - dep.settledAmount);
        dep.balance = Math.max(0, dep.total - dep.advance);
        delete dep.settledAmount;
        delete dep.paidAt;
      }
    });
    if (!ok) return;
    if (step === "settled") el.advance.value = dep.advance ? String(dep.advance) : "";
    calculateBalance();
    renderEditSteps();
    showToast("Étape annulée.");
  }

  function showHome() {
    showView("home");
    if (editingId) endEdit();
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
    clearDraft();
    clearForm();
  }

  function clearForm() {
    el.form.reset();
    cart = [];
    totalManual = false;
    autoPhone = "";
    el.customRow.classList.add("hidden");
    renderCart();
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
    if (!editingId && !isPro && remainingFree() <= 0) {
      openLicence();
      return;
    }

    const name = el.name.value.trim();
    const note = el.items.value.trim();
    const lines = cart.map((l) => ({ ...l }));
    const items = editingText && !lines.length && note === editingText.shown.trim()
      ? editingText.original
      : composeItems(lines, note);
    const total = amount(el.total);
    const advance = amount(el.advance);
    const pickupDate = el.pickup.value;
    const phone = normalizePhone(el.phone.value);

    if (!name || !items || total <= 0) {
      showToast("Indiquez le nom, choisissez les articles et vérifiez le total.", "error");
      if (!name) el.name.focus();
      else if (!items) el.catalogGrid.scrollIntoView({ behavior: "smooth", block: "center" });
      else el.total.focus();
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

    const today = toISODate(new Date());
    const edited = editingId ? findDeposit(editingId) : null;
    if (!pickupDate || (pickupDate < today && !(edited && edited.pickupDate === pickupDate))) {
      showToast(pickupDate ? "La date de retrait est déjà passée." : "Choisissez la date de retrait.", "error");
      el.pickup.focus();
      return;
    }

    if (editingId) {
      if (!edited) { showToast("Cette fiche n'existe plus.", "error"); return; }
      const ok = change(() => {
        Object.assign(edited, { name, phone, items, total, advance, balance: total - advance, pickupDate });
        if (lines.length) edited.lines = lines; else delete edited.lines;
        if (note && lines.length) edited.note = note; else delete edited.note;
        if (edited.settledAmount > advance) edited.settledAmount = advance;
      });
      if (!ok) return;
      goBack();
      showToast("Fiche modifiée. Touchez « Reçu » pour renvoyer le reçu.");
      return;
    }

    const deposit = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ticket: currentTicket,
      name,
      phone,
      items,
      ...(lines.length ? { lines } : {}),
      ...(note ? { note } : {}),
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
    trySet(CREATED_KEY, String(createdCount() + 1));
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
  function receiptItems(dep) {
    if (!Array.isArray(dep.lines) || !dep.lines.length) return [`Articles : ${dep.items}`];
    return [
      `Articles :`,
      ...dep.lines.map((l) => `• ${l.qty} × ${l.name} : ${fmtMoney(l.price * l.qty)}`),
      ...(dep.note ? [`Remarque : ${dep.note}`] : []),
    ];
  }

  function sendWhatsAppReceipt(dep) {
    const shop = settings.name || APP_NAME;
    const lines = [
      `*${shop}*`,
      `Reçu de dépôt ${dep.ticket}`,
      ``,
      `Client : ${dep.name}`,
      ...receiptItems(dep),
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

    if (first && !change(() => { dep.readyAt = toISODate(new Date()); })) return;
    window.open(`https://wa.me/${digitsOnly(dep.phone)}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    showToast(first ? "Fiche prête. Envoyez le message dans WhatsApp." : "Rappel préparé : envoyez-le dans WhatsApp.");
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
      btn("edit", "Modifier", "btn-secondary btn-sm"),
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
    const today = toISODate(new Date());
    const ok = change(() => {
      // settledAmount = somme encaissée le jour paidAt (sert à « Encaissé aujourd'hui »)
      dep.settledAmount = (dep.paidAt === today ? dep.settledAmount || 0 : 0) + dep.balance;
      dep.paidAt = today;
      dep.advance = dep.total;
      dep.balance = 0;
    });
    if (ok) showToast("Paiement enregistré.");
  }

  function markPicked(id) {
    const dep = findDeposit(id);
    if (!dep) return;
    if (dep.balance > 0 && !confirm(`Il reste ${fmtMoney(dep.balance)} à payer. Marquer comme remis quand même ?`)) return;
    if (change(() => { dep.pickedAt = toISODate(new Date()); })) showToast("Dépôt remis au client.");
  }

  function deleteDeposit(id) {
    const dep = findDeposit(id);
    if (!dep || !confirm(`Supprimer la fiche ${dep.ticket} (${dep.name}) ?`)) return;
    if (change(() => { deposits = deposits.filter((d) => d.id !== id); })) showToast("Fiche supprimée.");
  }

  // Modale retours
  function openModal(m) {
    if (locked) { pendingModal = m; return; }
    closeModals();
    m.classList.remove("hidden");
  }
  function closeModals() {
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  }

  function sendFeedbackWhatsApp() {
    const msg = `Bonjour, voici mon avis sur l'application Dekrou Pressing :\n\n`;
    window.open(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    closeModals();
  }

  // PWA
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el.banner.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => el.banner.classList.add("hidden"));

  // iPhone : pas de bouton d'installation possible, on explique le geste
  function showIosHelp() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
    if (!ios || installed || localStorage.getItem(IOS_HELP_KEY)) return;
    el.bannerText.textContent = "Sur iPhone : touchez Partager, puis « Sur l'écran d'accueil ». " + (deposits.length
      ? "Sauvegardez d'abord vos fiches, puis restaurez-les dans l'application installée."
      : "Faites-le avant d'enregistrer vos premières fiches.");
    el.bannerBtn.textContent = "Compris";
    el.banner.classList.remove("hidden");
  }

  async function installPWA() {
    if (!deferredPrompt) {
      trySet(IOS_HELP_KEY, "1");
      el.banner.classList.add("hidden");
      return;
    }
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
    "export": () => exportData(),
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
    "add": (i) => { const c = getCatalog()[Number(i)]; if (c) { addToCart(c.name, c.price); haptic(); } },
    "sub": (i) => { const c = getCatalog()[Number(i)]; if (c) removeFromCart(c.name, c.price); },
    "drop": (i) => { cart.splice(Number(i), 1); cartChanged(); },
    "clear-cart": () => { cart = []; totalManual = false; cartChanged(); },
    "toggle-custom": () => { el.customRow.classList.toggle("hidden"); if (!el.customRow.classList.contains("hidden")) el.customName.focus(); },
    "add-custom": addCustomItem,
    "restore-merge": () => applyRestore("merge"),
    "restore-replace": () => applyRestore("replace"),
    "undo-restore": undoRestore,
    "export-csv": exportCsv,
    "daily-recap": dailyRecap,
    "export-damaged": exportDamaged,
    "edit": openEdit,
    "undo-step": undoStep,
    "lock-forgot": () => { setRecoveryMode(!recoveryMode); el.lockInput.focus(); },
    "open-pin": openPin,
    "pin-confirm": confirmPin,
    "pin-off": disablePin,
    "open-backup-pass": () => openBackupPass(false),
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
  el.lockForm.addEventListener("submit", submitLock);
  el.pinForm.addEventListener("submit", submitPin);
  el.backupPassForm.addEventListener("submit", submitBackupPass);
  el.openBackupForm.addEventListener("submit", submitOpenBackup);
  el.importFile.addEventListener("change", () => importData(el.importFile.files[0]));
  el.total.addEventListener("input", () => {
    totalManual = el.total.value !== "";
    if (!totalManual) el.total.value = cart.length ? String(cartTotal()) : "";
    calculateBalance();
    saveDraft();
  });
  el.advance.addEventListener("input", calculateBalance);
  el.form.addEventListener("input", saveDraft);
  el.name.addEventListener("input", onNameInput);
  el.search.addEventListener("input", renderDeposits);
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= LOCK_AFTER_MS) lockApp();
    refreshBackupBanner();
  });
  setInterval(refreshBackupBanner, 5 * 60 * 1000);
  el.pickup.addEventListener("input", syncPickupChips);

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) { loadDeposits(); renderDeposits(); }
    if (e.key === COUNTER_KEY && !editingId) refreshTicket();
    if (e.key === SETTINGS_KEY) loadSettings();
    if (e.key === LICENCE_KEY || e.key === CREATED_KEY) checkLicence();
  });

  // Démarrage
  lockApp();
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
  restoreDraft();
  renderCart();
  calculateBalance();
  showIosHelp();
  registerServiceWorker();
})();

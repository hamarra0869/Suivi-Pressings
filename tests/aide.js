// Outils communs : sert l'application en local et la pilote dans un vrai navigateur.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

const CLES = {
  fiches: "vdi_pressing_deposits",
  reglages: "dekrou_settings",
  crees: "dekrou_created_count",
  appareil: "dekrou_device_id",
  licence: "dekrou_licence",
};

async function demarrer() {
  const server = http.createServer((req, res) => {
    const name = path.basename(new URL(req.url, "http://x").pathname) || "index.html";
    fs.readFile(path.join(ROOT, name), (err, body) => {
      if (err) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(name)] || "application/octet-stream" }).end(body);
    });
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();

  // Un « téléphone » neuf à chaque appel : stockage vide, sauf ce que `stockage` y met.
  async function telephone({ stockage = {}, clePublique = null } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "fr-FR", serviceWorkers: "block" });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const erreurs = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("dialog", (d) => d.accept());
    if (clePublique) {
      // La vraie clé privée n'est pas dans le dépôt : on sert app.js avec une clé publique de test
      const source = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
      const modifie = source.replace(/const LICENCE_PUBLIC_KEY = \{.*?\};/, () => `const LICENCE_PUBLIC_KEY = ${JSON.stringify(clePublique)};`);
      if (modifie === source) throw new Error("LICENCE_PUBLIC_KEY introuvable dans app.js");
      await page.route("**/app.js", (r) => r.fulfill({ contentType: "text/javascript", body: modifie }));
    }
    await page.addInitScript((initial) => {
      window.__liens = [];
      window.open = (u) => { window.__liens.push(u); return null; }; // aucun message ne part vraiment
      Object.defineProperty(navigator, "canShare", { value: undefined }); // téléchargement au lieu du partage
      if (!localStorage.getItem("__pret")) {
        localStorage.setItem("__pret", "1");
        for (const [k, v] of Object.entries(initial)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
      }
    }, { [CLES.reglages]: { name: "Pressing Test" }, vdi_pressing_feedback_prompted: "true", ...stockage });
    await page.goto(url);

    const lire = (k) => page.evaluate((key) => localStorage.getItem(key), k);
    return {
      page, erreurs, lire,
      fiches: async () => JSON.parse((await lire(CLES.fiches)) || "[]"),
      messages: async () => (await page.evaluate(() => window.__liens)).map((u) => ({ url: u, texte: new URL(u).searchParams.get("text") })),
      toucher: (action, id) => page.locator(`[data-action="${action}"]${id === undefined ? "" : `[data-id="${id}"]`}:visible`).first().click(),
      toast: (texte) => page.locator("#toastMessage", { hasText: texte }).waitFor(),
      fermer: () => context.close(),
    };
  }

  return { telephone, arreter: async () => { await browser.close(); await new Promise((ok) => server.close(ok)); } };
}

// Remplit et envoie un dépôt ; articles = positions dans le catalogue (0 : Chemise 500, 1 : Pantalon 600)
async function deposer(tel, { nom = "Client Essai", numero = "0700000001", articles = [0], avance = "" } = {}) {
  await tel.toucher("new");
  await tel.page.fill("#clientName", nom);
  await tel.page.fill("#clientPhone", numero);
  for (const i of articles) await tel.toucher("add", i);
  await tel.page.fill("#advanceAmount", String(avance));
  await tel.page.click("#submitBtn");
}

const fiche = (n, plus = {}) => ({
  id: `f${String(n).padStart(4, "0")}`, ticket: `TICK-${1000 + n}`, name: `Client ${n}`, phone: "2250700000001",
  items: "1 × Chemise", total: 500, advance: 0, balance: 500, pickupDate: "2099-01-01", createdAt: "01/01/2026", ...plus,
});

module.exports = { demarrer, deposer, fiche, CLES };

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { demarrer, fiche, CLES } = require("./aide");

const MOT_DE_PASSE = "linge-propre";
let app;
before(async () => { app = await demarrer(); });
after(() => app.arreter());

async function sauvegarder(tel) {
  await tel.toucher("export");
  await tel.page.fill("#backupPassNew", MOT_DE_PASSE);
  await tel.page.fill("#backupPassRepeat", MOT_DE_PASSE);
  const [dl] = await Promise.all([tel.page.waitForEvent("download"), tel.page.click("#backupPassBtn")]);
  return fs.readFileSync(await dl.path(), "utf8");
}

const choisir = (tel, texte) =>
  tel.page.setInputFiles("#importFile", { name: "sauvegarde.json", mimeType: "application/json", buffer: Buffer.from(texte) });

async function ouvrir(tel, motDePasse) {
  await tel.page.fill("#openBackupPass", motDePasse);
  await tel.page.click("#openBackupForm button[type=submit]");
}

const claire = (deposits, plus = {}) => JSON.stringify({ app: "dekrou-pressing", version: 2, exportedAt: "2026-01-01T10:00:00Z", deposits, ...plus });

test("sauvegarde chiffrée puis restauration sur un autre téléphone", async () => {
  const fiches = [fiche(2, { name: "Awa Secret" }), fiche(1, {
    advance: 500, balance: 0, paidAt: "2026-01-03", settledAmount: 300, readyAt: "2026-01-02", pickedAt: "2026-01-03",
    lines: [{ name: "Chemise", price: 500, qty: 1 }], note: "Tache au col",
  })];
  const ancien = await app.telephone({ stockage: { [CLES.fiches]: fiches, [CLES.crees]: "12" } });
  const fichier = await sauvegarder(ancien);
  assert.equal(JSON.parse(fichier).version, 3);
  assert.ok(!fichier.includes("Awa") && !fichier.includes("0700000001"), "le fichier ne doit rien montrer en clair");

  const neuf = await app.telephone({ stockage: { [CLES.reglages]: {} } });
  await neuf.page.locator("#settingsModal").waitFor(); // s'ouvre seul au premier lancement
  await choisir(neuf, fichier);
  await ouvrir(neuf, "mauvais-mot");
  await neuf.toast("Mot de passe incorrect");
  assert.equal((await neuf.fiches()).length, 0);
  await ouvrir(neuf, MOT_DE_PASSE);
  await neuf.toucher("restore-merge");
  await neuf.toast("2 fiches restaurées");
  assert.deepEqual(await neuf.fiches(), fiches);
  assert.equal(JSON.parse(await neuf.lire(CLES.reglages)).name, "Pressing Test");
  assert.equal(await neuf.lire(CLES.crees), "12", "restaurer ne doit pas redonner des dépôts gratuits");
  assert.deepEqual([...ancien.erreurs, ...neuf.erreurs], []);
  await ancien.fermer();
  await neuf.fermer();
});

test("un ancien fichier non chiffré fusionne sans modifier les fiches présentes", async () => {
  const locale = fiche(1, { name: "Version du téléphone" });
  const tel = await app.telephone({ stockage: { [CLES.fiches]: [locale] } });
  await choisir(tel, claire([fiche(2), fiche(1, { name: "Version du fichier" })]));
  await tel.toucher("restore-merge");
  await tel.toast("1 fiche ajoutée");
  assert.deepEqual((await tel.fiches()).map((d) => d.name), ["Client 2", "Version du téléphone"]);
  await tel.fermer();
});

test("remplacer les fiches peut être annulé", async () => {
  const avant = [fiche(1)];
  const tel = await app.telephone({ stockage: { [CLES.fiches]: avant } });
  await choisir(tel, claire([fiche(8), fiche(7)]));
  await tel.toucher("restore-replace");
  await tel.toast("2 fiches restaurées");
  assert.deepEqual((await tel.fiches()).map((d) => d.id), ["f0008", "f0007"]);
  await tel.toucher("open-settings");
  await tel.toucher("undo-restore");
  await tel.toast("Restauration annulée");
  assert.deepEqual(await tel.fiches(), avant);
  await tel.fermer();
});

test("un fichier modifié à la main est refusé", async () => {
  const origine = [fiche(5)];
  const checksum = createHash("sha256").update(JSON.stringify(origine)).digest("hex");
  const tel = await app.telephone({ stockage: { [CLES.fiches]: [fiche(1)] } });
  await choisir(tel, claire([fiche(5, { total: 9999 })], { checksum }));
  await tel.toast("Fichier abîmé ou modifié");
  assert.deepEqual(await tel.fiches(), [fiche(1)]);
  // Le même fichier intact est accepté : le refus vient bien du contrôle
  await choisir(tel, claire(origine, { checksum }));
  await tel.page.locator("#restoreModal").waitFor();
  await tel.fermer();
});

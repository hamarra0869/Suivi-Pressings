const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { generateKeyPairSync, sign } = require("node:crypto");
const { demarrer, deposer, fiche, CLES } = require("./aide");

const APPAREIL = "DKX-ABCD-2345";
const paire = generateKeyPairSync("ec", { namedCurve: "P-256" });
const { kty, crv, x, y } = paire.publicKey.export({ format: "jwk" });
const clePour = (appareil) => "PRO-" + sign("sha256", Buffer.from("DEKROU-PRO|" + appareil), { key: paire.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
const trente = Array.from({ length: 30 }, (_, i) => fiche(30 - i));

let app;
before(async () => { app = await demarrer(); });
after(() => app.arreter());

test("le 30e dépôt gratuit passe, le 31e demande une licence", async () => {
  const tel = await app.telephone({ stockage: { [CLES.fiches]: trente.slice(1), [CLES.crees]: "29" } });
  await deposer(tel);
  await tel.toast("Dépôt enregistré");
  assert.equal((await tel.fiches()).length, 30);
  await deposer(tel);
  await tel.page.locator("#licenceModal").waitFor();
  assert.equal((await tel.fiches()).length, 30);
  assert.equal(await tel.lire(CLES.crees), "30");
  await tel.fermer();
});

test("supprimer une fiche ne redonne pas de dépôt gratuit", async () => {
  const tel = await app.telephone({ stockage: { [CLES.fiches]: trente, [CLES.crees]: "30" } });
  await tel.toucher("delete");
  await tel.toast("Fiche supprimée");
  await deposer(tel);
  await tel.page.locator("#licenceModal").waitFor();
  assert.equal((await tel.fiches()).length, 29);
  await tel.fermer();
});

test("à la limite, on peut encore encaisser les fiches existantes", async () => {
  const tel = await app.telephone({ stockage: { [CLES.fiches]: trente, [CLES.crees]: "30" } });
  await tel.toucher("settle");
  await tel.toast("Paiement enregistré");
  assert.equal((await tel.fiches())[0].balance, 0);
  await tel.fermer();
});

test("la clé d'un autre téléphone est refusée, la bonne débloque les dépôts", async () => {
  const tel = await app.telephone({
    clePublique: { kty, crv, x, y },
    stockage: { [CLES.fiches]: trente, [CLES.crees]: "30", [CLES.appareil]: APPAREIL },
  });
  await tel.toucher("open-licence");
  await tel.page.fill("#licenceKeyInput", clePour("DKX-ZZZZ-9999"));
  await tel.toucher("activate-licence");
  await tel.toast("Clé invalide");
  assert.equal(await tel.lire(CLES.licence), null);
  await tel.page.fill("#licenceKeyInput", clePour(APPAREIL));
  await tel.toucher("activate-licence");
  await tel.toast("Licence PRO activée");
  await tel.page.reload();
  await tel.page.locator("#licenceBadge", { hasText: "PRO" }).waitFor();
  await deposer(tel);
  await tel.toast("Dépôt enregistré");
  assert.equal((await tel.fiches()).length, 31);
  await tel.fermer();
});

test("avec la vraie clé publique, une clé fabriquée est refusée", async () => {
  const tel = await app.telephone({ stockage: { [CLES.appareil]: APPAREIL } });
  await tel.toucher("open-licence");
  await tel.page.fill("#licenceKeyInput", clePour(APPAREIL));
  await tel.toucher("activate-licence");
  await tel.toast("Clé invalide");
  assert.equal(await tel.lire(CLES.licence), null);
  await tel.fermer();
});

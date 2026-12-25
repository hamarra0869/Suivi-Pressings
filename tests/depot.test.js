const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { demarrer, deposer } = require("./aide");

let app;
before(async () => { app = await demarrer(); });
after(() => app.arreter());

test("un dépôt calcule le total, le reste et prépare le reçu WhatsApp", async () => {
  const tel = await app.telephone();
  await deposer(tel, { nom: "M. Kouassi", articles: [0, 0, 1], avance: 600 });
  await tel.toast("Dépôt enregistré");
  const [d, ...autres] = await tel.fiches();
  assert.equal(autres.length, 0);
  assert.deepEqual([d.total, d.advance, d.balance], [1600, 600, 1000]);
  assert.equal(d.phone, "2250700000001");
  assert.equal(d.items, "2 × Chemise, 1 × Pantalon");
  const [m] = await tel.messages();
  assert.match(m.url, /^https:\/\/wa\.me\/2250700000001\?/);
  assert.match(m.texte, /Reste à payer : 1\s000 FCFA/);
  assert.deepEqual(tel.erreurs, []);
  await tel.fermer();
});

test("les saisies invalides ne créent aucune fiche", async () => {
  for (const [saisie, message] of [
    [{ avance: 501 }, "L'avance ne peut pas dépasser"],
    [{ numero: "0700" }, "Numéro WhatsApp invalide"],
    [{ articles: [] }, "choisissez les articles"],
  ]) {
    const tel = await app.telephone();
    await deposer(tel, saisie);
    await tel.toast(message);
    assert.equal((await tel.fiches()).length, 0);
    assert.equal((await tel.messages()).length, 0);
    await tel.fermer();
  }
});

test("encaisser solde la fiche, et le récap du jour compte avance + solde", async () => {
  const tel = await app.telephone();
  await deposer(tel, { articles: [0, 1], avance: 300 });
  await tel.toucher("settle");
  await tel.toast("Paiement enregistré");
  const [d] = await tel.fiches();
  assert.deepEqual([d.total, d.advance, d.balance, d.settledAmount], [1100, 1100, 0, 800]);
  await tel.toucher("open-settings");
  await tel.toucher("daily-recap");
  const recap = (await tel.messages()).at(-1).texte;
  assert.match(recap, /Encaissé aujourd'hui : 1\s100 FCFA/);
  assert.match(recap, /Reste à encaisser \(total\) : 0 FCFA/);
  await tel.fermer();
});

test("annuler un encaissement remet la somme à payer", async () => {
  const tel = await app.telephone();
  await deposer(tel, { articles: [0, 1], avance: 300 });
  await tel.toucher("settle");
  await tel.toast("Paiement enregistré");
  await tel.toucher("edit");
  await tel.toucher("undo-step", "settled");
  await tel.toast("Étape annulée");
  const [d] = await tel.fiches();
  assert.deepEqual([d.advance, d.balance], [300, 800]);
  assert.equal(d.paidAt, undefined);
  assert.equal(d.settledAmount, undefined);
  await tel.fermer();
});

test("les fiches survivent à la fermeture et chaque ticket est unique", async () => {
  const tel = await app.telephone();
  await deposer(tel, { nom: "A" });
  await tel.page.reload();
  await deposer(tel, { nom: "B" });
  const list = await tel.fiches();
  assert.deepEqual(list.map((d) => d.name), ["B", "A"]);
  assert.deepEqual(list.map((d) => d.ticket), ["TICK-1002", "TICK-1001"]);
  await tel.fermer();
});

test("un nom contenant du HTML est affiché comme du texte", async () => {
  const tel = await app.telephone();
  await deposer(tel, { nom: "<b id=pirate>X</b>" });
  assert.equal(await tel.page.locator("#pirate").count(), 0);
  assert.equal(await tel.page.locator("#depositsContainer h4").textContent(), "<b id=pirate>X</b>");
  await tel.fermer();
});

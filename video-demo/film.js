// Film démo DEKROU PRESSING — timeline déterministe pilotée par la partition (frames, 30 i/s).
gsap.registerPlugin(CustomEase);
const FPS = 30, TOTAL = 450;
const s = (f) => f / FPS;                        // frames -> secondes
CustomEase.create("enter", "0.16,1,0.3,1");      // entrées : ralentit à l'arrivée
CustomEase.create("exit", "0.7,0,0.84,0");       // sorties : accélère au départ
CustomEase.create("move", "0.65,0,0.35,1");      // déplacements A -> B

// Partition : seule source de vérité pour l'image ET le son (mix.py lit window.SCORE).
const SCORE = [];
// peak = décalage (frames) entre le départ du mouvement et son pic de vitesse : le son se cale sur le pic.
const cue = (f, sfx, gainDb = 0, peak = 0) => { if (sfx) SCORE.push({ frame: f + peak, sfx, gainDb }); return s(f); };

const tl = gsap.timeline({ paused: true, defaults: { ease: "enter" } });
const $ = (q) => document.querySelector(q);
const lines = (id) => gsap.utils.toArray(`${id} .l > span`);

// État initial
gsap.set(["#cap1 .l > span", "#cap2 .l > span", "#cap3 .l > span", "#cap4 .l > span"], { yPercent: 110 });
gsap.set("#phone", { y: 1400 });
gsap.set(["#vReceipt", "#vList"], { yPercent: 100 });
gsap.set("#ticket", { y: 900, rotation: -6 });
gsap.set("#end", { autoAlpha: 0 });
gsap.set("#end svg", { scale: 0.94 });
gsap.set("#eCheck", { scale: 0, transformOrigin: "47px 47px" });
gsap.set("#end .t span", { yPercent: 110 });
gsap.set(["#eS1", "#eS2", "#demo"], { autoAlpha: 0, y: 24 });
gsap.set(".ring", { scale: 0.7, opacity: 0 });
gsap.set("#chipB", { yPercent: 100 });
gsap.set("#toast", { autoAlpha: 0, y: 40 });
gsap.set(".bubble .r, .bubble .meta", { autoAlpha: 0, y: 16 });
["#tk1", "#tk2"].forEach((p) => { const L = $(p).getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
const tick = $("#eTick"); const TL = tick.getTotalLength(); gsap.set(tick, { strokeDasharray: TL, strokeDashoffset: TL });

// ---------- Scène 1 : le ticket papier (f0–75) ----------
tl.to("#ticket", { y: 0, rotation: -3, duration: s(30) }, cue(0, "foley-paper-slide", -2));
tl.to(lines("#cap1")[0], { yPercent: 0, duration: s(18) }, cue(6));
tl.to(lines("#cap1")[1], { yPercent: 0, duration: s(18) }, cue(21, "pop-small-in"));
tl.to("#ticket", { y: 10, rotation: -2, duration: s(20), ease: "none" }, s(30));     // dérive lente pendant la lecture
tl.to("#ticket", { y: -14, duration: s(4), ease: "power1.out" }, s(50));             // anticipation
tl.to("#ticket", { y: 1400, rotation: 14, duration: s(16), ease: "exit" }, cue(54, "whoosh-medium-soft", -2, 11));
tl.to(lines("#cap1"), { yPercent: -110, duration: s(10), ease: "exit", stagger: s(1) }, s(62));

// ---------- Scène 2 : saisie par articles (f66–186) ----------
tl.to("#phone", { y: 0, duration: s(24) }, s(70));
tl.to(lines("#cap2"), { yPercent: 0, duration: s(18), stagger: s(5) }, cue(78, "pop-small-in"));

const taps = [ { f: 100, b: 0, q: 1, tot: 500 }, { f: 115, b: 0, q: 2, tot: 1000 },
               { f: 130, b: 1, q: 1, tot: 1600 }, { f: 145, b: 2, q: 1, tot: 3100 } ];
const totObj = { v: 0 };
const fmt = (n) => Math.round(n).toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, "\u2009") + " FCFA";
taps.forEach((t) => {
  const t0 = cue(t.f, "click-button-medium", 2);
  tl.fromTo(`#b${t.b}`, { scale: 1 }, { scale: 0.9, duration: s(3), ease: "power2.out", immediateRender: false }, t0);
  tl.to(`#b${t.b}`, { scale: 1, duration: s(9), ease: "enter" }, t0 + s(3));
  tl.fromTo(`#b${t.b} .ring`, { scale: 0.7, opacity: 0.45 }, { scale: 1.7, opacity: 0, duration: s(14), ease: "enter", immediateRender: false }, t0);
  // chiffre de quantité : l'ancien monte, le nouveau arrive par dessous (masque)
  const qv = $(`#q${t.b}`);
  const old = qv.lastElementChild;
  const nw = document.createElement("span"); nw.textContent = t.q; qv.appendChild(nw);
  gsap.set(nw, { yPercent: 100 });
  tl.to(old, { yPercent: -100, duration: s(9), ease: "exit" }, t0 + s(1));
  tl.to(nw, { yPercent: 0, duration: s(12) }, t0 + s(3));
  tl.to(totObj, { v: t.tot, duration: s(12), ease: "enter", onUpdate: () => { $("#tot").textContent = fmt(totObj.v); } }, t0 + s(2));
});
tl.fromTo("#tot", { color: "#0f172a" }, { color: "#1e3a8a", duration: s(9), immediateRender: false }, s(147));
tl.to("#phone", { scale: 1.015, duration: s(70), ease: "none" }, s(88));             // vie pendant la scène

// ---------- Scène 3 : le reçu (f180–288) ----------
tl.fromTo("#send", { scale: 1 }, { scale: 0.96, duration: s(3), ease: "power2.out", immediateRender: false }, cue(168, "click-button-medium", 2));
tl.to("#send", { scale: 1, duration: s(9) }, s(171));
tl.to(lines("#cap2"), { yPercent: -110, duration: s(10), ease: "exit", stagger: s(1) }, s(172));
tl.to("#phone", { scale: 1, duration: s(18), ease: "move" }, s(172));
tl.to("#vForm", { yPercent: -100, duration: s(18), ease: "move" }, cue(176, "whoosh-medium-soft", -4, 9));   // poussée de continuité
tl.to("#vReceipt", { yPercent: 0, duration: s(18), ease: "move" }, s(176));
tl.to(lines("#cap3"), { yPercent: 0, duration: s(18), stagger: s(5) }, s(182));
tl.to(".bubble .r", { autoAlpha: 1, y: 0, duration: s(12), stagger: s(3) }, s(186));
tl.to(".bubble .meta", { autoAlpha: 1, y: 0, duration: s(12) }, s(225));
tl.to("#tk1", { strokeDashoffset: 0, duration: s(8), ease: "enter" }, cue(229, "notification-message-out-clear", -2));
tl.to("#tk2", { strokeDashoffset: 0, duration: s(8), ease: "enter" }, s(233));
tl.to(".bubble", { y: -40, duration: s(50), ease: "none" }, s(236));                  // dérive lente de lecture

// ---------- Scène 4 : linge prêt (f282–375) ----------
tl.to(lines("#cap3"), { yPercent: -110, duration: s(10), ease: "exit", stagger: s(1) }, s(282));
tl.to("#vReceipt", { yPercent: -100, duration: s(18), ease: "move" }, cue(284, "whoosh-medium-soft", -4, 9));
tl.to("#vList", { yPercent: 0, duration: s(18), ease: "move" }, s(284));
tl.to(lines("#cap4"), { yPercent: 0, duration: s(18), stagger: s(5) }, s(295));
tl.to("#chipA", { yPercent: -100, duration: s(12), ease: "move" }, cue(315, "tone-step-2"));
tl.to("#chipB", { yPercent: 0, duration: s(12), ease: "move" }, s(315));
tl.to("#toast", { autoAlpha: 1, y: 0, duration: s(18) }, cue(327, "notification-success-clear", -3));
tl.to("#phone", { scale: 1.015, duration: s(60), ease: "none" }, s(300));

// ---------- Scène 5 : fin (f372–450) ----------
tl.to(lines("#cap4"), { yPercent: -110, duration: s(10), ease: "exit", stagger: s(1) }, s(370));
tl.to("#phone", { y: 1400, duration: s(16), ease: "exit" }, cue(372, "whoosh-medium-soft", -6, 11));
tl.set("#end", { autoAlpha: 1 }, s(384));
tl.fromTo("#end svg", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: s(20), immediateRender: false }, s(384));
tl.to("#eCheck", { scale: 1, duration: s(12), ease: "enter" }, cue(396, "sting-warm-short", -2));
tl.to(tick, { strokeDashoffset: 0, duration: s(9), ease: "enter" }, s(400));
tl.to("#end .t span", { yPercent: 0, duration: s(18) }, s(392));
tl.to("#eS1", { autoAlpha: 1, y: 0, duration: s(15) }, s(404));
tl.to("#eS2", { autoAlpha: 1, y: 0, duration: s(15) }, s(408));
tl.to("#demo", { autoAlpha: 1, y: 0, duration: s(15) }, s(414));
tl.to("#end", { scale: 1.02, duration: s(66), ease: "none" }, s(384));
tl.set({}, {}, s(TOTAL));

window.SCORE = SCORE.sort((a, b) => a.frame - b.frame);
window.TOTAL = TOTAL; window.FPS = FPS;
window.seekFrame = (f) => { tl.seek(s(f), false); };
window.qaRects = () => Array.from(document.querySelectorAll("[data-qa], .cap, #end .t, #end .s, #demo, .bubble .r"))
  .map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { id: e.id || e.className || e.tagName, x: r.x, y: r.y, w: r.width, h: r.height,
             o: parseFloat(cs.opacity), vis: cs.visibility, fs: parseFloat(cs.fontSize) }; });
document.fonts.ready.then(() => { window.READY = true; });

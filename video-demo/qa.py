# QA chiffrée : fluidité (vitesse/accélération), chevauchements, tailles minimales.
import json, math, sys
R = json.load(open("out/rects.json"))
MIN_FS = 40
track = {}
for fr in R:
    for e in fr["r"]:
        if e["id"] in ("ticket","phone","cap1","cap2","cap3","cap4"):
            track.setdefault(e["id"], []).append((fr["f"], e["y"] + e["h"]/2, e["x"] + e["w"]/2))
issues = []
for k, pts in track.items():
    v = [math.hypot(pts[i][1]-pts[i-1][1], pts[i][2]-pts[i-1][2]) for i in range(1, len(pts))]
    for i in range(1, len(v)):
        f = pts[i+1][0]
        if v[i-1] < 0.5 and v[i] > 40: issues.append(f"{k} f{f}: départ brutal ({v[i]:.0f} px/f sans accélération)")
        if v[i-1] > 40 and v[i] < 0.5: issues.append(f"{k} f{f}: arrêt net ({v[i-1]:.0f} px/f -> 0)")
    run = 0
    for i in range(1, len(v)):
        if v[i] > 2 and abs(v[i]-v[i-1]) < 0.05: run += 1
        else: run = 0
        if run == 6: issues.append(f"{k} f{pts[i+1][0]}: vitesse constante > 6 images (> 2 px/f)")
    print(f"{k:7s} vitesse max {max(v):6.1f} px/f")
# Chevauchement légende / bloc principal, et tailles
for fr in R:
    vis = [e for e in fr["r"] if e["o"] > 0.05 and e["vis"] != "hidden" and e["y"] < 1920 and e["y"]+e["h"] > 0]
    caps = [e for e in vis if str(e["id"]).startswith("cap") and e["y"] < 1000]
    blocks = [e for e in vis if e["id"] in ("ticket","phone")]
    for c in caps:
        for b in blocks:
            if c["y"]+c["h"] > b["y"]+2 and b["y"] < 1920 and c["y"] < b["y"]+b["h"]:
                issues.append(f"f{fr['f']}: {c['id']} chevauche {b['id']} ({c['y']+c['h']:.0f} > {b['y']:.0f})")
    for e in vis:
        if e["fs"] < MIN_FS and e["id"] not in ("STAGE",) and e["h"] > 0 and e["w"] > 0 and e["id"] in ("demo","s","r","r b"):
            issues.append(f"f{fr['f']}: {e['id']} police {e['fs']} px < {MIN_FS}")
# marges de sécurité (64 px) sur les éléments au repos
for fr in R:
    for e in fr["r"]:
        if e["o"] > 0.5 and e["id"] in ("phone","cap1","cap2","cap3","cap4") and 0 < e["y"] < 1920:
            if e["x"] < 60 or e["x"]+e["w"] > 1020: issues.append(f"f{fr['f']}: {e['id']} sort des marges latérales")
issues = list(dict.fromkeys(issues))
print(f"\n{len(issues)} alerte(s)")
for i in issues[:40]: print(" -", i)

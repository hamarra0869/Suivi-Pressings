# Mixe les bruitages d'après la partition : chaque son est placé pour que son point de synchro tombe sur l'image clé.
import json, subprocess, sys
FPS = 30; TOTAL = 450
score = json.load(open("out/score.json")); meta = json.load(open("sons/sons.json"))
ins, chains = [], []
for i, c in enumerate(score):
    m = meta[c["sfx"]]
    start = max(0.0, c["frame"] / FPS - m["sync"]["at"])
    gain = c["gainDb"] + (-23 - m["level"]["lufs"])   # ramène chaque son à -23 LUFS avant le gain de la partition
    ins += ["-i", f"sons/{c['sfx']}.wav"]
    chains.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={gain}dB,adelay={int(start*1000)}|{int(start*1000)}[a{i}]")
    print(f"f{c['frame']:3d}  {start:5.2f}s  {c['sfx']:32s} {gain:+.1f} dB")
mixin = "".join(f"[a{i}]" for i in range(len(score)))
fc = ";".join(chains) + f";{mixin}amix=inputs={len(score)}:normalize=0,apad,atrim=0:{TOTAL/FPS}[m]"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-filter_complex", fc, "-map", "[m]", "-c:a", "pcm_s16le", "out/mix_raw.wav"], check=True)

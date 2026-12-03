"""Gera efeitos sonoros e a música de fundo (tudo sintetizado, sem direitos autorais).
Uso: python3 scripts/gerar_sfx.py  -> escreve em public/sfx e public/musica
Os sons de meme (fahhh.wav, aiaiai.wav) podem ser trocados pelos originais com o mesmo nome."""
import numpy as np, soundfile as sf, os
SR = 48000
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "public")

def t(d): return np.arange(int(d * SR)) / SR
def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def lowpass(x, cut):
    # filtro de um polo simples, aplicado duas vezes
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for _ in range(2):
        for i in range(len(x)):
            s = (1 - a) * x[i] + a * s; y[i] = s
        x = y.copy()
    return y
def saw(freq_curve):
    ph = np.cumsum(freq_curve) / SR
    return 2 * (ph - np.floor(ph + 0.5))
def save(name, x, folder="sfx"):
    x = np.stack([x, x], axis=1)
    sf.write(os.path.join(OUT, folder, name), x.astype(np.float32), SR)

# Trombone triste: wah wah wah waaaah
notes = [(293.7, 0.42), (277.2, 0.42), (261.6, 0.42), (246.9, 1.3)]
parts = []
for i, (f, d) in enumerate(notes):
    tt = t(d)
    vib = 1 + (0.025 * np.sin(2 * np.pi * 5.5 * tt) * np.clip((tt - 0.2) * 2, 0, 1) if i == 3 else 0)
    bend = 1 - 0.03 * np.clip(tt / d, 0, 1) if i == 3 else 1
    x = saw(f * vib * bend * np.ones_like(tt)) + 0.5 * saw(2.005 * f * np.ones_like(tt))
    wah = 0.5 - 0.5 * np.cos(2 * np.pi * np.clip(tt / min(d, 0.4), 0, 1))  # abre e fecha
    cut = 400 + 1600 * (wah if i < 3 else np.clip(tt * 3, 0, 1) * (1 - 0.6 * tt / d))
    y = np.zeros_like(x); s = 0.0
    for k in range(len(x)):
        a = np.exp(-2 * np.pi * cut[k] / SR); s = (1 - a) * x[k] + a * s; y[k] = s
    parts.append(y * env(len(y), 0.02, 0.08 if i < 3 else 0.5))
save("trombone.wav", norm(np.concatenate(parts), 0.8))

# Boom grave (estilo "vine boom")
tt = t(1.6)
f = 40 + 90 * np.exp(-tt * 9)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
boom += 0.4 * np.tanh(4 * boom)
click = rng.standard_normal(len(tt)) * np.exp(-tt * 120) * 0.5
save("boom.wav", norm(np.tanh(1.8 * (boom + lowpass(click, 2500)))))

# Whoosh (transição)
tt = t(0.7)
n = rng.standard_normal(len(tt))
sweep = np.zeros_like(n); s = 0.0
for k in range(len(n)):
    cut = 300 + 5000 * np.sin(np.pi * k / len(n)) ** 2
    a = np.exp(-2 * np.pi * cut / SR); s = (1 - a) * n[k] + a * s; sweep[k] = s
save("whoosh.wav", norm(sweep * np.sin(np.pi * tt / 0.7) ** 2, 0.7))

# Clique de peça (madeira)
tt = t(0.18)
wood = (np.sin(2 * np.pi * 1150 * tt) + 0.6 * np.sin(2 * np.pi * 1730 * tt)) * np.exp(-tt * 45)
wood += lowpass(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 150) * 2
save("peca.wav", norm(wood, 0.8))

# Carimbo do "??" (impacto curto e seco)
tt = t(0.35)
hit = np.sin(2 * np.pi * (70 + 120 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
hit += lowpass(rng.standard_normal(len(tt)), 1800) * np.exp(-tt * 40) * 1.5
save("carimbo.wav", norm(np.tanh(2 * hit)))

# Riser de suspense
tt = t(1.4)
fr = 200 * (2 ** (tt * 2.2))
riser = (saw(fr) * 0.5 + lowpass(rng.standard_normal(len(tt)), 4000) * 0.6) * (tt / 1.4) ** 2
save("riser.wav", norm(lowpass(riser, 6000), 0.6))

# Arranhão de disco (pausa dramática)
tt = t(0.45)
fr = 900 * np.exp(-tt * 6) + 120
scr = saw(fr) * 0.6 + rng.standard_normal(len(tt)) * 0.3
scr = lowpass(scr, 3500) * env(len(tt), 0.005, 0.15)
save("arranhao.wav", norm(scr, 0.7))

# Música de fundo: groove leve em Lá menor, 100 BPM, 16 compassos (loop)
bpm = 100; beat = 60 / bpm; bars = 16; L = int(bars * 4 * beat * SR)
mus = np.zeros(L)
def add(x, start):
    i = int(start * SR); j = min(L, i + len(x)); mus[i:j] += x[: j - i]
kick_t = t(0.35); kick = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-kick_t * 35)) / SR) * np.exp(-kick_t * 9)
hat_t = t(0.06); hat = rng.standard_normal(len(hat_t)) * np.exp(-hat_t * 90)
hat = hat - lowpass(hat, 6000)
snap_t = t(0.2); snap = lowpass(rng.standard_normal(len(snap_t)), 5000) * np.exp(-snap_t * 30)
prog = [(110.0, [220.0, 261.6, 329.6]), (87.3, [174.6, 220.0, 261.6]), (130.8, [261.6, 329.6, 392.0]), (98.0, [196.0, 246.9, 293.7])]
for bar in range(bars):
    root, chord = prog[bar % 4]
    b0 = bar * 4 * beat
    for q in range(4):
        add(kick * 0.9, b0 + q * beat) if q in (0, 2) else add(snap * 0.35, b0 + q * beat)
        if q == 2 and bar % 2: add(kick * 0.5, b0 + (q + 0.75) * beat)
    for e in range(8):
        add(hat * (0.18 if e % 2 else 0.1), b0 + e * beat / 2 + (0.03 if e % 2 else 0))
    for e in [0, 1.5, 2, 3, 3.5]:
        bt = t(beat * 0.45)
        add(np.sin(2 * np.pi * root / 2 * bt) * np.exp(-bt * 5) * 0.55, b0 + e * beat)
    for e in range(8):  # arpejo de pluck
        fq = chord[(e + bar) % 3] * (2 if e % 4 == 3 else 1)
        pt = t(0.3)
        pl = (np.sin(2 * np.pi * fq * pt) + 0.3 * np.sin(4 * np.pi * fq * pt)) * np.exp(-pt * 14)
        add(pl * 0.16, b0 + e * beat / 2)
save("fundo.wav", norm(np.tanh(mus * 1.2), 0.7), folder="musica")
print("ok")

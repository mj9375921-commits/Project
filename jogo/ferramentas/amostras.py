"""Corta e junta as notas dos instrumentos em um MP3 por instrumento.

Uso: python3 ferramentas/amostras.py <pasta com tonejs-instrument-*> public/som
Escreve tambem src/audio/notas.json com a posicao de cada nota.
"""
import glob, json, subprocess, sys
import numpy as np

TAXA = 44100
ESCOLHA = {
    "violao": ("guitar-nylon", "D2 Fs2 A2 Cs3 E3 G3 B3 Ds4 Fs4 A4 Cs5 E5 G5", 3.2, 80),
    "flauta": ("flute", "C4 E4 A4 C5 E5 A5 C6 E6", 3.4, 64),
    "violoncelo": ("cello", "C2 F2 A2 D3 Fs3 B3 E4 A4", 3.2, 64),
    "harpa": ("harp", "A2 E3 B3 F4 C5 G5 D6", 3.0, 64),
    "baixo": ("contrabass", "Fs1 As1 D2 Fs2 A2 Cs3", 3.2, 64),
    "harmonio": ("harmonium", "D2 Gs2 D3 Gs3 D4 Gs4 D5", 4.6, 64),
    "violino": ("violin", "G3 C4 E4 A4 C5 E5 A5 C6", 3.8, 64),
    "clarinete": ("clarinet", "F3 As3 D4 F4 As4 D5 F5", 3.0, 64),
}
NOMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]


def midi(n):
    return NOMES.index(n[:-1]) + 12 * (int(n[-1]) + 1)


def ler(arq):
    cru = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(TAXA), "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(cru, np.float32).copy()


def altura(x, esperado):
    """Semitons entre a nota medida e a esperada, pela autocorrelacao."""
    i = int(0.25 * TAXA)
    j = x[i:i + 16384]
    if len(j) < 16384:
        j = x[-16384:]
    j = (j - j.mean()) * np.hanning(len(j))
    e = np.fft.rfft(j, 65536)
    ac = np.fft.irfft(np.abs(e) ** 2)
    f0 = 440 * 2 ** ((esperado - 69) / 12)
    melhor = None
    for oitava in (-12, 0, 12):
        t0 = TAXA / (f0 * 2 ** (oitava / 12))
        a, b = int(t0 * 0.94), int(t0 * 1.06) + 2
        k = a + int(np.argmax(ac[a:b]))
        v = ac[k] / ac[0]
        if 0 < k < len(ac) - 1:
            d = ac[k - 1] - 2 * ac[k] + ac[k + 1]
            p = k + 0.5 * (ac[k - 1] - ac[k + 1]) / d if d else k
        else:
            p = k
        melhor = melhor or []
        melhor.append((oitava, v, 12 * np.log2(TAXA / p / f0)))
    return melhor


fonte, destino = sys.argv[1:3]
mapa = {}
for nome, (pasta, notas, dur, kbps) in ESCOLHA.items():
    notas = notas.split()
    vaga = dur + 0.15
    desvio = []
    fita = np.zeros(int((vaga * len(notas) + 0.2) * TAXA), np.float32)
    for i, n in enumerate(notas):
        arq = glob.glob(f"{fonte}/tonejs-instrument-{pasta}-mp3-*/package/{n}.mp3")[0]
        x = ler(arq)
        pico = np.abs(x).max()
        ini = max(0, int(np.argmax(np.abs(x) > pico * 0.03)) - 120)
        x = x[ini:ini + int(dur * TAXA)]
        x = x / np.sqrt(np.mean(x[: int(0.9 * TAXA)] ** 2)) * 0.13
        x = x / max(1.0, np.abs(x).max() / 0.95)
        solta = min(len(x), int(0.5 * TAXA))
        x[-solta:] *= np.cos(np.linspace(0, np.pi / 2, solta)) ** 2
        p = int((i * vaga + 0.05) * TAXA)
        fita[p:p + len(x)] = x
        medida = altura(x, midi(n))
        # Vibrato engana a medida: so corrige desvio pequeno e claro.
        desvio.append(round(medida[1][2], 2) if abs(medida[1][2]) < 0.15 else 0)
        m = " ".join(f"{o:+d}:{v:.2f}({c:+.2f})" for o, v, c in medida)
        print(f"{nome:10s} {n:4s} {len(x) / TAXA:.2f}s  {m}")
    mapa[nome] = {"vaga": round(vaga, 3), "notas": [midi(n) for n in notas], "desvio": desvio,
                  # Onde a primeira nota comeca: cada navegador atrasa o MP3 de um jeito.
                  "ini": round(int(np.argmax(np.abs(fita) > 0.02)) / TAXA, 4)}
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1", "-i", "-",
         "-b:a", f"{kbps}k", f"{destino}/{nome}.mp3"],
        input=fita.tobytes(), check=True)
json.dump(mapa, open("src/audio/notas.json", "w"), indent=1)

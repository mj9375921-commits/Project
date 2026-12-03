"""Gera a narração (Kokoro TTS, PT-BR) a partir de src/roteiro.json.
Uso: python3 scripts/gerar_voz.py <pasta-com-kokoro-v1.0.onnx-e-voices-v1.0.bin> [voz] [velocidade]
Escreve public/voz/<id>.wav e src/duracoes-voz.json (segundos)."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
raiz = os.path.join(os.path.dirname(__file__), "..")
modelos = sys.argv[1]
voz = sys.argv[2] if len(sys.argv) > 2 else "pm_alex"
vel = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
k = Kokoro(os.path.join(modelos, "kokoro-v1.0.onnx"), os.path.join(modelos, "voices-v1.0.bin"))
roteiro = json.load(open(os.path.join(raiz, "src", "roteiro.json")))
dur = {}
for b in roteiro:
    a, sr = k.create(b.get("tts", b["fala"]), voice=voz, speed=vel, lang="pt-br")
    # corta silêncio do começo/fim (limiar -45 dB) e deixa 40 ms de folga
    nz = np.where(np.abs(a) > 10 ** (-45 / 20))[0]
    a = a[max(0, nz[0] - int(0.04 * sr)): nz[-1] + int(0.04 * sr)]
    sf.write(os.path.join(raiz, "public", "voz", b["id"] + ".wav"), a, sr)
    dur[b["id"]] = round(len(a) / sr, 3)
    print(b["id"], dur[b["id"]], b["fala"])
json.dump(dur, open(os.path.join(raiz, "src", "duracoes-voz.json"), "w"), indent=1)
print("total fala:", round(sum(dur.values()), 2), "s")

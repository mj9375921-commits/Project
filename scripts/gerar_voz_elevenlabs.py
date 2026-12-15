"""Gera a narração com o ElevenLabs a partir de src/roteiro.json.
Uso: python3 scripts/gerar_voz_elevenlabs.py [voice_id] [velocidade] [roteiro.json] [pasta_wav] [duracoes.json]
Padrão: src/roteiro.json -> public/voz/ e src/duracoes-voz.json (vídeo "Erros 1 em 1 milhão").
Vídeos novos: passe os caminhos da pasta do vídeo (ver CLAUDE.md).
A chave vai no cabeçalho xi-api-key (no ambiente da nuvem o proxy coloca sozinho;
no seu PC, defina ELEVENLABS_API_KEY).
Escreve public/voz/<id>.wav e src/duracoes-voz.json."""
import json, os, sys, subprocess, tempfile, urllib.request
raiz = os.path.join(os.path.dirname(__file__), "..")
voz = sys.argv[1] if len(sys.argv) > 1 else "nPczCjzI2devNBz1zQrb"  # Brian
vel = float(sys.argv[2]) if len(sys.argv) > 2 else 1.08
chave = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")
# Como falar as casas do tabuleiro
TROCAS = {"d2": "dê dois", "e5": "é cinco", "f2": "éfe dois", "e3": "é três", "h7": "agá sete", "g1": "gê um", "e4": "é quatro", "f3": "éfe três", "c4": "cê quatro", "f7": "éfe sete", "d6": "dê seis", "b8": "bê oito", "d7": "dê sete", "f6": "éfe seis", "e7": "é sete", "d5": "dê cinco", "e6": "é seis", "h6": "agá seis", "g4": "gê quatro", "h4": "agá quatro", "d8": "dê oito", "g5": "gê cinco", "g6": "gê seis", "h5": "agá cinco", "f7": "éfe sete", "d6": "dê seis", "b8": "bê oito", "d7": "dê sete", "f6": "éfe seis", "…": "..."}
arq_roteiro = sys.argv[3] if len(sys.argv) > 3 else os.path.join(raiz, "src", "roteiro.json")
pasta_wav = sys.argv[4] if len(sys.argv) > 4 else os.path.join(raiz, "public", "voz")
arq_dur = sys.argv[5] if len(sys.argv) > 5 else os.path.join(raiz, "src", "duracoes-voz.json")
os.makedirs(pasta_wav, exist_ok=True)
roteiro = json.load(open(arq_roteiro))
textos = []
for b in roteiro:
    t = b["fala"]
    for a, c in TROCAS.items():
        t = t.replace(a, c)
    textos.append(t)
dur = {}
for i, b in enumerate(roteiro):
    corpo = {
        "text": textos[i],
        "model_id": "eleven_multilingual_v2",
        "language_code": "pt",
        "previous_text": textos[i - 1] if i else None,
        "next_text": textos[i + 1] if i + 1 < len(textos) else None,
        "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": vel},
    }
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voz}?output_format=mp3_44100_128",
        data=json.dumps(corpo).encode(),
        headers={"Content-Type": "application/json", "xi-api-key": chave},
    )
    with urllib.request.urlopen(req, timeout=120) as r, tempfile.NamedTemporaryFile(suffix=".mp3") as tmp:
        tmp.write(r.read()); tmp.flush()
        saida = os.path.join(pasta_wav, b["id"] + ".wav")
        # corta silêncio do começo e do fim
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af",
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse",
            "-ar", "44100", "-ac", "1", saida], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", saida]))
    dur[b["id"]] = round(d, 3)
    print(b["id"], dur[b["id"]], textos[i])
json.dump(dur, open(arq_dur, "w"), indent=1)
print("total fala:", round(sum(dur.values()), 2), "s")
# Conta os créditos gastos (a chave não tem permissão de ler o saldo): 1 caractere = 1 crédito
import datetime
arq_uso = os.path.join(raiz, "content", "elevenlabs-uso.json")
uso = json.load(open(arq_uso))
gasto = sum(len(t) for t in textos)
uso["historico"].append({"data": datetime.date.today().isoformat(), "o_que": os.path.relpath(arq_roteiro, raiz), "caracteres": gasto})
json.dump(uso, open(arq_uso, "w"), ensure_ascii=False, indent=1)
inicio = datetime.date.fromisoformat(uso["ciclo_comeca"])
hoje = datetime.date.today()
meses = (hoje.year - inicio.year) * 12 + hoje.month - inicio.month - (hoje.day < inicio.day)
ciclo = inicio.replace(year=inicio.year + (inicio.month - 1 + meses) // 12, month=(inicio.month - 1 + meses) % 12 + 1)
no_ciclo = sum(h["caracteres"] for h in uso["historico"] if datetime.date.fromisoformat(h["data"]) >= ciclo)
resta = uso["limite_mensal"] - no_ciclo
print(f"créditos ElevenLabs: gastos {no_ciclo} no ciclo que começou em {ciclo}, restam ~{resta}")
if resta <= uso["avisar_quando_restar"]:
    print("AVISO: créditos do ElevenLabs acabando — avise o dono no resumo!")

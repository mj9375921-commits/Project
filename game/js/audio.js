/* =====================================================================
 * A Chama de Lumen — audio.js
 * Sintetizador chiptune próprio (Web Audio, sem bibliotecas) + trilhas
 * originais compostas para o jogo + efeitos sonoros.
 *
 * O mesmo arquivo roda no navegador (window.AudioSys) e em Node
 * (module.exports), para que game/tools/music/render.js e analyze.js
 * usem EXATAMENTE os mesmos dados e o mesmo compilador de notas.
 *
 * Canais (estilo NES): p1 e p2 = ondas de pulso (duty 12,5/25/50 %),
 * tri = triângulo de 32 degraus, noi = ruído LFSR (modo longo e curto).
 * Envelopes, vibrato, arpejos e pitch-slides são atualizados a 60 Hz
 * (como um driver de som de NES) e viram automação de AudioParam.
 *
 * ---------------------------------------------------------------------
 * NOTAÇÃO DAS MÚSICAS (texto estilo tracker; 1 passo = 1 semicolcheia)
 *   D5/4     nota Ré da 5ª oitava durando 4 passos (= 1 semínima)
 *   C#5/2    sustenido;  Bb4/2  bemol
 *   C#5!/2   "!" = cromatismo proposital (o analisador aceita fora do tom)
 *   D3?/4    "?" = nota de baixo fora do acorde de propósito (pedal)
 *   D4:m/16  arpejo do acorde (m, M, 7, M7, m7, dim, aug, sus2, sus4, 5, 6, m6, add9)
 *   r/4      pausa          ~/4  liga (prolonga a nota anterior)
 *   |        barra de compasso (o analisador confere a soma de cada compasso)
 *   [ ... ]x4  repete o trecho 4 vezes
 *   v8       volume das notas seguintes (1..15)
 *   @inst    troca de instrumento no meio do canal
 *   Bateria (canal noi): k bumbo, s caixa, h chimbal, o chimbal aberto,
 *   c prato, t tom, d gota (ruído curto/metálico)
 * Acordes (linha "chords"): Dm/16 Bb/8 A7/8 D!/8 ("!" = acorde com nota fora do tom, de propósito).
 * Tom da seção: 'D minor +C#' = Ré menor natural aceitando também C#.
 * ===================================================================== */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------
  // 1. Teoria musical básica
  // ------------------------------------------------------------------
  var LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function pcOf(name) {
    var p = LETTER[name[0]];
    if (name[1] === '#') p++; else if (name[1] === 'b') p--;
    return (p + 12) % 12;
  }
  function noteToMidi(name, oct) {
    var p = LETTER[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
    return (oct + 1) * 12 + p;
  }
  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function noteFreq(n) { // 'C6' -> Hz (para SFX)
    if (typeof n === 'number') return n;
    var m = /^([A-G](?:#|b)?)(-?\d)$/.exec(n);
    return midiToFreq(noteToMidi(m[1], +m[2]));
  }

  var QUAL = {
    M: [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
    sus2: [0, 2, 7], sus4: [0, 5, 7], '7': [0, 4, 7, 10], M7: [0, 4, 7, 11],
    maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '5': [0, 7, 12], '6': [0, 4, 7, 9],
    m6: [0, 3, 7, 9], add9: [0, 4, 7, 14]
  };
  var SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], ionian: [0, 2, 4, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
    minor: [0, 2, 3, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10],
    'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
    'phrygian dominant': [0, 1, 4, 5, 7, 8, 10]
  };
  function parseKey(str) {
    var parts = str.split(/\s+\+/);
    var head = /^([A-G](?:#|b)?)\s+(.+)$/.exec(parts[0].trim());
    if (!head || !SCALES[head[2]]) throw new Error('tom inválido: ' + str);
    var tonic = pcOf(head[1]), pcs = {};
    SCALES[head[2]].forEach(function (i) { pcs[(tonic + i) % 12] = true; });
    var extra = [];
    for (var i = 1; i < parts.length; i++) { var e = pcOf(parts[i].trim()); pcs[e] = true; extra.push(e); }
    return { tonic: tonic, mode: head[2], pcs: pcs, extra: extra, text: str };
  }

  // ------------------------------------------------------------------
  // 2. Parser da notação
  // ------------------------------------------------------------------
  function expandRepeats(src) {
    var s = src, re = /\[([^\[\]]*)\]x(\d+)/, guard = 0;
    while (re.test(s)) {
      s = s.replace(re, function (m0, body, n) {
        var out = []; for (var i = 0; i < +n; i++) out.push(body);
        return ' ' + out.join(' ') + ' ';
      });
      if (++guard > 500) throw new Error('repetição mal formada');
    }
    return s;
  }
  var NOTE_RE = /^([A-G](?:#|b)?)(-?\d)([!?]*)(?::([A-Za-z0-9]+))?(?:\/(\d+))?$/;
  var DRUM_RE = /^([kshoctd])(?:\/(\d+))?$/;
  var REST_RE = /^([r~])(?:\/(\d+))?$/;
  var CHORD_RE = /^([A-G](?:#|b)?)(maj7|M7|m7|m6|m|dim|aug|sus2|sus4|add9|7|6|5)?(!?)(?:\/(\d+))?$/;

  function parseLine(src, kind, transpose) {
    var toks = expandRepeats(src).split(/\s+/).filter(Boolean);
    var items = [], bars = [], step = 0, lastDur = 4, vel = 15, inst = null, m, d;
    transpose = transpose || 0;
    for (var ti = 0; ti < toks.length; ti++) {
      var tk = toks[ti];
      if (tk === '|') { bars.push(step); continue; }
      if ((m = /^v(\d+)$/.exec(tk))) { vel = Math.max(0, Math.min(15, +m[1])); continue; }
      if ((m = /^@(\w+)$/.exec(tk))) { inst = m[1]; continue; }
      if ((m = REST_RE.exec(tk))) {
        d = m[2] ? +m[2] : lastDur; lastDur = d;
        if (m[1] === '~') {
          var last = items[items.length - 1];
          if (!last) throw new Error('liga "~" sem nota anterior');
          last.dur += d;
        } else items.push({ type: 'rest', step: step, dur: d });
        step += d; continue;
      }
      if (kind === 'drum') {
        m = DRUM_RE.exec(tk);
        if (!m) throw new Error('token de bateria inválido: ' + tk);
        d = m[2] ? +m[2] : lastDur; lastDur = d;
        items.push({ type: 'drum', drum: m[1], step: step, dur: d, vel: vel, tok: tk });
        step += d; continue;
      }
      m = NOTE_RE.exec(tk);
      if (!m) throw new Error('token de nota inválido: ' + tk);
      d = m[5] ? +m[5] : lastDur; lastDur = d;
      var chord = null;
      if (m[4]) { chord = QUAL[m[4]]; if (!chord) throw new Error('acorde de arpejo inválido: ' + tk); }
      items.push({
        type: 'note', step: step, dur: d, midi: noteToMidi(m[1], +m[2]) + transpose,
        chord: chord, quality: m[4] || null, vel: vel, inst: inst,
        chrom: m[3].indexOf('!') >= 0, pass: m[3].indexOf('?') >= 0, tok: tk
      });
      step += d;
    }
    return { items: items, bars: bars, total: step };
  }

  function parseChordLine(src, transpose) {
    var toks = expandRepeats(src).split(/\s+/).filter(Boolean);
    var items = [], bars = [], step = 0, lastDur = 16, m;
    toks.forEach(function (tk) {
      if (tk === '|') { bars.push(step); return; }
      m = CHORD_RE.exec(tk);
      if (!m) throw new Error('acorde inválido: ' + tk);
      var d = m[4] ? +m[4] : lastDur; lastDur = d;
      var q = m[2] || 'M';
      items.push({ step: step, dur: d, root: (pcOf(m[1]) + (transpose || 0) % 12 + 12) % 12, ints: QUAL[q], sym: tk, chrom: m[3] === '!' });
      step += d;
    });
    return { items: items, bars: bars, total: step };
  }

  // ------------------------------------------------------------------
  // 3. Formas de onda (coeficientes de Fourier compartilhados)
  //    x(t) = Σ real[k]·cos(2πkt) + imag[k]·sin(2πkt)   (fórmula do PeriodicWave)
  // ------------------------------------------------------------------
  var HARM = 128;
  var waveCache = {};
  function waveCoeffs(key) {
    if (waveCache[key]) return waveCache[key];
    var real = new Float32Array(HARM + 1), imag = new Float32Array(HARM + 1), k;
    if (key === 'tri') {
      // triângulo de 32 degraus (como o 2A03): amostrado e decomposto por DFT
      var M = 2048, x = new Float64Array(M), i;
      for (i = 0; i < M; i++) {
        var stepIdx = Math.floor(i * 32 / M);               // 0..31
        var lvl = stepIdx < 16 ? 15 - stepIdx : stepIdx - 16; // 15..0,0..15
        x[i] = (lvl - 7.5) / 7.5;
      }
      for (k = 1; k <= HARM; k++) {
        var re = 0, im = 0;
        for (i = 0; i < M; i++) { var ph = 2 * Math.PI * k * i / M; re += x[i] * Math.cos(ph); im += x[i] * Math.sin(ph); }
        real[k] = 2 * re / M; imag[k] = 2 * im / M;
      }
    } else {
      var duty = { p125: 0.125, p250: 0.25, p500: 0.5 }[key];
      if (!duty) throw new Error('onda desconhecida ' + key);
      for (k = 1; k <= HARM; k++) {
        real[k] = 2 * Math.sin(2 * Math.PI * k * duty) / (Math.PI * k);
        imag[k] = 2 * (1 - Math.cos(2 * Math.PI * k * duty)) / (Math.PI * k);
      }
    }
    // normaliza: pico da onda limitada em banda = 1
    var peak = 0, N = 2048;
    for (var n = 0; n < N; n++) {
      var v = 0;
      for (k = 1; k <= HARM; k++) { var a = 2 * Math.PI * k * n / N; v += real[k] * Math.cos(a) + imag[k] * Math.sin(a); }
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    for (k = 1; k <= HARM; k++) { real[k] /= peak; imag[k] /= peak; }
    waveCache[key] = { real: real, imag: imag };
    return waveCache[key];
  }
  function waveKey(wave, duty) {
    if (wave === 'tri') return 'tri';
    var d = duty || 0.5;
    return d <= 0.13 ? 'p125' : d <= 0.3 ? 'p250' : 'p500';
  }

  // Ruído: registrador LFSR de 15 bits (modo longo: realimentação bit1, 32767 passos;
  // modo curto: bit6, 93 passos, som metálico). 1 passo do LFSR = 1 amostra a 44,1 kHz;
  // o "pitch" do ruído é o playbackRate.
  var NOISE_SR = 44100;
  var noiseCache = {};
  function makeNoise(mode) {
    if (noiseCache[mode]) return noiseCache[mode];
    var len = mode === 'short' ? 93 : 32767, tap = mode === 'short' ? 6 : 1;
    var out = new Float32Array(len), reg = 1;
    for (var i = 0; i < len; i++) {
      var fb = (reg & 1) ^ ((reg >> tap) & 1);
      reg = (reg >> 1) | (fb << 14);
      out[i] = (reg & 1) ? -0.85 : 0.85;
    }
    noiseCache[mode] = out;
    return out;
  }

  // ------------------------------------------------------------------
  // 4. Instrumentos
  //    a/d/r em segundos, s = nível de sustentação (0..1), gate = fração da nota
  //    vib = { delay s, rate Hz, depth cents }, arp = quadros (1/60 s) por nota do arpejo
  // ------------------------------------------------------------------
  var INSTR = {
    lead:    { wave: 'pulse', duty: 0.25, a: 0.008, d: 0.20, s: 0.70, r: 0.10, vib: { delay: 0.22, rate: 5.5, depth: 14 } },
    lead50:  { wave: 'pulse', duty: 0.5, a: 0.010, d: 0.30, s: 0.60, r: 0.14, vib: { delay: 0.28, rate: 5.0, depth: 12 } },
    thin:    { wave: 'pulse', duty: 0.125, a: 0.006, d: 0.25, s: 0.55, r: 0.10, vib: { delay: 0.20, rate: 6.0, depth: 10 } },
    soft:    { wave: 'pulse', duty: 0.5, a: 0.060, d: 0.40, s: 0.60, r: 0.30, vib: { delay: 0.35, rate: 4.5, depth: 12 }, vol: 0.9 },
    reed:    { wave: 'pulse', duty: 0.25, a: 0.010, d: 0.15, s: 0.65, r: 0.08, vib: { delay: 0.08, rate: 6.5, depth: 22 } },
    bell:    { wave: 'pulse', duty: 0.5, a: 0.003, d: 1.20, s: 0.0, r: 0.30 },
    pluck:   { wave: 'pulse', duty: 0.25, a: 0.002, d: 0.12, s: 0.25, r: 0.05, vol: 0.9 },
    drip:    { wave: 'pulse', duty: 0.125, a: 0.001, d: 0.18, s: 0.0, r: 0.05 },
    pad:     { wave: 'pulse', duty: 0.125, a: 0.20, d: 0.50, s: 0.70, r: 0.35, vol: 0.85 },
    arp:     { wave: 'pulse', duty: 0.125, a: 0.005, d: 0.35, s: 0.45, r: 0.06, arp: 2 },
    arpslow: { wave: 'pulse', duty: 0.25, a: 0.030, d: 0.60, s: 0.40, r: 0.20, arp: 4, vol: 0.85 },
    arpfast: { wave: 'pulse', duty: 0.25, a: 0.002, d: 0.10, s: 0.55, r: 0.03, arp: 1, vol: 0.8 },
    stab:    { wave: 'pulse', duty: 0.5, a: 0.002, d: 0.14, s: 0.20, r: 0.05, arp: 2, gate: 0.6, vol: 0.9 },
    bass:    { wave: 'tri', a: 0.004, d: 0, s: 1, r: 0.03 },
    bassS:   { wave: 'tri', a: 0.003, d: 0, s: 1, r: 0.02, gate: 0.75 }
  };
  // Bateria: cada peça é uma lista de vozes (ruído + varredura de triângulo/pulso)
  var DRUMS = {
    k: [{ wave: 'tri', f: 160, to: 45, time: 0.09, a: 0.001, d: 0.13, s: 0, vol: 1.0 },
        { wave: 'noise', mode: 'long', f: 0.12, a: 0.001, d: 0.06, s: 0, vol: 0.45 }],
    s: [{ wave: 'noise', mode: 'long', f: 0.55, a: 0.001, d: 0.15, s: 0, vol: 0.8 },
        { wave: 'pulse', duty: 0.5, f: 230, to: 150, time: 0.06, a: 0.001, d: 0.07, s: 0, vol: 0.22 }],
    h: [{ wave: 'noise', mode: 'long', f: 1.0, a: 0.001, d: 0.035, s: 0, vol: 0.38 }],
    o: [{ wave: 'noise', mode: 'long', f: 1.0, a: 0.001, d: 0.22, s: 0, vol: 0.32 }],
    c: [{ wave: 'noise', mode: 'long', f: 0.8, a: 0.001, d: 1.0, s: 0, vol: 0.5 }],
    t: [{ wave: 'tri', f: 200, to: 90, time: 0.15, a: 0.001, d: 0.18, s: 0, vol: 0.9 },
        { wave: 'noise', mode: 'long', f: 0.2, a: 0.001, d: 0.08, s: 0, vol: 0.3 }],
    d: [{ wave: 'noise', mode: 'short', f: 0.6, a: 0.001, d: 0.05, s: 0, vol: 0.3 }]
  };

  // ------------------------------------------------------------------
  // 5. Compilação de uma voz -> evento com automação
  //    evento = { t, end, wave, key, g:[t0,v0,t1,v1,...] (rampa linear),
  //               p:[[t,valor,'s'|'l'|'e'],...] (freq em Hz ou playbackRate) }
  //    tempos de g/p relativos ao início do evento.
  // ------------------------------------------------------------------
  var FRAME = 1 / 60;
  function buildVoice(o, t) {
    var a = Math.max(o.a || 0, 0.002), d = o.d || 0, s = o.s == null ? 1 : o.s, r = Math.max(o.r || 0, 0.01);
    if (d <= 0) { d = 0; s = 1; }
    var hold = Math.max(o.hold, 0.005), pk = o.peak, end;
    var env = function (x) {
      if (x < a) return pk * x / a;
      if (d > 0 && x < a + d) return pk * (1 - (1 - s) * (x - a) / d);
      return pk * s;
    };
    var g = [0, 0];
    if (s === 0 && a + d <= hold) {            // decai até zero antes de soltar a nota
      g.push(a, pk, a + d, 0); end = a + d;
    } else {
      if (hold <= a) g.push(hold, env(hold));
      else {
        g.push(a, pk);
        if (d > 0) { if (hold < a + d) g.push(hold, env(hold)); else g.push(a + d, pk * s); }
        if (g[g.length - 2] < hold) g.push(hold, env(hold));
      }
      g.push(hold + r, 0); end = hold + r;
    }
    var f0 = o.base, p = [], x;
    var baseAt = function (x) {
      var sl = o.slide;
      if (!sl) return f0;
      if (x >= sl.time) return sl.to;
      var u = x / sl.time;
      return sl.curve === 'lin' ? f0 + (sl.to - f0) * u : f0 * Math.pow(sl.to / f0, u);
    };
    if (o.arp) {
      var fr = (o.arpFrames || 2) * FRAME;
      for (var k = 0; k * fr < end; k++) p.push([k * fr, f0 * Math.pow(2, o.arp[k % o.arp.length] / 12), 's']);
    } else if (o.vib && o.vib.depth && end > (o.vib.delay || 0)) {
      var dl = o.vib.delay || 0;
      p.push([0, baseAt(0), 's']);
      if (o.slide) for (x = FRAME; x < Math.min(dl, end); x += FRAME) p.push([x, baseAt(x), 'l']);
      for (x = dl > 0 ? dl : FRAME; x < end; x += FRAME) {
        var ramp = Math.min(1, (x - dl) / 0.25);
        var cents = o.vib.depth * ramp * Math.sin(2 * Math.PI * o.vib.rate * (x - dl));
        p.push([x, baseAt(x) * Math.pow(2, cents / 1200), 'l']);
      }
    } else {
      p.push([0, f0, 's']);
      if (o.slide) { var st = Math.min(o.slide.time, end); p.push([st, baseAt(st), o.slide.curve === 'lin' ? 'l' : 'e']); }
    }
    return {
      t: t, end: end + 0.004, wave: o.wave === 'noise' ? 'noise' : 'osc',
      key: o.wave === 'noise' ? (o.mode || 'long') : waveKey(o.wave, o.duty),
      g: g, p: p
    };
  }

  function specVoice(spec, t, gainMul) {
    var hold = spec.hold != null ? spec.hold : (spec.s === 0 ? (spec.a || 0) + (spec.d || 0) : 0.1);
    return buildVoice({
      wave: spec.wave, duty: spec.duty, mode: spec.mode, a: spec.a, d: spec.d, s: spec.s, r: spec.r,
      hold: hold, peak: (spec.vol == null ? 1 : spec.vol) * gainMul, base: spec.f,
      slide: spec.to != null ? { to: spec.to, time: spec.time || 0.1, curve: spec.curve || 'exp' } : null,
      vib: spec.vib, arp: spec.arp || null, arpFrames: spec.arpFrames
    }, t);
  }

  function noteVoice(inst, t, dur, midi, chordInts, gain) {
    return buildVoice({
      wave: inst.wave, duty: inst.duty, a: inst.a, d: inst.d, s: inst.s, r: inst.r,
      hold: dur * (inst.gate || 1), peak: gain * (inst.vol == null ? 1 : inst.vol),
      base: midiToFreq(midi), vib: chordInts ? null : inst.vib,
      arp: chordInts || null, arpFrames: inst.arp || 2
    }, t);
  }

  // ------------------------------------------------------------------
  // 6. AS MÚSICAS (todas originais, compostas para A Chama de Lumen)
  //
  // Leitmotiv "Chama de Lumen" (tema da Lia/do farol), Ré menor:
  //   A4 D5 A5 . G5 F5 | E5 . F5 G5 C5 ...  (5ª ascendente + 5ª ascendente = feixe de luz
  //   subindo; depois desce por graus como luz que se apaga). Resposta sobe para Fá maior
  //   (a esperança). Usado em: title, cave (citação), boss (diminuído), ending (em Ré maior),
  //   gameover (cabeça do tema que cai), fanfare (cabeça em maior).
  // Motivo de Vesper (a perda de Aurora): F5 E5 D5 C#5 | D5 Bb4 A4  — tetracorde
  //   descendente que termina em sensível (luto sem resolução) + suspiro b6→5.
  //   Usado em: sad, boss seção B, ending seção B (redimido, em maior).
  // ------------------------------------------------------------------
  var VIL_A_CH  = 'F/12 | Bb/12 | F/12 | C/12 | F/12 | Bb/12 | C7/12 | F/12';
  var VIL_A_P1  = 'C5/4 A4/2 C5/2 F5/4 | D5/6 C5/2 Bb4/4 | A4/4 F4/2 A4/2 C5/4 | G4/8 r/4 | ' +
                  'C5/4 A4/2 C5/2 F5/4 | G5/6 F5/2 D5/4 | C5/4 E5/2 G5/2 Bb4/4 | A4/8 r/4';
  var VIL_A2_P1 = 'C5/4 A4/2 C5/2 F5/4 | D5/6 C5/2 Bb4/4 | A4/4 F4/2 A4/2 C5/4 | G4/8 r/4 | ' +
                  'C5/4 A4/2 C5/2 F5/4 | G5/6 F5/2 D5/4 | E5/4 D5/2 E5/2 G5/4 | F5/8 r/4';
  var VIL_A_TRI = 'F2/4 C3/4 A2/4 | Bb2/4 F2/4 D3/4 | F2/4 C3/4 A2/4 | C3/4 G2/4 E2/4 | ' +
                  'F2/4 C3/4 A2/4 | Bb2/4 F2/4 D3/4 | E2/4 G2/4 Bb2/4 | F2/4 C3/4 F2/4';
  var VIL_A_P2  = 'r/4 F4:M/4 F4:M/4 | r/4 Bb3:M/4 Bb3:M/4 | r/4 F4:M/4 F4:M/4 | r/4 C4:M/4 C4:M/4 | ' +
                  'r/4 F4:M/4 F4:M/4 | r/4 Bb3:M/4 Bb3:M/4 | r/4 C4:7/4 C4:7/4 | r/4 F4:M/4 F4:M/4';
  var VIL_NOI   = '[v5 k/4 h/4 h/4 |]x8';

  // Ruínas: ostinatos por acorde
  var RU_T = {
    E: 'E2/2 E2/2 B2/2 E2/2 E2/2 E2/2 B2/2 E3/2', F: 'F2/2 F2/2 C3/2 F2/2 F2/2 F2/2 C3/2 F3/2',
    Dm: 'D2/2 D2/2 A2/2 D2/2 D2/2 D2/2 A2/2 D3/2', Am: 'A2/2 A2/2 E3/2 A2/2 A2/2 A2/2 E3/2 A3/2'
  };
  var RU_P = {
    E: '[G#4/2 B4/2 E5/2 B4/2]x2', F: '[A4/2 C5/2 F5/2 C5/2]x2',
    Dm: '[F4/2 A4/2 D5/2 A4/2]x2', Am: '[C4/2 E4/2 A4/2 E4/2]x2'
  };
  function bars(map, seq) { return seq.map(function (c) { return map[c]; }).join(' | '); }
  var RU_DRUM = 'k/3 k/1 t/2 h/2 s/2 h/2 k/2 h/2 | k/3 h/1 s/2 h/2 k/2 k/2 s/2 s/1 s/1';

  // Torre: ostinato (2x por compasso)
  var TW_P = { Cm: '[C4/2 Eb4/2 G4/2 Eb4/2]x2', Ab: '[Ab3/2 C4/2 Eb4/2 C4/2]x2', Fm: '[F3/2 Ab3/2 C4/2 Ab3/2]x2', G: '[G3/2 B3/2 D4/2 B3/2]x2',
               Em: '[E4/2 G4/2 B4/2 G4/2]x2', D: '[D4/2 F#4/2 A4/2 F#4/2]x2', Am: '[A3/2 C4/2 E4/2 C4/2]x2', B: '[B3/2 D#4/2 F#4/2 D#4/2]x2',
               C: '[C4/2 E4/2 G4/2 E4/2]x2', B_Em: 'B3/2 D#4/2 F#4/2 D#4/2 E4/2 G4/2 B4/2 G4/2' };
  var TW_T = { Cm: '[C2/2 C3/2]x4', Ab: '[Ab1/2 Ab2/2]x4', Fm: '[F2/2 F3/2]x4', G: '[G1/2 G2/2]x4',
               Em: '[E2/2 E3/2]x4', D: '[D2/2 D3/2]x4', Am: '[A1/2 A2/2]x4', B: '[B1/2 B2/2]x4', C: '[C2/2 C3/2]x4',
               B_Em: '[B1/2 B2/2]x2 [E2/2 E3/2]x2' };

  // Chefe: galope do baixo (meio compasso)
  var BG = { Dm: 'D2/2 D2/1 D2/1 D2/2 D3/2', A: 'A1/2 A1/1 A1/1 A1/2 A2/2', A6: 'C#2/2 C#2/1 C#2/1 C#2/2 C#3/2',
             Bb: 'Bb1/2 Bb1/1 Bb1/1 Bb1/2 Bb2/2', Gm: 'G1/2 G1/1 G1/1 G1/2 G2/2', D: 'D2/2 D2/1 D2/1 D2/2 D3/2' };

  var SONGS = {
    // ---------------- TÍTULO: tema principal (Ré menor -> Fá maior), 76 bpm ----------------
    title: {
      bpm: 76, loopFrom: 1, order: ['I', 'A', 'B', 'A2'],
      mix: { p1: 0.2, p2: 0.11, tri: 0.3, noi: 0.14 },
      inst: { p1: 'lead', p2: 'arpslow', tri: 'bass' },
      sections: {
        I: { bars: 2, key: 'D minor +C#', chords: 'Dm/16 | Bb/8 A/8',
          ch: { p2: 'D4:m/16 | Bb3:M/8 A3:M/8', tri: 'D3/16 | Bb2/8 A2/8' } },
        A: { bars: 8, key: 'D minor +C#',
          chords: 'Dm/16 | C/16 | Gm/16 | A/8 Dm/8 | Bb/16 | C/16 | Bb/8 C/8 | F/16',
          ch: {
            p1: 'A4/2 D5/2 A5/8 G5/2 F5/2 | E5/4 F5/2 G5/2 C5/8 | Bb4/2 D5/2 G5/6 F5/2 E5/2 D5/2 | E5/4 C#5/2 E5/2 D5/8 | ' +
                'A4/2 D5/2 A5/8 Bb5/2 A5/2 | G5/4 A5/2 Bb5/2 C6/8 | Bb5/2 A5/2 G5/4 F5/2 G5/2 A5/4 | F5/12 r/4',
            p2: 'D4:m/16 | C4:M/16 | G3:m/16 | A3:M/8 D4:m/8 | Bb3:M/16 | C4:M/16 | Bb3:M/8 C4:M/8 | F3:M/16',
            tri: 'D3/6 D3/2 A2/4 C3/4 | C3/6 C3/2 G2/4 E2/4 | G2/6 G2/2 D3/4 Bb2/4 | A2/4 E2/4 D2/4 F2/4 | ' +
                 'Bb2/6 Bb2/2 F2/4 D3/4 | C3/6 C3/2 G2/4 E3/4 | Bb2/4 F2/4 C3/4 G2/4 | F2/6 F2/2 C3/4 A2/4'
          } },
        B: { bars: 8, key: 'D minor +C#', inst: { p1: 'soft' },
          chords: 'Bb/16 | F/16 | Gm/16 | Dm/16 | Bb/16 | C/16 | Dm/8 A/8 | A/16',
          ch: {
            p1: 'D5/6 C5/2 Bb4/4 F5/4 | A4/8 r/2 F4/2 A4/2 C5/2 | Bb4/6 A4/2 G4/4 D5/4 | F4/6 E4/2 D4/4 A4/4 | ' +
                'D5/6 C5/2 Bb4/4 G5/4 | E5/8 r/2 C5/2 E5/2 G5/2 | F5/4 E5/2 D5/2 C#5/4 E5/4 | A4/12 r/4',
            p2: 'Bb3:M/16 | F3:M/16 | G3:m/16 | D4:m/16 | Bb3:M/16 | C4:M/16 | D4:m/8 A3:M/8 | A3:M/16',
            tri: 'Bb2/4 F2/4 Bb2/4 D3/4 | F2/4 C3/4 F2/4 A2/4 | G2/4 D3/4 G2/4 Bb2/4 | D3/4 A2/4 D3/4 F2/4 | ' +
                 'Bb2/4 F2/4 Bb2/4 D3/4 | C3/4 G2/4 C3/4 E2/4 | D3/4 F2/4 A2/4 C#3/4 | A2/4 E2/4 A2/4 C#3/4',
            noi: '[v5 r/4 h/4 r/4 h/4 |]x8'
          } },
        A2: { like: 'A', echo: { p1: [[3, 0.3]] }, inst: { p2: 'pad' },
          ch: {
            p2: 'F4/8 D4/8 | E4/8 G4/8 | D4/8 Bb3/8 | C#4/8 A3/8 | F4/8 D4/8 | E4/8 G4/8 | D4/8 E4/8 | C4/8 A3/8',
            noi: '[v6 k/4 h/2 h/2 s/4 h/4 |]x8'
          } }
      }
    },

    // ---------------- VILA ORVALHO: valsa pastoral em Fá maior, 3/4, 108 bpm ----------------
    village: {
      bpm: 108, meter: 3, order: ['A', 'A2', 'B', 'A2', 'C'],
      mix: { p1: 0.2, p2: 0.1, tri: 0.3, noi: 0.12 },
      inst: { p1: 'lead', p2: 'stab', tri: 'bass' },
      sections: {
        A: { bars: 8, key: 'F major', chords: VIL_A_CH,
          ch: { p1: VIL_A_P1, p2: VIL_A_P2, tri: VIL_A_TRI, noi: VIL_NOI } },
        A2: { like: 'A', echo: { p1: [[2, 0.25]] }, ch: { p1: VIL_A2_P1 } },
        B: { bars: 8, key: 'F major', inst: { p1: 'lead50' },
          chords: 'Dm/12 | Bb/12 | C/12 | F/12 | Dm/12 | Gm/12 | C/12 | C7/12',
          ch: {
            p1: 'A4/6 G4/2 F4/2 E4/2 | D4/8 F4/4 | E4/6 F4/2 G4/2 E4/2 | C4/8 r/4 | ' +
                'A4/6 Bb4/2 C5/2 D5/2 | Bb4/8 G4/4 | C5/4 Bb4/2 A4/2 G4/4 | E4/4 G4/4 Bb4/4',
            p2: 'r/4 D4:m/4 D4:m/4 | r/4 Bb3:M/4 Bb3:M/4 | r/4 C4:M/4 C4:M/4 | r/4 F4:M/4 F4:M/4 | ' +
                'r/4 D4:m/4 D4:m/4 | r/4 G3:m/4 G3:m/4 | r/4 C4:M/4 C4:M/4 | r/4 C4:7/4 C4:7/4',
            tri: 'D3/4 F2/4 A2/4 | Bb2/4 F2/4 D3/4 | C3/4 G2/4 E2/4 | F2/4 C3/4 A2/4 | ' +
                 'D3/4 A2/4 F2/4 | G2/4 D3/4 Bb2/4 | C3/4 G2/4 E2/4 | C3/4 Bb2/4 G2/4',
            noi: VIL_NOI
          } },
        C: { bars: 8, key: 'F major', inst: { p1: 'lead50' }, echo: { p1: [[2, 0.25]] },
          chords: 'F/12 | Bb/12 | F/12 | C/12 | Dm/12 | Bb/12 | C/12 | F/12',
          ch: {
            p1: 'C5/2 F5/2 C6/8 | Bb5/4 A5/2 G5/2 F5/4 | A5/4 G5/2 F5/2 C5/4 | E5/6 D5/2 C5/4 | ' +
                'D5/2 F5/2 A5/8 | G5/4 F5/2 D5/2 Bb4/4 | C5/4 D5/2 E5/2 G5/4 | F5/8 r/4',
            p2: 'r/4 F4:M/4 F4:M/4 | r/4 Bb3:M/4 Bb3:M/4 | r/4 F4:M/4 F4:M/4 | r/4 C4:M/4 C4:M/4 | ' +
                'r/4 D4:m/4 D4:m/4 | r/4 Bb3:M/4 Bb3:M/4 | r/4 C4:M/4 C4:M/4 | r/4 F4:M/4 F4:M/4',
            tri: 'F2/4 C3/4 A2/4 | Bb2/4 F2/4 D3/4 | F2/4 C3/4 A2/4 | C3/4 G2/4 E2/4 | ' +
                 'D3/4 A2/4 F2/4 | Bb2/4 F2/4 D3/4 | C3/4 G2/4 E2/4 | F2/4 C3/4 F2/4',
            noi: VIL_NOI
          } }
      }
    },

    // ---------------- BOSQUE DOS SUSSURROS: Mi dórico, 96 bpm ----------------
    forest: {
      bpm: 96, order: ['A', 'B', 'A', 'C'],
      mix: { p1: 0.19, p2: 0.1, tri: 0.3, noi: 0.1 },
      inst: { p1: 'lead', p2: 'arp', tri: 'bass' },
      sections: {
        A: { bars: 8, key: 'E dorian', echo: { p2: [[3, 0.4]] },
          chords: 'Em/16 | A/16 | Em/16 | A/16 | G/16 | D/16 | A/16 | Em/16',
          ch: {
            p1: 'B4/3 E5/3 F#5/2 G5/4 F#5/4 | E5/4 C#5/4 A4/8 | B4/3 E5/3 F#5/2 G5/2 A5/2 B5/4 | A5/4 G5/2 F#5/2 E5/8 | ' +
                'D5/3 G5/3 A5/2 B5/4 A5/4 | F#5/4 D5/4 A4/8 | C#5/4 E5/2 A5/2 G5/4 F#5/4 | E5/12 r/4',
            p2: 'E4:m/16 | A3:M/16 | E4:m/16 | A3:M/16 | G3:M/16 | D4:M/16 | A3:M/16 | E4:m/16',
            tri: 'E2/3 E2/3 B2/2 E3/4 D3/4 | A2/3 A2/3 E2/2 A2/4 C#3/4 | E2/3 E2/3 B2/2 E3/4 D3/4 | A2/3 A2/3 E2/2 A2/4 C#3/4 | ' +
                 'G2/3 G2/3 D2/2 G2/4 B2/4 | D2/3 D2/3 A2/2 D3/4 F#2/4 | A2/3 A2/3 E2/2 A2/4 G2/4 | E2/3 E2/3 B2/2 E3/4 B2/4',
            noi: '[v4 h/2 h/2 h/2 h/2 h/2 h/2 h/2 h/2 |]x8'
          } },
        B: { bars: 8, key: 'E dorian', inst: { p1: 'thin' }, echo: { p1: [[3, 0.35], [6, 0.15]] },
          chords: 'Bm/16 | D/16 | A/16 | Em/16 | Bm/16 | G/16 | A/16 | Bsus4/16',
          ch: {
            p1: 'F#4/6 G4/2 A4/4 B4/4 | A4/6 F#4/2 D4/8 | E4/6 F#4/2 G4/4 A4/4 | B4/12 r/4 | ' +
                'D5/6 C#5/2 B4/4 F#4/4 | G4/6 A4/2 B4/4 D5/4 | C#5/6 B4/2 A4/4 E4/4 | E4/8 F#4/8',
            p2: 'B3:m/16 | D4:M/16 | A3:M/16 | E4:m/16 | B3:m/16 | G3:M/16 | A3:M/16 | B3:sus4/16',
            tri: 'B2/8 F#2/8 | D3/8 A2/8 | A2/8 E2/8 | E2/8 B2/8 | B2/8 F#2/8 | B2/8 D3/8 | A2/8 C#3/8 | B2/16',
            noi: '[v4 r/4 h/4 r/4 h/4 |]x8'
          } },
        C: { bars: 4, key: 'E dorian', echo: { p2: [[3, 0.4]] },
          chords: 'G/16 | D/16 | A/16 | Bsus4/16',
          ch: {
            p1: 'G5/4 F#5/2 E5/2 D5/4 B4/4 | A4/4 D5/4 F#5/8 | E5/4 C#5/2 E5/2 A5/8 | F#5/8 E5/8',
            p2: 'G3:M/16 | D4:M/16 | A3:M/16 | B3:sus4/16',
            tri: 'G2/4 D3/4 G2/4 B2/4 | D3/4 A2/4 F#2/4 A2/4 | A2/4 E2/4 C#3/4 E3/4 | B2/8 F#2/8',
            noi: '[v4 h/2 h/2 h/2 h/2 h/2 h/2 h/2 h/2 |]x4'
          } }
      }
    },

    // ---------------- GRUTA DO ECO: Lá menor, fria e ecoante, 66 bpm ----------------
    cave: {
      bpm: 66, order: ['A', 'B', 'C'],
      mix: { p1: 0.2, p2: 0.09, tri: 0.3, noi: 0.12 },
      inst: { p1: 'bell', p2: 'drip', tri: 'bass' },
      sections: {
        A: { bars: 8, key: 'A minor +G#', echo: { p1: [[6, 0.4], [12, 0.16]], p2: [[3, 0.35]] },
          chords: 'Am/16 | F/16 | Dm/16 | E/16 | Am/16 | F/16 | G/16 | Am/16',
          ch: {
            p1: 'E5/6 D5/2 C5/8 | A4/12 r/4 | D5/6 E5/2 F5/8 | B4/8 G#4/8 | A4/6 C5/2 E5/8 | F5/6 E5/2 C5/8 | D5/6 B4/2 G4/8 | A4/12 r/4',
            p2: '[r/6 E6/1 r/5 A5/1 r/3 | r/2 C6/1 r/9 G5/1 r/3 |]x4',
            tri: 'A2/16 | F2/16 | D2/16 | E2/16 | A2/16 | F2/16 | B2/16 | A2/16',
            noi: '[v3 r/12 d/1 r/3 | r/16 |]x4'
          } },
        B: { bars: 8, key: 'F lydian +G#', inst: { p1: 'lead' }, echo: { p1: [[6, 0.35], [12, 0.14]], p2: [[3, 0.35]] },
          chords: 'F/16 | G/16 | Em/16 | Am/16 | Dm/16 | G/16 | F/16 | E/16',
          ch: {
            p1: 'C5/4 F5/4 G5/4 A5/4 | B5/8 A5/4 G5/4 | G5/6 F5/2 E5/8 | C5/12 r/4 | D5/4 F5/4 A5/4 C6/4 | B5/8 D6/4 B5/4 | A5/6 G5/2 F5/4 C5/4 | G#4/8 B4/8',
            p2: '[r/6 E6/1 r/5 B5/1 r/3 | r/2 C6/1 r/9 A5/1 r/3 |]x4',
            tri: 'F2/16 | G2/16 | E2/16 | A2/16 | D2/16 | G2/16 | F2/16 | E2/16',
            noi: '[v3 r/12 d/1 r/3 | r/16 |]x4'
          } },
        C: { bars: 4, key: 'A minor +G#', inst: { p1: 'soft' }, echo: { p1: [[6, 0.35], [12, 0.14]], p2: [[3, 0.35]] },
          chords: 'Am/16 | F/16 | Dm/16 | E/8 Am/8',
          ch: { // citação do leitmotiv transposto para Lá menor (uma brasa de Lumen brilha na gruta)
            p1: 'E4/2 A4/2 E5/8 D5/2 C5/2 | B4/4 C5/2 D5/2 A4/8 | F4/2 A4/2 D5/6 C5/2 B4/2 A4/2 | B4/4 G#4/2 B4/2 A4/8',
            p2: '[r/6 E6/1 r/5 A5/1 r/3 | r/2 C6/1 r/9 G#5/1 r/3 |]x2',
            tri: 'A2/16 | F2/16 | D2/16 | E2/8 A2/8',
            noi: '[v3 r/12 d/1 r/3 | r/16 |]x2'
          } }
      }
    },

    // ---------------- RUÍNAS DE SOLARA: Mi frígio dominante, percussão, 120 bpm ----------------
    ruins: {
      bpm: 120, order: ['A', 'B', 'A', 'C'],
      mix: { p1: 0.19, p2: 0.1, tri: 0.28, noi: 0.17 },
      inst: { p1: 'reed', p2: 'pluck', tri: 'bassS' },
      sections: {
        A: { bars: 8, key: 'E phrygian dominant',
          chords: 'E/16 | F/16 | Dm/16 | E/16 | Am/16 | Dm/16 | F/16 | E/16',
          ch: {
            p1: 'E5/2 F5/2 G#5/4 F5/2 E5/2 F5/4 | A5/4 G#5/2 F5/2 E5/8 | D5/2 E5/2 F5/4 A5/2 G#5/2 F5/4 | E5/12 r/4 | ' +
                'C6/4 B5/2 A5/2 B5/4 G#5/4 | A5/4 F5/2 D5/2 F5/8 | E5/2 F5/2 A5/4 G#5/2 F5/2 E5/2 D5/2 | E5/8 r/8',
            p2: bars(RU_P, ['E', 'F', 'Dm', 'E', 'Am', 'Dm', 'F', 'E']),
            tri: bars(RU_T, ['E', 'F', 'Dm', 'E', 'Am', 'Dm', 'F', 'E']),
            noi: '[v8 ' + RU_DRUM + ' |]x4'
          } },
        B: { bars: 8, key: 'E phrygian dominant', inst: { p2: 'arpslow' },
          chords: 'Am/16 | Dm/16 | E/16 | Am/16 | F/16 | Dm/16 | E/16 | E/16',
          ch: {
            p1: 'A4/2 B4/2 C5/2 B4/2 A4/4 G#4/4 | F4/2 G#4/2 A4/4 D5/8 | E5/2 D5/2 C5/2 B4/2 C5/2 B4/2 A4/2 G#4/2 | A4/12 r/4 | ' +
                'C5/2 D5/2 E5/2 F5/2 E5/4 C5/4 | D5/2 E5/2 F5/2 E5/2 D5/4 A4/4 | G#4/4 A4/2 B4/2 C5/4 B4/4 | B4/4 G#4/4 E4/8',
            p2: 'A3:m/16 | D4:m/16 | E3:M/16 | A3:m/16 | F3:M/16 | D4:m/16 | E3:M/16 | E3:M/16',
            tri: bars(RU_T, ['Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E', 'E']),
            noi: '[v7 ' + RU_DRUM + ' |]x4'
          } },
        C: { bars: 8, key: 'E phrygian dominant', inst: { p2: 'arpslow', tri: 'bass' }, echo: { p1: [[3, 0.3]] },
          chords: 'E/16 | F/16 | E/16 | F/16 | Dm/16 | Dm/16 | F/16 | E/16',
          ch: {
            p1: 'B5/8 G#5/4 E5/4 | A5/8 F5/4 C5/4 | B5/6 C6/2 B5/4 G#5/4 | A5/12 r/4 | ' +
                'F5/6 E5/2 D5/4 A4/4 | D5/4 E5/2 F5/2 A5/8 | C6/4 B5/2 A5/2 G#5/4 F5/4 | E5/12 r/4',
            p2: 'E4:M/16 | F4:M/16 | E4:M/16 | F4:M/16 | D4:m/16 | D4:m/16 | F4:M/16 | E4:M/16',
            tri: 'E2/8 B2/8 | F2/8 C3/8 | E2/8 B2/8 | F2/8 C3/8 | D2/8 A2/8 | D2/8 F2/8 | F2/8 C3/8 | E2/16',
            noi: '[v8 k/2 t/2 t/2 h/2 s/2 t/2 k/2 h/2 | k/2 k/2 t/2 h/2 s/2 t/1 t/1 s/2 s/2 |]x4'
          } }
      }
    },

    // ---------------- O FAROL (subida): ostinato que sobe Dó m -> Ré m -> Mi m, 120 bpm ----------------
    tower: {
      bpm: 120, order: ['A', 'A2', 'A4', 'B'],
      mix: { p1: 0.19, p2: 0.1, tri: 0.28, noi: 0.15 },
      inst: { p1: 'lead50', p2: 'pluck', tri: 'bassS' },
      sections: {
        A: { bars: 8, key: 'C minor +B',
          chords: 'Cm/16 | Cm/16 | Ab/16 | Ab/16 | Fm/16 | Fm/16 | G/16 | G/16',
          ch: {
            p1: 'G4/8 C5/8 | Eb5/6 D5/2 C5/8 | Eb5/8 Ab5/8 | G5/6 F5/2 Eb5/8 | F5/8 Ab5/8 | C6/6 Bb5/2 Ab5/8 | G5/8 B5/8 | D6/6 C6/2 B5/8',
            p2: bars(TW_P, ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G', 'G']),
            tri: bars(TW_T, ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G', 'G']),
            noi: '[v7 k/4 h/2 h/2 s/4 h/2 k/2 |]x7 k/2 s/2 k/2 s/2 s/2 s/2 s/1 s/1 s/1 s/1 |'
          } },
        A2: { like: 'A', transpose: 2, key: 'D minor +C#' },
        A4: { like: 'A', transpose: 4, key: 'E minor +D#', echo: { p1: [[2, 0.25]] } },
        B: { bars: 8, key: 'E minor +D#', inst: { p1: 'lead' }, echo: { p1: [[2, 0.25]] },
          chords: 'Em/16 | D/16 | Am/16 | B/8 Em/8 | Em/16 | C/16 | D/16 | B/16',
          ch: { // o leitmotiv aparece um tom acima (Mi menor): a luz está perto
            p1: 'B4/2 E5/2 B5/8 A5/2 G5/2 | F#5/4 G5/2 A5/2 D5/8 | C5/2 E5/2 A5/6 G5/2 F#5/2 E5/2 | F#5/4 D#5/2 F#5/2 E5/8 | ' +
                'G5/4 A5/4 B5/8 | C6/4 B5/4 G5/8 | F#5/4 A5/4 D6/8 | D#6/8 B5/8',
            p2: bars(TW_P, ['Em', 'D', 'Am', 'B_Em', 'Em', 'C', 'D', 'B']),
            tri: bars(TW_T, ['Em', 'D', 'Am', 'B_Em', 'Em', 'C', 'D', 'B']),
            noi: '[v8 k/2 h/2 s/2 h/2 k/2 k/2 s/2 h/2 |]x7 k/1 k/1 s/1 s/1 k/1 k/1 s/1 s/1 s/1 s/1 s/1 s/1 c/4 |'
          } }
      }
    },

    // ---------------- CHEFE (Vesper): tema principal transformado + motivo de Vesper, 138 bpm ----------------
    boss: {
      bpm: 138, loopFrom: 1, order: ['I', 'A', 'A2', 'B', 'B2', 'T'],
      mix: { p1: 0.19, p2: 0.1, tri: 0.28, noi: 0.17 },
      inst: { p1: 'lead', p2: 'arpfast', tri: 'bassS' },
      sections: {
        I: { bars: 2, key: 'D minor +C#', inst: { p2: 'stab' }, chords: 'Dm/16 | Bb/8 A/8',
          ch: {
            p1: 'r/16 | r/8 A4/2 C#5/2 E5/2 G5/2',
            p2: 'D4:m/1 r/3 D4:m/1 r/3 D4:m/1 r/3 D4:m/1 r/3 | Bb3:M/1 r/3 Bb3:M/1 r/3 A3:M/8',
            tri: 'D2/1 r/3 D2/1 r/3 D2/1 r/3 D2/1 r/3 | Bb1/1 r/3 Bb1/1 r/3 A1/8',
            noi: 'v9 c/4 r/4 k/4 r/4 | k/2 k/2 s/2 s/2 s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1'
          } },
        A: { bars: 8, key: 'D minor +C#',
          chords: 'Dm/16 | C/16 | Bb/16 | A/16 | Dm/16 | Bb/16 | Gm/8 A/8 | Dm/16',
          ch: { // seção A: leitmotiv em diminuição, sincopado
            p1: 'A4/1 D5/1 A5/4 G5/1 F5/1 E5/2 F5/2 D5/4 | E5/1 F5/1 G5/4 C5/2 E5/2 G5/2 C6/4 | ' +
                'D5/1 F5/1 Bb5/4 A5/1 G5/1 F5/2 D5/2 Bb4/4 | A5/6 G5/1 F5/1 E5/4 C#5/4 | ' +
                'A4/1 D5/1 A5/4 Bb5/1 A5/1 G5/2 A5/2 F5/4 | D6/4 C6/2 Bb5/2 A5/4 F5/4 | G5/2 A5/2 Bb5/4 A5/2 G5/2 E5/4 | D5/8 r/2 A4/2 D5/2 E5/2',
            p2: 'D4:m/16 | C4:M/16 | Bb3:M/16 | A3:M/16 | D4:m/16 | Bb3:M/16 | G3:m/8 A3:M/8 | D4:m/16',
            tri: '[D2/2 D3/2]x4 | [C2/2 C3/2]x4 | [Bb1/2 Bb2/2]x4 | [A1/2 A2/2]x4 | [D2/2 D3/2]x4 | [Bb1/2 Bb2/2]x4 | [G1/2 G2/2]x2 [A1/2 A2/2]x2 | [D2/2 D3/2]x4',
            noi: '[v8 k/2 h/2 s/2 h/2 k/2 k/2 s/2 h/2 |]x8'
          } },
        A2: { like: 'A', echo: { p1: [[2, 0.3]] }, inst: { p2: 'lead50' },
          ch: {
            p2: 'F4/8 A4/8 | E4/8 C4/8 | F4/8 D4/8 | E4/8 C#4/8 | F4/8 D4/8 | D4/8 F4/8 | Bb3/8 C#4/8 | A3/8 D4/8',
            noi: 'v8 c/2 h/2 s/2 h/2 k/2 k/2 s/2 h/2 | [k/2 h/2 s/2 h/2 k/2 k/2 s/2 h/2 |]x6 k/2 s/2 k/2 s/2 s/1 s/1 s/1 s/1 s/2 s/2 |'
          } },
        B: { bars: 8, key: 'D minor +C#', inst: { p1: 'lead50' },
          chords: 'Dm/8 A/8 | Bb/8 A/8 | Gm/8 D!/8 | Gm/8 A/8 | Bb/16 | Gm/16 | Gm/8 A/8 | A/16',
          ch: { // seção B: motivo de Vesper (fúria e luto)
            p1: 'F5/6 E5/2 D5/4 C#5/4 | D5/4 Bb4/4 A4/8 | Bb5/6 A5/2 G5/4 F#5!/4 | G5/4 Eb5!/4 D5/4 C#5/4 | ' +
                'D6/6 C6/2 Bb5/4 A5/4 | Bb5/6 A5/2 G5/4 D5/4 | G5/4 F5/4 E5/4 C#5/4 | A5/8 r/4 A4/4',
            p2: 'D4:m/8 A3:M/8 | Bb3:M/8 A3:M/8 | G3:m/8 D4!:M/8 | G3:m/8 A3:M/8 | Bb3:M/16 | G3:m/16 | G3:m/8 A3:M/8 | A3:M/16',
            tri: [BG.Dm + ' ' + BG.A, BG.Bb + ' ' + BG.A6, BG.Gm + ' ' + BG.D, BG.Gm + ' ' + BG.A,
                  BG.Bb + ' ' + BG.Bb, BG.Gm + ' ' + BG.Gm, BG.Gm + ' ' + BG.A, BG.A + ' ' + BG.A].join(' | '),
            noi: '[v9 k/1 k/1 h/2 s/2 h/2 k/2 h/2 s/2 s/1 s/1 |]x8'
          } },
        B2: { like: 'B', echo: { p1: [[2, 0.3]] }, inst: { p2: 'pad' },
          ch: { p2: 'D4/8 E4/8 | D4/8 E4/8 | D4/8 F#4!/8 | Bb3/8 A3/8 | D4/8 F4/8 | G4/8 D4/8 | Bb3/8 C#4/8 | E4/16' } },
        T: { bars: 4, key: 'D minor +C#', echo: { p1: [[2, 0.3]] },
          chords: 'Dm/16 | Bb/16 | Gm/16 | A/16',
          ch: { // ponte: leitmotiv aumentado, e a descida G-F-E-D de Vesper fundida a ele
            p1: 'A4/4 D5/4 A5/8 | G5/4 F5/4 E5/4 D5/4 | Bb4/4 D5/4 G5/8 | E5/4 C#5/4 E5/4 A5/4',
            p2: 'D4:m/16 | Bb3:M/16 | G3:m/16 | A3:7/16',
            tri: '[D2/2 D3/2]x4 | [Bb1/2 Bb2/2]x4 | [G1/2 G2/2]x4 | [A1/2 A2/2]x4',
            noi: 'v9 k/4 s/4 k/4 s/4 | k/4 s/4 k/4 s/4 | k/2 s/2 k/2 s/2 k/2 s/2 k/2 s/2 | s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1 s/1 c/4'
          } }
      }
    },

    // ---------------- LEMBRANÇAS (cenas tristes): motivo de Vesper + memória do tema, 63 bpm ----------------
    sad: {
      bpm: 63, order: ['A', 'B', 'C'],
      mix: { p1: 0.2, p2: 0.1, tri: 0.28, noi: 0.1 },
      inst: { p1: 'soft', p2: 'pad', tri: 'bass' },
      sections: {
        A: { bars: 8, key: 'D minor +C#', echo: { p1: [[4, 0.3]] },
          chords: 'Dm/8 A/8 | Bb/8 A/8 | Dm/8 A/8 | Bb/8 A/8 | Gm/16 | Dm/16 | Bb/8 A/8 | Dm/16',
          ch: {
            p1: 'F5/6 E5/2 D5/4 C#5/4 | D5/4 Bb4/4 A4/8 | A5/6 G5/2 F5/4 E5/4 | F5/4 D5/4 C#5/8 | ' +
                'D5/6 C5/2 Bb4/4 G4/4 | A4/6 F4/2 D4/8 | F4/4 G4/4 E4/8 | D4/12 r/4',
            p2: 'D4/8 E4/8 | D4/8 E4/8 | D4/8 C#4/8 | D4/8 E4/8 | Bb3/16 | A3/16 | D4/8 C#4/8 | A3/16',
            tri: 'D3/8 A2/8 | Bb2/8 C#3/8 | D3/8 A2/8 | D3/8 A2/8 | G2/16 | D3/8 F2/8 | Bb2/8 A2/8 | D2/16'
          } },
        B: { bars: 8, key: 'F major', inst: { p2: 'arpslow' }, echo: { p1: [[4, 0.3]] },
          chords: 'F/16 | C/16 | Dm/16 | Bb/16 | F/16 | C/16 | Bb/8 C/8 | F/16',
          ch: { // a memória de Aurora: o tema em Fá maior, como uma canção de ninar
            p1: 'A4/2 C5/2 F5/8 G5/2 A5/2 | G5/4 E5/4 C5/8 | D5/2 F5/2 A5/6 G5/2 F5/2 E5/2 | F5/4 D5/4 Bb4/8 | ' +
                'A4/2 C5/2 F5/8 Bb5/2 A5/2 | G5/4 A5/2 Bb5/2 C6/8 | Bb5/2 A5/2 G5/4 F5/2 G5/2 E5/4 | F5/16',
            p2: 'F4:M/16 | C4:M/16 | D4:m/16 | Bb3:M/16 | F4:M/16 | C4:M/16 | Bb3:M/8 C4:M/8 | F4:M/16',
            tri: 'F2/8 C3/8 | C3/8 G2/8 | D3/8 A2/8 | Bb2/8 F2/8 | F2/8 C3/8 | C3/8 E2/8 | Bb2/8 C3/8 | F2/16',
            noi: '[v3 r/4 h/4 r/4 h/4 |]x8'
          } },
        C: { bars: 2, key: 'D minor +C#', inst: { p2: 'arpslow' }, echo: { p1: [[4, 0.3]] },
          chords: 'Dm/16 | A/16',
          ch: { p1: 'A4/8 G4/4 F4/4 | E4/12 r/4', p2: 'D4:m/16 | A3:M/16', tri: 'D3/16 | A2/16' } }
      }
    },

    // ---------------- FINAL + CRÉDITOS: tema triunfante em Ré maior (≥ 2 min, uma vez) ----------------
    ending: {
      bpm: 78, once: true, order: ['I', 'A', 'B', 'C', 'A2', 'O'],
      mix: { p1: 0.2, p2: 0.1, tri: 0.3, noi: 0.13 },
      inst: { p1: 'lead', p2: 'arp', tri: 'bass' },
      sections: {
        I: { bars: 4, key: 'D major', inst: { p2: 'arpslow' }, // o sol nasce
          chords: 'D/16 | G/16 | Bm/16 | A/16',
          ch: { p1: 'r/16 | r/16 | r/8 F#4/4 A4/4 | B4/4 C#5/4 E5/8',
                p2: 'D4:M/16 | G3:M/16 | B3:m/16 | A3:M/16',
                tri: 'D2/16 | G2/16 | B2/16 | A2/16',
                noi: 'v5 c/16 | r/16 | r/16 | r/16' } },
        A: { bars: 8, key: 'D major', // o leitmotiv em maior: o farol reacende
          chords: 'D/16 | A/16 | G/16 | A/8 D/8 | G/16 | A/16 | G/8 A/8 | D/16',
          ch: {
            p1: 'A4/2 D5/2 A5/8 G5/2 F#5/2 | E5/4 F#5/2 G5/2 C#5/8 | B4/2 D5/2 G5/6 F#5/2 E5/2 D5/2 | E5/4 C#5/2 E5/2 D5/8 | ' +
                'B4/2 D5/2 G5/8 A5/2 B5/2 | A5/4 B5/2 C#6/2 E6/8 | D6/2 C#6/2 B5/4 A5/2 B5/2 C#6/4 | D6/12 r/4',
            p2: 'D4:M/16 | A3:M/16 | G3:M/16 | A3:M/8 D4:M/8 | G3:M/16 | A3:M/16 | G3:M/8 A3:M/8 | D4:M/16',
            tri: 'D3/4 A2/4 F#2/4 A2/4 | A2/4 E2/4 C#3/4 E2/4 | G2/4 D3/4 B2/4 D3/4 | A2/4 E2/4 D3/4 A2/4 | ' +
                 'G2/4 D3/4 B2/4 G2/4 | A2/4 E3/4 C#3/4 A2/4 | B2/4 G2/4 A2/4 E2/4 | D3/4 A2/4 F#2/4 D2/4',
            noi: '[v7 k/4 h/2 h/2 s/4 h/2 h/2 |]x8'
          } },
        B: { bars: 8, key: 'D major', inst: { p1: 'lead50', p2: 'pad' }, echo: { p1: [[3, 0.3]] },
          chords: 'D/8 A/8 | G/8 D/8 | Bm/8 F#m/8 | G/8 A/8 | G/16 | D/8 Bm/8 | Em/8 A/8 | D/16',
          ch: { // o motivo de Vesper redimido (em maior)
            p1: 'F#5/6 E5/2 D5/4 C#5/4 | D5/4 B4/4 A4/8 | D6/6 C#6/2 B5/4 A5/4 | B5/4 G5/4 A5/8 | ' +
                'B5/6 A5/2 G5/4 D5/4 | F#5/6 E5/2 D5/4 B4/4 | G5/4 E5/4 C#5/4 E5/4 | D5/12 r/4',
            p2: 'A4/16 | G4/8 D4/8 | F#4/16 | D4/8 E4/8 | D4/16 | A4/8 G4/8 | E4/16 | F#4/16',
            tri: 'D3/8 C#3/8 | B2/8 F#2/8 | B2/8 F#2/8 | G2/8 C#3/8 | G2/8 B2/8 | D3/8 B2/8 | E2/8 A2/8 | D2/16',
            noi: '[v5 k/4 h/4 s/4 h/4 |]x8'
          } },
        C: { bars: 8, meter: 3, bpm: 104, key: 'D major', // a valsa da vila, em festa
          transpose: { p1: 9, p2: -3, tri: -3, chords: -3 }, inst: { p2: 'stab' },
          chords: VIL_A_CH,
          ch: { p1: VIL_A2_P1, p2: VIL_A_P2, tri: VIL_A_TRI, noi: VIL_NOI } },
        A2: { like: 'A', echo: { p1: [[3, 0.3]] }, inst: { p2: 'pad' },
          ch: {
            p2: 'F#4/8 A4/8 | C#5/8 A4/8 | D5/16 | C#5/8 A4/8 | D5/16 | C#5/16 | D5/8 C#5/8 | A4/16',
            noi: 'v8 c/4 h/2 h/2 s/4 h/2 h/2 | [k/4 h/2 h/2 s/4 h/2 h/2 |]x7'
          } },
        O: { bars: 8, key: 'D major', inst: { p1: 'lead50', p2: 'arpslow' }, echo: { p1: [[3, 0.3]] },
          chords: 'G/16 | D/16 | G/16 | D/16 | Em/16 | A/16 | D/16 | D/16',
          ch: {
            p1: 'B4/4 D5/4 G5/8 | F#5/8 A5/8 | B5/8 A5/4 G5/4 | F#5/12 r/4 | G5/6 F#5/2 E5/8 | E5/4 C#5/4 E5/4 A5/4 | D6/16 | ~/8 r/8',
            p2: 'G3:M/16 | D4:M/16 | G3:M/16 | D4:M/16 | E4:m/16 | A3:M/16 | D4:M/16 | ~/8 r/8',
            tri: 'G2/16 | D3/16 | G2/16 | D3/16 | E2/16 | A2/16 | D2/16 | ~/8 r/8',
            noi: 'v6 c/4 r/12 | r/16 | r/16 | r/16 | r/16 | r/8 s/2 s/2 s/2 s/2 | c/8 r/8 | r/16'
          } }
      }
    },

    // ---------------- GAME OVER: a cabeça do tema que cai e se resigna (uma vez) ----------------
    gameover: {
      bpm: 72, once: true, order: ['A'],
      mix: { p1: 0.2, p2: 0.1, tri: 0.3, noi: 0.1 },
      inst: { p1: 'soft', p2: 'pad', tri: 'bass' },
      sections: {
        A: { bars: 2, key: 'D minor +C#', echo: { p1: [[4, 0.3]] }, chords: 'Dm/8 Bb/8 | A/8 Dm/8',
          ch: { p1: 'A4/2 D5/2 A5/8 G5/2 F5/2 | E5/4 C#5/4 D5/8', p2: 'F4/8 D4/8 | C#4/8 A3/8', tri: 'D3/8 Bb2/8 | A2/8 D2/8' } }
      }
    },

    // ---------------- FANFARRA: item importante (~3 s, uma vez) ----------------
    fanfare: {
      bpm: 150, once: true, order: ['A'],
      mix: { p1: 0.2, p2: 0.12, tri: 0.3, noi: 0.14 },
      inst: { p1: 'lead', p2: 'lead50', tri: 'bass' },
      sections: {
        A: { bars: 2, key: 'D major', echo: { p1: [[2, 0.25]] }, chords: 'D/8 G/4 A/4 | D/16',
          ch: { p1: 'A4/1 D5/1 F#5/1 A5/1 D6/4 B5/2 D6/2 C#6/2 E6/2 | D6/10 r/6',
                p2: 'r/4 F#5/4 G5/4 A5/4 | F#5/10 r/6',
                tri: 'D3/8 G2/4 C#3/4 | D2/10 r/6',
                noi: 'v8 c/4 r/4 s/2 s/2 s/1 s/1 s/1 s/1 | c/4 r/12' } }
      }
    }
  };

  var MUSIC_IDS = ['title', 'village', 'forest', 'cave', 'ruins', 'tower', 'boss', 'sad', 'ending', 'gameover', 'fanfare'];
  var CHANNELS = ['p1', 'p2', 'tri', 'noi'];
  var DEFAULT_INST = { p1: 'lead', p2: 'arp', tri: 'bass' };
  var DEFAULT_MIX = { p1: 0.2, p2: 0.12, tri: 0.3, noi: 0.15 };

  function assign(dst) {
    for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) dst[k] = s[k]; }
    return dst;
  }
  function getSection(song, name, depth) {
    var s = song.sections[name];
    if (!s) throw new Error('seção inexistente: ' + name);
    if ((depth || 0) > 8) throw new Error('herança "like" circular');
    if (!s.like) return s;
    var b = getSection(song, s.like, (depth || 0) + 1), out = {}, k;
    for (k in b) out[k] = b[k];
    for (k in s) if (k !== 'like') out[k] = s[k];
    out.ch = assign({}, b.ch, s.ch);
    out.inst = assign({}, b.inst, s.inst);
    return out;
  }
  function trFor(sec, ch) {
    var t = sec.transpose;
    if (t == null) return 0;
    if (typeof t === 'number') return t;
    if (ch === 'chords') return t.chords != null ? t.chords : (t.tri || 0);
    return t[ch] || 0;
  }

  // Compila uma música inteira em eventos com tempo (s) relativo ao início.
  var compiledCache = {};
  function compileSong(id) {
    if (compiledCache[id]) return compiledCache[id];
    var song = SONGS[id];
    if (!song) throw new Error('música inexistente: ' + id);
    var mix = assign({}, DEFAULT_MIX, song.mix);
    var events = [], t = 0, loopStart = 0, info = [];
    song.order.forEach(function (name, idx) {
      if (idx === (song.loopFrom || 0)) loopStart = t;
      var sec = getSection(song, name);
      var bpm = sec.bpm || song.bpm, meter = sec.meter || song.meter || 4;
      var stepDur = 60 / bpm / 4, len = sec.bars * meter * 4;
      CHANNELS.forEach(function (ch) {
        var src = sec.ch && sec.ch[ch];
        if (!src) return;
        var line = parseLine(src, ch === 'noi' ? 'drum' : 'pitch', trFor(sec, ch));
        var taps = (sec.echo && sec.echo[ch]) || [];
        line.items.forEach(function (it) {
          if (it.type === 'rest') return;
          var t0 = t + it.step * stepDur, gain = mix[ch] * it.vel / 15, evs = [];
          if (it.type === 'drum') {
            DRUMS[it.drum].forEach(function (spec) { evs.push(specVoice(spec, t0, gain)); });
          } else {
            var iname = it.inst || (sec.inst && sec.inst[ch]) || (song.inst && song.inst[ch]) || DEFAULT_INST[ch];
            var inst = INSTR[iname];
            if (!inst) throw new Error(id + ': instrumento inexistente ' + iname);
            evs.push(noteVoice(inst, t0, it.dur * stepDur, it.midi, it.chord, gain));
            taps.forEach(function (tp) { // eco falso: cópia atrasada e mais baixa (como no NES)
              var echoInst = tp[2] ? assign({}, inst, { duty: tp[2] }) : inst;
              var e = noteVoice(echoInst, t0 + tp[0] * stepDur, it.dur * stepDur, it.midi, it.chord, gain * tp[1]);
              e.echo = true; evs.push(e);
            });
          }
          evs.forEach(function (e) { e.ch = ch; events.push(e); });
        });
      });
      info.push({ name: name, t: t, dur: len * stepDur, bars: sec.bars, bpm: bpm, meter: meter, key: sec.key });
      t += len * stepDur;
    });
    var loopEnd = t, L = loopEnd - loopStart, length = loopEnd;
    if (!song.once) {
      // caudas de eco que passam do fim do loop entram no começo da próxima volta
      events.forEach(function (e) { if (e.t >= loopEnd - 1e-9) { e.t -= L; e.wrap = true; } });
    } else {
      events.forEach(function (e) { length = Math.max(length, e.t + e.end); });
    }
    events.sort(function (a, b) { return a.t - b.t; });
    var firstLoop = 0;
    while (firstLoop < events.length && events[firstLoop].t < loopStart - 1e-9) firstLoop++;
    compiledCache[id] = { id: id, events: events, loopStart: loopStart, loopEnd: loopEnd, loopLen: L,
      once: !!song.once, length: length, firstLoop: firstLoop, sections: info };
    return compiledCache[id];
  }

  // ------------------------------------------------------------------
  // 7. EFEITOS SONOROS (ids exatos do SPEC)
  //    f = Hz (ou playbackRate para ruído); to/time/curve = varredura; seq = notas em sequência
  // ------------------------------------------------------------------
  var SFX = {
    sword:  [{ wave: 'noise', mode: 'long', f: 0.9, to: 0.3, time: 0.1, a: 0.001, d: 0.1, s: 0, vol: 0.45 },
             { wave: 'pulse', duty: 0.125, f: 1200, to: 400, time: 0.07, a: 0.001, d: 0.08, s: 0, vol: 0.25 }],
    hit:    [{ wave: 'noise', mode: 'long', f: 0.5, a: 0.001, d: 0.08, s: 0, vol: 0.6 },
             { wave: 'pulse', duty: 0.5, f: 300, to: 120, time: 0.08, a: 0.001, d: 0.09, s: 0, vol: 0.4 }],
    hurt:   [{ wave: 'pulse', duty: 0.5, f: 700, to: 180, time: 0.25, a: 0.001, d: 0.3, s: 0, vol: 0.45, vib: { delay: 0, rate: 30, depth: 80 } },
             { wave: 'noise', mode: 'long', f: 0.3, a: 0.001, d: 0.12, s: 0, vol: 0.3 }],
    enemy_die: [{ wave: 'noise', mode: 'long', f: 0.6, to: 0.1, time: 0.35, a: 0.001, d: 0.4, s: 0, vol: 0.5 },
                { wave: 'pulse', duty: 0.25, seq: ['E5', 'C5', 'G4', 'C4'], step: 0.045, a: 0.001, d: 0.06, s: 0, vol: 0.3 }],
    pickup: [{ wave: 'pulse', duty: 0.25, seq: ['A5', 'E6'], step: 0.06, a: 0.001, d: 0.12, s: 0, vol: 0.32 }],
    heart:  [{ wave: 'pulse', duty: 0.5, seq: ['C6', 'E6', 'G6', 'C7'], step: 0.05, a: 0.001, d: 0.1, s: 0, vol: 0.28 }],
    key:    [{ wave: 'pulse', duty: 0.125, seq: ['E6', 'B6', 'E7', 'B6', 'E7'], step: 0.045, a: 0.001, d: 0.1, s: 0, vol: 0.25, echo: [[0.09, 0.35]] }],
    door:   [{ wave: 'noise', mode: 'long', f: 0.12, a: 0.002, d: 0.3, s: 0, vol: 0.6 },
             { wave: 'tri', f: 110, to: 55, time: 0.25, a: 0.002, d: 0.3, s: 0, vol: 0.8 }],
    chest:  [{ wave: 'pulse', duty: 0.25, f: 220, to: 880, time: 0.35, a: 0.002, d: 0.4, s: 0.4, hold: 0.35, r: 0.08, vol: 0.3 },
             { wave: 'noise', mode: 'long', f: 0.2, a: 0.002, d: 0.2, s: 0, vol: 0.3 }],
    text:   [{ wave: 'pulse', duty: 0.125, f: 1046.5, a: 0.001, d: 0.03, s: 0, vol: 0.12 }],
    menu_move:   [{ wave: 'pulse', duty: 0.25, f: 1568, a: 0.001, d: 0.04, s: 0, vol: 0.2 }],
    menu_select: [{ wave: 'pulse', duty: 0.25, seq: ['C6', 'G6'], step: 0.06, a: 0.001, d: 0.1, s: 0, vol: 0.25 }],
    push:   [{ wave: 'noise', mode: 'long', f: 0.07, a: 0.02, d: 0.25, s: 0.4, hold: 0.2, r: 0.05, vol: 0.35 }],
    plate:  [{ wave: 'noise', mode: 'long', f: 0.35, a: 0.001, d: 0.05, s: 0, vol: 0.4 },
             { wave: 'pulse', duty: 0.5, f: 196, to: 98, time: 0.1, a: 0.001, d: 0.1, s: 0, vol: 0.3 }],
    fire:   [{ wave: 'noise', mode: 'long', f: 0.1, to: 0.6, time: 0.4, a: 0.05, d: 0.45, s: 0, vol: 0.45 }],
    ember:  [{ wave: 'pulse', duty: 0.125, seq: ['D6', 'F#6', 'A6', 'D7', 'A6', 'D7'], step: 0.07, a: 0.002, d: 0.3, s: 0, vol: 0.22, echo: [[0.14, 0.35]] },
             { wave: 'tri', f: 293.66, a: 0.01, d: 0.6, s: 0, vol: 0.5 }],
    boss_roar: [{ wave: 'noise', mode: 'long', f: 0.2, to: 0.05, time: 1.2, a: 0.05, d: 1.3, s: 0, vol: 0.6 },
                { wave: 'pulse', duty: 0.5, f: 110, to: 55, time: 1.2, a: 0.03, d: 1.3, s: 0, vol: 0.35, vib: { delay: 0, rate: 12, depth: 60 } },
                { wave: 'tri', f: 80, to: 40, time: 1.2, a: 0.02, d: 1.2, s: 0, vol: 0.7 }],
    boss_hit: [{ wave: 'noise', mode: 'short', f: 0.5, a: 0.001, d: 0.15, s: 0, vol: 0.45 },
               { wave: 'pulse', duty: 0.125, f: 600, to: 200, time: 0.12, a: 0.001, d: 0.12, s: 0, vol: 0.35 }],
    boss_teleport: [{ wave: 'pulse', duty: 0.25, f: 300, to: 1500, time: 0.3, a: 0.005, d: 0.3, s: 0, vol: 0.28, vib: { delay: 0, rate: 18, depth: 50 } },
                    { wave: 'pulse', duty: 0.25, t: 0.3, f: 1500, to: 150, time: 0.3, a: 0.005, d: 0.35, s: 0, vol: 0.28, vib: { delay: 0, rate: 18, depth: 50 } },
                    { wave: 'noise', mode: 'long', f: 0.8, to: 0.2, time: 0.6, a: 0.02, d: 0.6, s: 0, vol: 0.25 }],
    beam_warn: [{ wave: 'pulse', duty: 0.25, seq: ['A5', 'E6', 'A5', 'E6', 'A5', 'E6'], step: 0.09, a: 0.001, d: 0.06, s: 0, vol: 0.28 }],
    beam:   [{ wave: 'noise', mode: 'long', f: 0.5, a: 0.01, d: 0.1, s: 0.8, hold: 0.5, r: 0.2, vol: 0.45 },
             { wave: 'pulse', duty: 0.125, f: 880, to: 830, time: 0.55, a: 0.01, d: 0.05, s: 0.9, hold: 0.55, r: 0.2, vol: 0.22, vib: { delay: 0, rate: 20, depth: 40 } },
             { wave: 'tri', f: 55, a: 0.01, d: 0, s: 1, hold: 0.6, r: 0.15, vol: 0.6 }],
    explosion: [{ wave: 'noise', mode: 'long', f: 0.3, to: 0.03, time: 1.0, a: 0.001, d: 1.1, s: 0, vol: 0.75 },
                { wave: 'tri', f: 90, to: 30, time: 0.5, a: 0.001, d: 0.6, s: 0, vol: 0.8 }],
    save:   [{ wave: 'pulse', duty: 0.25, seq: ['D5', 'F#5', 'A5', 'D6', 'F#6'], step: 0.08, a: 0.002, d: 0.4, s: 0.2, hold: 0.3, r: 0.2, vol: 0.22, echo: [[0.16, 0.3]] }],
    error:  [{ wave: 'pulse', duty: 0.5, seq: ['G3', 'D3'], step: 0.12, a: 0.002, d: 0.12, s: 0.6, hold: 0.1, r: 0.03, vol: 0.32 }],
    lantern: [{ wave: 'noise', mode: 'long', f: 0.4, to: 0.9, time: 0.2, a: 0.04, d: 0.2, s: 0, vol: 0.25 },
              { wave: 'pulse', duty: 0.125, seq: ['A6', 'E7'], step: 0.05, a: 0.002, d: 0.2, s: 0, vol: 0.16 }],
    bolt:   [{ wave: 'pulse', duty: 0.125, f: 2000, to: 300, time: 0.18, a: 0.001, d: 0.2, s: 0, vol: 0.3 },
             { wave: 'noise', mode: 'long', f: 1.0, to: 0.4, time: 0.12, a: 0.001, d: 0.12, s: 0, vol: 0.25 }]
  };
  var SFX_IDS = ['sword', 'hit', 'hurt', 'enemy_die', 'pickup', 'heart', 'key', 'door', 'chest', 'text', 'menu_move',
    'menu_select', 'push', 'plate', 'fire', 'ember', 'boss_roar', 'boss_hit', 'boss_teleport', 'beam_warn', 'beam',
    'explosion', 'save', 'error', 'lantern', 'bolt'];
  var SFX_GAIN = 0.55;
  var sfxCache = {};
  function compileSfx(id) {
    if (sfxCache[id]) return sfxCache[id];
    var list = SFX[id];
    if (!list) throw new Error('sfx inexistente: ' + id);
    var evs = [];
    list.forEach(function (spec) {
      var base = spec.t || 0, notes = spec.seq ? spec.seq : [spec.f];
      notes.forEach(function (n, i) {
        var sp = assign({}, spec, { f: spec.seq ? noteFreq(n) : spec.f });
        var t0 = base + (spec.seq ? i * spec.step : 0);
        evs.push(specVoice(sp, t0, SFX_GAIN));
        (spec.echo || []).forEach(function (e) { evs.push(specVoice(sp, t0 + e[0], SFX_GAIN * e[1])); });
      });
    });
    evs.sort(function (a, b) { return a.t - b.t; });
    var len = 0; evs.forEach(function (e) { len = Math.max(len, e.t + e.end); });
    sfxCache[id] = { id: id, events: evs, length: len };
    return sfxCache[id];
  }

  // ------------------------------------------------------------------
  // 8. Reprodução no navegador (Web Audio)
  // ------------------------------------------------------------------
  var LEVELS = { master: 0.8, music: 1.0, sfx: 0.9 };
  var LOOKAHEAD = 0.25, TICK_MS = 25;
  var CUT_SFX = { text: 1, menu_move: 1, sword: 1, hit: 1, beam_warn: 1, push: 1 };
  var AC = root.AudioContext || root.webkitAudioContext;
  var S = {
    ctx: null, ready: false, failed: false, muted: false, musicVol: 0.8, sfxVol: 0.9,
    master: null, comp: null, musicBus: null, sfxBus: null, analyser: null,
    kit: null, cur: null, returnTo: null, pending: null, timer: null,
    sfxLive: {}, scheduled: 0, warned: {}
  };

  function warnOnce(msg) { if (S.warned[msg]) return; S.warned[msg] = 1; if (root.console) console.warn('[AudioSys] ' + msg); }

  // Cria as formas de onda e buffers de ruído num contexto (online ou offline)
  function makeKit(ctx) {
    var kit = { ctx: ctx, waves: {}, noise: {} };
    ['p125', 'p250', 'p500', 'tri'].forEach(function (k) {
      var c = waveCoeffs(k);
      kit.waves[k] = ctx.createPeriodicWave(c.real, c.imag, { disableNormalization: true });
    });
    ['long', 'short'].forEach(function (m) {
      var data = makeNoise(m), buf = ctx.createBuffer(1, data.length, NOISE_SR);
      buf.getChannelData(0).set(data);
      kit.noise[m] = buf;
    });
    return kit;
  }

  function applyEvent(ev, at, dest, set, kit) {
    kit = kit || S.kit;
    var ctx = kit.ctx, src, param, i;
    if (ev.wave === 'noise') {
      src = ctx.createBufferSource(); src.buffer = kit.noise[ev.key]; src.loop = true; param = src.playbackRate;
    } else {
      src = ctx.createOscillator(); src.setPeriodicWave(kit.waves[ev.key]); param = src.frequency;
    }
    var g = ctx.createGain(), gp = g.gain, pp = ev.p;
    gp.value = 0;
    gp.setValueAtTime(ev.g[1], at + ev.g[0]);
    for (i = 2; i < ev.g.length; i += 2) gp.linearRampToValueAtTime(ev.g[i + 1], at + ev.g[i]);
    param.value = pp[0][1];
    for (i = 0; i < pp.length; i++) {
      var pt = pp[i], tt = at + pt[0];
      if (pt[2] === 's') param.setValueAtTime(pt[1], tt);
      else if (pt[2] === 'e') param.exponentialRampToValueAtTime(pt[1], tt);
      else param.linearRampToValueAtTime(pt[1], tt);
    }
    src.connect(g); g.connect(dest);
    src.start(at); src.stop(at + ev.end);
    if (set) set.add(src);
    src.onended = function () { if (set) set.delete(src); try { g.disconnect(); } catch (e) { /* já desconectado */ } };
    S.scheduled++;
  }

  function startPlayer(id, pos, fadeIn, delay) {
    var song = compileSong(id), ctx = S.ctx;
    var start = ctx.currentTime + 0.05 + (delay || 0);
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(fadeIn > 0 ? 0 : 1, start);
    if (fadeIn > 0) gain.gain.linearRampToValueAtTime(1, start + fadeIn);
    gain.connect(S.musicBus);
    var p = { id: id, song: song, gain: gain, base: start - pos, iter: 0, idx: 0, nodes: new Set(), stopped: false };
    if (!song.once && pos >= song.loopStart && song.loopStart > 0) p.iter = 1;
    while (p.idx < song.events.length && song.events[p.idx].t < pos - 1e-9) p.idx++;
    p.endAt = p.base + song.length;
    schedule(p);
    return p;
  }

  function schedule(p) {
    if (p.stopped) return;
    var song = p.song, evs = song.events, now = S.ctx.currentTime, horizon = now + LOOKAHEAD;
    if (!evs.length) return;
    for (var guard = 0; guard < 100000; guard++) {
      if (p.idx >= evs.length) {
        if (song.once || song.firstLoop >= evs.length || song.loopLen <= 0) return;
        p.iter++; p.base += song.loopLen; p.idx = song.firstLoop;
        continue;
      }
      var ev = evs[p.idx];
      if (p.iter === 0 && ev.wrap) { p.idx++; continue; }
      var at = p.base + ev.t;
      if (at > horizon) return;
      if (at >= now - 0.03) applyEvent(ev, Math.max(at, now), p.gain, p.nodes); // atrasado demais = descarta
      p.idx++;
    }
  }

  function playerPos(p) {
    var pos = S.ctx.currentTime - p.base, s = p.song;
    if (!s.once && p.iter > 0 && pos < s.loopStart) pos += s.loopLen;
    if (!s.once && pos >= s.loopEnd) pos = s.loopStart + ((pos - s.loopEnd) % s.loopLen);
    return Math.max(0, pos);
  }

  function fadeOut(p, fade) {
    if (!p || p.stopped) return;
    p.stopped = true;
    var now = S.ctx.currentTime, g = p.gain.gain;
    fade = Math.max(0.02, fade || 0);
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + fade);
    setTimeout(function () {
      p.nodes.forEach(function (n) { try { n.stop(); } catch (e) { /* já parou */ } });
      try { p.gain.disconnect(); } catch (e) { /* ok */ }
    }, (fade + 0.15) * 1000);
  }

  function tick() {
    if (!S.ready) return;
    var p = S.cur;
    if (!p) return;
    schedule(p);
    if (p.song.once && S.ctx.currentTime >= p.endAt) {
      S.cur = null;
      fadeOut(p, 0.05);
      if (p.id === 'fanfare' && S.returnTo) {
        var r = S.returnTo; S.returnTo = null;
        S.cur = startPlayer(r.id, r.pos, 0.8, 0);
      }
    }
  }

  function setMasterGain() {
    if (!S.ready) return;
    var now = S.ctx.currentTime, g = S.master.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(S.muted ? 0 : LEVELS.master, now + 0.05);
  }
  function setBus(bus, v) {
    if (!S.ready) return;
    var now = S.ctx.currentTime;
    bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(v, now + 0.05);
  }

  function safe(fn) {
    return function () {
      try { return fn.apply(null, arguments); } catch (e) { if (root.console) console.error('[AudioSys]', e); }
    };
  }

  var AudioSys = {
    init: safe(function () {
      if (S.failed) return;
      if (S.ready) { if (S.ctx.state === 'suspended' && !(root.document && root.document.hidden)) S.ctx.resume(); return; }
      if (!AC) { S.failed = true; return; }
      var ctx;
      try { ctx = new AC(); } catch (e) { S.failed = true; return; }
      S.ctx = ctx;
      S.comp = ctx.createDynamicsCompressor();
      S.comp.threshold.value = -8; S.comp.knee.value = 6; S.comp.ratio.value = 6;
      S.comp.attack.value = 0.003; S.comp.release.value = 0.2;
      S.master = ctx.createGain(); S.master.gain.value = S.muted ? 0 : LEVELS.master;
      S.musicBus = ctx.createGain(); S.musicBus.gain.value = LEVELS.music * S.musicVol;
      S.sfxBus = ctx.createGain(); S.sfxBus.gain.value = LEVELS.sfx * S.sfxVol;
      S.musicBus.connect(S.master); S.sfxBus.connect(S.master);
      S.master.connect(S.comp); S.comp.connect(ctx.destination);
      S.analyser = ctx.createAnalyser(); S.analyser.fftSize = 2048; S.comp.connect(S.analyser);
      S.kit = makeKit(ctx);
      S.ready = true;
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      S.timer = setInterval(safe(tick), TICK_MS);
      if (root.document && root.document.addEventListener) {
        root.document.addEventListener('visibilitychange', function () {
          if (!S.ready) return;
          if (root.document.hidden) S.ctx.suspend(); else S.ctx.resume();
        });
      }
      if (S.pending) { var pd = S.pending; S.pending = null; AudioSys.playMusic(pd.id, { fade: 0 }); }
    }),

    playMusic: safe(function (id, opts) {
      if (id == null) { AudioSys.stopMusic(opts && opts.fade); return; }
      if (!SONGS[id]) { warnOnce('música desconhecida: ' + id); return; }
      if (!S.ready) { if (!S.failed) S.pending = { id: id }; return; }
      var fade = opts && opts.fade != null ? opts.fade : 1;
      var cur = S.cur;
      if (cur && cur.id === id && !cur.stopped) return;                  // já tocando: não reinicia
      if (cur && cur.id === 'fanfare') {                                  // fanfarra tocando: só muda o retorno
        if (!(S.returnTo && S.returnTo.id === id)) S.returnTo = { id: id, pos: 0 };
        return;
      }
      if (id === 'fanfare') {
        S.returnTo = cur && !cur.song.once ? { id: cur.id, pos: playerPos(cur) } : null;
        if (cur) fadeOut(cur, 0.08);
        S.cur = startPlayer('fanfare', 0, 0, 0.02);
        return;
      }
      if (cur) fadeOut(cur, fade);
      S.cur = startPlayer(id, 0, fade > 0 ? Math.min(fade, 1) : 0, fade > 0 ? fade * 0.5 : 0);
    }),

    stopMusic: safe(function (fade) {
      if (!S.ready) { S.pending = null; return; }
      S.returnTo = null;
      if (S.cur && S.cur.id === 'fanfare') return;   // a fanfarra (3 s) termina sozinha; depois, silêncio
      if (S.cur) fadeOut(S.cur, fade == null ? 1 : fade);
      S.cur = null;
    }),

    sfx: safe(function (id) {
      if (!SFX[id]) { warnOnce('sfx desconhecido: ' + id); return; }
      if (!S.ready || S.ctx.state !== 'running' && S.ctx.state !== 'suspended') return;
      var c = compileSfx(id), now = S.ctx.currentTime + 0.005;
      var live = S.sfxLive[id];
      if (live && CUT_SFX[id]) live.forEach(function (n) { try { n.stop(now); } catch (e) { /* ok */ } });
      if (!live) live = S.sfxLive[id] = new Set();
      c.events.forEach(function (ev) { applyEvent(ev, now + ev.t, S.sfxBus, live); });
    }),

    setMusicVolume: safe(function (v) { S.musicVol = Math.max(0, Math.min(1, +v || 0)); if (S.ready) setBus(S.musicBus, LEVELS.music * S.musicVol); }),
    setSfxVolume: safe(function (v) { S.sfxVol = Math.max(0, Math.min(1, +v || 0)); if (S.ready) setBus(S.sfxBus, LEVELS.sfx * S.sfxVol); }),
    toggleMute: safe(function () { S.muted = !S.muted; setMasterGain(); return S.muted; }),
    isMuted: function () { return S.muted; },

    // diagnóstico (usado pelos testes; não faz parte do contrato)
    // Renderiza uma faixa (ou 'sfx:<id>') num OfflineAudioContext com o MESMO código de
    // agendamento do player (introdução + 1 loop + `extra` s da 2ª volta) e devolve o
    // envelope RMS a cada 50 ms e o pico (antes do compressor), para comparar com o render do Node.
    _renderOffline: function (id, extra) {
      var OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      if (!OAC) return Promise.reject(new Error('sem OfflineAudioContext'));
      var sr = 44100, isSfx = id.indexOf('sfx:') === 0, c, total, placed = [];
      if (isSfx) { c = compileSfx(id.slice(4)); total = c.length + 0.2; c.events.forEach(function (e) { placed.push([e, e.t]); }); }
      else {
        c = compileSong(id);
        if (c.once) { total = c.length + 0.6; c.events.forEach(function (e) { placed.push([e, e.t]); }); }
        else {
          total = c.loopEnd + (extra == null ? 4 : extra);
          c.events.forEach(function (e) { if (!e.wrap) placed.push([e, e.t]); });
          c.events.forEach(function (e) { if (e.t >= c.loopStart - 1e-9 && e.t + c.loopLen < total) placed.push([e, e.t + c.loopLen]); });
        }
      }
      var octx = new OAC(1, Math.ceil(total * sr), sr), kit = makeKit(octx);
      var g = octx.createGain();
      g.gain.value = LEVELS.master * (isSfx ? LEVELS.sfx : LEVELS.music);
      g.connect(octx.destination);
      placed.forEach(function (pe) { if (pe[1] < total) applyEvent(pe[0], pe[1], g, null, kit); });
      return octx.startRendering().then(function (buf) {
        var d = buf.getChannelData(0), win = Math.round(sr * 0.05), env = [], peak = 0;
        for (var i = 0; i < d.length; i += win) {
          var s2 = 0, n = Math.min(win, d.length - i);
          for (var j = 0; j < n; j++) { var v = d[i + j]; s2 += v * v; if (Math.abs(v) > peak) peak = Math.abs(v); }
          env.push(Math.sqrt(s2 / n));
        }
        return { sr: sr, length: total, env: env, peak: peak, loopEnd: isSfx ? 0 : c.loopEnd, once: isSfx || c.once };
      });
    },
    _debug: function () {
      var lvl = 0;
      if (S.ready && S.analyser) {
        var buf = new Float32Array(S.analyser.fftSize);
        S.analyser.getFloatTimeDomainData(buf);
        for (var i = 0; i < buf.length; i++) lvl += buf[i] * buf[i];
        lvl = Math.sqrt(lvl / buf.length);
      }
      return { ready: S.ready, failed: S.failed, state: S.ctx ? S.ctx.state : null,
        current: S.cur ? S.cur.id : null, base: S.cur ? S.cur.base : null, returnTo: S.returnTo ? S.returnTo.id : null,
        scheduled: S.scheduled, rms: lvl, time: S.ctx ? S.ctx.currentTime : 0, muted: S.muted };
    }
  };

  root.AudioSys = AudioSys;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      AudioSys: AudioSys, SONGS: SONGS, SFX: SFX, INSTR: INSTR, DRUMS: DRUMS, MUSIC_IDS: MUSIC_IDS, SFX_IDS: SFX_IDS,
      CHANNELS: CHANNELS, LEVELS: LEVELS, NOISE_SR: NOISE_SR, QUAL: QUAL, SCALES: SCALES,
      compileSong: compileSong, compileSfx: compileSfx, waveCoeffs: waveCoeffs, makeNoise: makeNoise,
      parseLine: parseLine, parseChordLine: parseChordLine, parseKey: parseKey, getSection: getSection, trFor: trFor,
      noteToMidi: noteToMidi, midiToFreq: midiToFreq, pcOf: pcOf
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

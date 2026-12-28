'use strict';
// Folhas de revisão: cada animação em sequência ampliada (4x) + o mesmo em 1x sobre fundos do jogo.
const L = require('./lib');
const F = require('./font');

class Preview {
  constructor(title, opts) {
    this.title = title;
    this.rows = [];
    this.scale = (opts && opts.scale) || 4;
    this.bgs = (opts && opts.bgs) || ['grn2', 'ink3', 'sand1'];
  }
  row(label, frames, opts) { this.rows.push({ label, frames, opts: opts || {} }); return this; }
  render() {
    const S = this.scale, pad = 6;
    let W = 0, H = 14;
    const lay = this.rows.map((r) => {
      const fw = r.frames[0].w, fh = r.frames[0].h;
      const s = r.opts.scale || S;
      const zoomW = r.frames.length * (fw * s + 4);
      const oneW = this.bgs.length * (r.frames.length * (fw + 1) + 4);
      const w = pad + Math.max(F.textWidth(r.label), zoomW + 8 + oneW) + pad;
      const h = 10 + Math.max(fh * s, fh) + 4;
      const o = { r, y: H, s, fw, fh, h };
      W = Math.max(W, w); H += h;
      return o;
    });
    H += 4;
    const img = new L.Img(W, H, 'ink1');
    F.drawText(img, pad, 3, this.title, 'yel');
    for (const o of lay) {
      F.drawText(img, pad, o.y, o.r.label, 'st4');
      let x = pad;
      const y = o.y + 10;
      o.r.frames.forEach((fr, i) => {
        img.rect(x, y, o.fw * o.s, o.fh * o.s, i % 2 ? 'st2' : 'st3');
        L.blit(img, L.scale(fr, o.s), x, y);
        x += o.fw * o.s + 4;
      });
      x += 8;
      for (const bg of this.bgs) {
        img.rect(x - 1, y - 1, o.r.frames.length * (o.fw + 1) + 1, o.fh + 2, bg);
        o.r.frames.forEach((fr) => { L.blit(img, fr, x, y); x += o.fw + 1; });
        x += 4;
      }
    }
    return img;
  }
  save(file, k) {
    const img = this.render();
    L.savePNG(k ? L.scale(img, k) : img, file);
    return img;
  }
}
module.exports = { Preview };

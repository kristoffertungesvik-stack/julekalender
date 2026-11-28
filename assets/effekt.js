/* Når ei luke opnar seg: skyer glid inn, eit lys flyg inn i luka, og det seier pling. */
(function () {
  "use strict";

  /* ---------- Lyd (lagast i nettlesaren, ingen lydfiler) ---------- */
  const Lyd = (function () {
    let ctx = null;
    function klar() {
      try {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
        }
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        return ctx;
      } catch (e) {
        return null;
      }
    }
    function tone(c, ut, t, f, lengd, styrke, type) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(styrke, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + lengd);
      o.connect(g);
      g.connect(ut);
      o.start(t);
      o.stop(t + lengd + 0.05);
    }
    /* Tre klokkeaktige tonar oppover: pling-pling-pling */
    function pling(om) {
      const c = klar();
      if (!c) return;
      try {
        const t = c.currentTime + (om || 0);
        const m = c.createGain();
        m.gain.value = 0.26;
        m.connect(c.destination);
        [[1318.5, 1.7, 0.9], [1321.5, 1.5, 0.25], [2637, 0.8, 0.26], [3958, 0.45, 0.1]].forEach(([f, l, s]) => tone(c, m, t, f, l, s));
        [[1975.5, 1.4, 0.55], [3951, 0.55, 0.14]].forEach(([f, l, s]) => tone(c, m, t + 0.12, f, l, s));
        [[2637, 1.2, 0.32], [5274, 0.35, 0.06]].forEach(([f, l, s]) => tone(c, m, t + 0.24, f, l, s));
      } catch (e) { /* lyd ikkje tilgjengeleg */ }
    }
    /* Mjuk sus medan lyset flyg */
    function sus(om, lengd) {
      const c = klar();
      if (!c) return;
      try {
        const t = c.currentTime + (om || 0);
        const L = lengd || 0.8;
        const buf = c.createBuffer(1, Math.floor(c.sampleRate * L), c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource();
        src.buffer = buf;
        const f = c.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 1.3;
        f.frequency.setValueAtTime(450, t);
        f.frequency.exponentialRampToValueAtTime(3400, t + L);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.045, t + L * 0.65);
        g.gain.exponentialRampToValueAtTime(0.0001, t + L);
        src.connect(f);
        f.connect(g);
        g.connect(c.destination);
        src.start(t);
        src.stop(t + L + 0.05);
      } catch (e) { /* lyd ikkje tilgjengeleg */ }
    }
    return { klar, pling, sus };
  })();

  /* ---------- Animasjon ---------- */
  const Effekt = (function () {
    const INN = 520, FLY0 = 200, TREFF = 1080, UT = 1180, SLUTT = 1850;
    let cv = null, c = null, W = 0, H = 0, dpr = 1, sky = null;

    const klemm = (v) => Math.max(0, Math.min(1, v));
    const ut3 = (t) => 1 - Math.pow(1 - t, 3);
    const innUt = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function init() {
      if (cv) return;
      cv = document.createElement("canvas");
      cv.id = "effekt";
      cv.setAttribute("aria-hidden", "true");
      document.body.append(cv);
      c = cv.getContext("2d");
    }
    function storleik() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* Ei sky blir teikna éin gong og gjenbrukt */
    function lagSky() {
      const w = 840, h = 460;
      const s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      const g = s.getContext("2d");
      const form = (dx) => {
        g.beginPath();
        [[0.27, 0.6, 0.19], [0.46, 0.43, 0.24], [0.66, 0.52, 0.19], [0.81, 0.64, 0.13], [0.15, 0.68, 0.12]].forEach(([x, y, r]) => {
          g.moveTo(dx + w * x + r * w, h * y);
          g.arc(dx + w * x, h * y, r * w, 0, Math.PI * 2);
        });
        g.rect(dx + w * 0.15, h * 0.6, w * 0.67, h * 0.2);
      };
      g.save();
      g.shadowColor = "rgba(255,255,255,.95)";
      g.shadowBlur = 46;
      g.shadowOffsetX = 10000;
      g.fillStyle = "#fff";
      form(-10000);
      g.fill();
      g.restore();
      const gr = g.createLinearGradient(0, h * 0.2, 0, h * 0.82);
      gr.addColorStop(0, "rgba(255,255,255,.96)");
      gr.addColorStop(1, "rgba(240,228,234,.9)");
      g.save();
      g.shadowColor = "rgba(255,255,255,.7)";
      g.shadowBlur = 16;
      g.fillStyle = gr;
      form(0);
      g.fill();
      g.restore();
      return { bilete: s, forhold: h / w };
    }

    function teiknLys(x, y, styrke, t) {
      const R = 46 * styrke + 6;
      const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, "rgba(255,255,255," + styrke + ")");
      g.addColorStop(0.14, "rgba(255,246,214," + 0.95 * styrke + ")");
      g.addColorStop(0.4, "rgba(255,206,120," + 0.45 * styrke + ")");
      g.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, R, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(x, y);
      c.rotate(t / 380);
      const L = 26 * styrke + 4;
      for (let i = 0; i < 2; i++) {
        c.rotate(Math.PI / 2);
        const lg = c.createLinearGradient(-L, 0, L, 0);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(0.5, "rgba(255,255,255," + 0.9 * styrke + ")");
        lg.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = lg;
        c.fillRect(-L, -1, L * 2, 2);
      }
      c.restore();
    }

    /* Spel animasjonen mot ei luke. o = { stor, onTreff, onFerdig } */
    function spel(el, o) {
      o = o || {};
      init();
      storleik();
      if (!sky) sky = lagSky();
      const r = el.getBoundingClientRect();
      const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
      const fraHogre = tx < W / 2;
      const sx = fraHogre ? W + 40 : -40;
      const sy = Math.max(-40, Math.min(ty - H * 0.45, H * 0.06));
      const kx = (sx + tx) / 2 + (fraHogre ? 1 : -1) * W * 0.06;
      const ky = Math.min(sy, ty) - H * 0.22;
      const glipe = r.width * 0.55 + 16;

      const n = o.stor ? 8 : 6;
      const rader = Math.ceil(n / 2);
      const skyer = [];
      for (let i = 0; i < n; i++) {
        const venstre = i % 2 === 0;
        const w = W * (0.44 + Math.random() * 0.22) * (o.stor ? 1.12 : 1);
        const h = w * sky.forhold;
        const rad = Math.floor(i / 2);
        const y = ty + (rad - (rader - 1) / 2) * h * 0.6 + (Math.random() - 0.5) * 16;
        const x1 = venstre ? tx - glipe - w * 0.9 + Math.random() * 14 : tx + glipe - w * 0.1 - Math.random() * 14;
        skyer.push({
          w, h, y, x1,
          x0: venstre ? -w - 20 : W + 20,
          x2: venstre ? x1 - W * 0.4 : x1 + W * 0.4,
          seint: rad * 70 + Math.random() * 60,
          fase: Math.random() * 6,
          a: 0.8 + Math.random() * 0.2
        });
      }

      const partiklar = [], spor = [];
      const punkt = (k) => {
        const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, d = k * k;
        return [a * sx + b * kx + d * tx, a * sy + b * ky + d * ty];
      };
      const T0 = performance.now();
      let treft = false, ferdig = false;

      function steg(no) {
        const t = no - T0;
        c.clearRect(0, 0, W, H);

        const dim = t < INN ? t / INN : t > UT ? Math.max(0, 1 - (t - UT) / (SLUTT - UT)) : 1;
        if (dim > 0) {
          const g = c.createRadialGradient(tx, ty, r.width * 0.5, tx, ty, Math.max(W, H));
          g.addColorStop(0, "rgba(40,0,10,0)");
          g.addColorStop(0.2, "rgba(40,0,10," + 0.2 * dim + ")");
          g.addColorStop(1, "rgba(28,0,8," + 0.46 * dim + ")");
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
        }

        for (const s of skyer) {
          let x, a;
          if (t < UT) {
            const k = ut3(klemm((t - s.seint) / INN));
            x = s.x0 + (s.x1 - s.x0) * k;
            a = Math.min(1, k * 1.4);
          } else {
            const k = ut3(klemm((t - UT) / (SLUTT - UT - 120)));
            x = s.x1 + (s.x2 - s.x1) * k;
            a = 1 - k;
          }
          c.globalAlpha = a * s.a;
          c.drawImage(sky.bilete, x, s.y - s.h / 2 + Math.sin(t / 650 + s.fase) * 4, s.w, s.h);
        }
        c.globalAlpha = 1;

        if (t >= FLY0 && t < TREFF) {
          const k = innUt((t - FLY0) / (TREFF - FLY0));
          const [x, y] = punkt(k);
          spor.push({ x, y, liv: 1 });
          for (let i = 0; i < 2; i++) {
            partiklar.push({
              x, y,
              vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4 + 0.4,
              r: 0.8 + Math.random() * 1.8, liv: 1, fart: 0.025 + Math.random() * 0.02,
              farge: Math.random() < 0.5 ? "255,236,190" : "255,206,120"
            });
          }
        }
        for (const p of spor) p.liv -= 0.07;
        while (spor.length && spor[0].liv <= 0) spor.shift();
        if (spor.length > 1) {
          c.lineCap = "round";
          for (let i = 1; i < spor.length; i++) {
            const p = spor[i], q = spor[i - 1];
            c.strokeStyle = "rgba(255,224,160," + p.liv * 0.55 + ")";
            c.lineWidth = 7 * p.liv;
            c.beginPath();
            c.moveTo(q.x, q.y);
            c.lineTo(p.x, p.y);
            c.stroke();
          }
        }
        if (t >= FLY0 && t < TREFF) {
          const [x, y] = punkt(innUt((t - FLY0) / (TREFF - FLY0)));
          teiknLys(x, y, 1, t);
        }

        if (!treft && t >= TREFF) {
          treft = true;
          if (o.onTreff) o.onTreff();
          const tal = o.stor ? 64 : 38;
          for (let i = 0; i < tal; i++) {
            const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4.5;
            partiklar.push({
              x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
              r: 1 + Math.random() * 2.4, liv: 1, fart: 0.016 + Math.random() * 0.015,
              farge: Math.random() < 0.5 ? "255,255,255" : "255,214,130"
            });
          }
        }
        if (treft) {
          const k = (t - TREFF) / 520;
          if (k < 1) {
            const rr = Math.max(r.width, r.height) * 0.5 + k * 120;
            const g = c.createRadialGradient(tx, ty, 0, tx, ty, rr);
            g.addColorStop(0, "rgba(255,248,225," + 0.75 * (1 - k) + ")");
            g.addColorStop(1, "rgba(255,220,150,0)");
            c.fillStyle = g;
            c.beginPath();
            c.arc(tx, ty, rr, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = "rgba(255,240,200," + (1 - k) * 0.9 + ")";
            c.lineWidth = 3 * (1 - k) + 0.5;
            c.beginPath();
            c.arc(tx, ty, rr, 0, Math.PI * 2);
            c.stroke();
            if (k < 0.5) teiknLys(tx, ty, 1 - k * 2, t);
          }
        }

        for (const p of partiklar) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.98; p.liv -= p.fart;
          c.fillStyle = "rgba(" + p.farge + "," + Math.max(0, p.liv) + ")";
          c.beginPath();
          c.arc(p.x, p.y, p.r * (0.4 + 0.6 * Math.max(0, p.liv)), 0, Math.PI * 2);
          c.fill();
        }
        for (let i = partiklar.length - 1; i >= 0; i--) if (partiklar[i].liv <= 0) partiklar.splice(i, 1);

        if (!ferdig && t >= TREFF + 280) {
          ferdig = true;
          if (o.onFerdig) o.onFerdig();
        }
        if (t < SLUTT || partiklar.length) requestAnimationFrame(steg);
        else c.clearRect(0, 0, W, H);
      }
      requestAnimationFrame(steg);
    }

    return { spel, TREFF };
  })();

  window.Lyd = Lyd;
  window.Effekt = Effekt;
})();

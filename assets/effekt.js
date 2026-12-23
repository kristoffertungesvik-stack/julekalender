/* Når ei luke opnar seg: natta senkar seg, snøskyer driv inn og det byrjar å snø,
   ei julestjerne stuper ned i luka med bjølleklang, og ein liten julemelodi spelar. */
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
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, styrke), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + lengd);
      o.connect(g);
      g.connect(ut);
      o.start(t);
      o.stop(t + lengd + 0.05);
    }
    const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

    /* Celesta: klar grunntone med svake overtonar som ringar ut */
    function celesta(c, ut, t, midi, styrke) {
      const f = hz(midi);
      tone(c, ut, t, f, 1.5, 0.55 * styrke);
      tone(c, ut, t, f * 2, 0.7, 0.18 * styrke);
      tone(c, ut, t, f * 3, 0.35, 0.06 * styrke);
      tone(c, ut, t, f * 4.16, 0.18, 0.04 * styrke);
    }

    /* Tre tradisjonelle julesongar (fri for opphavsrett). [midi, lengd i åttedelar] */
    const SONGAR = {
      bjolleklang: [[88, 1], [88, 1], [88, 2], [88, 1], [88, 1], [88, 2]],
      bjolleklangLang: [[88, 1], [88, 1], [88, 2], [88, 1], [88, 1], [88, 2], [88, 1], [91, 1], [84, 1.5], [86, 0.5], [88, 4]],
      deck: [[91, 1.5], [89, 0.5], [88, 1], [86, 1], [84, 1], [86, 1], [88, 1], [84, 2]],
      wish: [[79, 1], [84, 1], [84, 0.5], [86, 0.5], [84, 0.5], [83, 0.5], [81, 1], [81, 2]]
    };
    function melodi(om, dag) {
      const c = klar();
      if (!c) return;
      try {
        const val = dag === 24 ? "bjolleklangLang" : ["bjolleklang", "deck", "wish"][(dag || 0) % 3];
        const m = c.createGain();
        m.gain.value = 0.3;
        m.connect(c.destination);
        let t = c.currentTime + (om || 0);
        const takt = 0.155;
        SONGAR[val].forEach(([n, l], i) => {
          celesta(c, m, t, n, i === 0 ? 1 : 0.85);
          t += l * takt;
        });
      } catch (e) { /* lyd ikkje tilgjengeleg */ }
    }

    /* Bjølleklang: korte metalliske klirr som ristar */
    function bjoller(om, lengd) {
      const c = klar();
      if (!c) return;
      try {
        const t0 = c.currentTime + (om || 0);
        const L = lengd || 0.9;
        const m = c.createGain();
        m.gain.setValueAtTime(0.0001, t0);
        m.gain.exponentialRampToValueAtTime(0.5, t0 + 0.18);
        m.gain.setValueAtTime(0.5, t0 + L * 0.7);
        m.gain.exponentialRampToValueAtTime(0.0001, t0 + L + 0.2);
        m.connect(c.destination);
        let t = t0;
        while (t < t0 + L) {
          const n = 3 + Math.floor(Math.random() * 3);
          for (let k = 0; k < n; k++) {
            tone(c, m, t + Math.random() * 0.018, 2800 + Math.random() * 4400, 0.06 + Math.random() * 0.12, 0.03 + Math.random() * 0.025);
          }
          t += 0.065 + Math.random() * 0.055;
        }
      } catch (e) { /* lyd ikkje tilgjengeleg */ }
    }
    /* Kort, glad tone når eit svar er rett */
    function rett() {
      const c = klar();
      if (!c) return;
      try {
        const m = c.createGain();
        m.gain.value = 0.28;
        m.connect(c.destination);
        const t = c.currentTime + 0.02;
        [[84, 0], [88, 0.09], [91, 0.18]].forEach(([n, d]) => celesta(c, m, t + d, n, 0.8));
      } catch (e) { /* lyd ikkje tilgjengeleg */ }
    }
    /* ---------- Bakgrunnsmusikk ---------- */
    function bass(c, ut, t, midi, styrke) {
      const f = hz(midi);
      tone(c, ut, t, f, 1.8, 0.32 * styrke);
      tone(c, ut, t, f * 2, 0.7, 0.07 * styrke);
    }
    /* [midi, lengd i åttedelar]; akkord = basstone for kvar takt */
    const SPELEDAASE = {
      "glade-jul": {
        takt: 0.25, takter: 6, oktav: 12,
        melodi: [[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],
                 [69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],
                 [74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,3],[67,1],[64,2],[67,3],[65,1],[62,2],[60,12]],
        akkord: [48,48,48,48,43,43,48,48,41,48,48,48,41,48,48,48,43,43,48,48,48,43,48,48]
      },
      "bjolleklang": {
        takt: 0.21, takter: 8, oktav: 0,
        melodi: [[76,2],[76,2],[76,4],[76,2],[76,2],[76,4],[76,2],[79,2],[72,3],[74,1],[76,8],
                 [77,2],[77,2],[77,3],[77,1],[77,2],[76,2],[76,2],[76,1],[76,1],[76,2],[74,2],[74,2],[76,2],[74,4],[79,4],
                 [76,2],[76,2],[76,4],[76,2],[76,2],[76,4],[76,2],[79,2],[72,3],[74,1],[76,8],
                 [77,2],[77,2],[77,2],[77,2],[77,2],[76,2],[76,2],[76,1],[76,1],[79,2],[79,2],[77,2],[74,2],[72,8]],
        akkord: [48,48,48,48,41,48,50,43,48,48,48,48,41,48,43,48]
      }
    };
    function tona(ut, sluttVerdi, sek) {
      const c = ctx, n = c.currentTime;
      ut.gain.cancelScheduledValues(n);
      ut.gain.setValueAtTime(Math.max(0.0001, ut.gain.value), n);
      ut.gain.exponentialRampToValueAtTime(Math.max(0.0001, sluttVerdi), n + sek);
    }
    function speledaase(namn) {
      const c = klar();
      const song = SPELEDAASE[namn];
      if (!c || !song) return null;
      const ut = c.createGain();
      ut.gain.value = 0.0001;
      ut.connect(c.destination);
      tona(ut, 0.24, 2.5);
      const hendingar = [];
      let t = 0;
      song.melodi.forEach(([n, l]) => { hendingar.push({ t, n: n + song.oktav, s: 0.8 }); t += l; });
      const lengd = t;
      song.akkord.forEach((b, i) => {
        hendingar.push({ t: i * song.takter, n: b, s: 1, bass: true });
        hendingar.push({ t: i * song.takter + song.takter / 2, n: b + 7, s: 0.6, bass: true });
      });
      hendingar.sort((a, b) => a.t - b.t);
      let start = c.currentTime + 0.3, idx = 0, runde = 0, aktiv = true, pausa = false;
      const tidFor = (i, r) => start + (r * lengd + hendingar[i].t) * song.takt;
      function planlegg() {
        if (!aktiv || pausa) return;
        const horisont = c.currentTime + 1.2;
        for (let vakt = 0; vakt < 400; vakt++) {
          const tid = tidFor(idx, runde);
          if (tid > horisont) break;
          const h = hendingar[idx];
          if (tid > c.currentTime - 0.05) (h.bass ? bass : celesta)(c, ut, tid, h.n, h.s);
          idx++;
          if (idx >= hendingar.length) { idx = 0; runde++; }
        }
      }
      const tikk = setInterval(planlegg, 200);
      planlegg();
      return {
        stopp() {
          aktiv = false;
          clearInterval(tikk);
          tona(ut, 0.0001, 1.2);
          setTimeout(() => { try { ut.disconnect(); } catch (e) { /* ok */ } }, 1500);
        },
        pause() { pausa = true; tona(ut, 0.0001, 0.35); },
        fortset() {
          if (!aktiv) return;
          klar();
          pausa = false;
          start = c.currentTime + 0.25 - (runde * lengd + hendingar[idx].t) * song.takt;
          tona(ut, 0.24, 1);
          planlegg();
        },
        spelar: () => aktiv && !pausa
      };
    }
    function lydfil(url) {
      const c = klar();
      if (!c) return null;
      const ut = c.createGain();
      ut.gain.value = 0.0001;
      ut.connect(c.destination);
      let buf = null, src = null, offset = 0, startTid = 0, aktiv = true, pausa = false;
      function spel() {
        if (!buf || !aktiv || pausa) return;
        src = c.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(ut);
        startTid = c.currentTime - offset;
        src.start(0, offset % buf.duration);
        tona(ut, 0.85, 1.5);
      }
      function stoppKjelde() {
        const s = src;
        src = null;
        if (s) setTimeout(() => { try { s.stop(); } catch (e) { /* ok */ } }, 450);
      }
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((ab) => new Promise((ok, feil) => c.decodeAudioData(ab, ok, feil)))
        .then((b) => { buf = b; spel(); })
        .catch(() => { /* fila kunne ikkje lesast */ });
      return {
        stopp() { aktiv = false; tona(ut, 0.0001, 1); stoppKjelde(); setTimeout(() => { try { ut.disconnect(); } catch (e) { /* ok */ } }, 1300); },
        pause() { pausa = true; if (src) { offset = c.currentTime - startTid; tona(ut, 0.0001, 0.35); stoppKjelde(); } },
        fortset() { if (!aktiv) return; klar(); pausa = false; spel(); },
        spelar: () => aktiv && !pausa
      };
    }
    return { klar, melodi, bjoller, rett, speledaase, lydfil };
  })();

  /* ---------- Animasjon ---------- */
  const Effekt = (function () {
    const NATT = 600, FLY0 = 330, TREFF = 1250, UT = 1450, SLUTT = 2600;
    let cv = null, c = null, W = 0, H = 0, dpr = 1, skyer = null;

    const klemm = (v) => Math.max(0, Math.min(1, v));
    const ut3 = (t) => 1 - Math.pow(1 - t, 3);
    const innUtSin = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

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
    function tilfeldig(seed) {
      let a = seed;
      return function () {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function gauss(rnd) {
      return (rnd() + rnd() + rnd() + rnd() - 2) / 2;
    }

    /* Mjuke, månelyse snøskyer av hundrevis av små dottar */
    function lagSky(seed) {
      const w = 1000, h = 460;
      const s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      const g = s.getContext("2d");
      const rnd = tilfeldig(seed);
      for (let i = 0; i < 170; i++) {
        const x = w / 2 + gauss(rnd) * w * 0.42;
        let y = h * 0.52 + gauss(rnd) * h * 0.26;
        y = Math.min(y, h * 0.7);
        const naer = 1 - Math.min(1, Math.abs(x - w / 2) / (w * 0.5));
        const r = (28 + rnd() * 70) * (0.55 + naer * 0.75);
        const a = 0.07 + rnd() * 0.1;
        const gr = g.createRadialGradient(x - r * 0.18, y - r * 0.32, r * 0.05, x, y, r);
        gr.addColorStop(0, "rgba(255,255,255," + a + ")");
        gr.addColorStop(0.55, "rgba(232,238,248," + a * 0.65 + ")");
        gr.addColorStop(1, "rgba(200,212,232,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
      /* skugge under, lys ovanpå */
      g.globalCompositeOperation = "source-atop";
      let gr = g.createLinearGradient(0, h * 0.2, 0, h * 0.78);
      gr.addColorStop(0, "rgba(255,250,240,0)");
      gr.addColorStop(0.55, "rgba(150,164,196,.28)");
      gr.addColorStop(1, "rgba(86,98,134,.62)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      gr = g.createRadialGradient(w * 0.62, 0, 0, w * 0.62, 0, w * 0.6);
      gr.addColorStop(0, "rgba(255,246,226,.35)");
      gr.addColorStop(1, "rgba(255,246,226,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "source-over";
      return { bilete: s, forhold: h / w };
    }

    function snokrystall(x, y, r, rot, a) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.strokeStyle = "rgba(255,255,255," + a + ")";
      c.lineWidth = Math.max(1, r * 0.12);
      c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        c.moveTo(0, 0);
        c.lineTo(0, -r);
        c.moveTo(0, -r * 0.55);
        c.lineTo(-r * 0.26, -r * 0.78);
        c.moveTo(0, -r * 0.55);
        c.lineTo(r * 0.26, -r * 0.78);
        c.rotate(Math.PI / 3);
      }
      c.stroke();
      c.restore();
    }

    function stjerne(x, y, styrke, t) {
      const flimmer = 0.92 + Math.sin(t / 45) * 0.08;
      let g = c.createRadialGradient(x, y, 0, x, y, 80 * styrke);
      g.addColorStop(0, "rgba(255,236,190," + 0.55 * styrke + ")");
      g.addColorStop(0.3, "rgba(255,200,110," + 0.22 * styrke + ")");
      g.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, 80 * styrke, 0, Math.PI * 2);
      c.fill();
      g = c.createRadialGradient(x, y, 0, x, y, 11 * styrke);
      g.addColorStop(0, "rgba(255,255,255," + styrke + ")");
      g.addColorStop(0.5, "rgba(255,250,232," + 0.9 * styrke + ")");
      g.addColorStop(1, "rgba(255,230,170,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, 11 * styrke, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(x, y);
      c.rotate(t / 900);
      [[78, 2.2], [34, 1.4]].forEach(([lengd, breidd], k) => {
        const L = lengd * styrke * flimmer;
        for (let i = 0; i < 4; i++) {
          const lg = c.createLinearGradient(0, 0, L, 0);
          lg.addColorStop(0, "rgba(255,255,255," + 0.95 * styrke + ")");
          lg.addColorStop(0.35, "rgba(255,240,200," + 0.5 * styrke + ")");
          lg.addColorStop(1, "rgba(255,220,150,0)");
          c.fillStyle = lg;
          c.beginPath();
          c.moveTo(0, -breidd);
          c.lineTo(L, 0);
          c.lineTo(0, breidd);
          c.closePath();
          c.fill();
          c.rotate(Math.PI / 2);
        }
        if (k === 0) c.rotate(Math.PI / 4);
      });
      c.restore();
    }

    /* Spel animasjonen mot ei luke. o = { stor, onTreff, onFerdig } */
    function spel(el, o) {
      o = o || {};
      init();
      storleik();
      if (!skyer) skyer = [lagSky(11), lagSky(29), lagSky(47)];
      const r = el.getBoundingClientRect();
      const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
      const rw = Math.max(r.width, r.height);
      const side = tx < W / 2 ? 1 : -1;
      const sx = side > 0 ? W * 0.98 : W * 0.02, sy = -30;
      const kx = (sx + tx) / 2 + side * W * 0.32;
      const ky = Math.min(ty, H * 0.32) - H * 0.12;

      /* Skyene legg seg i toppen og driv sakte vidare */
      const skyTopp = Math.min(H * 0.04, ty - rw - H * 0.3);
      const skyliste = [];
      const n = o.stor ? 6 : 5;
      for (let i = 0; i < n; i++) {
        const fraVenstre = i % 2 === 0;
        const w = W * (0.85 + Math.random() * 0.45);
        const h = w * skyer[0].forhold;
        const y = skyTopp + (i / (n - 1)) * H * 0.2 + (Math.random() - 0.5) * 20 - h * 0.3;
        const x1 = fraVenstre ? -w * 0.35 + Math.random() * W * 0.25 : W - w * 0.65 - Math.random() * W * 0.25;
        skyliste.push({
          bilete: skyer[i % 3].bilete, w, h, y, x1,
          x0: fraVenstre ? -w * 1.05 : W + w * 0.05,
          drift: (fraVenstre ? 1 : -1) * (12 + Math.random() * 18),
          seint: i * 60,
          a: 0.75 + Math.random() * 0.25
        });
      }

      /* Stjernehimmel bak skyene */
      const stjernehimmel = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.6, r: 0.4 + Math.random() * 1.1, f: Math.random() * 6 }));

      const snø = [], støv = [], krystallar = [], spor = [];
      const punkt = (k) => {
        const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, d = k * k;
        return [a * sx + b * kx + d * tx, a * sy + b * ky + d * ty];
      };
      const T0 = performance.now();
      let treft = false, ferdig = false;

      function steg(no) {
        const t = no - T0;
        c.clearRect(0, 0, W, H);
        c.globalCompositeOperation = "source-over";

        /* Natta senkar seg, med eit lys rundt luka */
        const natt = t < NATT ? ut3(t / NATT) : t > UT ? Math.max(0, 1 - (t - UT) / (SLUTT - UT)) : 1;
        if (natt > 0) {
          let g = c.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, "rgba(4,9,26," + 0.82 * natt + ")");
          g.addColorStop(0.5, "rgba(8,12,32," + 0.6 * natt + ")");
          g.addColorStop(1, "rgba(18,4,14," + 0.45 * natt + ")");
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
          c.globalCompositeOperation = "destination-out";
          g = c.createRadialGradient(tx, ty, rw * 0.3, tx, ty, rw * 2.4);
          g.addColorStop(0, "rgba(0,0,0," + 0.75 * natt + ")");
          g.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
          c.globalCompositeOperation = "source-over";
          for (const s of stjernehimmel) {
            c.fillStyle = "rgba(255,255,255," + natt * (0.35 + 0.5 * Math.abs(Math.sin(t / 380 + s.f))) + ")";
            c.beginPath();
            c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            c.fill();
          }
        }

        /* Skyer */
        for (const s of skyliste) {
          const inn = ut3(klemm((t - s.seint) / 900));
          const x = s.x0 + (s.x1 - s.x0) * inn + s.drift * (t / 1000);
          const a = (t > UT ? Math.max(0, 1 - (t - UT) / (SLUTT - UT)) : Math.min(1, inn * 1.3)) * s.a;
          if (a <= 0) continue;
          c.globalAlpha = a;
          c.drawImage(s.bilete, x, s.y, s.w, s.h);
        }
        c.globalAlpha = 1;

        /* Snø frå skyene */
        if (t > 280 && t < SLUTT - 500) {
          for (let i = 0; i < 4; i++) {
            const z = Math.random();
            snø.push({
              x: Math.random() * W, y: skyTopp + H * (0.08 + Math.random() * 0.2),
              z, r: 0.7 + z * 2.6, v: 0.6 + z * 2.2, fase: Math.random() * 6, liv: 1
            });
          }
        }
        for (let i = snø.length - 1; i >= 0; i--) {
          const f = snø[i];
          f.y += f.v;
          f.x += Math.sin(t / 500 + f.fase) * 0.4 * (0.5 + f.z);
          if (f.y > H + 10) { snø.splice(i, 1); continue; }
          const a = Math.min(1, natt * 1.2) * (0.45 + f.z * 0.5);
          if (f.z > 0.82) {
            const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
            g.addColorStop(0, "rgba(255,255,255," + a * 0.7 + ")");
            g.addColorStop(1, "rgba(255,255,255,0)");
            c.fillStyle = g;
            c.beginPath();
            c.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
          } else {
            c.fillStyle = "rgba(255,255,255," + a + ")";
            c.beginPath();
            c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          }
          c.fill();
        }

        /* Julestjerna stuper ned med glitter i halen */
        c.globalCompositeOperation = "lighter";
        if (t >= FLY0 && t < TREFF) {
          const k = innUtSin((t - FLY0) / (TREFF - FLY0));
          const [x, y] = punkt(k);
          spor.push({ x, y });
          if (spor.length > 26) spor.shift();
          for (let i = 0; i < 3; i++) {
            støv.push({
              x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 0.9, vy: Math.random() * 0.6,
              r: 0.6 + Math.random() * 1.6, liv: 1, fart: 0.012 + Math.random() * 0.014,
              fase: Math.random() * 6, farge: Math.random() < 0.6 ? "255,214,140" : "255,250,235"
            });
          }
        } else if (spor.length) {
          spor.shift();
        }
        if (spor.length > 1) {
          c.lineCap = "round";
          for (let i = 1; i < spor.length; i++) {
            const k = i / spor.length;
            c.strokeStyle = "rgba(255,206,120," + k * 0.5 + ")";
            c.lineWidth = 12 * k;
            c.beginPath();
            c.moveTo(spor[i - 1].x, spor[i - 1].y);
            c.lineTo(spor[i].x, spor[i].y);
            c.stroke();
            c.strokeStyle = "rgba(255,250,230," + k * 0.7 + ")";
            c.lineWidth = 3 * k;
            c.stroke();
          }
        }
        if (t >= FLY0 && t < TREFF) {
          const [x, y] = punkt(innUtSin((t - FLY0) / (TREFF - FLY0)));
          stjerne(x, y, 1, t);
        }

        /* Treff: lyset blømer, strålar og snøkrystallar */
        if (!treft && t >= TREFF) {
          treft = true;
          if (o.onTreff) o.onTreff();
          const tal = o.stor ? 80 : 48;
          for (let i = 0; i < tal; i++) {
            const a = Math.random() * Math.PI * 2, v = 1.2 + Math.random() * 4.8;
            støv.push({
              x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
              r: 0.8 + Math.random() * 2, liv: 1, fart: 0.01 + Math.random() * 0.012,
              fase: Math.random() * 6, farge: Math.random() < 0.5 ? "255,255,255" : "255,210,130"
            });
          }
          const kt = o.stor ? 18 : 12;
          for (let i = 0; i < kt; i++) {
            const a = (i / kt) * Math.PI * 2 + Math.random() * 0.3, v = 1.6 + Math.random() * 2.6;
            krystallar.push({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 + Math.random() * 8, rot: Math.random() * 6, spinn: (Math.random() - 0.5) * 0.06, liv: 1 });
          }
        }
        if (treft) {
          const k = klemm((t - TREFF) / 1100);
          if (k < 1) {
            const rr = rw * 0.6 + k * 240;
            let g = c.createRadialGradient(tx, ty, 0, tx, ty, rr);
            g.addColorStop(0, "rgba(255,246,220," + 0.95 * Math.pow(1 - k, 1.6) + ")");
            g.addColorStop(0.35, "rgba(255,206,120," + 0.4 * Math.pow(1 - k, 1.6) + ")");
            g.addColorStop(1, "rgba(255,170,60,0)");
            c.fillStyle = g;
            c.beginPath();
            c.arc(tx, ty, rr, 0, Math.PI * 2);
            c.fill();
            c.save();
            c.translate(tx, ty);
            c.rotate(t / 2400);
            const L = rw * 0.6 + 60 + k * 200;
            for (let i = 0; i < 14; i++) {
              const lg = c.createLinearGradient(0, 0, L, 0);
              lg.addColorStop(0, "rgba(255,240,200," + 0.38 * (1 - k) + ")");
              lg.addColorStop(1, "rgba(255,220,150,0)");
              c.fillStyle = lg;
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(L, -L * 0.035);
              c.lineTo(L, L * 0.035);
              c.closePath();
              c.fill();
              c.rotate((Math.PI * 2) / 14);
            }
            c.restore();
            if (k < 0.35) stjerne(tx, ty, 1 - k / 0.35, t);
          }
        }

        /* Glitter og krystallar */
        for (let i = støv.length - 1; i >= 0; i--) {
          const p = støv[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.vx *= 0.985; p.liv -= p.fart;
          if (p.liv <= 0) { støv.splice(i, 1); continue; }
          const a = p.liv * (0.55 + 0.45 * Math.sin(t / 60 + p.fase));
          c.fillStyle = "rgba(" + p.farge + "," + Math.max(0, a) + ")";
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          c.fill();
        }
        c.globalCompositeOperation = "source-over";
        for (let i = krystallar.length - 1; i >= 0; i--) {
          const k = krystallar[i];
          k.x += k.vx; k.y += k.vy; k.vx *= 0.975; k.vy = k.vy * 0.975 + 0.025; k.rot += k.spinn; k.liv -= 0.011;
          if (k.liv <= 0) { krystallar.splice(i, 1); continue; }
          snokrystall(k.x, k.y, k.r, k.rot, k.liv * 0.9);
        }

        if (!ferdig && t >= TREFF + 380) {
          ferdig = true;
          if (o.onFerdig) o.onFerdig();
        }
        if (t < SLUTT || støv.length || krystallar.length) requestAnimationFrame(steg);
        else c.clearRect(0, 0, W, H);
      }
      requestAnimationFrame(steg);
    }

    return { spel, TREFF, FLY0 };
  })();

  window.Lyd = Lyd;
  window.Effekt = Effekt;
})();

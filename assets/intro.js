/* Koseleg juleintro kvar gong appen blir opna: raud hytte i snøen med lys i glasa,
   røyk frå pipa, pynta juletre, stjernehimmel og snøfall. Til slutt zoomar vi inn i det varme vindauget. */
(function () {
  "use strict";

  const intro = document.getElementById("intro");
  if (!intro) return;
  const body = document.body;
  const redusert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function avslutt(straks) {
    if (intro.dataset.ferdig) return;
    intro.dataset.ferdig = "1";
    if (straks || redusert) {
      intro.remove();
      body.classList.remove("intro-aktiv");
      return;
    }
    intro.classList.add("ut");
    body.classList.remove("intro-aktiv");
    body.classList.add("intro-kjem");
    setTimeout(() => {
      intro.remove();
      body.classList.remove("intro-kjem");
    }, 1250);
  }

  try {
    if (redusert) {
      setTimeout(() => avslutt(true), 1200);
      return;
    }

    const cv = document.getElementById("intro-scene");
    const c = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    let bak = null;            // ferdigteikna bakgrunn
    let scene = null;          // posisjonar for ting som rører seg
    const stjerner = [], snø = [], røyk = [];

    const rnd = (function (a) {
      return function () {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    })(1224);

    function bakke(g, y0, amp, frek, fase) {
      return (x) => y0 + Math.sin((x / W) * Math.PI * frek + fase) * amp + Math.sin((x / W) * Math.PI * frek * 2.3 + fase * 1.7) * amp * 0.35;
    }
    function fyllBakke(g, f, topp, botn) {
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 4; x += 4) g.lineTo(x, f(x));
      g.lineTo(W, H);
      g.closePath();
      const gr = g.createLinearGradient(0, f(W / 2) - 30, 0, H);
      gr.addColorStop(0, topp);
      gr.addColorStop(1, botn);
      g.fillStyle = gr;
      g.fill();
    }
    function gran(g, x, botn, h, farge, lys) {
      const w = h * 0.52;
      g.fillStyle = "#2a1d17";
      g.fillRect(x - h * 0.03, botn - h * 0.1, h * 0.06, h * 0.12);
      const nivaa = 5;
      const pærer = [];
      for (let k = 0; k < nivaa; k++) {
        const topp = botn - h + k * h * 0.17;
        const bunn = topp + h * 0.3;
        const hb = (w / 2) * (0.32 + k * 0.17);
        g.fillStyle = farge;
        g.beginPath();
        g.moveTo(x, topp);
        g.quadraticCurveTo(x - hb * 0.5, topp + (bunn - topp) * 0.6, x - hb, bunn);
        g.quadraticCurveTo(x, bunn - h * 0.035, x + hb, bunn);
        g.quadraticCurveTo(x + hb * 0.5, topp + (bunn - topp) * 0.6, x, topp);
        g.fill();
        g.strokeStyle = "rgba(236,242,250,.92)";
        g.lineWidth = Math.max(1, h * 0.018);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(x - hb * 0.92, bunn - 1);
        g.quadraticCurveTo(x, bunn - h * 0.05, x + hb * 0.92, bunn - 1);
        g.stroke();
        if (lys) {
          const n = 3 + k;
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n;
            const px = x - hb * 0.85 + t * hb * 1.7;
            const py = bunn - h * 0.06 - Math.sin(t * Math.PI) * h * 0.035 - (1 - Math.abs(t - 0.5) * 2) * h * 0.02;
            pærer.push({ x: px, y: py, farge: ["255,77,77", "255,210,77", "90,200,255", "120,255,120", "255,160,64"][(i + k) % 5], fase: rnd() * 6 });
          }
        }
      }
      return { pærer, topp: { x, y: botn - h } };
    }

    function teiknBakgrunn() {
      bak = document.createElement("canvas");
      bak.width = Math.round(W * dpr);
      bak.height = Math.round(H * dpr);
      const g = bak.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const S = Math.min(W, H);

      /* Himmel */
      let gr = g.createLinearGradient(0, 0, 0, H * 0.8);
      gr.addColorStop(0, "#060b1e");
      gr.addColorStop(0.55, "#13224a");
      gr.addColorStop(1, "#33426e");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      gr = g.createRadialGradient(W * 0.55, H * 0.8, 0, W * 0.55, H * 0.8, W * 0.8);
      gr.addColorStop(0, "rgba(255,170,100,.2)");
      gr.addColorStop(1, "rgba(255,170,100,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      /* Måne */
      const mx = W * 0.82, my = H * 0.13, mr = S * 0.045;
      gr = g.createRadialGradient(mx, my, mr, mx, my, mr * 7);
      gr.addColorStop(0, "rgba(255,244,220,.28)");
      gr.addColorStop(1, "rgba(255,244,220,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#fbf3e0";
      g.beginPath();
      g.arc(mx, my, mr, 0, Math.PI * 2);
      g.fill();

      /* Fjell langt borte */
      const fjell = bakke(g, H * 0.63, H * 0.035, 3.2, 0.4);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 4; x += 4) g.lineTo(x, fjell(x) - Math.abs(Math.sin(x / W * 9.3)) * H * 0.03);
      g.lineTo(W, H);
      g.closePath();
      gr = g.createLinearGradient(0, H * 0.56, 0, H * 0.72);
      gr.addColorStop(0, "#a7b8d6");
      gr.addColorStop(0.35, "#5d7099");
      gr.addColorStop(1, "#2c3b63");
      g.fillStyle = gr;
      g.fill();

      /* Midtre snøbakke med små tre */
      const midt = bakke(g, H * 0.73, H * 0.018, 2.1, 1.2);
      fyllBakke(g, midt, "#c3d1e6", "#7e93b8");
      for (let i = 0; i < 14; i++) {
        const x = rnd() * W;
        if (Math.abs(x - W * 0.55) < W * 0.22) continue;
        gran(g, x, midt(x) + 2, H * (0.035 + rnd() * 0.03), "#1c3040", false);
      }

      /* Framste snøbakke */
      const fram = bakke(g, H * 0.82, H * 0.012, 1.4, 2.4);
      fyllBakke(g, fram, "#edf2fa", "#b4c4dc");

      /* Hytta */
      const cw = Math.max(150, Math.min(W * 0.4, 270));
      const ch = cw * 0.5;
      const cx = W * 0.56;
      const gy = fram(cx) + 3;
      const vx = cx - cw / 2, hx = cx + cw / 2;
      const takTopp = gy - ch - cw * 0.33;

      /* varmt lys på snøen framfor hytta */
      gr = g.createRadialGradient(cx, gy + 10, 0, cx, gy + 10, cw * 0.9);
      gr.addColorStop(0, "rgba(255,190,100,.42)");
      gr.addColorStop(1, "rgba(255,190,100,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(cx, gy + 14, cw * 0.95, cw * 0.22, 0, 0, Math.PI * 2);
      g.fill();

      /* pipe */
      const px = cx + cw * 0.2, pw = cw * 0.09;
      g.fillStyle = "#5a2a25";
      g.fillRect(px, takTopp + cw * 0.06, pw, cw * 0.25);
      g.fillStyle = "#f6f9fd";
      g.beginPath();
      g.roundRect ? g.roundRect(px - 3, takTopp + cw * 0.04, pw + 6, cw * 0.04, 4) : g.rect(px - 3, takTopp + cw * 0.04, pw + 6, cw * 0.04);
      g.fill();

      /* vegg */
      gr = g.createLinearGradient(0, gy - ch, 0, gy);
      gr.addColorStop(0, "#a8232b");
      gr.addColorStop(1, "#7d1820");
      g.fillStyle = gr;
      g.fillRect(vx, gy - ch, cw, ch);
      g.strokeStyle = "rgba(40,0,6,.22)";
      g.lineWidth = 1;
      for (let x = vx + cw / 16; x < hx; x += cw / 16) {
        g.beginPath();
        g.moveTo(x, gy - ch);
        g.lineTo(x, gy);
        g.stroke();
      }
      g.fillStyle = "#f2efe8";
      g.fillRect(vx, gy - ch, cw * 0.025, ch);
      g.fillRect(hx - cw * 0.025, gy - ch, cw * 0.025, ch);

      /* tak med snø og istappar */
      g.fillStyle = "#2c2226";
      g.beginPath();
      g.moveTo(vx - cw * 0.08, gy - ch + cw * 0.035);
      g.lineTo(cx, takTopp);
      g.lineTo(hx + cw * 0.08, gy - ch + cw * 0.035);
      g.closePath();
      g.fill();
      g.fillStyle = "#f6f9fd";
      g.beginPath();
      g.moveTo(vx - cw * 0.1, gy - ch + cw * 0.005);
      g.quadraticCurveTo(vx - cw * 0.1, gy - ch - cw * 0.03, vx - cw * 0.05, gy - ch - cw * 0.035);
      g.lineTo(cx, takTopp - cw * 0.05);
      g.lineTo(hx + cw * 0.05, gy - ch - cw * 0.035);
      g.quadraticCurveTo(hx + cw * 0.1, gy - ch - cw * 0.03, hx + cw * 0.1, gy - ch + cw * 0.005);
      g.closePath();
      g.fill();
      g.fillStyle = "rgba(200,215,236,.9)";
      for (let i = 0; i < 11; i++) {
        const x = vx - cw * 0.06 + (i / 10) * (cw * 1.12);
        const l = cw * (0.02 + rnd() * 0.035);
        g.beginPath();
        g.moveTo(x - 2.5, gy - ch + cw * 0.03);
        g.lineTo(x + 2.5, gy - ch + cw * 0.03);
        g.lineTo(x, gy - ch + cw * 0.03 + l);
        g.closePath();
        g.fill();
      }

      /* vindauge */
      const ww = cw * 0.17, wh = ww * 1.12, wy = gy - ch * 0.74;
      const vindauge = [{ x: vx + cw * 0.12, y: wy }, { x: cx + cw * 0.16, y: wy }];
      vindauge.forEach((v) => {
        g.fillStyle = "#f4f1ea";
        g.fillRect(v.x - 3, v.y - 3, ww + 6, wh + 6);
        gr = g.createLinearGradient(0, v.y, 0, v.y + wh);
        gr.addColorStop(0, "#ffe7a8");
        gr.addColorStop(1, "#ff9f45");
        g.fillStyle = gr;
        g.fillRect(v.x, v.y, ww, wh);
        g.fillStyle = "rgba(200,40,50,.55)";
        g.beginPath();
        g.moveTo(v.x, v.y);
        g.lineTo(v.x + ww * 0.32, v.y);
        g.lineTo(v.x, v.y + wh * 0.6);
        g.closePath();
        g.moveTo(v.x + ww, v.y);
        g.lineTo(v.x + ww * 0.68, v.y);
        g.lineTo(v.x + ww, v.y + wh * 0.6);
        g.closePath();
        g.fill();
        g.fillStyle = "#6b3b1b";
        g.fillRect(v.x + ww / 2 - 1.2, v.y, 2.4, wh);
        g.fillRect(v.x, v.y + wh * 0.45 - 1.2, ww, 2.4);
        g.fillStyle = "#f6f9fd";
        g.fillRect(v.x - 5, v.y + wh + 2, ww + 10, 4);
      });

      /* dør med krans og lykt */
      const dw = cw * 0.15, dh = ch * 0.64, dx = cx - cw * 0.12;
      g.fillStyle = "#4a1c17";
      g.fillRect(dx, gy - dh, dw, dh);
      g.fillStyle = "#ffcf7d";
      g.fillRect(dx + dw * 0.25, gy - dh + dh * 0.1, dw * 0.5, dh * 0.18);
      g.strokeStyle = "#2f6b3a";
      g.lineWidth = Math.max(2, cw * 0.012);
      g.beginPath();
      g.arc(dx + dw / 2, gy - dh * 0.55, dw * 0.24, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#e0303b";
      g.beginPath();
      g.arc(dx + dw / 2, gy - dh * 0.55 + dw * 0.24, Math.max(1.6, cw * 0.009), 0, Math.PI * 2);
      g.fill();

      /* juletre med lys, og eit lite tre på andre sida */
      const tre = gran(g, cx - cw * 0.92, fram(cx - cw * 0.92) + 4, ch * 2.5, "#123a2e", true);
      gran(g, hx + cw * 0.32, fram(hx + cw * 0.32) + 4, ch * 1.5, "#15362c", false);
      gran(g, hx + cw * 0.58, fram(hx + cw * 0.58) + 4, ch * 1.05, "#183a30", false);

      scene = {
        vindauge: vindauge.map((v) => ({ x: v.x + ww / 2, y: v.y + wh / 2, w: ww })),
        lykt: { x: dx + dw + cw * 0.04, y: gy - dh * 0.8, r: cw * 0.012 },
        pipe: { x: px + pw / 2, y: takTopp + cw * 0.03 },
        pærer: tre.pærer,
        trestjerne: tre.topp,
        cw
      };
      /* zoom inn i det høgre vindauget */
      intro.style.transformOrigin = scene.vindauge[1].x + "px " + scene.vindauge[1].y + "px";
    }

    function storleik() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      teiknBakgrunn();
      stjerner.length = 0;
      for (let i = 0; i < 120; i++) stjerner.push({ x: Math.random() * W, y: Math.random() * H * 0.55, r: 0.3 + Math.random() * 1.1, f: Math.random() * 6, s: 0.6 + Math.random() * 1.8 });
    }

    function stjernetegn(x, y, R, a, t) {
      const gr = c.createRadialGradient(x, y, 0, x, y, R * 3.2);
      gr.addColorStop(0, "rgba(255,236,170," + 0.9 * a + ")");
      gr.addColorStop(1, "rgba(255,200,90,0)");
      c.fillStyle = gr;
      c.beginPath();
      c.arc(x, y, R * 3.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,226,140," + a + ")";
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? R : R * 0.45;
        const v = -Math.PI / 2 + (i * Math.PI) / 5;
        i ? c.lineTo(x + r * Math.cos(v), y + r * Math.sin(v)) : c.moveTo(x + r * Math.cos(v), y + r * Math.sin(v));
      }
      c.closePath();
      c.fill();
    }

    let stjerneskot = null;
    const T0 = performance.now();
    let sisteRøyk = 0;

    function steg(no) {
      if (intro.dataset.ferdig && !intro.isConnected) return;
      const t = no - T0;
      c.drawImage(bak, 0, 0, W, H);

      /* blinkande stjerner */
      for (const s of stjerner) {
        c.fillStyle = "rgba(255,255,255," + (0.3 + 0.6 * Math.abs(Math.sin(t / (700 * s.s) + s.f))) + ")";
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      }

      /* eitt stjerneskot over himmelen */
      if (t > 1500 && !stjerneskot) stjerneskot = { t0: t, x: W * 0.15, y: H * 0.08 };
      if (stjerneskot) {
        const k = (t - stjerneskot.t0) / 900;
        if (k < 1) {
          const x = stjerneskot.x + k * W * 0.45, y = stjerneskot.y + k * H * 0.12;
          const gr = c.createLinearGradient(x - W * 0.12, y - H * 0.032, x, y);
          gr.addColorStop(0, "rgba(255,255,255,0)");
          gr.addColorStop(1, "rgba(255,255,255," + 0.85 * Math.sin(k * Math.PI) + ")");
          c.strokeStyle = gr;
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(x - W * 0.12, y - H * 0.032);
          c.lineTo(x, y);
          c.stroke();
        }
      }

      /* varmt, flakkande lys frå vindauga og lykta */
      c.globalCompositeOperation = "lighter";
      const flakk = 0.85 + Math.sin(t / 170) * 0.06 + Math.sin(t / 53) * 0.04;
      for (const v of scene.vindauge) {
        const gr = c.createRadialGradient(v.x, v.y, 0, v.x, v.y, v.w * 2.2);
        gr.addColorStop(0, "rgba(255,190,90," + 0.45 * flakk + ")");
        gr.addColorStop(1, "rgba(255,150,60,0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(v.x, v.y, v.w * 2.2, 0, Math.PI * 2);
        c.fill();
      }
      {
        const l = scene.lykt;
        const gr = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 9);
        gr.addColorStop(0, "rgba(255,220,140," + 0.9 * flakk + ")");
        gr.addColorStop(1, "rgba(255,170,70,0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(l.x, l.y, l.r * 9, 0, Math.PI * 2);
        c.fill();
      }

      /* lys i juletreet */
      for (const p of scene.pærer) {
        const a = 0.55 + 0.45 * Math.sin(t / 420 + p.fase);
        const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7);
        gr.addColorStop(0, "rgba(" + p.farge + "," + a + ")");
        gr.addColorStop(1, "rgba(" + p.farge + ",0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(p.x, p.y, 7, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255," + a * 0.9 + ")";
        c.beginPath();
        c.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
      stjernetegn(scene.trestjerne.x, scene.trestjerne.y - 2, Math.max(6, scene.cw * 0.045), 0.85 + 0.15 * Math.sin(t / 300), t);

      /* røyk frå pipa */
      if (t - sisteRøyk > 240) {
        sisteRøyk = t;
        røyk.push({ x: scene.pipe.x, y: scene.pipe.y, r: scene.cw * 0.03, liv: 1, fase: Math.random() * 6 });
      }
      for (let i = røyk.length - 1; i >= 0; i--) {
        const p = røyk[i];
        p.y -= 0.45;
        p.x += 0.28 + Math.sin(t / 600 + p.fase) * 0.2;
        p.r += 0.09;
        p.liv -= 0.0045;
        if (p.liv <= 0) { røyk.splice(i, 1); continue; }
        const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        gr.addColorStop(0, "rgba(214,222,236," + 0.2 * p.liv + ")");
        gr.addColorStop(1, "rgba(214,222,236,0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      }

      /* snø */
      for (let i = 0; i < 2; i++) {
        const z = Math.random();
        snø.push({ x: Math.random() * W * 1.1 - W * 0.05, y: -8, z, r: 0.7 + z * 2.8, v: 0.5 + z * 1.8, fase: Math.random() * 6 });
      }
      for (let i = snø.length - 1; i >= 0; i--) {
        const f = snø[i];
        f.y += f.v;
        f.x += Math.sin(t / 600 + f.fase) * 0.35 * (0.5 + f.z);
        if (f.y > H + 10) { snø.splice(i, 1); continue; }
        if (f.z > 0.85) {
          const gr = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.4);
          gr.addColorStop(0, "rgba(255,255,255,.55)");
          gr.addColorStop(1, "rgba(255,255,255,0)");
          c.fillStyle = gr;
          c.beginPath();
          c.arc(f.x, f.y, f.r * 2.4, 0, Math.PI * 2);
        } else {
          c.fillStyle = "rgba(255,255,255," + (0.5 + f.z * 0.4) + ")";
          c.beginPath();
          c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        c.fill();
      }

      if (intro.isConnected) requestAnimationFrame(steg);
    }

    storleik();
    /* Fyll himmelen med snø frå start */
    for (let i = 0; i < 160; i++) {
      const z = Math.random();
      snø.push({ x: Math.random() * W, y: Math.random() * H, z, r: 0.7 + z * 2.8, v: 0.5 + z * 1.8, fase: Math.random() * 6 });
    }
    window.addEventListener("resize", () => { if (intro.isConnected) storleik(); });
    requestAnimationFrame(steg);
    intro.classList.add("i-gang");

    intro.addEventListener("click", () => avslutt(false));
    setTimeout(() => avslutt(false), 3900);
  } catch (e) {
    avslutt(true);
  }
})();

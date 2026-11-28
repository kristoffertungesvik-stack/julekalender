/* Teiknar vinterbiletet bak lukene: stjernehimmel, måne, snøfjell, fjord, bygd med lys i glasa og snø med granskog. */
window.Scene = (function () {
  "use strict";

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rygg(rnd, segment, ruheit) {
    let p = [rnd(), rnd()];
    let disp = 1;
    while (p.length < segment + 1) {
      const n = [];
      for (let i = 0; i < p.length - 1; i++) n.push(p[i], (p[i] + p[i + 1]) / 2 + (rnd() - 0.5) * disp);
      n.push(p[p.length - 1]);
      p = n;
      disp *= ruheit;
    }
    const min = Math.min(...p), max = Math.max(...p);
    return p.map((v) => (v - min) / (max - min || 1));
  }

  function fjell(c, W, rnd, o) {
    const h = rygg(rnd, 64, o.ruheit);
    const pts = h.map((v, i) => [(i / (h.length - 1)) * W, o.topp + (1 - v) * o.hogd]);
    c.beginPath();
    c.moveTo(0, o.botn);
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(W, o.botn);
    c.closePath();
    const g = c.createLinearGradient(0, o.topp, 0, o.botn);
    g.addColorStop(0, o.sno);
    g.addColorStop(0.2, o.sno);
    g.addColorStop(0.46, o.stein);
    g.addColorStop(1, o.stein);
    c.fillStyle = g;
    c.fill();
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = o.kam;
    c.lineWidth = 1;
    c.stroke();
  }

  function hus(c, rnd, x, botn, w, h, opt) {
    const tak = w * 0.4;
    c.fillStyle = opt.vegg || "#18243a";
    c.fillRect(x, botn - h, w, h);
    c.fillStyle = opt.tak || "#101a2b";
    c.beginPath();
    c.moveTo(x - w * 0.08, botn - h);
    c.lineTo(x + w / 2, botn - h - tak);
    c.lineTo(x + w * 1.08, botn - h);
    c.closePath();
    c.fill();
    c.strokeStyle = "#e6eef7";
    c.lineWidth = Math.max(1, w * 0.08);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x - w * 0.06, botn - h - 0.5);
    c.lineTo(x + w / 2, botn - h - tak);
    c.lineTo(x + w * 1.06, botn - h - 0.5);
    c.stroke();
    const vs = Math.max(2, w * 0.17);
    const vindauge = w > 16 ? [0.22, 0.6] : [0.4];
    c.save();
    vindauge.forEach((fx) => {
      const lyser = rnd() < 0.78;
      c.fillStyle = lyser ? "#ffd27e" : "#0b1322";
      c.shadowColor = lyser ? "rgba(255,190,90,.95)" : "transparent";
      c.shadowBlur = lyser ? vs * 2.2 : 0;
      c.fillRect(x + w * fx, botn - h * 0.68, vs, vs);
    });
    c.restore();
  }

  function kyrkje(c, x, botn, w) {
    const h = w * 0.62;
    c.fillStyle = "#c8d3e1";
    c.fillRect(x, botn - h, w, h);
    c.fillStyle = "#24324a";
    c.beginPath();
    c.moveTo(x - w * 0.05, botn - h);
    c.lineTo(x + w * 0.5, botn - h - w * 0.32);
    c.lineTo(x + w * 1.05, botn - h);
    c.closePath();
    c.fill();
    const tw = w * 0.3, tx = x - tw * 0.2;
    c.fillStyle = "#d4deea";
    c.fillRect(tx, botn - h - w * 0.45, tw, h + w * 0.45);
    c.fillStyle = "#24324a";
    c.beginPath();
    c.moveTo(tx - tw * 0.1, botn - h - w * 0.45);
    c.lineTo(tx + tw / 2, botn - h - w * 1.25);
    c.lineTo(tx + tw * 1.1, botn - h - w * 0.45);
    c.closePath();
    c.fill();
    c.save();
    c.fillStyle = "#ffd27e";
    c.shadowColor = "rgba(255,190,90,.9)";
    c.shadowBlur = 6;
    for (let i = 0; i < 3; i++) c.fillRect(x + w * (0.4 + i * 0.18), botn - h * 0.7, Math.max(1.5, w * 0.06), h * 0.34);
    c.restore();
  }

  function gran(c, x, botn, h) {
    const w = h * 0.5;
    c.fillStyle = "#2a1d17";
    c.fillRect(x - h * 0.03, botn - h * 0.1, h * 0.06, h * 0.12);
    for (let k = 0; k < 4; k++) {
      const topp = botn - h + k * h * 0.21;
      const bunn = topp + h * 0.36;
      const hb = (w / 2) * (0.42 + k * 0.19);
      c.fillStyle = "#0f2622";
      c.beginPath();
      c.moveTo(x, topp);
      c.lineTo(x - hb, bunn);
      c.lineTo(x + hb, bunn);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(236,242,249,.9)";
      c.lineWidth = Math.max(1, h * 0.025);
      c.beginPath();
      c.moveTo(x - hb * 0.95, bunn - 0.5);
      c.quadraticCurveTo(x, bunn - h * 0.05, x + hb * 0.95, bunn - 0.5);
      c.stroke();
    }
  }

  function bakke(c, W, H, y0, amp, frek, fase, topp, botn) {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W + 4; x += 4) c.lineTo(x, y0 + Math.sin((x / W) * Math.PI * frek + fase) * amp);
    c.lineTo(W, H);
    c.closePath();
    const g = c.createLinearGradient(0, y0 - amp, 0, H);
    g.addColorStop(0, topp);
    g.addColorStop(1, botn);
    c.fillStyle = g;
    c.fill();
    return (x) => y0 + Math.sin((x / W) * Math.PI * frek + fase) * amp;
  }

  function teikn(cv, W, H) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    const c = cv.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rnd = mulberry32(2412);
    const S = Math.min(W, H);
    const vass = H * 0.6;
    const strand = H * 0.755;

    /* Himmel */
    let g = c.createLinearGradient(0, 0, 0, vass);
    g.addColorStop(0, "#070f1e");
    g.addColorStop(0.55, "#12264a");
    g.addColorStop(1, "#2c4a74");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    /* Måne */
    const mr = S * 0.07, mx = W * 0.76, my = H * 0.1;
    g = c.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 6);
    g.addColorStop(0, "rgba(255,240,205,.32)");
    g.addColorStop(1, "rgba(255,240,205,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, vass);

    /* Stjerner */
    const n = Math.round((W * H) / 1300);
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * vass * 0.86;
      const r = rnd() < 0.07 ? 1.1 + rnd() * 0.7 : 0.3 + rnd() * 0.65;
      const a = 0.3 + rnd() * 0.65;
      if (Math.hypot(x - mx, y - my) < mr * 2) continue;
      c.globalAlpha = a;
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    c.fillStyle = "#f7efdc";
    c.beginPath();
    c.arc(mx, my, mr, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(170,160,140,.18)";
    [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [-0.05, 0.38, 0.12], [0.35, -0.35, 0.1]].forEach(([dx, dy, r]) => {
      c.beginPath();
      c.arc(mx + dx * mr, my + dy * mr, r * mr, 0, Math.PI * 2);
      c.fill();
    });

    /* Fjell */
    fjell(c, W, rnd, { topp: H * 0.36, hogd: H * 0.13, botn: vass, stein: "#2a4369", sno: "#c9d7ea", kam: "rgba(255,255,255,.18)", ruheit: 0.56 });
    fjell(c, W, rnd, { topp: H * 0.45, hogd: H * 0.11, botn: vass + 1, stein: "#172b4a", sno: "#93a9c6", kam: "rgba(255,255,255,.12)", ruheit: 0.6 });

    /* Fjorden med månegata */
    g = c.createLinearGradient(0, vass, 0, strand);
    g.addColorStop(0, "#1e375e");
    g.addColorStop(1, "#0c1a33");
    c.fillStyle = g;
    c.fillRect(0, vass, W, strand - vass + 2);
    for (let y = vass + 1.5; y < strand; y += 2.4) {
      const t = (y - vass) / (strand - vass);
      const bw = mr * (0.5 + t * 2.4) * (0.45 + rnd() * 0.75);
      c.globalAlpha = 0.6 * (1 - t) + 0.08;
      c.fillStyle = "#f6e6c2";
      c.fillRect(mx - bw / 2 + (rnd() - 0.5) * mr * 0.9, y, bw, 1.1);
    }
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.05 + rnd() * 0.08;
      c.fillStyle = "#a9c0de";
      c.fillRect(rnd() * W, vass + rnd() * (strand - vass), 8 + rnd() * 36, 1);
    }
    c.globalAlpha = 1;

    /* Strand og bygd */
    c.fillStyle = "#0c1729";
    c.beginPath();
    c.moveTo(0, H);
    c.lineTo(0, strand + 2);
    for (let x = 0; x <= W; x += 6) c.lineTo(x, strand + Math.sin(x / 23) * 1.4);
    c.lineTo(W, H);
    c.closePath();
    c.fill();

    const kyrkjeX = W * 0.6;
    let x = W * 0.03;
    while (x < W * 0.97) {
      const w = W * (0.032 + rnd() * 0.026);
      if (Math.abs(x - kyrkjeX) < W * 0.07) { x = kyrkjeX + W * 0.08; continue; }
      if (rnd() < 0.2) { x += w * 1.4; continue; }
      const h = w * (0.5 + rnd() * 0.28);
      const farge = rnd() < 0.3 ? { vegg: "#3a1f24", tak: "#1c1218" } : { vegg: "#18243a", tak: "#101a2b" };
      hus(c, rnd, x, strand + 2 + rnd() * 3, w, h, farge);
      x += w * (1.3 + rnd() * 0.7);
    }
    kyrkje(c, kyrkjeX, strand + 3, W * 0.06);

    /* Snø i framgrunnen med granskog */
    const b1 = bakke(c, W, H, H * 0.81, H * 0.012, 2.2, 0.6, "#b9c9de", "#8399b5");
    [[0.06, 0.07], [0.13, 0.055], [0.86, 0.075], [0.93, 0.06], [0.79, 0.05]].forEach(([fx, fh]) => gran(c, W * fx, b1(W * fx) + 2, H * fh));
    const b2 = bakke(c, W, H, H * 0.875, H * 0.014, 1.6, 2.1, "#dbe5f1", "#a8bbd2");
    [[0.03, 0.1], [0.11, 0.085], [0.9, 0.11], [0.97, 0.09]].forEach(([fx, fh]) => gran(c, W * fx, b2(W * fx) + 3, H * fh));

    /* Svak blåleg månelyskant */
    g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "rgba(8,15,30,.28)");
    g.addColorStop(0.5, "rgba(8,15,30,0)");
    g.addColorStop(1, "rgba(8,15,30,.12)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  return { teikn };
})();

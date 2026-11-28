/* Kalendersida: les innhaldet, teikn tavla, opne luker og vis korta. */
(function () {
  "use strict";

  const K = window.Kort;
  const $ = (id) => document.getElementById(id);
  const redusert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ADMIN_NOKKEL = "julekalender-admin";

  /* Plasseringa av lukene i rutenettet. Luke 24 er dobbel; "tom" er ein ledig rute i biletet. */
  const REKKJE = [14, 3, 21, 8, 1, 17, 11, 24, 6, 19, 2, "tom", 9, 13, 22, 5, 16, 10, 20, 4, 15, 7, 23, 12, 18];

  let data = K.normaliser(K.STANDARD);
  let AAR = data.aar;
  let opna = new Set();
  let forhandsvis = false;
  let sisteKnapp = null;
  let aktivDag = null;

  const erForhandsvising = !!window.JULEKALENDER_FORHANDSVIS;
  const erAdmin = (function () {
    try { return !!(localStorage.getItem(ADMIN_NOKKEL) || sessionStorage.getItem(ADMIN_NOKKEL)); }
    catch (e) { return false; }
  })();

  /* ---------- Lagring av opna luker (berre i denne nettlesaren) ---------- */
  const nokkel = () => "julekalender-" + AAR + "-opna";
  function lesOpna() {
    try { const r = localStorage.getItem(nokkel()); return new Set(r ? JSON.parse(r) : []); }
    catch (e) { return new Set(); }
  }
  function lagreOpna() {
    try { localStorage.setItem(nokkel(), JSON.stringify([...opna])); } catch (e) { /* privat modus o.l. */ }
  }

  /* ---------- Dato ---------- */
  const luke = (d) => data.luker[String(d)];
  const opningstid = (d) => new Date(AAR, 11, d);
  const erOpen = (d) => forhandsvis || new Date() >= opningstid(d);
  const tilstand = (d) => (opna.has(d) ? "opna" : erOpen(d) ? "klar" : "last");
  function dagensLuke() {
    const n = new Date();
    return n.getFullYear() === AAR && n.getMonth() === 11 && n.getDate() <= 24 ? n.getDate() : null;
  }
  const stor = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function datotekst(d) {
    return stor(K.VEKEDAG[opningstid(d).getDay()]) + " " + d + ". desember";
  }
  function varigheit(ms) {
    const min = Math.max(1, Math.ceil(ms / 60000));
    const d = Math.floor(min / 1440), t = Math.floor((min % 1440) / 60), m = min % 60;
    if (d >= 1) return d + (d === 1 ? " dag" : " dagar") + (t ? " og " + t + " t" : "");
    if (t >= 1) return t + " t " + m + " min";
    return m + " min";
  }

  /* ---------- Bygg sida ---------- */
  function bygg() {
    document.title = "Julekalender til " + data.namn;
    $("til").textContent = "til " + data.namn;
    $("fra").textContent = "Frå " + data.fra + " · Desember " + AAR;

    if (erAdmin || erForhandsvising) {
      $("adminlinje").hidden = false;
      if (erForhandsvising) {
        $("admintekst").innerHTML = "<strong>Førehandsvising.</strong> Her kan du opne alle lukene for å sjå korleis dei ser ut.";
        $("tiladmin").remove();
        $("forhandsvis").checked = true;
        forhandsvis = true;
      }
    }

    const prikkar = $("framdrift");
    for (let i = 1; i <= 24; i++) {
      const p = document.createElement("span");
      p.className = "prikk";
      prikkar.append(p);
    }

    const grid = $("kalender");
    for (const p of REKKJE) {
      if (p === "tom") {
        const t = document.createElement("div");
        t.className = "tom";
        t.setAttribute("aria-hidden", "true");
        grid.append(t);
        continue;
      }
      const l = luke(p);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "luke" + (p === 24 ? " luke--stor" : "");
      b.dataset.dag = p;
      b.innerHTML =
        '<span class="innside" aria-hidden="true">' + K.ikon(l.type) +
        '<span class="inn-nr">' + p + '</span><span class="inn-type">' + K.TYPAR[l.type] + "</span></span>" +
        '<span class="blad" aria-hidden="true"><span class="merke">' + p + "</span>" +
        (p === 24 ? '<span class="under">Julaftan</span>' : "") + "</span>";
      if (l.bilete) {
        const inn = b.querySelector(".innside");
        inn.classList.add("har-foto");
        inn.style.backgroundImage = 'url("' + String(l.bilete).replace(/"/g, "%22") + '")';
      }
      b.addEventListener("click", () => trykk(p, b));
      grid.append(b);
    }
    oppdater();
  }

  function oppdater() {
    const idag = dagensLuke();
    document.querySelectorAll(".luke").forEach((b) => {
      const d = Number(b.dataset.dag);
      const st = tilstand(d);
      b.dataset.state = st;
      b.dataset.idag = String(d === idag);
      b.setAttribute("aria-label", "Luke " + d + (st === "opna" ? ", opna: " + (luke(d).tittel || "") : st === "klar" ? ", klar til å opnast" : ", opnar " + d + ". desember"));
    });
    const prikkar = $("framdrift").children;
    for (let i = 0; i < 24; i++) {
      const st = tilstand(i + 1);
      prikkar[i].className = "prikk" + (st === "opna" ? " opna" : st === "klar" ? " klar" : "");
    }
    oppdaterStatus();
  }

  function oppdaterStatus() {
    const n = new Date();
    const d = dagensLuke();
    let html;
    if (n < opningstid(1)) {
      html = "Den første luka opnar om <b>" + varigheit(opningstid(1) - n) + "</b>.";
    } else if (d) {
      if (!opna.has(d)) html = d === 24 ? "Det er julaftan. Den siste luka ventar på deg." : "Dagens luke ventar på deg.";
      else if (d < 24) html = "Neste luke opnar om <b>" + varigheit(opningstid(d + 1) - n) + "</b>.";
      else html = "God jul, " + K.esc(data.namn) + "!";
    } else {
      const att = 24 - [...opna].filter((x) => x >= 1 && x <= 24).length;
      html = att > 0 ? "God jul! Du har " + att + " uopna " + (att === 1 ? "luke" : "luker") + " att." : "God jul! Alle 24 lukene er opna.";
    }
    $("status").innerHTML = html;
  }

  /* ---------- Opne ei luke ---------- */
  function trykk(d, knapp) {
    if (!opna.has(d) && !erOpen(d)) {
      visBeskjed("Tolmod! Luke " + d + " opnar " + d + ". desember.");
      knapp.classList.remove("rist");
      void knapp.offsetWidth;
      knapp.classList.add("rist");
      return;
    }
    sisteKnapp = knapp;
    if (!opna.has(d)) {
      opna.add(d);
      lagreOpna();
      oppdater();
      if (d === 24 && !redusert) setTimeout(() => Sno.gnistar(knapp), 350);
      setTimeout(() => visKort(d), redusert ? 0 : 640);
    } else {
      visKort(d);
    }
  }

  function opnaSortert() {
    return [...opna].filter((x) => x >= 1 && x <= 24).sort((a, b) => a - b);
  }

  function fyllKort(d) {
    const l = luke(d);
    aktivDag = d;
    $("segl").textContent = d;
    $("kort-meta").textContent = datotekst(d) + " · " + K.TYPAR[l.type];
    $("kort-tittel").innerHTML = K.fyll(l.tittel || "");
    $("kort-innhald").innerHTML = K.innhald(d, l, { fra: data.fra });
    $("kort").scrollTop = 0;

    const liste = opnaSortert();
    const i = liste.indexOf(d);
    const forre = liste[i - 1], neste = liste[i + 1];
    const fb = $("forre"), nb = $("neste");
    fb.textContent = forre ? "← Luke " + forre : "";
    nb.textContent = neste ? "Luke " + neste + " →" : "";
    fb.style.visibility = forre ? "visible" : "hidden";
    nb.style.visibility = neste ? "visible" : "hidden";
    fb.dataset.dag = forre || "";
    nb.dataset.dag = neste || "";
    $("kort-nav").hidden = !forre && !neste;
  }

  function visKort(d) {
    fyllKort(d);
    const slor = $("slor");
    slor.hidden = false;
    requestAnimationFrame(() => slor.classList.add("vis"));
    document.body.style.overflow = "hidden";
    $("lukk").focus();
  }

  function bytKort(d) {
    if (!d) return;
    const inn = $("kort-inn");
    inn.classList.remove("byt");
    void inn.offsetWidth;
    fyllKort(Number(d));
    inn.classList.add("byt");
    sisteKnapp = document.querySelector('.luke[data-dag="' + d + '"]');
  }

  function lukk() {
    const slor = $("slor");
    if (slor.hidden) return;
    slor.classList.remove("vis");
    setTimeout(() => {
      slor.hidden = true;
      $("kort-innhald").innerHTML = "";
    }, redusert ? 0 : 280);
    document.body.style.overflow = "";
    if (sisteKnapp) sisteKnapp.focus({ preventScroll: true });
    aktivDag = null;
    oppdaterStatus();
  }

  let beskjedTid;
  function visBeskjed(t) {
    const b = $("beskjed");
    b.textContent = t;
    b.classList.add("vis");
    clearTimeout(beskjedTid);
    beskjedTid = setTimeout(() => b.classList.remove("vis"), 2400);
  }

  /* ---------- Tavla: biletet og lukene som er skorne ut av det ---------- */
  let sceneUrl = null;
  let sist = { w: 0, h: 0 };
  function teiknTavle() {
    const tavle = $("tavle");
    const w = tavle.clientWidth, h = tavle.clientHeight;
    if (!w || !h) return;
    if (Math.abs(w - sist.w) > 1 || Math.abs(h - sist.h) > 1) {
      sist = { w, h };
      const cv = $("scene");
      Scene.teikn(cv, w, h);
      if (cv.toBlob) {
        cv.toBlob((blob) => {
          if (!blob) return;
          if (sceneUrl) URL.revokeObjectURL(sceneUrl);
          sceneUrl = URL.createObjectURL(blob);
          tavle.style.setProperty("--scene-url", 'url("' + sceneUrl + '")');
        }, "image/png");
      }
    }
    plasser();
  }
  function plasser() {
    const tavle = $("tavle");
    const t = tavle.getBoundingClientRect();
    tavle.style.setProperty("--bw", t.width + "px");
    tavle.style.setProperty("--bh", t.height + "px");
    document.querySelectorAll(".luke").forEach((b) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--bx", t.left - r.left + "px");
      b.style.setProperty("--by", t.top - r.top + "px");
    });
  }

  /* ---------- Snø og gnistar ---------- */
  const Sno = (function () {
    const cv = $("sno");
    const c = cv.getContext("2d");
    let W = 0, H = 0, flak = [], gnist = [], raf = null;
    function nytt(tilfeldigY) {
      const r = Math.random() * 1.8 + 0.5;
      return { x: Math.random() * W, y: tilfeldigY ? Math.random() * H : -6, r, v: r * 0.3 + 0.12, fase: Math.random() * 6.28, a: 0.25 + r * 0.2 };
    }
    function storleik() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(30, Math.min(110, Math.round((W * H) / 11000)));
      flak = Array.from({ length: n }, () => nytt(true));
      teikn();
    }
    function teikn() {
      c.clearRect(0, 0, W, H);
      c.fillStyle = "#e6eef7";
      for (const f of flak) {
        c.globalAlpha = Math.min(f.a, 0.8);
        c.beginPath();
        c.arc(f.x + Math.sin(f.fase) * 7, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      }
      for (const g of gnist) {
        c.globalAlpha = Math.max(0, g.liv);
        c.fillStyle = g.farge;
        c.beginPath();
        c.arc(g.x, g.y, g.r * (0.5 + g.liv * 0.5), 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    function steg() {
      for (const f of flak) {
        f.y += f.v;
        f.fase += 0.008 + f.r * 0.002;
        if (f.y > H + 6) Object.assign(f, nytt(false));
      }
      for (const g of gnist) {
        g.x += g.vx; g.y += g.vy; g.vy += 0.07; g.vx *= 0.985; g.liv -= 0.012;
      }
      gnist = gnist.filter((g) => g.liv > 0);
      teikn();
      raf = requestAnimationFrame(steg);
    }
    function start() {
      storleik();
      window.addEventListener("resize", storleik);
      if (redusert) return;
      raf = requestAnimationFrame(steg);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
        else if (!raf) raf = requestAnimationFrame(steg);
      });
    }
    function gnistar(el) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2, v = 1.2 + Math.random() * 4.2;
        gnist.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.2, liv: 1, r: 1 + Math.random() * 2.2, farge: Math.random() < 0.5 ? "#ffdf9e" : "#f2c46e" });
      }
    }
    return { start, gnistar };
  })();

  /* ---------- Hendingar ---------- */
  $("lukk").addEventListener("click", lukk);
  $("slor").addEventListener("click", (e) => { if (e.target === e.currentTarget) lukk(); });
  $("forre").addEventListener("click", (e) => bytKort(e.currentTarget.dataset.dag));
  $("neste").addEventListener("click", (e) => bytKort(e.currentTarget.dataset.dag));
  document.addEventListener("keydown", (e) => {
    if ($("slor").hidden) return;
    if (e.key === "Escape") { lukk(); return; }
    if (e.key === "ArrowLeft") { bytKort($("forre").dataset.dag); return; }
    if (e.key === "ArrowRight") { bytKort($("neste").dataset.dag); return; }
    if (e.key === "Tab") {
      const f = [...$("kort").querySelectorAll("button, a[href], iframe")].filter((x) => x.offsetParent !== null && x.style.visibility !== "hidden");
      if (!f.length) return;
      const forste = f[0], siste = f[f.length - 1];
      if (e.shiftKey && document.activeElement === forste) { e.preventDefault(); siste.focus(); }
      else if (!e.shiftKey && document.activeElement === siste) { e.preventDefault(); forste.focus(); }
    }
  });
  $("forhandsvis").addEventListener("change", (e) => { forhandsvis = e.target.checked; oppdater(); });
  $("nullstill").addEventListener("click", () => {
    opna.clear();
    lagreOpna();
    oppdater();
    visBeskjed("Alle lukene er lukka att på denne eininga.");
  });

  /* ---------- Start ---------- */
  async function start() {
    try {
      const r = await fetch("data/luker.json?v=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      data = K.normaliser(await r.json());
    } catch (e) {
      data = K.normaliser(K.STANDARD);
    }
    AAR = data.aar;
    opna = lesOpna();
    bygg();
    teiknTavle();
    if (window.ResizeObserver) {
      let ventar = false;
      new ResizeObserver(() => {
        if (ventar) return;
        ventar = true;
        requestAnimationFrame(() => { ventar = false; teiknTavle(); });
      }).observe($("tavle"));
    } else {
      window.addEventListener("resize", teiknTavle);
    }
    Sno.start();
    setInterval(oppdater, 30000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) oppdater(); });
  }
  start();
})();

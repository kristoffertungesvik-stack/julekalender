/* Kalendersida: nedteljing før desember, flisene i desember, animasjon når ei luke opnar seg, og arket. */
(function () {
  "use strict";

  const K = window.Kort;
  const $ = (id) => document.getElementById(id);
  const redusert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ADMIN_NOKKEL = "julekalender-admin";
  const RING = 2 * Math.PI * 33;

  let data = K.normaliser(K.STANDARD);
  let AAR = data.aar;
  let opna = new Set();
  let modus = null;          // null = følgj datoen, "ned" = vis nedteljing, "kal" = vis alle luker opne (berre for deg)
  let sisteKnapp = null;
  let animerer = false;
  let visingNo = null;

  const erForhandsvising = !!window.JULEKALENDER_FORHANDSVIS;
  const erAdmin = (function () {
    try { return !!(localStorage.getItem(ADMIN_NOKKEL) || sessionStorage.getItem(ADMIN_NOKKEL)); }
    catch (e) { return false; }
  })();

  /* ---------- Opna luker blir hugsa i denne nettlesaren ---------- */
  const nokkel = () => "julekalender-" + AAR + "-opna";
  function lesOpna() {
    try {
      const r = localStorage.getItem(nokkel());
      const sett = new Set(r ? JSON.parse(r) : []);
      /* Hent inn luker som vart opna under eit anna årstal, men berre dei som er opne no */
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k === nokkel() || !/^julekalender-\d{4}-opna$/.test(k)) continue;
        try {
          JSON.parse(localStorage.getItem(k) || "[]").forEach((d) => {
            if (d >= 1 && d <= 24 && new Date() >= opningstid(d)) sett.add(d);
          });
        } catch (e) { /* hopp over */ }
      }
      return sett;
    } catch (e) { return new Set(); }
  }
  function lagreOpna() {
    try { localStorage.setItem(nokkel(), JSON.stringify([...opna])); } catch (e) { /* privat modus */ }
  }

  /* ---------- Dato ---------- */
  const luke = (d) => data.luker[String(d)];
  const OPNAR_KL = 7;
  const opningstid = (d) => new Date(AAR, 11, d, OPNAR_KL);
  const forhandsvis = () => modus === "kal";
  const erOpen = (d) => forhandsvis() || new Date() >= opningstid(d);
  const tilstand = (d) => (opna.has(d) ? "opna" : erOpen(d) ? "klar" : "last");
  const talOpna = () => [...opna].filter((x) => x >= 1 && x <= 24).length;
  /* Den sist opna datoen (luka som opna seg sist klokka 07.00) */
  function sisteOpne() {
    const n = new Date();
    let s = null;
    for (let d = 1; d <= 24; d++) if (n >= opningstid(d)) s = d;
    return s;
  }
  function dagensLuke() {
    return new Date() < new Date(AAR, 11, 25) ? sisteOpne() : null;
  }
  function vising() {
    if (modus === "ned") return "ned";
    if (modus === "kal") return "kal";
    return new Date() < opningstid(1) ? "ned" : "kal";
  }
  const stor = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const datotekst = (d) => stor(K.VEKEDAG[opningstid(d).getDay()]) + " " + d + ". desember";
  function varigheit(ms) {
    const min = Math.max(1, Math.ceil(ms / 60000));
    const d = Math.floor(min / 1440), t = Math.floor((min % 1440) / 60), m = min % 60;
    if (d >= 1) return d + (d === 1 ? " dag" : " dagar") + (t ? " " + t + " t" : "");
    if (t >= 1) return t + " t" + (m ? " " + m + " min" : "");
    return m + " min";
  }
  const vibrer = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };

  /* ---------- Bygg sida ---------- */
  function bygg() {
    document.title = "Julekalender til " + data.namn;
    $("overtittel").textContent = "Desember " + AAR;
    $("til").textContent = "til " + data.namn;
    if ($("intro-til")) $("intro-til").textContent = "til " + data.namn;
    if ($("intro-over")) $("intro-over").textContent = "Desember " + AAR;
    $("lukk").innerHTML = K.symbol("lukk", "symbol", 2.6);
    $("ned-luke-laas").innerHTML = K.symbol("laas", "symbol", 2.4);
    $("ned-dato").textContent = datotekst(1) + " klokka 07.00";

    if (erAdmin || erForhandsvising) {
      $("verktoy").hidden = false;
      $("nullstill").innerHTML = K.symbol("nullstill", "symbol", 2.2);
      $("tiladmin").innerHTML = K.symbol("blyant", "symbol", 2);
      if (erForhandsvising) {
        $("verktoy-merk").textContent = "Test: vel «Alle luker» for å opne lukene. Knappen med pila lukkar alle att.";
        $("tiladmin").remove();
      }
    }

    const grid = $("kalender");
    for (let d = 1; d <= 24; d++) {
      const l = luke(d);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "luke" + (d === 24 ? " luke--stor" : "");
      b.dataset.dag = d;
      const framside = '<span class="framside">' +
        '<span class="nr">' + d + "</span>" +
        K.symbol("laas", "laas", 2.4) +
        '<span class="knottar"><i></i><i></i></span>' +
        (d === 24 ? '<span class="under">Julaftan</span>' : "") +
        "</span>";
      b.innerHTML =
        '<span class="innside" aria-hidden="true">' +
          (l.bilete ? '<span class="foto"></span>' : "") +
          '<span class="glyf">' + (d === 24 ? K.symbol("gave", "ikon", 1.8) : K.ikon(l.type)) + "</span>" +
          '<span class="lite-nr">' + d + "</span>" +
          (d === 24 ? '<span class="under-inn">Julaftan</span>' : "") +
        "</span>" +
        '<span class="dor dor-v" aria-hidden="true">' + framside + "</span>" +
        '<span class="dor dor-h" aria-hidden="true">' + framside + "</span>";
      if (l.bilete) {
        b.classList.add("har-foto");
        b.querySelector(".foto").style.backgroundImage = 'url("' + String(l.bilete).replace(/"/g, "%22") + '")';
      }
      b.addEventListener("click", () => trykk(d, b));
      grid.append(b);
    }
    const p = document.createElement("div");
    p.className = "pynt";
    p.setAttribute("aria-hidden", "true");
    p.innerHTML = K.symbol("snoflak", "symbol", 1.6);
    grid.append(p);

    const fram = $("ring-fram");
    fram.style.strokeDasharray = RING;
    fram.style.strokeDashoffset = RING;
    oppdater();
  }

  function bytVising() {
    const v = vising();
    if (v === visingNo) return;
    visingNo = v;
    $("nedteljing").hidden = v !== "ned";
    $("kalendervising").hidden = v !== "kal";
    document.querySelectorAll(".segment button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.modus === v)));
    if (v === "ned") oppdaterNed(true);
  }

  function oppdater() {
    bytVising();
    const idag = dagensLuke();
    document.querySelectorAll(".luke").forEach((b) => {
      const d = Number(b.dataset.dag);
      const st = tilstand(d);
      b.dataset.state = st;
      b.dataset.idag = String(d === idag);
      b.setAttribute("aria-label", "Luke " + d + (st === "opna" ? ", opna: " + String(luke(d).tittel || "").replace(/[\[\]]/g, "") : st === "klar" ? ", klar til å opnast" : ", låst til " + d + ". desember"));
    });
    oppdaterWidget();
  }

  /* ---------- Nedteljinga ---------- */
  const sist = {};
  function settSiffer(id, verdi, fyrste) {
    const el = $(id);
    const tekst = String(verdi);
    if (sist[id] === tekst) return;
    sist[id] = tekst;
    el.innerHTML = '<span class="' + (fyrste || redusert ? "" : "rull") + '">' + tekst + "</span>";
  }
  function oppdaterNed(fyrste) {
    const ms = Math.max(0, opningstid(1) - new Date());
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), t = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    settSiffer("ned-d", d, fyrste);
    settSiffer("ned-t", String(t).padStart(2, "0"), fyrste);
    settSiffer("ned-m", String(m).padStart(2, "0"), fyrste);
    settSiffer("ned-s", String(sek).padStart(2, "0"), fyrste);
    $("ned-d-namn").textContent = d === 1 ? "dag" : "dagar";
    $("ned-tal").setAttribute("aria-label", d + " dagar, " + t + " timar, " + m + " minutt att");
  }

  /* ---------- Widget og ring ---------- */
  function oppdaterWidget() {
    const n = new Date();
    const siste = sisteOpne();
    const neste = siste === null ? 1 : siste < 24 ? siste + 1 : null;
    let etikett, verdi, knappDag = null;
    if (siste === null) {
      etikett = "Første luke om";
      verdi = varigheit(opningstid(1) - n);
    } else if (!opna.has(siste) && n < new Date(AAR, 11, 25)) {
      etikett = siste === 24 ? "Julaftan" : "Klar til å opnast";
      verdi = "Luke " + siste + " er klar";
      knappDag = siste;
    } else if (neste) {
      etikett = "Neste luke om";
      verdi = varigheit(opningstid(neste) - n);
    } else if (n < new Date(AAR, 11, 25)) {
      etikett = "Julaftan";
      verdi = "God jul, " + data.namn + "!";
    } else {
      const att = 24 - talOpna();
      etikett = "Jul " + AAR;
      verdi = att > 0 ? att + " uopna " + (att === 1 ? "luke" : "luker") : "God jul!";
    }
    $("widget-etikett").textContent = etikett;
    $("widget-verdi").textContent = verdi;
    const k = $("widget-knapp");
    k.hidden = !knappDag;
    k.dataset.dag = knappDag || "";
    k.textContent = knappDag ? "Opne luke " + knappDag : "";

    const tal = talOpna();
    $("ring-tal").textContent = tal;
    $("ring").setAttribute("aria-label", tal + " av 24 luker opna");
    $("ring-fram").style.strokeDashoffset = RING * (1 - tal / 24);
  }

  /* ---------- Opne ei luke ---------- */
  function trykk(d, knapp) {
    if (animerer) return;
    if (window.Lyd) window.Lyd.klar();
    if (!opna.has(d) && !erOpen(d)) {
      visBeskjed("Luke " + d + " opnar " + d + ". desember kl. 07.00");
      vibrer([10, 40, 10]);
      return;
    }
    sisteKnapp = knapp;
    if (opna.has(d)) { visArk(d); return; }

    animerer = true;
    window.Lyd.klar();
    const opne = () => {
      opna.add(d);
      lagreOpna();
      knapp.classList.remove("ventar", "opnar");
      void knapp.offsetWidth;
      knapp.classList.add("opnar");
      oppdater();
      vibrer(15);
      if (d === 24) Sno.gnistar(knapp);
    };
    if (redusert) {
      window.Lyd.melodi(0, d);
      opne();
      visArk(d);
      animerer = false;
      return;
    }
    const start = () => {
      knapp.classList.add("ventar");
      window.Lyd.bjoller(window.Effekt.FLY0 / 1000, (window.Effekt.TREFF - window.Effekt.FLY0) / 1000);
      window.Lyd.melodi(window.Effekt.TREFF / 1000, d);
      window.Effekt.spel(knapp, {
        stor: d === 24,
        onTreff: opne,
        onFerdig: () => { visArk(d); animerer = false; }
      });
    };
    const r = knapp.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight - 40) {
      knapp.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(start, 450);
    } else {
      start();
    }
  }

  function opnaSortert() {
    return [...opna].filter((x) => x >= 1 && x <= 24).sort((a, b) => a - b);
  }

  function fyllArk(d) {
    const l = luke(d);
    if (!$("ark-krans").firstChild) $("ark-krans").innerHTML = K.krans();
    $("ark-eyebrow").innerHTML = "Luke " + d + '<span class="ark-dato">' + datotekst(d) + "</span>";
    $("ark-tittel").innerHTML = K.fyll(l.tittel || "");
    $("ark-innhald").innerHTML = K.innhald(d, l, { fra: data.fra });
    $("ark-rull").scrollTop = 0;

    const liste = opnaSortert();
    const i = liste.indexOf(d);
    const forre = liste[i - 1], neste = liste[i + 1];
    const fb = $("forre"), nb = $("neste");
    fb.innerHTML = K.symbol("venstre", "symbol", 2.6) + (forre ? "Luke " + forre : "Førre");
    nb.innerHTML = (neste ? "Luke " + neste : "Neste") + K.symbol("hogre", "symbol", 2.6);
    fb.disabled = !forre;
    nb.disabled = !neste;
    fb.dataset.dag = forre || "";
    nb.dataset.dag = neste || "";
    $("ark-nav").hidden = !forre && !neste;
  }

  /* ---------- Bakgrunnsmusikk i julebrevet ---------- */
  let musikk = null, visDag = null, musikkTid = null;
  function harMusikk(l) {
    return l && l.type === "brev" && (l.musikk === "glade-jul" || l.musikk === "bjolleklang" || (l.musikk === "fil" && l.musikkfil));
  }
  function startMusikk(d) {
    stoppMusikk();
    const l = luke(d);
    if (!harMusikk(l) || !window.Lyd) return;
    musikk = l.musikk === "fil" ? window.Lyd.lydfil(l.musikkfil) : window.Lyd.speledaase(l.musikk);
    oppdaterMusikkKnapp();
  }
  function stoppMusikk() {
    clearTimeout(musikkTid);
    if (musikk) { musikk.stopp(); musikk = null; }
    oppdaterMusikkKnapp();
  }
  function planleggMusikk(d, ventMs) {
    clearTimeout(musikkTid);
    if (!harMusikk(luke(d))) return;
    musikkTid = setTimeout(() => { if (visDag === d && !$("slor").hidden) startMusikk(d); }, ventMs);
  }
  function oppdaterMusikkKnapp() {
    const k = document.querySelector(".musikk-knapp");
    if (!k) return;
    const spelar = !!(musikk && musikk.spelar());
    k.classList.toggle("spelar", spelar);
    k.setAttribute("aria-pressed", String(spelar));
    k.querySelector(".musikk-status").textContent = spelar ? "Pause" : "Spel";
  }
  document.addEventListener("click", (e) => {
    const k = e.target.closest(".musikk-knapp");
    if (!k || visDag === null) return;
    if (window.Lyd) window.Lyd.klar();
    clearTimeout(musikkTid);
    if (!musikk) startMusikk(visDag);
    else if (musikk.spelar()) musikk.pause();
    else musikk.fortset();
    oppdaterMusikkKnapp();
  });

  function visArk(d) {
    fyllArk(d);
    visDag = d;
    planleggMusikk(d, 1500);
    const slor = $("slor");
    const ark = $("ark");
    ark.style.setProperty("--dra", "0px");
    const kjelde = document.querySelector('.luke[data-dag="' + d + '"]');
    if (kjelde) {
      const r = kjelde.getBoundingClientRect();
      ark.style.setProperty("--fra-x", (r.left + r.width / 2 - window.innerWidth / 2) + "px");
      ark.style.setProperty("--fra-y", (r.top + r.height / 2 - window.innerHeight / 2) + "px");
      ark.style.setProperty("--fra-s", String(Math.max(0.12, Math.min(0.35, r.width / 480))));
    }
    slor.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => slor.classList.add("vis")));
    document.documentElement.style.overflow = "hidden";
    $("lukk").focus({ preventScroll: true });
  }

  function bytArk(d, retning) {
    if (!d) return;
    if (window.Lyd) window.Lyd.klar();
    stoppMusikk();
    visDag = Number(d);
    planleggMusikk(Number(d), 500);
    const inn = $("ark-inn");
    inn.style.setProperty("--byt-fra", retning < 0 ? "-18px" : "18px");
    inn.classList.remove("byt");
    void inn.offsetWidth;
    fyllArk(Number(d));
    inn.classList.add("byt");
    sisteKnapp = document.querySelector('.luke[data-dag="' + d + '"]');
    vibrer(6);
  }

  function lukk() {
    const slor = $("slor");
    if (slor.hidden) return;
    stoppMusikk();
    visDag = null;
    slor.classList.remove("vis");
    $("ark").style.setProperty("--dra", "0px");
    setTimeout(() => {
      slor.hidden = true;
      $("ark-innhald").innerHTML = "";
    }, redusert ? 0 : 480);
    document.documentElement.style.overflow = "";
    if (sisteKnapp) sisteKnapp.focus({ preventScroll: true });
    oppdaterWidget();
  }

  let beskjedTid;
  function visBeskjed(t, symbol) {
    const b = $("beskjed");
    b.innerHTML = K.symbol(symbol || "laas", "symbol", 2.4) + "<span>" + K.esc(t) + "</span>";
    b.classList.add("vis");
    clearTimeout(beskjedTid);
    beskjedTid = setTimeout(() => b.classList.remove("vis"), 2200);
  }

  /* ---------- Snø og gnistar ---------- */
  const Sno = (function () {
    const cv = $("sno");
    const c = cv.getContext("2d");
    let W = 0, H = 0, flak = [], gnist = [], raf = null;
    function nytt(tilfeldigY) {
      const r = Math.random() * 1.6 + 0.5;
      return { x: Math.random() * W, y: tilfeldigY ? Math.random() * H : -6, r, v: r * 0.28 + 0.12, fase: Math.random() * 6.28, a: 0.22 + r * 0.16 };
    }
    function storleik() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(24, Math.min(80, Math.round((W * H) / 14000)));
      flak = Array.from({ length: n }, () => nytt(true));
      teikn();
    }
    function teikn() {
      c.clearRect(0, 0, W, H);
      c.fillStyle = "#ffffff";
      for (const f of flak) {
        c.globalAlpha = Math.min(f.a, 0.65);
        c.beginPath();
        c.arc(f.x + Math.sin(f.fase) * 7, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      }
      for (const g of gnist) {
        c.globalAlpha = Math.max(0, g.liv);
        c.fillStyle = g.farge;
        c.save();
        c.translate(g.x, g.y);
        c.rotate(g.rot);
        c.fillRect(-g.r, -g.r * 0.45, g.r * 2, g.r * 0.9);
        c.restore();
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
        g.x += g.vx; g.y += g.vy; g.vy += 0.09; g.vx *= 0.985; g.rot += g.spinn; g.liv -= 0.01;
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
      if (redusert) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const fargar = ["#ffffff", "#ffd27a", "#ffb340", "#ff6b5e"];
      for (let i = 0; i < 110; i++) {
        const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
        gnist.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, liv: 1, r: 2 + Math.random() * 3, rot: Math.random() * 6, spinn: (Math.random() - 0.5) * 0.3, farge: fargar[i % fargar.length] });
      }
    }
    return { start, gnistar };
  })();

  /* ---------- Hendingar ---------- */
  $("lukk").addEventListener("click", lukk);
  $("slor").addEventListener("click", (e) => { if (e.target === e.currentTarget) lukk(); });
  $("forre").addEventListener("click", (e) => bytArk(e.currentTarget.dataset.dag, -1));
  $("neste").addEventListener("click", (e) => bytArk(e.currentTarget.dataset.dag, 1));
  $("widget-knapp").addEventListener("click", (e) => {
    const d = Number(e.currentTarget.dataset.dag);
    if (d) trykk(d, document.querySelector('.luke[data-dag="' + d + '"]'));
  });
  $("ned-luke").addEventListener("click", () => {
    visBeskjed("Luke 1 opnar 1. desember kl. 07.00");
    vibrer([10, 40, 10]);
  });
  K.draForALukke($("ark"), $("ark-handtak"), lukk);
  document.addEventListener("keydown", (e) => {
    if ($("slor").hidden) return;
    if (e.key === "Escape") { lukk(); return; }
    if (e.key === "ArrowLeft") { bytArk($("forre").dataset.dag, -1); return; }
    if (e.key === "ArrowRight") { bytArk($("neste").dataset.dag, 1); return; }
    if (e.key === "Tab") {
      const f = [...$("ark").querySelectorAll("button:not(:disabled), a[href], iframe")].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const forste = f[0], siste = f[f.length - 1];
      if (e.shiftKey && document.activeElement === forste) { e.preventDefault(); siste.focus(); }
      else if (!e.shiftKey && document.activeElement === siste) { e.preventDefault(); forste.focus(); }
    }
  });
  document.querySelectorAll(".segment button").forEach((b) => {
    b.addEventListener("click", () => {
      modus = b.dataset.modus;
      vibrer(8);
      oppdater();
    });
  });
  $("nullstill").addEventListener("click", () => {
    opna.clear();
    lagreOpna();
    oppdater();
    visBeskjed("Alle lukene er lukka att", "nullstill");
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
    const no = new Date();
    if (no.getMonth() === 11 && AAR < no.getFullYear()) AAR = no.getFullYear();
    opna = lesOpna();
    lagreOpna();
    bygg();
    Sno.start();
    let teljar = 0;
    setInterval(() => {
      teljar++;
      if (vising() !== visingNo) oppdater();
      if (visingNo === "ned") oppdaterNed();
      if (teljar % 30 === 0) oppdater();
    }, 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) oppdater(); });
  }
  start();
})();

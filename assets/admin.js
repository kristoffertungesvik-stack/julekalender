/* Admin: les og lagra data/luker.json og bilete i GitHub-repoet med eit fine-grained token. */
(function () {
  "use strict";

  const K = window.Kort;
  const $ = (id) => document.getElementById(id);
  const NOKKEL = "julekalender-admin";
  const FIL = "data/luker.json";
  const API = "https://api.github.com";

  let cfg = null;
  let data = null;
  let sha = null;
  let ulagra = false;
  const ventarBilete = {};   // dag -> dataURL som ikkje er lasta opp enno
  const ventarLyd = {};      // dag -> { data, ending, namn } som ikkje er lasta opp enno
  const bileteCache = {};    // sti -> dataURL, for førehandsvising rett etter opplasting

  /* Felta som syner for kvar type */
  const FELT = {
    melding: [
      { k: "tekst", l: "Tekst", t: "area", rader: 5 },
      { k: "liste", l: "Punktliste (valfri)", t: "area", rader: 3, hint: "Éi linje per punkt." },
      { k: "etter", l: "Tekst etter lista (valfri)", t: "area", rader: 2 }
    ],
    dikt: [{ k: "linjer", l: "Diktet", t: "area", rader: 7, hint: "Éi linje per verselinje. Tom linje gir nytt vers." }],
    minne: [{ k: "tekst", l: "Tekst", t: "area", rader: 4 }],
    kupong: [
      { k: "tekst", l: "Kva kupongen gjeld", t: "area", rader: 3 },
      { k: "gjeld", l: "Gjeld (når eller kor lenge)", t: "input" }
    ],
    oppgave: [{ k: "tekst", l: "Oppgåva", t: "area", rader: 4 }],
    song: [
      { k: "url", l: "Spotify-lenkje", t: "input", hint: "I Spotify: Del → Kopier lenkje til song. Då kan songen spelast rett i luka." },
      { k: "songtittel", l: "Songtittel", t: "input", hint: "Blir brukt om lenkja ikkje er frå Spotify." },
      { k: "artist", l: "Artist", t: "input" },
      { k: "tekst", l: "Tekst", t: "area", rader: 3 }
    ],
    gaate: [
      { k: "tekst", l: "Innleiing", t: "area", rader: 4 },
      { k: "gaate1", l: "Gåte 1", t: "area", rader: 3 },
      { k: "svar1", l: "Svar på gåte 1", t: "input", hint: "Fleire rette svar kan skiljast med /, til dømes: tid / tida. Små skrivefeil blir godtekne." },
      { k: "gaate2", l: "Gåte 2", t: "area", rader: 3 },
      { k: "svar2", l: "Svar på gåte 2", t: "input", hint: "Fleire rette svar kan skiljast med /, til dømes: tid / tida. Små skrivefeil blir godtekne." },
      { k: "gaate3", l: "Gåte 3", t: "area", rader: 3 },
      { k: "svar3", l: "Svar på gåte 3", t: "input", hint: "Fleire rette svar kan skiljast med /, til dømes: tid / tida. Små skrivefeil blir godtekne." },
      { k: "gaate4", l: "Gåte 4 (valfri)", t: "area", rader: 3 },
      { k: "svar4", l: "Svar på gåte 4", t: "input", hint: "Fleire rette svar kan skiljast med /, til dømes: tid / tida. Små skrivefeil blir godtekne." },
      { k: "gaate5", l: "Gåte 5 (valfri)", t: "area", rader: 3 },
      { k: "svar5", l: "Svar på gåte 5", t: "input", hint: "Fleire rette svar kan skiljast med /, til dømes: tid / tida. Små skrivefeil blir godtekne." },
      { k: "etter", l: "Tekst under gåtene (valfri)", t: "area", rader: 2 },
      { k: "beskjed", l: "Den hemmelege beskjeden", t: "area", rader: 4, hint: "Kjem fram når alle gåtene er løyste." }
    ],
    brev: [
      { k: "tekst", l: "Brevet", t: "area", rader: 12 },
      { k: "signatur", l: "Signatur", t: "input" },
      { k: "musikk", l: "Bakgrunnsmusikk", t: "select", val: [["", "Ingen musikk"], ["glade-jul", "Speledåse: Glade jul"], ["bjolleklang", "Speledåse: Bjelleklang"], ["fil", "Eiga lydfil"], ["spotify", "Spotify-song (ho trykkjer play)"]],
        hint: "Speledåse og eiga lydfil startar av seg sjølv når brevet blir opna. Ho kan ta pause med knappen øvst i brevet." },
      { k: "musikkfil", l: "Lydfil (berre for «Eiga lydfil»)", t: "lydfil",
        hint: "MP3 eller M4A, helst under 10 MB. Repoet er offentleg, så bruk berre lyd du har lov å dele, til dømes eit eige opptak." },
      { k: "musikktittel", l: "Namn på musikken (berre for «Eiga lydfil»)", t: "input" },
      { k: "musikkurl", l: "Spotify-lenkje (berre for «Spotify-song»)", t: "input", hint: "Spotify kan ikkje starte av seg sjølv. Ho får ein spelar øvst i brevet." }
    ]
  };

  /* ---------- Hjelpefunksjonar ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const stor = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function datotekst(d) {
    const aar = (data && data.aar) || 2026;
    return stor(K.VEKEDAG[new Date(aar, 11, d).getDay()]) + " " + d + ". des";
  }
  function tilB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function fraB64(b64) {
    const bin = atob(String(b64).replace(/\s/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function lesCfg() {
    try { return JSON.parse(localStorage.getItem(NOKKEL) || sessionStorage.getItem(NOKKEL) || "null"); }
    catch (e) { return null; }
  }
  function lagreCfg(c, hugs) {
    try {
      const s = JSON.stringify(c);
      if (hugs) { localStorage.setItem(NOKKEL, s); sessionStorage.removeItem(NOKKEL); }
      else { sessionStorage.setItem(NOKKEL, s); localStorage.removeItem(NOKKEL); }
    } catch (e) { /* lagring ikkje tilgjengeleg */ }
  }
  function slettCfg() {
    try { localStorage.removeItem(NOKKEL); sessionStorage.removeItem(NOKKEL); } catch (e) { /* ingenting */ }
  }
  function gjett() {
    const h = location.hostname;
    if (h.endsWith(".github.io")) {
      const seg = location.pathname.split("/").filter(Boolean);
      return { owner: h.replace(".github.io", ""), repo: seg.length && !/\.html?$/.test(seg[0]) ? seg[0] : h };
    }
    return { owner: "", repo: "julekalender" };
  }
  const repoSti = () => "/repos/" + encodeURIComponent(cfg.owner) + "/" + encodeURIComponent(cfg.repo);

  async function gh(sti, opt) {
    opt = opt || {};
    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + cfg.token,
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (opt.body) headers["Content-Type"] = "application/json";
    let r;
    try {
      r = await fetch(API + sti, { method: opt.method || "GET", headers, body: opt.body, cache: "no-store" });
    } catch (e) {
      const f = new Error("nett"); f.status = 0; throw f;
    }
    if (!r.ok) {
      const f = new Error("github"); f.status = r.status;
      try { f.data = await r.json(); } catch (e) { /* ingen json */ }
      throw f;
    }
    return r.status === 204 ? null : r.json();
  }
  function feilTekst(e) {
    switch (e.status) {
      case 0: return "Fekk ikkje kontakt med GitHub. Sjekk nettet og prøv igjen.";
      case 401: return "Tokenet er ugyldig eller har gått ut. Logg ut og lim inn eit nytt.";
      case 403: return "Tokenet manglar løyve. Det treng «Contents: Read and write» for dette repoet.";
      case 404: return "Fann ikkje repoet. Sjekk brukarnamn og reponamn, og at tokenet har tilgang til det.";
      case 409: return "Fila er endra ein annan stad sidan du opna admin. Last sida på nytt og prøv igjen.";
      case 422: return "GitHub avviste lagringa. Last sida på nytt og prøv igjen.";
      default: return "Noko gjekk gale hos GitHub (feilkode " + e.status + ").";
    }
  }
  function setStatus(el, tekst, klasse) {
    el.textContent = tekst;
    el.className = "status-tekst" + (klasse ? " " + klasse : "");
  }
  let beskjedTid;
  function visBeskjed(t) {
    const b = $("beskjed");
    b.textContent = t;
    b.classList.add("vis");
    clearTimeout(beskjedTid);
    beskjedTid = setTimeout(() => b.classList.remove("vis"), 2600);
  }

  /* ---------- Innlogging ---------- */
  async function koplaTil(c, hugs) {
    cfg = c;
    const repo = await gh(repoSti());
    if (repo.permissions && repo.permissions.push === false) { const f = new Error(); f.status = 403; throw f; }
    cfg.branch = repo.default_branch || "main";
    let melding = "";
    try {
      const f = await gh(repoSti() + "/contents/" + FIL + "?ref=" + encodeURIComponent(cfg.branch));
      sha = f.sha;
      data = K.normaliser(JSON.parse(fraB64(f.content)));
    } catch (e) {
      if (e.status !== 404) throw e;
      sha = null;
      data = K.normaliser(K.STANDARD);
      melding = "Fann ikkje " + FIL + " i repoet. Trykk Lagra for å opprette fila.";
    }
    lagreCfg(cfg, hugs);
    visRedigering();
    if (melding) { ulagra = true; oppdaterLagre(); setStatus($("lagre-status"), melding, "ulagra"); }
  }

  $("logginn-skjema").addEventListener("submit", async (e) => {
    e.preventDefault();
    const c = { owner: $("f-owner").value.trim(), repo: $("f-repo").value.trim(), token: $("f-token").value.trim() };
    const st = $("logginn-status");
    if (!c.owner || !c.repo || !c.token) { setStatus(st, "Fyll inn brukarnamn, repo og token.", "feil"); return; }
    $("koplaknapp").disabled = true;
    setStatus(st, "Koplar til …");
    try {
      await koplaTil(c, $("f-hugs").checked);
    } catch (err) {
      cfg = null;
      setStatus(st, feilTekst(err), "feil");
    } finally {
      $("koplaknapp").disabled = false;
    }
  });

  $("loggut").addEventListener("click", () => {
    if (ulagra && !window.confirm("Du har endringar som ikkje er lagra. Vil du logge ut likevel?")) return;
    slettCfg();
    ulagra = false;
    location.reload();
  });

  /* ---------- Redigering ---------- */
  function visRedigering() {
    $("logginn").hidden = true;
    $("redigering").hidden = false;
    $("s-namn").value = data.namn;
    $("s-fra").value = data.fra;
    $("s-aar").value = data.aar;
    byggDagar();
    byggOversikt();
    oppdaterLagre();
  }

  function byggOversikt() {
    const o = $("oversikt");
    o.innerHTML = "";
    let klare = 0;
    for (let d = 1; d <= 24; d++) {
      const m = K.manglar(data.luker[d]);
      if (!m.length) klare++;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "flis" + (m.length ? " varsel" : "");
      b.textContent = d;
      b.title = m.length ? m.join(". ") : "Klar";
      b.setAttribute("aria-label", "Luke " + d + ": " + (m.length ? m.join(", ") : "klar"));
      b.addEventListener("click", () => {
        const el = $("dag-" + d);
        el.open = true;
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      o.append(b);
    }
    $("oversikt-tekst").textContent = klare === 24
      ? "Alle 24 lukene er klare."
      : klare + " av 24 luker er klare. Dei gule treng meir innhald.";
  }

  function byggDagar() {
    const c = $("dagar");
    c.innerHTML = "";
    for (let d = 1; d <= 24; d++) {
      const el = document.createElement("details");
      el.className = "dag";
      el.id = "dag-" + d;
      el.dataset.dag = d;
      el.innerHTML =
        '<summary><span class="dag-nr">' + d + '</span><span class="dag-hovud"><span class="dag-tittel"></span><span class="dag-meta"></span></span><span class="chip"></span></summary>' +
        '<div class="dag-kropp"></div>';
      el.addEventListener("toggle", () => { if (el.open && !el.querySelector(".dag-kropp").childElementCount) byggKropp(d); });
      c.append(el);
      oppdaterSamandrag(d);
    }
  }

  function felt(d, f, verdi) {
    const id = "f" + d + "-" + f.k;
    const hint = f.hint ? '<span class="hint">' + K.esc(f.hint) + "</span>" : "";
    if (f.t === "select") {
      return '<label for="' + id + '">' + K.esc(f.l) + hint + '<select id="' + id + '" data-k="' + f.k + '">' +
        f.val.map(([v, t]) => '<option value="' + K.esc(v) + '"' + ((verdi || "") === v ? " selected" : "") + ">" + K.esc(t) + "</option>").join("") +
        "</select></label>";
    }
    if (f.t === "lydfil") {
      const namn = ventarLyd[d] ? ventarLyd[d].namn + " (ikkje lagra enno)" : (verdi ? String(verdi).split("/").pop() : "Inga fil valt");
      return '<div class="lydfil-felt"><span class="lydfil-tittel">' + K.esc(f.l) + "</span>" + hint +
        '<div class="bilete-knappar"><label class="knapp-sekundar fil-knapp" for="' + id + '"><span>Vel lydfil</span><input type="file" id="' + id + '" accept="audio/*,.mp3,.m4a,.aac,.wav" data-handling="lydfil"></label>' +
        '<button type="button" class="knapp-tekst" data-handling="fjern-lyd"' + (verdi || ventarLyd[d] ? "" : " hidden") + ">Fjern</button></div>" +
        '<span class="lydfil-namn">' + K.esc(namn) + "</span></div>";
    }
    const kontroll = f.t === "area"
      ? '<textarea id="' + id + '" data-k="' + f.k + '" rows="' + (f.rader || 3) + '">' + K.esc(verdi || "") + "</textarea>"
      : '<input id="' + id + '" data-k="' + f.k + '" value="' + K.esc(verdi || "") + '"' + (f.k === "url" ? ' inputmode="url" autocapitalize="off" spellcheck="false"' : "") + ">";
    return '<label for="' + id + '">' + K.esc(f.l) + hint + kontroll + "</label>";
  }

  function byggKropp(d) {
    const l = data.luker[d];
    const kropp = $("dag-" + d).querySelector(".dag-kropp");
    const typar = Object.keys(K.TYPAR).map((t) => '<option value="' + t + '"' + (t === l.type ? " selected" : "") + ">" + K.TYPAR[t] + "</option>").join("");
    kropp.innerHTML =
      '<div class="rad2">' +
        '<label for="f' + d + '-type">Type<select id="f' + d + '-type" data-k="type">' + typar + "</select></label>" +
        felt(d, { k: "tittel", l: "Tittel", t: "input" }, l.tittel) +
      "</div>" +
      '<div class="typefelt skjema"></div>' +
      '<div class="bilete-felt">' +
        '<div class="tommel-boks"></div>' +
        '<div class="bilete-kontroll">' +
          '<div class="bilete-knappar">' +
            '<label class="knapp-sekundar fil-knapp" for="f' + d + '-fil"><span class="fil-tekst">Vel bilete</span><input type="file" id="f' + d + '-fil" accept="image/*" data-handling="fil"></label>' +
            '<button type="button" class="knapp-tekst" data-handling="fjern-bilete">Fjern bilete</button>' +
          "</div>" +
          felt(d, { k: "bildetekst", l: "Bilettekst (valfri)", t: "input" }, l.bildetekst) +
        "</div>" +
      "</div>" +
      '<ul class="manglar" hidden></ul>' +
      '<div class="dag-handling"><button type="button" class="knapp-sekundar" data-handling="forhandsvis">Førehandsvis luka</button></div>';
    byggTypefelt(d);
    oppdaterBilete(d);
    oppdaterManglar(d);
  }

  function byggTypefelt(d) {
    const l = data.luker[d];
    const boks = $("dag-" + d).querySelector(".typefelt");
    boks.innerHTML = (FELT[l.type] || []).map((f) => felt(d, f, l[f.k])).join("");
  }

  function bileteSrc(l, d) {
    if (d && ventarBilete[d]) return ventarBilete[d];
    if (l.bilete && bileteCache[l.bilete]) return bileteCache[l.bilete];
    return l.bilete || "";
  }

  function oppdaterBilete(d) {
    const el = $("dag-" + d);
    const l = data.luker[d];
    const src = bileteSrc(l, d);
    const boks = el.querySelector(".tommel-boks");
    boks.innerHTML = src
      ? '<img class="tommel" alt="Biletet i luke ' + d + '" src="' + K.esc(src) + '">'
      : '<div class="tommel">Inkje bilete</div>';
    el.querySelector('[data-handling="fjern-bilete"]').hidden = !src;
    el.querySelector(".fil-tekst").textContent = src ? "Byt bilete" : "Vel bilete";
  }

  function oppdaterSamandrag(d) {
    const el = $("dag-" + d);
    const l = data.luker[d];
    const m = K.manglar(Object.assign({}, l, ventarBilete[d] ? { bilete: "ventar" } : {}));
    el.querySelector(".dag-tittel").textContent = (l.tittel || "Utan tittel").replace(/[\[\]]/g, "");
    el.querySelector(".dag-meta").textContent = datotekst(d) + " · " + K.TYPAR[l.type];
    const chip = el.querySelector(".chip");
    chip.className = "chip " + (m.length ? "varsel" : "ok");
    chip.textContent = m.length ? "Treng meir" : "Klar";
  }

  function oppdaterManglar(d) {
    const el = $("dag-" + d);
    const ul = el.querySelector(".manglar");
    if (!ul) return;
    const m = K.manglar(Object.assign({}, data.luker[d], ventarBilete[d] ? { bilete: "ventar" } : {}));
    ul.innerHTML = m.map((t) => "<li>" + K.esc(t) + "</li>").join("");
    ul.hidden = !m.length;
  }

  function endra(d) {
    ulagra = true;
    if (d) { oppdaterSamandrag(d); oppdaterManglar(d); }
    byggOversikt();
    oppdaterLagre();
  }

  function oppdaterLagre() {
    $("lagre").disabled = !ulagra;
    if (ulagra) setStatus($("lagre-status"), "Du har endringar som ikkje er lagra.", "ulagra");
  }

  /* Innstillingar */
  ["s-namn", "s-fra"].forEach((id) => {
    $(id).addEventListener("input", (e) => {
      const k = e.target.dataset.s;
      data[k] = k === "aar" ? Number(e.target.value) || data.aar : e.target.value;
      if (k === "aar") for (let d = 1; d <= 24; d++) oppdaterSamandrag(d);
      endra();
    });
  });

  /* Felta i lukene */
  $("dagar").addEventListener("input", (e) => {
    const el = e.target.closest(".dag");
    const k = e.target.dataset.k;
    if (!el || !k || k === "type") return;
    const d = Number(el.dataset.dag);
    data.luker[d][k] = e.target.value;
    endra(d);
  });
  $("dagar").addEventListener("change", async (e) => {
    const el = e.target.closest(".dag");
    if (!el) return;
    const d = Number(el.dataset.dag);
    if (e.target.dataset.k === "type") {
      data.luker[d].type = e.target.value;
      byggTypefelt(d);
      endra(d);
    } else if (e.target.dataset.handling === "lydfil") {
      const fil = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!fil) return;
      if (fil.size > 25 * 1024 * 1024) { visBeskjed("Lydfila er for stor. Vel ei fil under 25 MB."); return; }
      const ending = ((fil.name.match(/\.(mp3|m4a|aac|wav|ogg)$/i) || [])[1] || (fil.type.includes("mpeg") ? "mp3" : "m4a")).toLowerCase();
      const r = new FileReader();
      r.onload = () => {
        ventarLyd[d] = { data: String(r.result).split(",")[1], ending, namn: fil.name };
        data.luker[d].musikk = "fil";
        byggTypefelt(d);
        endra(d);
      };
      r.onerror = () => visBeskjed("Kunne ikkje lese lydfila.");
      r.readAsDataURL(fil);
    } else if (e.target.dataset.handling === "fil") {
      const fil = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!fil) return;
      try {
        ventarBilete[d] = await skalerBilete(fil);
        oppdaterBilete(d);
        endra(d);
      } catch (err) {
        visBeskjed("Kunne ikkje lese biletet. Prøv eit JPG- eller PNG-bilete.");
      }
    }
  });
  $("dagar").addEventListener("click", (e) => {
    const knapp = e.target.closest("[data-handling]");
    if (!knapp || knapp.dataset.handling === "fil") return;
    const d = Number(knapp.closest(".dag").dataset.dag);
    if (knapp.dataset.handling === "fjern-lyd") {
      delete ventarLyd[d];
      data.luker[d].musikkfil = "";
      byggTypefelt(d);
      endra(d);
      return;
    }
    if (knapp.dataset.handling === "fjern-bilete") {
      delete ventarBilete[d];
      data.luker[d].bilete = "";
      oppdaterBilete(d);
      endra(d);
    } else if (knapp.dataset.handling === "forhandsvis") {
      forhandsvis(d, knapp);
    }
  });

  /* Gjer bileta mindre før dei blir lasta opp, så sida lastar raskt på mobil */
  function skalerBilete(fil) {
    return new Promise((ok, feil) => {
      const url = URL.createObjectURL(fil);
      const img = new Image();
      img.onload = () => {
        const maks = 1600;
        const s = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const c = cv.getContext("2d");
        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, w, h);
        c.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        ok(cv.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); feil(new Error("bilete")); };
      img.src = url;
    });
  }

  /* ---------- Førehandsvising ---------- */
  let sisteKnapp = null;
  function forhandsvis(d, knapp) {
    const l = data.luker[d];
    sisteKnapp = knapp;
    if (!$("ark-krans").firstChild) $("ark-krans").innerHTML = K.krans();
    $("ark-eyebrow").innerHTML = "Luke " + d + '<span class="ark-dato">' + K.esc(datotekst(d).replace(" des", " desember")) + "</span>";
    $("ark-tittel").innerHTML = K.fyll(l.tittel || "");
    $("ark-innhald").innerHTML = K.innhald(d, l, { fra: data.fra, utkast: true, bileteSrc: (x) => bileteSrc(x, d) });
    $("ark-rull").scrollTop = 0;
    $("ark").style.setProperty("--dra", "0px");
    const slor = $("slor");
    slor.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => slor.classList.add("vis")));
    document.documentElement.style.overflow = "hidden";
    $("lukk").focus({ preventScroll: true });
  }
  function lukk() {
    const slor = $("slor");
    if (slor.hidden) return;
    slor.classList.remove("vis");
    setTimeout(() => { slor.hidden = true; $("ark-innhald").innerHTML = ""; }, 480);
    document.documentElement.style.overflow = "";
    if (sisteKnapp) sisteKnapp.focus();
  }
  $("lukk").innerHTML = K.symbol("lukk", "symbol", 2.6);
  $("lukk").addEventListener("click", lukk);
  K.draForALukke($("ark"), $("ark-handtak"), lukk);
  $("slor").addEventListener("click", (e) => { if (e.target === e.currentTarget) lukk(); });
  document.addEventListener("keydown", (e) => {
    if ($("slor").hidden) return;
    if (e.key === "Escape") lukk();
    if (e.key === "Tab") {
      const f = [...$("ark").querySelectorAll("button, a[href]")].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Lagring ---------- */
  async function lagre() {
    const knapp = $("lagre");
    const st = $("lagre-status");
    knapp.disabled = true;
    try {
      const dagar = Object.keys(ventarBilete);
      for (const d of dagar) {
        setStatus(st, "Lastar opp biletet til luke " + d + " …");
        const sti = "bilete/luke-" + pad(d) + "-" + Date.now() + ".jpg";
        await gh(repoSti() + "/contents/" + sti, {
          method: "PUT",
          body: JSON.stringify({ message: "Bilete til luke " + d, content: ventarBilete[d].split(",")[1], branch: cfg.branch })
        });
        bileteCache[sti] = ventarBilete[d];
        data.luker[d].bilete = sti;
        delete ventarBilete[d];
      }
      for (const d of Object.keys(ventarLyd)) {
        setStatus(st, "Lastar opp lydfila til luke " + d + " … Det kan ta litt tid.");
        const sti = "lyd/luke-" + pad(d) + "-" + Date.now() + "." + ventarLyd[d].ending;
        await gh(repoSti() + "/contents/" + sti, {
          method: "PUT",
          body: JSON.stringify({ message: "Musikk til luke " + d, content: ventarLyd[d].data, branch: cfg.branch })
        });
        data.luker[d].musikkfil = sti;
        delete ventarLyd[d];
      }
      setStatus(st, "Lagrar tekstane …");
      const iAar = new Date().getFullYear();
      if (!(Number(data.aar) >= iAar)) data.aar = iAar;
      const kropp = { message: "Oppdater julekalenderen", content: tilB64(JSON.stringify(data, null, 2) + "\n"), branch: cfg.branch };
      if (sha) kropp.sha = sha;
      const svar = await gh(repoSti() + "/contents/" + FIL, { method: "PUT", body: JSON.stringify(kropp) });
      sha = svar && svar.content ? svar.content.sha : sha;
      ulagra = false;
      const n = new Date();
      setStatus(st, "Lagra kl. " + pad(n.getHours()) + ":" + pad(n.getMinutes()) + ". Kalenderen er oppdatert om eit par minutt.", "ok");
      for (let d = 1; d <= 24; d++) { oppdaterSamandrag(d); if ($("dag-" + d).querySelector(".bilete-felt")) oppdaterBilete(d); }
      byggOversikt();
    } catch (e) {
      setStatus(st, feilTekst(e), "feil");
      knapp.disabled = false;
      return;
    }
    knapp.disabled = !ulagra;
  }
  $("lagre").addEventListener("click", lagre);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && cfg && data) { e.preventDefault(); if (ulagra) lagre(); }
  });
  window.addEventListener("beforeunload", (e) => { if (ulagra) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Start ---------- */
  const g = gjett();
  $("f-owner").value = g.owner;
  $("f-repo").value = g.repo;
  const lagra = lesCfg();
  if (lagra && lagra.token) {
    $("f-owner").value = lagra.owner;
    $("f-repo").value = lagra.repo;
    $("f-token").value = lagra.token;
    setStatus($("logginn-status"), "Koplar til …");
    let hugs = true;
    try { hugs = !!localStorage.getItem(NOKKEL); } catch (e) { hugs = false; }
    koplaTil(lagra, hugs).catch((e) => {
      cfg = null;
      setStatus($("logginn-status"), feilTekst(e), "feil");
    });
  }
})();

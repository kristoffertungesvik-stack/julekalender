/* Felles for kalenderen og admin-sida: typar, standardinnhald og korleis ei luke blir vist. */
(function () {
  "use strict";

  const TYPAR = {
    melding: "Melding",
    dikt: "Dikt",
    minne: "Minne",
    kupong: "Kupong",
    oppgave: "Oppgåve",
    song: "Song",
    gaate: "Gåter",
    brev: "Julebrev"
  };

  const VEKEDAG = ["sundag", "måndag", "tysdag", "onsdag", "torsdag", "fredag", "laurdag"];

  const IKON = {
    melding: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    dikt: '<path d="M12 6.6C10 5.1 7 4.6 4 5.1v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z"/><path d="M12 6.6v13"/>',
    minne: '<rect x="3.5" y="5.5" width="17" height="14" rx="3"/><circle cx="9" cy="10.5" r="1.7"/><path d="M20.5 16l-4.6-4.6a1.2 1.2 0 0 0-1.7 0L7 18.6"/>',
    kupong: '<path d="M3.5 7.5h17v3a1.8 1.8 0 0 0 0 3.6v3.4h-17v-3.4a1.8 1.8 0 0 0 0-3.6z"/><path d="M14.5 8v9.5" stroke-dasharray="1.4 1.9"/>',
    oppgave: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
    song: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="16.8" cy="15.5" r="2.2"/>',
    brev: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M4 7.5l8 5.8 8-5.8"/>',
    gaate: '<circle cx="8" cy="14.5" r="4.2"/><path d="M11 11.5l8.5-8.5M16.5 6l2.5 2.5M14.5 8l2 2"/>'
  };

  const SYMBOL = {
    laas: '<rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="currentColor" stroke="none"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    lukk: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    nullstill: '<path d="M4.8 12a7.2 7.2 0 1 0 2.1-5.1"/><path d="M4.6 4.4v4.2h4.2"/>',
    blyant: '<path d="M14.6 5.4l4 4L9 19H5v-4z"/><path d="M12.6 7.4l4 4"/>',
    venstre: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    hogre: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    hake: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>',
    snoflak: '<path d="M12 2.8v18.4M4 7.4l16 9.2M4 16.6l16-9.2"/><path d="M9.6 4.6L12 6.6l2.4-2M9.6 19.4l2.4-2 2.4 2M4.6 10.6l2.9-1-.6-3M19.4 13.4l-2.9 1 .6 3M4.6 13.4l2.9 1-.6 3M19.4 10.6l-2.9-1 .6-3"/>',
    gave: '<rect x="3.5" y="8.5" width="17" height="4" rx="1.2"/><path d="M5 12.5v7a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-7M12 8.5V21"/><path d="M12 8.5S10.6 4 8.2 4a2.25 2.25 0 0 0 0 4.5zM12 8.5S13.4 4 15.8 4a2.25 2.25 0 0 1 0 4.5z"/>'
  };

  /* Felta som høyrer til kvar type (brukt til å sjekke kva som manglar) */
  const FELT = {
    melding: ["tittel", "tekst", "liste", "etter"],
    dikt: ["tittel", "linjer"],
    minne: ["tittel", "tekst", "bildetekst"],
    kupong: ["tittel", "tekst", "gjeld"],
    oppgave: ["tittel", "tekst"],
    song: ["tittel", "songtittel", "artist", "url", "tekst"],
    brev: ["tittel", "tekst", "signatur", "bildetekst", "musikktittel", "musikkurl"],
    gaate: ["tittel", "tekst", "gaate1", "svar1", "gaate2", "svar2", "gaate3", "svar3", "gaate4", "svar4", "gaate5", "svar5", "etter", "beskjed"]
  };

  const STANDARD = {
    versjon: 1,
    namn: "Kristine",
    fra: "Kristoffer",
    aar: 2026,
    luker: {
      "1": { type: "melding", tittel: "Velkomen til kalenderen din", tekst: "Hei, Kristine!\n\nFrå i dag og fram til julaftan ventar det ei ny luke på deg kvar einaste dag. Nokre er små, nokre er litt større, og alle er laga berre til deg.\n\nOg nei, du kan ikkje jukse. Eg har tenkt på det." },
      "2": { type: "minne", tittel: "Der det byrja", bilete: "", bildetekst: "[Kvar og når biletet er teke]", tekst: "[Noko du hugsar frå den dagen.]" },
      "3": { type: "dikt", tittel: "Desember", linjer: "Når mørkret kjem tidleg\nog kulda kryp inn,\ner det godt å ha deg\nog vite eg er din." },
      "4": { type: "kupong", tittel: "Filmkveld", tekst: "Du vel film. Eg fiksar snacks, pledd og alt anna. Mobilane ligg i eit anna rom.", gjeld: "Ein valfri kveld i desember" },
      "5": { type: "oppgave", tittel: "Dagens oppdrag", tekst: "Send meg eit bilete av det finaste du ser i dag.\n\nDet kan vere kva som helst: snø på eit tre, ein kopp kakao, himmelen. Eg sender eitt tilbake." },
      "6": { type: "song", tittel: "Ein song til deg", songtittel: "[Songtittel]", artist: "[Artist]", url: "", tekst: "Høyr på denne i kveld.\n\n[Kvifor songen minner deg om ho.]" },
      "7": { type: "melding", tittel: "Tre ting eg likar med deg", tekst: "", liste: "[Ting nummer éin]\n[Ting nummer to]\n[Ting nummer tre]", etter: "Eg kunne skrive mange fleire, men då hadde kalenderen vorte altfor lang." },
      "8": { type: "minne", tittel: "Den turen", bilete: "", bildetekst: "[Kvar de var]", tekst: "[Ei lita setning om turen.]" },
      "9": { type: "kupong", tittel: "Frukost på senga", tekst: "Med alt du likar best. Du treng berre å vakne.", gjeld: "Ein helgemorgon du vel sjølv" },
      "10": { type: "melding", tittel: "Visste du at …", tekst: "… eg tenkjer på deg mykje oftare enn eg seier?\n\nI dag òg. Akkurat no, faktisk." },
      "11": { type: "oppgave", tittel: "Fortel meg noko", tekst: "Kva er det finaste juleminnet ditt frå då du var lita?\n\nFortel meg det neste gong vi snakkar saman. Eg vil høyre heile historia." },
      "12": { type: "dikt", tittel: "Alt eg treng", linjer: "Eg treng ikkje gåver\nmed sløyfer og band,\nberre deg her ved sida\nog di hand i mi hand." },
      "13": { type: "melding", tittel: "Luciadagen", tekst: "I dag er det lucia, og då må ein ha lussekatt.\n\nEg har sikra meg ein til deg. Spør meg om han neste gong vi ser kvarandre." },
      "14": { type: "minne", tittel: "Denne får meg alltid til å le", bilete: "", bildetekst: "", tekst: "[Kva som skjedde.]" },
      "15": { type: "kupong", tittel: "Du bestemmer", tekst: "Ein heil dag der du bestemmer alt: kvar vi skal, kva vi skal ete og kva vi skal gjere. Eg seier ja til alt.", gjeld: "Når du vil, før nyttår" },
      "16": { type: "melding", tittel: "Berre for oss", tekst: "[Ein indre spøk som berre de to skjønar.]" },
      "17": { type: "oppgave", tittel: "Planar for 2027", tekst: "Skriv ei liste over fem ting du vil at vi skal gjere saman neste år.\n\nSend ho til meg, så lagar eg mi eiga. Så samanliknar vi." },
      "18": { type: "song", tittel: "Ein song til", songtittel: "[Songtittel]", artist: "[Artist]", url: "", tekst: "[Kvifor du valde akkurat denne.]" },
      "19": { type: "melding", tittel: "Første gong eg såg deg", tekst: "[Kva du tenkte første gongen du såg ho.]" },
      "20": { type: "kupong", tittel: "Ein lang klem", tekst: "Utan tidsgrense. Kan brukast så mange gonger du vil.", gjeld: "Alltid" },
      "21": { type: "melding", tittel: "Den mørkaste dagen", tekst: "I dag er den kortaste dagen i året.\n\nFrå no av blir det litt lysare kvar dag. Litt slik er det å vere saman med deg." },
      "22": { type: "minne", tittel: "Favorittbiletet mitt", bilete: "", bildetekst: "", tekst: "[Kvifor akkurat dette biletet.]" },
      "23": { type: "melding", tittel: "Berre éi luke att", tekst: "I morgon er det julaftan.\n\n[Kva de skal gjere i jula, eller kor mykje du gler deg til å sjå ho.]" },
      "24": { type: "brev", tittel: "God jul, Kristine", bilete: "", bildetekst: "", tekst: "[Her skriv du det lengste og mest personlege brevet: kva ho betyr for deg, det beste med året som har gått, og kva du gler deg til.]\n\n[Fleire avsnitt om du vil.]", signatur: "Glad i deg. Klem frå Kristoffer" }
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  /* [tekst i klammer] blir merkt gul, så det er lett å sjå kva som manglar */
  function fyll(s) {
    return esc(s).replace(/\[([^\]]+)\]/g, '<mark class="fyll">$1</mark>');
  }
  function avsnitt(s) {
    return String(s || "")
      .split(/\n\s*\n/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => "<p>" + fyll(t).replace(/\n/g, "<br>") + "</p>")
      .join("");
  }
  function linjer(s) {
    return String(s || "").split("\n").map((t) => t.trim()).filter(Boolean);
  }
  function svg(innhald, klasse, strek) {
    return '<svg class="' + (klasse || "ikon") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (strek || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + innhald + "</svg>";
  }
  function ikon(type) { return svg(IKON[type] || IKON.melding); }
  function symbol(namn, klasse, strek) { return svg(SYMBOL[namn] || "", klasse || "symbol", strek || 2.2); }

  function spotifyEmbed(url) {
    const m = String(url || "").match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    return m ? "https://open.spotify.com/embed/" + m[1] + "/" + m[2] + "?utm_source=generator" : null;
  }

  /* Granbar med bær, bjøller og stjerne øvst på kortet (laga med kode, same mønster kvar gong) */
  let kransSvg = null;
  function krans() {
    if (kransSvg) return kransSvg;
    let a = 2412;
    const rnd = () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const W = 400;
    const y = (x) => 4 + 15 * Math.sin(Math.PI * ((x % 200) / 200));
    const gront = ["#174a30", "#1f5a3a", "#2a6b45", "#123d27"];
    let nalar = "", snø = "", baer = "", bjoller = "";
    for (let x = -4; x <= W + 4; x += 2.6) {
      const dy = (y(x + 1) - y(x - 1)) / 2;
      const v = Math.atan2(dy, 1);
      for (let k = 0; k < 2; k++) {
        const side = k ? 1 : -1;
        const vin = v + side * (0.9 + rnd() * 0.5) + (rnd() - 0.5) * 0.3;
        const l = 7 + rnd() * 6;
        const x2 = x + Math.cos(vin) * l, y2 = y(x) + Math.sin(vin) * l;
        nalar += '<line x1="' + x.toFixed(1) + '" y1="' + y(x).toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + gront[Math.floor(rnd() * 4)] + '"/>';
        if (rnd() < 0.16) snø += '<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="1.4"/>';
      }
    }
    [34, 92, 150, 250, 308, 366].forEach((bx, i) => {
      const by = y(bx) + 3;
      [[0, 0], [3.6, 1.4], [1.4, 3.6]].forEach(([ox, oy]) => {
        baer += '<circle cx="' + (bx + ox).toFixed(1) + '" cy="' + (by + oy).toFixed(1) + '" r="2.7" fill="#d4202f"/><circle cx="' + (bx + ox - 0.8).toFixed(1) + '" cy="' + (by + oy - 0.8).toFixed(1) + '" r=".8" fill="#ffb3a8"/>';
      });
      if (i % 2 === 0) {
        const hx = bx + 22, hy = y(hx) + 5;
        bjoller += '<line x1="' + hx + '" y1="' + (hy - 4).toFixed(1) + '" x2="' + hx + '" y2="' + (hy + 3).toFixed(1) + '" stroke="#c9a25a" stroke-width=".8"/><circle cx="' + hx + '" cy="' + (hy + 7).toFixed(1) + '" r="4.2" fill="url(#kransgull)"/><circle cx="' + (hx - 1.3) + '" cy="' + (hy + 5.6).toFixed(1) + '" r="1.1" fill="#fff6d6"/>';
      }
    });
    const stjerne = (() => {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 9 : 3.8;
        const v = -Math.PI / 2 + (i * Math.PI) / 5;
        d += (i ? "L" : "M") + (200 + r * Math.cos(v)).toFixed(1) + " " + (13 + r * Math.sin(v)).toFixed(1);
      }
      return d + "Z";
    })();
    kransSvg = '<svg class="krans" viewBox="0 0 400 46" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
      '<defs><radialGradient id="kransgull" cx="35%" cy="30%"><stop offset="0" stop-color="#fff2c2"/><stop offset=".55" stop-color="#e2ad45"/><stop offset="1" stop-color="#8f6212"/></radialGradient>' +
      '<radialGradient id="kransglod"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient></defs>' +
      '<g stroke-width="1.5" stroke-linecap="round">' + nalar + "</g>" +
      '<g fill="#f4f8fc" opacity=".9">' + snø + "</g>" + baer + bjoller +
      '<circle cx="200" cy="13" r="16" fill="url(#kransglod)"/><path d="' + stjerne + '" fill="url(#kransgull)" stroke="#fff3c9" stroke-width=".6"/>' +
      "</svg>";
    return kransSvg;
  }
  const PYNTESTREK = '<div class="pyntestrek" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.2 6.6 6.8.2-5.4 4.2 2 6.6L12 16.2l-5.6 3.9 2-6.6L3 9.3l6.8-.2z" fill="currentColor"/></svg></div>';

  /* Avkryssa oppgåver blir hugsa i nettlesaren */
  const GJORT = "julekalender-gjort";
  function lesGjort() {
    try { return new Set(JSON.parse(localStorage.getItem(GJORT) || "[]")); } catch (e) { return new Set(); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".gjeremal");
    if (!b) return;
    const pa = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(pa));
    if (navigator.vibrate) navigator.vibrate(8);
    if (b.dataset.forhandsvis) return;
    const s = lesGjort();
    pa ? s.add(Number(b.dataset.dag)) : s.delete(Number(b.dataset.dag));
    try { localStorage.setItem(GJORT, JSON.stringify([...s])); } catch (err) { /* ingen lagring */ }
  });

  function bilete(l, o) {
    const src = o.bileteSrc ? o.bileteSrc(l) : l.bilete;
    const tekst = l.bildetekst ? "<figcaption>" + fyll(l.bildetekst) + "</figcaption>" : "";
    if (src) {
      return '<figure class="foto-ramme"><span class="teip" aria-hidden="true"></span><img src="' + esc(src) + '" alt="' + esc(String(l.bildetekst || "").replace(/[\[\]]/g, "")) + '">' + tekst + "</figure>";
    }
    if (o.utkast && (l.type === "minne" || l.bildetekst)) {
      return '<figure class="foto-ramme"><span class="teip" aria-hidden="true"></span><div class="foto-tom">' + svg(IKON.minne) + "<span>Bilete manglar</span></div>" + tekst + "</figure>";
    }
    return l.bildetekst ? '<p class="bildetekst">' + fyll(l.bildetekst) + "</p>" : "";
  }

  /* ---------- Gåter: ho skriv inn svaret og får vite om det er rett ---------- */
  function gaater(l) {
    const ut = [];
    for (let i = 1; i <= 5; i++) {
      const q = String(l["gaate" + i] || "").trim(), a = String(l["svar" + i] || "").trim();
      if (q && a) ut.push({ q, a });
    }
    return ut;
  }
  const GAATE_NOKKEL = "julekalender-gaater";
  function lesLoyst(dag) {
    try { return new Set((JSON.parse(localStorage.getItem(GAATE_NOKKEL) || "{}")[dag]) || []); } catch (e) { return new Set(); }
  }
  function lagreLoyst(dag, sett) {
    try {
      const alle = JSON.parse(localStorage.getItem(GAATE_NOKKEL) || "{}");
      alle[dag] = [...sett];
      localStorage.setItem(GAATE_NOKKEL, JSON.stringify(alle));
    } catch (e) { /* ingen lagring */ }
  }
  function norm(t) {
    return String(t || "").toLowerCase().normalize("NFC")
      .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
  }
  function alternativ(svar) {
    return String(svar || "").split(/\s*(?:\/|,|\||\beller\b)\s*/i).map(norm).filter(Boolean);
  }
  function avstand(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 1) return 2;
    let forre = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const no = [i];
      for (let j = 1; j <= n; j++) no[j] = Math.min(forre[j] + 1, no[j - 1] + 1, forre[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      forre = no;
    }
    return forre[n];
  }
  function erRett(svar, gissing) {
    const g = norm(gissing);
    if (!g) return false;
    const ord = g.split(" ");
    return alternativ(svar).some((a) => a === g || ord.includes(a) || (a.length >= 4 && (avstand(a, g) <= 1 || ord.some((o) => avstand(a, o) <= 1))));
  }
  const fyrsteSvar = (svar) => {
    const f = String(svar || "").split(/\s*(?:\/|,|\||\beller\b)\s*/i)[0].trim();
    return f.charAt(0).toUpperCase() + f.slice(1);
  };
  const til64 = (t) => btoa(unescape(encodeURIComponent(t)));
  const fra64 = (t) => decodeURIComponent(escape(atob(t)));

  function gaateRett(svar) {
    return '<p class="gaate-rett">' + svg(SYMBOL.hake, "hake", 3) + "<b>" + esc(fyrsteSvar(svar)) + "</b><span>Rett!</span></p>";
  }
  function gaateHtml(dag, l, o) {
    const liste = gaater(l);
    const loyst = o.utkast ? new Set() : lesLoyst(dag);
    const alleLoyst = liste.length > 0 && liste.every((_, i) => loyst.has(i));
    let h = '<div class="gaater" data-dag="' + dag + '"' + (o.utkast ? ' data-forhandsvis="1"' : "") + ">";
    h += '<div class="gaate-framdrift"><span class="gaate-prikkar">' + liste.map((_, i) => "<i" + (loyst.has(i) ? ' class="ok"' : "") + "></i>").join("") +
      '</span><span class="gaate-tal" aria-live="polite">' + [...loyst].filter((i) => i < liste.length).length + " av " + liste.length + " løyst</span></div>";
    liste.forEach((g, i) => {
      const ok = loyst.has(i);
      h += '<div class="gaate' + (ok ? " ok" : "") + '" data-i="' + i + '" data-svar="' + til64(g.a) + '">' +
        '<div class="gaate-hovud"><span class="gaate-nr">' + (i + 1) + '</span><p class="gaate-sporsmal">' + fyll(g.q).replace(/\n/g, "<br>") + "</p></div>" +
        (ok ? gaateRett(g.a) :
          '<form class="gaate-form" novalidate>' +
            '<input class="gaate-felt" id="gaate-' + dag + "-" + i + '" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Skriv svaret ditt …" aria-label="Svar på gåte ' + (i + 1) + '">' +
            '<button type="submit" class="gaate-sjekk">Sjekk</button>' +
          "</form>") +
        '<p class="gaate-melding" aria-live="polite"></p>' +
      "</div>";
    });
    h += "</div>";
    h += avsnitt(l.etter);
    h += '<div class="hemmeleg' + (alleLoyst ? " open" : "") + '">' +
      '<div class="hemmeleg-laast">' + svg(SYMBOL.laas, "symbol", 2.2) + "<span>Løys alle gåtene for å opne den hemmelege beskjeden</span></div>" +
      '<div class="hemmeleg-innhald" data-beskjed="' + til64(l.beskjed || "") + '">' + (alleLoyst ? hemmelegTekst(l.beskjed) : "") + "</div>" +
    "</div>";
    return h;
  }
  function hemmelegTekst(beskjed) {
    return '<p class="hemmeleg-tittel">Den hemmelege beskjeden</p>' + avsnitt(beskjed) +
      '<div class="hemmeleg-hjarte">' + svg(IKON.melding, "hjarte", 1.6) + "</div>";
  }
  const FEIL = ["Ikkje heilt. Prøv igjen!", "Hmm, ikkje det eg tenkte på.", "Nesten? Prøv ein gong til."];
  document.addEventListener("submit", (e) => {
    const form = e.target.closest && e.target.closest(".gaate-form");
    if (!form) return;
    e.preventDefault();
    const boks = form.closest(".gaate");
    const gaaterEl = boks.closest(".gaater");
    const felt = form.querySelector(".gaate-felt");
    const melding = boks.querySelector(".gaate-melding");
    const svar = fra64(boks.dataset.svar);
    if (!felt.value.trim()) { felt.focus(); return; }
    if (erRett(svar, felt.value)) {
      boks.classList.add("ok", "rett-no");
      form.outerHTML = gaateRett(svar);
      melding.textContent = "";
      if (navigator.vibrate) navigator.vibrate(18);
      if (window.Lyd && window.Lyd.rett) { try { window.Lyd.rett(); } catch (err) { /* ok */ } }
      const dag = Number(gaaterEl.dataset.dag);
      const alle = [...gaaterEl.querySelectorAll(".gaate")];
      const loyst = new Set(alle.map((b, i) => (b.classList.contains("ok") ? i : -1)).filter((i) => i >= 0));
      if (!gaaterEl.dataset.forhandsvis) lagreLoyst(dag, loyst);
      gaaterEl.querySelectorAll(".gaate-prikkar i").forEach((p, i) => p.classList.toggle("ok", loyst.has(i)));
      gaaterEl.querySelector(".gaate-tal").textContent = loyst.size + " av " + alle.length + " løyst";
      if (loyst.size === alle.length) {
        const hem = gaaterEl.parentElement.querySelector(".hemmeleg");
        const inn = hem.querySelector(".hemmeleg-innhald");
        inn.innerHTML = hemmelegTekst(fra64(inn.dataset.beskjed));
        setTimeout(() => {
          hem.classList.add("open", "opnar-no");
          if (window.Lyd && window.Lyd.melodi) { try { window.Lyd.melodi(0.05, 24); } catch (err) { /* ok */ } }
          if (navigator.vibrate) navigator.vibrate([20, 60, 20]);
          setTimeout(() => hem.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
        }, 450);
      } else {
        const neste = gaaterEl.querySelector(".gaate:not(.ok) .gaate-felt");
        if (neste) setTimeout(() => neste.focus({ preventScroll: false }), 350);
      }
    } else {
      const forsok = Number(boks.dataset.forsok || 0) + 1;
      boks.dataset.forsok = forsok;
      boks.classList.remove("feil");
      void boks.offsetWidth;
      boks.classList.add("feil");
      if (navigator.vibrate) navigator.vibrate([12, 50, 12]);
      const f = fyrsteSvar(svar);
      melding.textContent = forsok >= 2
        ? FEIL[(forsok - 1) % FEIL.length] + " Tips: Ordet byrjar på «" + f.charAt(0).toUpperCase() + "» og har " + f.length + " bokstavar."
        : FEIL[0];
      felt.select();
    }
  });

  /* Bakgrunnsmusikk i julebrevet */
  const MUSIKKNAMN = { "glade-jul": "Glade jul", "bjolleklang": "Bjelleklang" };
  function musikkHtml(l) {
    if (!l.musikk) return "";
    if (l.musikk === "spotify") {
      const embed = spotifyEmbed(l.musikkurl);
      return embed ? '<p class="gruppe-tittel musikk-tittel">Trykk play, og les med musikk</p><iframe class="spotify" src="' + esc(embed) + '" title="Musikk til brevet" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>' : "";
    }
    const namn = l.musikk === "fil" ? (l.musikkfil ? (l.musikktittel || "Musikk") : "") : MUSIKKNAMN[l.musikk];
    if (!namn) return "";
    return '<button type="button" class="musikk-knapp" aria-pressed="false" aria-label="Spel eller pause musikken">' +
      '<span class="musikk-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="musikk-namn">' + esc(namn) + "</span>" +
      '<span class="musikk-status">Spel</span>' +
    "</button>";
  }

  /* Lagar HTML-innhaldet i arket for éi luke. o = { fra, utkast, bileteSrc } */
  function innhald(dag, l, o) {
    o = o || {};
    let h = PYNTESTREK + bilete(l, o);
    switch (l.type) {
      case "melding": {
        h += avsnitt(l.tekst);
        const li = linjer(l.liste);
        if (li.length) h += '<ol class="liste">' + li.map((t, i) => '<li><span class="n">' + (i + 1) + "</span><span>" + fyll(t) + "</span></li>").join("") + "</ol>";
        h += avsnitt(l.etter);
        break;
      }
      case "dikt":
        h += String(l.linjer || "")
          .split(/\n\s*\n/)
          .map((vers) => linjer(vers))
          .filter((v) => v.length)
          .map((v) => '<p class="dikt">' + v.map(fyll).join("<br>") + "</p>")
          .join("");
        break;
      case "minne":
        h += avsnitt(l.tekst);
        break;
      case "kupong":
        h += '<div class="pass">' +
            '<div class="pass-topp"><span class="pass-merke">' + svg(IKON.kupong) + "Kupong</span><span>Nr. " + String(dag).padStart(2, "0") + "</span></div>" +
            '<div class="pass-hovud">' + avsnitt(l.tekst) + "</div>" +
            '<div class="pass-felt">' +
              (l.gjeld ? '<div><p class="pass-etikett">Gjeld</p><p class="pass-verdi">' + fyll(l.gjeld) + "</p></div>" : "") +
              '<div><p class="pass-etikett">Frå</p><p class="pass-verdi">' + esc(o.fra || "") + "</p></div>" +
            "</div>" +
            '<div class="pass-perf" aria-hidden="true"></div>' +
            '<div class="strekkode" aria-hidden="true"><span></span><small>JUL ' + String(dag).padStart(2, "0") + " · " + esc(String(o.fra || "").toUpperCase()) + "</small></div>" +
          "</div>" +
          '<p class="smaatekst">Vis fram kupongen til ' + esc(o.fra || "meg") + " når du vil bruke han.</p>";
        break;
      case "oppgave": {
        const deler = String(l.tekst || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
        const gjort = !o.utkast && lesGjort().has(Number(dag));
        h += '<p class="gruppe-tittel">Dagens oppgåve</p>' +
          '<div class="paaminning">' +
            '<button type="button" class="gjeremal" data-dag="' + dag + '"' + (o.utkast ? ' data-forhandsvis="1"' : "") + ' aria-pressed="' + gjort + '" aria-label="Merk oppgåva som gjort">' + symbol("hake", "hake", 3) + "</button>" +
            '<div class="paaminning-tekst">' + deler.map((t) => "<p>" + fyll(t).replace(/\n/g, "<br>") + "</p>").join("") + "</div>" +
          "</div>";
        break;
      }
      case "song": {
        const embed = spotifyEmbed(l.url);
        if (embed) {
          h += '<iframe class="spotify" src="' + esc(embed) + '" title="' + esc(l.songtittel || "Song") + '" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>';
        } else {
          h += '<div class="musikk"><div class="cover" aria-hidden="true">' + svg(IKON.song) + '</div><div><p class="song-tittel">' + fyll(l.songtittel || "") +
            '</p><p class="song-artist">' + fyll(l.artist || "") + "</p></div></div>";
        }
        h += avsnitt(l.tekst);
        if (l.url && !embed) {
          h += '<p><a class="knapp" href="' + esc(l.url) + '" target="_blank" rel="noopener">Høyr på songen</a></p>';
        } else if (!l.url && o.utkast) {
          h += '<p class="smaatekst">Lenkje til songen manglar.</p>';
        }
        break;
      }
      case "gaate":
        h += avsnitt(l.tekst) + gaateHtml(dag, l, o);
        break;
      case "brev":
        h = PYNTESTREK + musikkHtml(l) + bilete(l, o);
        h += '<div class="brev">' + avsnitt(l.tekst) + (l.signatur ? '<p class="signatur">' + svg(IKON.melding, "hjarte", 1.8) + "<span>" + fyll(l.signatur) + "</span></p>" : "") + "</div>";
        break;
    }
    return h;
  }

  /* Arket glid ned når ein dreg i handtaket */
  function draForALukke(ark, handtak, lukk) {
    let startY = null, dy = 0, t0 = 0;
    handtak.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      startY = e.clientY; dy = 0; t0 = performance.now();
      ark.classList.add("drar");
      try { handtak.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    });
    handtak.addEventListener("pointermove", (e) => {
      if (startY === null) return;
      dy = Math.max(0, e.clientY - startY);
      ark.style.setProperty("--dra", dy + "px");
    });
    const slepp = () => {
      if (startY === null) return;
      const fart = dy / Math.max(1, performance.now() - t0);
      startY = null;
      ark.classList.remove("drar");
      if (dy > 110 || (dy > 30 && fart > 0.6)) lukk();
      else ark.style.setProperty("--dra", "0px");
    };
    handtak.addEventListener("pointerup", slepp);
    handtak.addEventListener("pointercancel", slepp);
  }

  /* Liste over det som manglar i ei luke (brukt i admin) */
  function manglar(l) {
    const m = [];
    const felt = FELT[l.type] || ["tittel"];
    if (!String(l.tittel || "").trim()) m.push("Manglar tittel");
    if (felt.some((k) => /\[[^\]]+\]/.test(String(l[k] || "")))) m.push("Har tekst i [klammer] som skal bytast ut");
    if (l.type === "minne" && !l.bilete) m.push("Manglar bilete");
    if (l.type === "song" && !String(l.url || "").trim()) m.push("Manglar lenkje til songen");
    if (l.type === "gaate") {
      if (!gaater(l).length) m.push("Manglar minst éi gåte med svar");
      for (let i = 1; i <= 5; i++) if (String(l["gaate" + i] || "").trim() && !String(l["svar" + i] || "").trim()) m.push("Gåte " + i + " manglar svar");
      if (!String(l.beskjed || "").trim()) m.push("Manglar den hemmelege beskjeden");
    }
    const harTekst = felt.filter((k) => k !== "tittel").some((k) => String(l[k] || "").trim());
    if (!harTekst && !l.bilete) m.push("Luka er tom");
    return m;
  }

  function normaliser(d) {
    const ut = JSON.parse(JSON.stringify(d || {}));
    ut.versjon = 1;
    ut.namn = ut.namn || STANDARD.namn;
    ut.fra = ut.fra || STANDARD.fra;
    ut.aar = Number(ut.aar) || STANDARD.aar;
    ut.luker = ut.luker || {};
    for (let i = 1; i <= 24; i++) {
      const k = String(i);
      if (!ut.luker[k] || !TYPAR[ut.luker[k].type]) {
        ut.luker[k] = Object.assign({}, STANDARD.luker[k], ut.luker[k] && TYPAR[ut.luker[k].type] ? ut.luker[k] : {});
      }
    }
    return ut;
  }

  window.Kort = { TYPAR, VEKEDAG, FELT, STANDARD, esc, fyll, ikon, symbol, krans, innhald, manglar, normaliser, draForALukke };
})();

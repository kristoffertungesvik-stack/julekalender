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
    brev: "Julebrev"
  };

  const VEKEDAG = ["sundag", "måndag", "tysdag", "onsdag", "torsdag", "fredag", "laurdag"];

  const IKON = {
    melding: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    dikt: '<path d="M12 6.6C10 5.1 7 4.6 4 5.1v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z"/><path d="M12 6.6v13"/>',
    minne: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.2"/><rect x="6.8" y="5.8" width="10.4" height="9.4" rx=".4"/>',
    kupong: '<path d="M3.5 7.5h17v3a1.8 1.8 0 0 0 0 3.6v3.4h-17v-3.4a1.8 1.8 0 0 0 0-3.6z"/><path d="M14.5 8v9.5" stroke-dasharray="1.4 1.9"/>',
    oppgave: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>',
    song: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="16.8" cy="15.5" r="2.2"/>',
    brev: '<rect x="3.5" y="6" width="17" height="12.5" rx="1.5"/><path d="M4 7l8 6 8-6"/>'
  };

  /* Felta som høyrer til kvar type (brukt til å sjekke kva som manglar) */
  const FELT = {
    melding: ["tittel", "tekst", "liste", "etter"],
    dikt: ["tittel", "linjer"],
    minne: ["tittel", "tekst", "bildetekst"],
    kupong: ["tittel", "tekst", "gjeld"],
    oppgave: ["tittel", "tekst"],
    song: ["tittel", "songtittel", "artist", "url", "tekst"],
    brev: ["tittel", "tekst", "signatur", "bildetekst"]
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
  function ikon(type) {
    return '<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IKON[type] || IKON.melding) + "</svg>";
  }
  function spotifyEmbed(url) {
    const m = String(url || "").match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    return m ? "https://open.spotify.com/embed/" + m[1] + "/" + m[2] + "?utm_source=generator" : null;
  }

  function bilete(l, o) {
    const src = o.bileteSrc ? o.bileteSrc(l) : l.bilete;
    const tekst = l.bildetekst ? "<figcaption>" + fyll(l.bildetekst) + "</figcaption>" : "";
    if (src) {
      return '<figure class="polaroid"><img src="' + esc(src) + '" alt="' + esc(String(l.bildetekst || "").replace(/[\[\]]/g, "")) + '">' + tekst + "</figure>";
    }
    if (o.utkast && (l.type === "minne" || l.bildetekst)) {
      return '<figure class="polaroid"><div class="foto"><span>Bilete manglar</span></div>' + tekst + "</figure>";
    }
    return l.bildetekst ? '<p class="bildetekst">' + fyll(l.bildetekst) + "</p>" : "";
  }

  /* Lagar HTML-innhaldet i kortet for éi luke. o = { fra, utkast, bileteSrc } */
  function innhald(dag, l, o) {
    o = o || {};
    let h = bilete(l, o);
    switch (l.type) {
      case "melding": {
        h += avsnitt(l.tekst);
        const li = linjer(l.liste);
        if (li.length) h += '<ol class="liste">' + li.map((t) => "<li>" + fyll(t) + "</li>").join("") + "</ol>";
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
        h += '<div class="kupong"><div class="kupong-rad"><span>Kupong</span><span>Nr. ' + String(dag).padStart(2, "0") + "</span></div>" +
          avsnitt(l.tekst) +
          (l.gjeld ? '<p class="kupong-gjeld"><span>Gjeld</span> ' + fyll(l.gjeld) + "</p>" : "") +
          "</div>" +
          '<p class="smaatekst">Vis fram kupongen til ' + esc(o.fra || "meg") + " når du vil bruke han.</p>";
        break;
      case "oppgave":
        h += '<div class="oppdrag"><p class="etikett">Dagens oppgåve</p>' + avsnitt(l.tekst) + "</div>";
        break;
      case "song": {
        const embed = spotifyEmbed(l.url);
        if (embed) {
          h += '<iframe class="spotify" src="' + esc(embed) + '" title="' + esc(l.songtittel || "Song") + '" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>';
        } else {
          h += '<div class="plate"><div class="vinyl" aria-hidden="true"></div><div><p class="song-tittel">' + fyll(l.songtittel || "") +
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
      case "brev":
        h += avsnitt(l.tekst);
        if (l.signatur) h += '<p class="signatur">' + fyll(l.signatur) + "</p>";
        break;
    }
    return h;
  }

  /* Liste over det som manglar i ei luke (brukt i admin) */
  function manglar(l) {
    const m = [];
    const felt = FELT[l.type] || ["tittel"];
    if (!String(l.tittel || "").trim()) m.push("Manglar tittel");
    if (felt.some((k) => /\[[^\]]+\]/.test(String(l[k] || "")))) m.push("Har tekst i [klammer] som skal bytast ut");
    if (l.type === "minne" && !l.bilete) m.push("Manglar bilete");
    if (l.type === "song" && !String(l.url || "").trim()) m.push("Manglar lenkje til songen");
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

  window.Kort = { TYPAR, VEKEDAG, FELT, STANDARD, esc, fyll, ikon, innhald, manglar, normaliser };
})();

/* ÚMV Interactive Study App — 100% offline file:// compatible */
(function () {
  "use strict";

  const TOPICS = window.UMV_TOPICS || [];
  const DIAGRAMS = window.UMV_DIAGRAMS || {};
  const STORAGE_KEY = "umv-study-state-v1";

  const state = {
    view: "dashboard", // dashboard | topic | exam | mistakes | search
    topicId: TOPICS[0]?.id || null,
    tab: "summary", // summary | cheat | questions | quiz
    searchQuery: "",
    progress: loadProgress(),
    exam: null, // active mock exam session
    quizFilter: "all", // all | PDF | PPTX | chytak
    oqMode: "single", // single | preview
    oqIndex: 0,
    oqShowHint: false,
    oqShowAnswer: false,
    quizIndex: 0,
    mistakesQueue: [],
    mistakesIndex: 0,
    mistakesResults: {},
    fontSize: (() => {
      try { return localStorage.getItem("umv-font-size") || "md"; } catch (_) { return "md"; }
    })()
  };

  function applyFontSize(sz) {
    state.fontSize = sz;
    document.documentElement.dataset.fontSize = sz;
    try { localStorage.setItem("umv-font-size", sz); } catch (_) {}
  }

  function splitTopLevelSemicolons(text) {
    const parts = [];
    let buf = "";
    let depth = 0;
    for (const ch of text) {
      if (ch === "(" || ch === "[") depth++;
      else if ((ch === ")" || ch === "]") && depth > 0) depth--;
      if (ch === ";" && depth === 0) {
        if (buf.trim()) parts.push(buf.trim());
        buf = "";
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    return parts;
  }

  function renderNoteList(bullets) {
    return `<ul class="note-list">${(bullets || []).map((raw) => {
      const text = String(raw || "").trim();
      const leadMatch = text.match(/^(\*\*[^*]+\*\*(?:\s*\([^)]{1,60}\))?)\s*:\s+(.+)$/);
      if (leadMatch) {
        const leadRaw = leadMatch[1];
        const body = leadMatch[2];
        const leadClean = leadRaw.replace(/\*\*/g, "");
        if (text.length > 185) {
          const semiParts = splitTopLevelSemicolons(body);
          if (semiParts.length >= 2 && semiParts.every((p) => p.length >= 16)) {
            return `<li class="note-item">
              <span class="note-lead-block">${renderRich(leadClean)}</span>
              <ul class="sub-notes">${semiParts.map((p) => {
                const cap = p[0] && p[0] === p[0].toLowerCase() && p[0] !== p[0].toUpperCase()
                  ? p[0].toUpperCase() + p.slice(1)
                  : p;
                return `<li>${renderRich(cap)}</li>`;
              }).join("")}</ul>
            </li>`;
          }
          const numParts = body.split(/(?:;\s*|\s+)(?=\(\d+\)\s+)/);
          if (numParts.length >= 3 && /^\(1\)\s+/.test(numParts[0])) {
            return `<li class="note-item">
              <span class="note-lead-block">${renderRich(leadClean)}</span>
              <ul class="sub-notes">${numParts.map((p) => `<li>${renderRich(p.replace(/;\s*$/, ""))}</li>`).join("")}</ul>
            </li>`;
          }
        }
        return `<li class="note-item"><span class="note-lead">${renderRich(leadClean)}:</span> ${renderRich(body)}</li>`;
      }
      return `<li class="note-item">${renderRich(text)}</li>`;
    }).join("")}</ul>`;
  }

  function renderFontControls() {
    const sizes = [
      { id: "sm", label: "A−", title: "Menší písmo" },
      { id: "md", label: "A", title: "Výchozí písmo" },
      { id: "lg", label: "A+", title: "Větší písmo" }
    ];
    return `<div class="font-controls" role="group" aria-label="Velikost textu poznámek">
      ${sizes.map((s) => `<button type="button" class="font-btn ${state.fontSize === s.id ? "active" : ""}" data-font-size="${s.id}" title="${s.title}">${s.label}</button>`).join("")}
    </div>`;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          answered: parsed.answered || {}, // qId -> { ok: bool, userAnswer: ... }
          mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
          masteredOQ: Array.isArray(parsed.masteredOQ) ? parsed.masteredOQ : [],
          examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : []
        };
      }
    } catch (_) {}
    return { answered: {}, mistakes: [], masteredOQ: [], examHistory: [] };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (_) {}
    updateMistakesBadge();
    renderSidebar();
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInlineMath(raw) {
    let s = escapeHtml(raw);
    const map = [
      [/\\text\{([^}]*)\}/g, "$1"],
      [/\\mathrm\{([^}]*)\}/g, "$1"],
      [/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)"],
      [/\\cdot/g, "·"],
      [/\\times/g, "×"],
      [/\\approx/g, "≈"],
      [/\\leq?/g, "≤"],
      [/\\geq?/g, "≥"],
      [/\\pm/g, "±"],
      [/\\neq/g, "≠"],
      [/\\to|\\rightarrow/g, "→"],
      [/\\Delta/g, "Δ"],
      [/\\alpha/g, "α"],
      [/\\beta/g, "β"],
      [/\\gamma/g, "γ"],
      [/\\delta/g, "δ"],
      [/\\sigma/g, "σ"],
      [/\\varepsilon|\\epsilon/g, "ε"],
      [/\\tau/g, "τ"],
      [/\\mu/g, "μ"],
      [/\\rho/g, "ρ"],
      [/\\pi/g, "π"],
      [/\\omega/g, "ω"],
      [/\\max/g, "max"],
      [/\\min/g, "min"],
      [/\\%/g, "%"],
      [/\\,/g, "\u202F"],
      [/\\;/g, " "],
      [/\\"/g, "″"],
      [/\{,\}/g, ","],
      [/\^\{\\circ\}/g, "°"],
      [/\\circ/g, "°"]
    ];
    for (const [re, rep] of map) s = s.replace(re, rep);
    s = s.replace(/_\{([^}]+)\}/g, "<sub>$1</sub>");
    s = s.replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>");
    s = s.replace(/_([A-Za-z0-9,]+)/g, "<sub>$1</sub>");
    s = s.replace(/\^([A-Za-z0-9+\-]+)/g, "<sup>$1</sup>");
    s = s.replace(/[{}]/g, "");
    return `<span class="math-inline">${s}</span>`;
  }

  function formatPlainMathTokens(html) {
    // Format stray scientific sub/superscripts like H_IT, Cem^II, L_tr, A_cm, R_m, σ_U, ε_q, η_IT
    // Uses negative lookbehind instead of \b so Greek letters (σ, ε, η, δ, Δ) match cleanly too
    let s = html;
    s = s.replace(/(?<![A-Za-z0-9_])(Cem|A)\^(III|II|I)\b/g, "$1<sup>$2</sup>");
    s = s.replace(/(¹²|¹⁴|²³⁵|²³⁸)_(\d+)/g, "$1<sub>$2</sub>");
    s = s.replace(/(?<![A-Za-z0-9_])([A-Za-zΑ-Ωα-ωΔσηετνρμδγ]{1,4})_([A-Za-z0-9,áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]{1,14})(?![A-Za-z0-9_.]|\.(?:pdf|pptx|md|js))/g, "$1<sub>$2</sub>");
    return s;
  }

  // Abbreviation dictionary for interactive hover/click tooltips
  const ABBR_DICT = {
    // Předmět a obecné zkratky
    "ÚMV": "Úvod do materiálového inženýrství (předmět)",
    "NKM": "Nekovové konstrukční materiály (polymery, dřevo, keramika, sklo)",
    "MPa": "Megapascal — jednotka mechanického napětí (1 MPa = 1 N/mm² = 10⁶ Pa)",
    "GPa": "Gigapascal — jednotka modulu pružnosti (1 GPa = 1000 MPa = 10⁹ Pa)",
    "SI": "Mezinárodní soustava jednotek (Système International)",
    // Krystalové mřížky a atom
    "BCC": "Body-Centred Cubic (K8) — kubická prostorově středěná mřížka (2 atomy/buňku, zaplnění 68 %)",
    "FCC": "Face-Centred Cubic (K12) — kubická plošně středěná mřížka (4 atomy/buňku, zaplnění 74 %, vysoká tvárnost)",
    "HCP": "Hexagonal Close-Packed (H12) — šesterečná těsně uspořádaná mřížka (6 atomů/buňku, zaplnění 74 %)",
    "K8": "Kubická prostorově středěná mřížka (BCC) — koordinační číslo 8",
    "K12": "Kubická plošně středěná mřížka (FCC) — koordinační číslo 12",
    "H12": "Šesterečná těsně uspořádaná mřížka (HCP) — koordinační číslo 12",
    // Tepelné zpracování, oceli, litiny, defektoskopie
    "TZ": "Tepelné zpracování (žíhání, kalení, popouštění)",
    "ChTZ": "Chemicko-tepelné zpracování — difuzní sycení povrchu (cementování, nitridování, nitrocementování)",
    "TMZ": "Termomechanické zpracování — spojení tepelného zpracování s řízenou plastickou deformací",
    "MTZ": "Mechanicko-tepelné zpracování (zpevňování kombinací deformace a tepelného zpracování)",
    "NTMZ": "Nízkoteplotní termomechanické zpracování (deformace podchlazeného austenitu před kalením)",
    "VTMZ": "Vysokoteplotní termomechanické zpracování (deformace stabilního austenitu nad A₃ před kalením)",
    "ARA": "Anizotermický rozpad austenitu — diagram přeměn při plynulém ochlazování (CCT)",
    "IRA": "Izotermický rozpad austenitu — diagram přeměn při stálé teplotě (TTT)",
    "TOO": "Tepelně ovlivněná oblast (zóna vedle svaru se změněnou strukturou)",
    "TRIP": "Transformation-Induced Plasticity — oceli se zpevněním vyvolaným přeměnou zbytkového austenitu na martenzit",
    "NDT": "Non-Destructive Testing — nedestruktivní zkoušení / defektoskopie (ultrazvuk, RTG, kapilární aj.)",
    "SK": "Slinuté karbidy (třída 18) — kompozity práškové metalurgie (≥ 94 % karbidů WC/TiC/TaC + pojivo Co)",
    "WIDIA": "Wie Diamant — obchodní název prvního slinutého karbidu (Krupp, 1926)",
    "GJ": "Litinové slitiny v evropském značení ČSN EN 1560 (G = odlitek, J = litina)",
    "GJL": "Šedá litina s lupínkovým grafitem (EN-GJL) — dobře tlumí vibrace, křehká v tahu",
    "GJS": "Tvárná litina s kuličkovým (sféroidálním) grafitem (EN-GJS) — vysoká pevnost i houževnatost",
    "GJM": "Temperovaná litina s vločkovým grafitem (EN-GJM)",
    "GJV": "Litina s červíkovitým (vermikulárním) grafitem (EN-GJV)",
    "GJN": "Bílá (otěruvzdorná) litina bez grafitu — uhlík vázán jako cementit (EN-GJN)",
    "PSK": "Eutektoidní přímka A₁ (727 °C) v diagramu Fe–Fe₃C — rozpad austenitu na perlit",
    "ECF": "Eutektická přímka (1147 °C) v diagramu Fe–Fe₃C — tuhnutí taveniny litin na ledeburit",
    // Sklo, dřevo, záření
    "UV": "Ultrafialové záření (výborně ho propouštějí čistá křemičitá skla ze SiO₂)",
    "RTG": "Rentgenové záření (pohlcují ho olovnatokřemičitá / křišťálová skla s 18–35 % PbO)",
    "EM": "Elektromagnetické záření",
    "OSB": "Oriented Strand Board — velkoplošná konstrukční deska z orientovaných velkých dřevěných třísek",
    "PVB": "Polyvinylbutyral — houževnatá průhledná polymerní fólie v lepeném bezpečnostním skle",
    // Polymery a kompozity
    "PE": "Polyetylen — nejběžnější standardní semikrystalický termoplast",
    "HDPE": "High-Density Polyethylene (PE-HD) — vysokohustotní lineární polyetylen (4–10 krátkých větví / 1000 C)",
    "LDPE": "Low-Density Polyethylene (PE-LD) — nízkohustotní polyetylen s dlouhými rozvětvenými řetězci",
    "LLDPE": "Linear Low-Density Polyethylene (PE-LLD) — lineární nízkohustotní PE (10–35 krátkých větví / 1000 C)",
    "PP": "Polypropylen — lehký standardní semikrystalický termoplast",
    "PS": "Polystyren — čistě amorfní, průhledný a křehký standardní termoplast (jen T_g ≈ 100 °C)",
    "HIPS": "High-Impact Polystyrene — houževnatý (kaučukem modifikovaný) polystyren",
    "PVC": "Polyvinylchlorid — standardní amorfní termoplast (neměkčený tvrdý / měkčený)",
    "PA": "Polyamid (např. PA 6, PA 6.6) — konstrukční semikrystalický termoplast (silon, nylon)",
    "PC": "Polykarbonát — houževnatý průhledný amorfní konstrukční termoplast",
    "PMMA": "Polymethylmethakrylát (plexisklo) — průhledný amorfní konstrukční termoplast",
    "POM": "Polyoxymethylen (polyacetal) — tuhý semikrystalický konstrukční plast s nízkým třením",
    "PET": "Polyetylentereftalát — polyester pro láhve, vlákna i konstrukční díly",
    "PETP": "Polyetylentereftalát (starší označení PET)",
    "PBT": "Polybutylentereftalát — semikrystalický konstrukční polyester (elektrotechnika, automotive)",
    "ABS": "Akrylonitril-butadien-styren — houževnatý amorfní konstrukční kopolymer",
    "SAN": "Styren-akrylonitril — průhledný chemicky odolnější kopolymer",
    "ASA": "Akrylonitril-styren-akrylát — plast odolný UV záření a povětrnosti",
    "PU": "Polyuretan — polymer vyráběný jako pěna, elastomer i reaktoplast",
    "PUR": "Polyuretan (běžné označení pro pěnová jádra sendvičů, těsnění a nátěry)",
    "TPU": "Termoplastický polyuretan — elastický, teplem zpracovatelný kopolymer",
    "TPE": "Termoplastický elastomer — kombinuje pružnost pryže a zpracovatelnost termoplastu",
    "SMA": "Styren-maleinanhydrid — tepelně odolnější styrenový kopolymer",
    "PPO": "Polyfenylenoxid — amorfní technický termoplast (často v blendu PPO/PA)",
    "PPE": "Polyfenylenether — synonymum pro PPO",
    "PEEK": "Polyetheretherketon — špičkový vysokoteplotní semikrystalický termoplast (>140 °C)",
    "PAEK": "Polyaryletherketony — rodina vysokoteplotních termoplastů (patří sem PEEK)",
    "PPS": "Polyfenylensulfid — vysokoteplotní semikrystalický chemicky odolný plast (>140 °C)",
    "LCP": "Liquid Crystal Polymer — kapalně krystalický polymer s tuhou prutovitou strukturou",
    "PI": "Polyimid — extrémně tepelně odolný speciální polymer",
    "PAI": "Polyamidimid — vysokoteplotní a otěruvzdorný speciální termoplast",
    "PSU": "Polysulfon — průhledný vysokoteplotní amorfní termoplast (>140 °C)",
    "PES": "Polyethersulfon — vysokoteplotní amorfní termoplast (>140 °C)",
    "PEI": "Polyetherimid — vysokoteplotní amorfní termoplast s vysokou pevností",
    "PAR": "Polyarylát — průhledný tepelně odolný aromatický polyester",
    "PLA": "Polylactic Acid (kyselina polymléčná) — průhledný biopolymer s vlastnostmi mezi PS a PET",
    "PTFE": "Polytetrafluorethylen (teflon) — chemicky netečný fluoropolymer s extrémně nízkým třením",
    "ICP": "Inherently Conductive Polymers — vnitřně (elektricky a tepelně) vodivé dopované polymery",
    "EOP": "Electro-Optic Polymers — elektrooptické polymery (základ organických LED diod)",
    "LED": "Light-Emitting Diode — světlo emitující dioda",
    "DSC": "Differential Scanning Calorimetry — diferenční skenovací kalorimetrie (určení T_g, T_c, T_m)",
    "MW": "Molecular Weight — molekulová hmotnost polymeru (ovlivňuje vlastnosti i viskozitu taveniny)",
    "GF": "Glass Fiber — vyztužení skelnými vlákny (např. GF30 = 30 % skelných vláken)",
    // Normy a organizace
    "ČSN": "Česká technická norma (od 31. 12. 1999 dobrovolná dle zákona č. 22/1997 Sb.)",
    "ČSNI": "Český normalizační institut (zřízen 1. 1. 1993 z pověření MPO ČR)",
    "ISO": "International Organization for Standardization — Mezinárodní organizace pro normalizaci",
    "EN": "Evropská norma (přejímaná jako ČSN EN)",
    "IEC": "International Electrotechnical Commission — Mezinárodní elektrotechnická komise",
    "CEN": "Evropský výbor pro normalizaci (Comité Européen de Normalisation)",
    "ETSI": "Evropský ústav pro telekomunikační normy",
    "ITU": "Mezinárodní telekomunikační unie",
    "WSSN": "World Standards Services Network — světová síť normalizačních služeb",
    "COPANT": "Panamerická normalizační komise",
    "DIN": "Deutsches Institut für Normung — německé technické normy",
    "ANSI": "American National Standards Institute — americké národní normy",
    "ASTM": "American Society for Testing and Materials — americké zkušební a materiálové normy",
    "BSI": "British Standards Institution — britské technické normy",
    "ICS": "International Classification for Standards — mezinárodní třídění norem (obory 01–99)",
    "MPO": "Ministerstvo průmyslu a obchodu ČR",
    // Mechanické zkoušky a tvrdost
    "HB": "Tvrdost podle Brinella (obecné starší značení)",
    "HBW": "Tvrdost podle Brinella měřená kuličkou ze slinutého karbidu wolframu (W)",
    "HBS": "Tvrdost podle Brinella měřená kalenou ocelovou kuličkou (S — starší norma)",
    "HV": "Tvrdost podle Vickerse — čtyřboký diamantový jehlan s vrcholovým úhlem 136°",
    "HK": "Tvrdost podle Knoopa — protáhlý diamantový jehlan pro mikrotvrdost a tenké vrstvy",
    "HR": "Tvrdost podle Rockwella — hloubková metoda bez optického měření",
    "HRA": "Rockwell stupnice A — diamantový kužel, zatížení 60 kp (588 N), velmi tvrdé materiály a SK",
    "HRB": "Rockwell stupnice B — kulička 1,588 mm, zatížení 100 kp (980 N), měkké oceli a neželezné kovy",
    "HRC": "Rockwell stupnice C — diamantový kužel, zatížení 150 kp (1471 N), kalené oceli (20–67 HRC)",
    "HRN": "Super Rockwell (stupnice N) — diamantový kužel, nízká zatížení 15/30/45 kp pro tenké vrstvy",
    "HRT": "Super Rockwell (stupnice T) — kulička, nízká zatížení 15/30/45 kp pro tenké měkké plechy",
    "HSH": "Shoreho odrazová tvrdost (skleroskop) — výška odrazu tělíska spuštěného z 254 mm (140 dílků)",
    "IRHD": "International Rubber Hardness Degrees — mezinárodní stupnice tvrdosti pryží (0–100)",
    "KC": "Rázová houževnatost tělesa bez vrubu (K / (h·b))",
    "KCV": "Vrubová houževnatost na tělese s V-vrubem (KV / (h·b_H))",
    "KCU": "Vrubová houževnatost na tělese s U-vrubem (KU / (h·b_H))",
    "KV": "Nárazová práce spotřebovaná na Charpyho tělese s V-vrubem [J]",
    "KU": "Nárazová práce spotřebovaná na Charpyho tělese s U-vrubem [J]",
    // Konstrukce a výroba
    "CAD": "Computer-Aided Design — počítačem podporované konstruování",
    "CAE": "Computer-Aided Engineering — počítačové inženýrské simulace a analýzy",
    "FEM": "Finite Element Method — metoda konečných prvků (MKP)",
    "MKP": "Metoda konečných prvků (FEM) — numerická pevnostní/tepelná analýza",
    "EDM": "Electrical Discharge Machining — elektroerozivní obrábění",
    "TWI": "Index otěruvzdornosti (Taber Wear Index)"
  };

  const ABBR_RE = new RegExp(
    "(?<![A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýž0-9_])(" +
      Object.keys(ABBR_DICT)
        .sort((a, b) => b.length - a.length)
        .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|") +
    ")(?![A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýž0-9_])",
    "g"
  );

  function annotateAbbreviations(html) {
    // Only annotate plain text nodes outside HTML tags and skip inside <code>/<abbr>
    const parts = html.split(/(<[^>]+>)/g);
    let skipDepth = 0;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      if (part.startsWith("<")) {
        if (/^<(code|abbr)\b/i.test(part)) skipDepth++;
        else if (/^<\/(code|abbr)\s*>/i.test(part)) skipDepth = Math.max(0, skipDepth - 1);
      } else if (skipDepth === 0) {
        parts[i] = part.replace(ABBR_RE, (m) =>
          `<abbr class="abbr-tip" data-abbr="${escapeHtml(m)}" tabindex="0">${m}</abbr>`
        );
      }
    }
    return parts.join("");
  }

  function renderRich(text) {
    // Extract $...$ inline math first so underscores/operators don't collide with markdown
    const mathTokens = [];
    const withPlaceholders = String(text ?? "").replace(/\$([^$\n]+)\$/g, (_, expr) => {
      const idx = mathTokens.length;
      mathTokens.push(formatInlineMath(expr));
      return `\uE100${idx}\uE101`;
    });
    let html = escapeHtml(withPlaceholders)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, (_, code) => `<code>${formatPlainMathTokens(code)}</code>`);
    html = formatPlainMathTokens(html);
    html = annotateAbbreviations(html);
    return html.replace(/\uE100(\d+)\uE101/g, (_, idx) => mathTokens[Number(idx)]);
  }

  function formatMathAtom(raw) {
    let s = escapeHtml(raw.trim());
    s = s.replace(/>=/g, "≥").replace(/<=/g, "≤");
    // Common notation cleanups (safe against PUA placeholders \uE000..\uE001)
    s = s.replace(/(?<![A-Za-z0-9_])(S|L|c|h|F|T|E|R)([012])\b/g, "$1<sub>$2</sub>");
    s = s.replace(/(?<![A-Za-z0-9_])(T)(g|c|m|t|E|P|S)\b/g, "$1<sub>$2</sub>");
    s = s.replace(/(?<![A-Za-z0-9_])(Rm|Re)_(min|max)\b/g, "$1<sub>$2</sub>");
    s = s.replace(/(?<![A-Za-z0-9_])(Cem)(III|II|I)\b/g, "$1<sup>$2</sup>");
    s = s.replace(/([A-Za-zΑ-Ωα-ωΔσηετνρμδγ\)]+)_([A-Za-z0-9,áčďéěíňóřšťúůýž₀₁₂₃]+)/g, "$1<sub>$2</sub>");
    s = s.replace(/\^([0-9+\-]+)/g, "<sup>$1</sup>");
    s = s.replace(/√([A-Za-z0-9₀-₉]+)/g, '<span class="math-sqrt">√<span class="rad">$1</span></span>');
    s = s.replace(/∫/g, '<span class="math-op-lg">∫</span>');
    return s;
  }

  function renderFormula(expr) {
    const raw = String(expr ?? "").trim();
    // Non-algebraic coding schemas (steel/plastic designations) stay monospace for alignment
    if (/^(?:1\.\s*XX|64\s*D|62\s*2XXX|42\s*\[|1T\s+L\s+C|-co-)/.test(raw)) {
      return `<div class="formula-code">${escapeHtml(raw)}</div>`;
    }

    const lines = raw.split(/\s*;\s*/).filter(Boolean);
    return lines.map((line) => {
      let s = line.trim();
      // Special: S = (dF / dh)|_h_max
      s = s.replace(/\(dF\s*\/\s*dh\)\|_h_max/g, "\uE010EVAL\uE011");
      // Special: ((S0 - S1) / S0) × 100
      s = s.replace(/\(\(([^)]+)\)\s*\/\s*([^)]+)\)/g, "\uE020$1\uE021$2\uE022");
      // Special: (Rm / ρ) / (Rm / ρ)_Al
      s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)_([A-Za-z0-9]+)/g, "\uE020$1\uE021$2 ($3)\uE022");

      // General fraction patterns:
      // 1) |...| / |...|
      s = s.replace(/(\|[^|]+\|)\s*\/\s*(\|[^|]+\|)/g, "\uE020$1\uE021$2\uE022");
      // 2) (expr) / (expr)
      s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\uE020$1\uE021$2\uE022");
      // 3) (expr) / atom
      s = s.replace(/\(([^()]+)\)\s*\/\s*([A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýžΑ-Ωα-ωΔσηετνρμ0-9_₀-₉√]+(?:\([^)]*\))?)/g, "\uE020$1\uE021$2\uE022");
      // 4) atom / (expr)
      s = s.replace(/([A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýžΑ-Ωα-ωΔσηετνρμ0-9_₀-₉·]+)\s*\/\s*\(([^()]+)\)/g, "\uE020$1\uE021$2\uE022");
      // 5) atom / atom  (only when left or right contains a letter/symbol, not "42 24xx / 42 25xx" or "727 / 723")
      if (!/42\s+24xx|727\s*\/\s*723/.test(s)) {
        s = s.replace(/([−\-]?[A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýžΑ-Ωα-ωΔσηετνρμ∂0-9_₀-₉·]+)\s*\/\s*([A-Za-zÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýžΑ-Ωα-ωΔσηετνρμ∂0-9_₀-₉√]+(?:\([^)]*\))?)/g, (m, a, b) => {
          if (/^\d+$/.test(a) && /^\d+$/.test(b)) return m;
          return `\uE020${a}\uE021${b}\uE022`;
        });
      }
      // Clean redundant outer parens wrapping a single stacked fraction, e.g. (∂C/∂x) -> ∂C/∂x
      s = s.replace(/\(\s*(\uE020[^\uE022]+\uE022)\s*\)/g, "$1");

      // Replace PUA fraction tokens with pure-numeric PUA placeholders (\uE000<idx>\uE001) so formatMathAtom never touches them
      const fracs = [];
      s = s.replace(/\uE010EVAL\uE011/g, () => {
        const i = fracs.length;
        fracs.push(`<span class="math-frac"><span class="num">dF</span><span class="den">dh</span></span><span class="math-eval"><span class="math-eval-bar"></span><sub>h<sub>max</sub></sub></span>`);
        return `\uE000${i}\uE001`;
      });
      s = s.replace(/\uE020([^\uE021]+)\uE021([^\uE022]+)\uE022/g, (_, num, den) => {
        const i = fracs.length;
        fracs.push(`<span class="math-frac"><span class="num">${formatMathAtom(num)}</span><span class="den">${formatMathAtom(den)}</span></span>`);
        return `\uE000${i}\uE001`;
      });

      let html = formatMathAtom(s);
      html = html.replace(/\uE000(\d+)\uE001/g, (_, i) => fracs[Number(i)]);
      return `<div class="formula-line">${html}</div>`;
    }).join("");
  }

  function stripToPlain(text) {
    return String(text ?? "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\$([^$\n]+)\$/g, (_, expr) =>
        expr
          .replace(/\\text\{([^}]*)\}/g, "$1")
          .replace(/\\cdot/g, "·")
          .replace(/\\times/g, "×")
          .replace(/\\approx/g, "≈")
          .replace(/\\%/g, "%")
          .replace(/\\,/g, " ")
          .replace(/\{,\}/g, ",")
          .replace(/[{}]/g, "")
      );
  }

  function normalizeAnswer(str) {
    return String(str ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .replace(/,/g, ".");
  }

  function getAllQuizItems() {
    const out = [];
    for (const t of TOPICS) {
      for (const q of t.quiz) {
        out.push({ ...q, topicId: t.id, topicCode: t.code, topicTitle: t.shortTitle });
      }
    }
    return out;
  }

  function getTopicStats(topic) {
    let total = topic.quiz.length;
    let done = 0;
    let correct = 0;
    for (const q of topic.quiz) {
      const a = state.progress.answered[q.id];
      if (a) {
        done++;
        if (a.ok) correct++;
      }
    }
    return { total, done, correct, pct: total ? Math.round((correct / total) * 100) : 0 };
  }

  function updateMistakesBadge() {
    const count = state.progress.mistakes.length;
    ["mistakesBadge", "mistakesBadgeMobile"].forEach((id) => {
      const badge = document.getElementById(id);
      if (!badge) return;
      badge.textContent = String(count);
      badge.hidden = count === 0;
    });
  }

  function updateBottomNav() {
    const sidebarOpen = document.getElementById("sidebar")?.classList.contains("open");
    document.querySelectorAll("#bottomNav [data-bnav]").forEach((btn) => {
      const key = btn.dataset.bnav;
      let active = false;
      if (sidebarOpen) active = key === "topics";
      else if (key === "dashboard") active = state.view === "dashboard";
      else if (key === "topics") active = state.view === "topic";
      else if (key === "exam") active = state.view === "exam";
      else if (key === "mistakes") active = state.view === "mistakes";
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  // Theme toggle (Modern Web Guidance two-state override with OS fallback)
  function initTheme() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const btn = document.getElementById("themeToggle");
    const getSystem = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

    btn.addEventListener("click", () => {
      let stored = null;
      try { stored = localStorage.getItem("umv-color-scheme"); } catch (_) {}
      const current = stored === "light" || stored === "dark" ? stored : getSystem();
      const target = current === "dark" ? "light" : "dark";
      if (target === getSystem()) {
        try { localStorage.removeItem("umv-color-scheme"); } catch (_) {}
        meta.content = "light dark";
      } else {
        try { localStorage.setItem("umv-color-scheme", target); } catch (_) {}
        meta.content = target;
      }
    });

    window.addEventListener("storage", (e) => {
      if (e.key === "umv-color-scheme") {
        meta.content = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark";
      }
    });
  }

  // Sidebar
  function renderSidebar() {
    const nav = document.getElementById("topicNav");
    const dashBtn = document.getElementById("navDashboard");
    dashBtn.classList.toggle("active", state.view === "dashboard");

    nav.innerHTML = TOPICS.map((t) => {
      const st = getTopicStats(t);
      const active = state.view === "topic" && state.topicId === t.id;
      return `
        <button type="button" class="nav-item ${active ? "active" : ""}" data-topic-id="${escapeHtml(t.id)}">
          <span class="nav-num">${escapeHtml(t.code.replace("ÚMV ", ""))}</span>
          <span class="nav-body">
            <span class="nav-title">${escapeHtml(t.shortTitle)}</span>
            <span class="nav-meta">
              <span>${st.correct}/${st.total} kvíz</span>
              ${t.pptSupplement ? '<span class="pill-pptx">+PPTX</span>' : ""}
            </span>
            <span class="progress-mini"><span style="width:${st.pct}%"></span></span>
          </span>
        </button>`;
    }).join("");
  }

  function openMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("drawerBackdrop");
    const toggle = document.getElementById("menuToggle");
    sidebar.classList.add("open");
    if (backdrop) backdrop.hidden = false;
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    updateBottomNav();
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("drawerBackdrop");
    const toggle = document.getElementById("menuToggle");
    sidebar.classList.remove("open");
    if (backdrop) backdrop.hidden = true;
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    updateBottomNav();
  }

  function navigateTo(view, opts = {}) {
    const topicChanged = opts.topicId && opts.topicId !== state.topicId;
    state.view = view;
    if (opts.topicId) state.topicId = opts.topicId;
    if (opts.tab) state.tab = opts.tab;
    if (topicChanged) {
      state.oqIndex = 0;
      state.oqShowHint = false;
      state.oqShowAnswer = false;
      state.quizIndex = 0;
      state.quizFilter = "all";
    }
    if (view === "mistakes") {
      state.mistakesQueue = [...state.progress.mistakes];
      state.mistakesIndex = 0;
      state.mistakesResults = {};
    }
    closeMobileSidebar();
    renderSidebar();
    renderMain();
    updateBottomNav();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Render Table helper
  function renderTable(tbl) {
    if (!tbl || !tbl.headers || !tbl.rows) return "";
    const cap = tbl.caption ? `<caption>${escapeHtml(tbl.caption)}</caption>` : "";
    const head = tbl.headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join("");
    const body = tbl.rows
      .map((row) => `<tr>${row.map((c, idx) => (idx === 0 ? `<th scope="row">${renderRich(c)}</th>` : `<td>${renderRich(c)}</td>`)).join("")}</tr>`)
      .join("");
    return `<div tabindex="0" role="region" aria-label="${escapeHtml(tbl.caption || "Srovnávací tabulka")}" class="table-wrapper">
      <table class="data-table">${cap}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
    </div>`;
  }

  // Dashboard View
  function renderDashboard() {
    const allQuiz = getAllQuizItems();
    const totalQ = allQuiz.length;
    const totalOQ = TOPICS.reduce((a, t) => a + t.openQuestions.length, 0);
    const answeredCount = Object.keys(state.progress.answered).length;
    const correctCount = Object.values(state.progress.answered).filter((x) => x.ok).length;
    const acc = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;

    return `
      <section class="topic-header">
        <div class="topic-kicker"><span>📚 Úvod do materiálového inženýrství (ÚMV 1–14)</span><span>•</span><span>12 PDF přednášek + 4 PPTX cvičení</span></div>
        <h1>Studijní průvodce ke zkoušce a zápočtovému testu</h1>
        <p class="topic-overview">Každé téma obsahuje strukturované shrnutí, minutovou rychlou nápovědu (tahák, klíčová čísla, vzorce), otevřené zkouškové otázky s nápovědou a interaktivní kvíz. Pokrok se automaticky ukládá v prohlížeči.</p>
      </section>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-val">${TOPICS.length}</div><div class="stat-lbl">Studijních témat</div></div>
        <div class="stat-card"><div class="stat-val">${totalQ}</div><div class="stat-lbl">Kvízových otázek</div></div>
        <div class="stat-card"><div class="stat-val">${totalOQ}</div><div class="stat-lbl">Otevřených zkouškových otázek</div></div>
        <div class="stat-card"><div class="stat-val">${correctCount}/${totalQ} (${acc} %)</div><div class="stat-lbl">Zvládnutý kvíz</div></div>
      </div>

      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem;margin-bottom:.8rem;">
          <h2 style="margin:0;">Rychlý start</h2>
          <div style="display:flex;flex-wrap:wrap;gap:.5rem;">
            <button type="button" class="btn btn-primary" id="dashStartExam">🎯 Spustit Ostrý test</button>
            <button type="button" class="btn" id="dashMistakes">🔁 Procvičit chyby (${state.progress.mistakes.length})</button>
            <button type="button" class="btn btn-ghost" id="resetProgressBtn">🗑️ Vynulovat pokrok</button>
          </div>
        </div>
        ${state.progress.examHistory.length ? `
          <div style="font-size:.86rem;color:var(--text-muted);">
            Poslední ostré testy: ${state.progress.examHistory.slice(-4).reverse().map((h) => `<strong>${h.score}/${h.total} (${h.pct} %)</strong> [${escapeHtml(h.date)}]`).join(" · ")}
          </div>
        ` : `<div style="font-size:.86rem;color:var(--text-muted);">Tip: Vyber téma níže nebo v levém menu, projdi si „Rychlou nápovědu“ před testem a otestuj se v „Ostrém testu“.</div>`}
      </div>

      <div class="topic-grid">
        ${TOPICS.map((t) => {
          const st = getTopicStats(t);
          return `
            <button type="button" class="topic-tile" data-open-topic="${escapeHtml(t.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;width:100%;">
                <span class="brand-badge">${escapeHtml(t.code)}</span>
                <span style="font-size:.76rem;color:var(--text-muted);">${t.pptSupplement ? '<span class="pill-pptx">+PPTX cvičení</span> ' : ""}${t.quiz.length} kvíz · ${t.openQuestions.length} otázek</span>
              </div>
              <strong style="font-size:.98rem;line-height:1.3;">${escapeHtml(t.title)}</strong>
              <span style="font-size:.82rem;color:var(--text-muted);">${escapeHtml(t.summary.overview.slice(0, 118))}…</span>
              <div class="progress-mini" style="width:100%;margin-top:auto;"><span style="width:${st.pct}%"></span></div>
              <span style="font-size:.75rem;color:var(--text-muted);">Správně v kvízu: ${st.correct} / ${st.total} (${st.pct} %)</span>
            </button>`;
        }).join("")}
      </div>
    `;
  }

  // Topic View
  function renderTopicView(topic) {
    const diagram = DIAGRAMS[topic.diagramId];
    const st = getTopicStats(topic);
    const tabs = [
      { id: "summary", label: "📖 Shrnutí" },
      { id: "cheat", label: "⚡ Rychlá nápověda (Tahák)" },
      { id: "questions", label: `💬 Zkouškové otázky (${topic.openQuestions.length})` },
      { id: "quiz", label: `✅ Kvíz (${st.correct}/${st.total})` }
    ];

    return `
      <section class="topic-header">
        <div class="topic-kicker">
          <span class="brand-badge">${escapeHtml(topic.code)}</span>
          <span>Zdroj: ${topic.sourceFiles.map(escapeHtml).join(" + ")}</span>
          ${topic.pptSupplement ? '<span class="pill-pptx">Obsahuje doplněk z PPTX</span>' : ""}
        </div>
        <h1>${escapeHtml(topic.title)}</h1>
        <p class="topic-overview">${renderRich(topic.summary.overview)}</p>
        <div class="tag-row">${(topic.tags || []).map((tg) => `<span class="tag">#${escapeHtml(tg)}</span>`).join("")}</div>
      </section>

      <div class="tablist" role="tablist" aria-label="Sekce tématu">
        ${tabs.map((tb) => `
          <button type="button" role="tab" id="tab-${tb.id}" data-tab="${tb.id}" aria-selected="${state.tab === tb.id ? "true" : "false"}" tabindex="${state.tab === tb.id ? "0" : "-1"}">
            ${tb.label}
          </button>`).join("")}
      </div>

      <div role="tabpanel" id="panel-summary" aria-labelledby="tab-summary" ${state.tab !== "summary" ? 'hidden="until-found"' : ""}>
        <div>${renderSummaryTab(topic, diagram)}</div>
      </div>

      <div role="tabpanel" id="panel-cheat" aria-labelledby="tab-cheat" ${state.tab !== "cheat" ? 'hidden="until-found"' : ""}>
        <div>${renderCheatTab(topic, diagram)}</div>
      </div>

      <div role="tabpanel" id="panel-questions" aria-labelledby="tab-questions" ${state.tab !== "questions" ? 'hidden="until-found"' : ""}>
        <div>${renderQuestionsTab(topic)}</div>
      </div>

      <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz" ${state.tab !== "quiz" ? 'hidden="until-found"' : ""}>
        <div>${renderQuizTab(topic)}</div>
      </div>

      ${renderTopicPager(topic)}
    `;
  }

  function renderTopicPager(topic) {
    const idx = TOPICS.findIndex((t) => t.id === topic.id);
    if (idx === -1) return "";
    const prev = idx > 0 ? TOPICS[idx - 1] : null;
    const next = idx < TOPICS.length - 1 ? TOPICS[idx + 1] : null;
    return `<nav class="topic-pager" aria-label="Přechod mezi tématy">
      ${prev ? `<button type="button" class="topic-pager-btn prev" data-open-topic="${escapeHtml(prev.id)}">
        <span class="topic-pager-dir">← Předchozí téma</span>
        <span class="topic-pager-name">${escapeHtml(prev.code)} · ${escapeHtml(prev.shortTitle)}</span>
      </button>` : `<div></div>`}
      ${next ? `<button type="button" class="topic-pager-btn next" data-open-topic="${escapeHtml(next.id)}">
        <span class="topic-pager-dir">Další téma →</span>
        <span class="topic-pager-name">${escapeHtml(next.code)} · ${escapeHtml(next.shortTitle)}</span>
      </button>` : `<div></div>`}
    </nav>`;
  }

  function renderDiagramCard(topic, diagram, idAttr, headingHtml) {
    return `<article class="card diagram-card"${idAttr ? ` id="${idAttr}"` : ""}>
      <div class="diagram-head">
        <h2>${headingHtml}</h2>
        <button type="button" class="btn btn-sm" data-zoom-diagram="${escapeHtml(topic.diagramId)}">🔍 Zvětšit</button>
      </div>
      <figure>
        <div class="diagram-scroll" tabindex="0" role="region" aria-label="${escapeHtml(diagram.title)}">${diagram.svg}</div>
        <p class="diagram-hint">↔ Posuň schéma do strany nebo klepni na „Zvětšit“</p>
        ${diagram.caption ? `<figcaption>${escapeHtml(diagram.caption)}</figcaption>` : ""}
      </figure>
    </article>`;
  }

  function renderSummaryTab(topic, diagram) {
    const calloutIcons = { exam: "🎯", warning: "⚠️", tip: "💡" };
    let html = `
      <nav class="toc-bar" aria-label="Rychlá navigace v poznámkách">
        <div class="toc-links">
          ${diagram ? `<button type="button" class="toc-chip" data-scroll-to="sec-diagram">📐 Schéma</button>` : ""}
          ${topic.summary.sections.map((sec, idx) => `<button type="button" class="toc-chip" data-scroll-to="sec-${idx + 1}">${idx + 1}. ${escapeHtml(sec.heading.length > 36 ? sec.heading.slice(0, 35) + "…" : sec.heading)}</button>`).join("")}
          ${topic.summary.pptSection ? `<button type="button" class="toc-chip pptx-chip" data-scroll-to="sec-pptx">🔬 Doplněk PPTX</button>` : ""}
        </div>
        ${renderFontControls()}
      </nav>`;

    if (diagram) {
      html += renderDiagramCard(topic, diagram, "sec-diagram", `<span class="sec-num">SVG</span> ${escapeHtml(diagram.title)}`);
    }

    topic.summary.sections.forEach((sec, idx) => {
      const icon = sec.callout ? (calloutIcons[sec.callout.type] || "📌") : "";
      html += `<article class="card" id="sec-${idx + 1}">
        <h2><span class="sec-num">${String(idx + 1).padStart(2, "0")}</span> ${escapeHtml(sec.heading)}</h2>
        ${renderNoteList(sec.bullets)}
        ${sec.table ? renderTable(sec.table) : ""}
        ${sec.callout ? `<div class="callout ${escapeHtml(sec.callout.type || "tip")}">
          <span class="callout-title">${icon} ${escapeHtml(sec.callout.title || "Poznámka ke zkoušce")}</span>
          ${renderRich(sec.callout.text)}
        </div>` : ""}
      </article>`;
    });

    if (topic.summary.pptSection) {
      const p = topic.summary.pptSection;
      html += `<article class="card pptx-card" id="sec-pptx">
        <h2><span class="sec-num" style="background:var(--amber-soft);color:var(--amber);">PPTX</span> ${escapeHtml(p.title)}</h2>
        <p style="margin:0 0 .85rem;font-size:.84rem;color:var(--text-muted);">Doplňkový podklad ze cvičení: <strong>${escapeHtml(p.source)}</strong></p>
        ${renderNoteList(p.bullets)}
        ${p.table ? renderTable(p.table) : ""}
      </article>`;
    }
    return html;
  }

  function renderCheatTab(topic, diagram) {
    const cs = topic.cheatSheet;
    return `
      <div class="toc-bar" style="justify-content:space-between;">
        <span style="font-size:.86rem;font-weight:600;color:var(--text-muted);">⚡ Rychlý tahák na 60 sekund — stěžejní fakta, čísla a vzorce</span>
        ${renderFontControls()}
      </div>
      <article class="card">
        <h2><span class="sec-num">60s</span> Co musíš umět z hlavy</h2>
        <ol class="takeaway-list">${(cs.oneMinute || []).map((x) => `<li><span>${renderRich(x)}</span></li>`).join("")}</ol>
      </article>

      ${(cs.formulas && cs.formulas.length) ? `
      <article class="card">
        <h2>🧮 Důležité vzorce &amp; význam písmen</h2>
        <div class="formula-grid">
          ${cs.formulas.map((f) => `
            <div class="formula-box">
              <div class="formula-header">
                <span>${renderRich(f.name)}</span>
                ${f.units && f.units !== "—" ? `<span class="formula-unit">${renderRich(f.units)}</span>` : ""}
              </div>
              <div class="formula-expr">${renderFormula(f.formula)}</div>
              ${(f.symbols && f.symbols.length) ? `
                <div class="formula-symbols" aria-label="Význam písmen a veličin">
                  ${f.symbols.map((sym) => `
                    <div class="formula-sym-row">
                      <span class="formula-sym-badge">${renderRich(sym.sym)}</span>
                      <span class="formula-sym-meaning">${renderRich(sym.meaning)}${sym.unit && sym.unit !== "—" ? ` <span class="formula-sym-unit">[${escapeHtml(sym.unit)}]</span>` : ""}</span>
                    </div>`).join("")}
                </div>` : ""}
              ${f.note ? `<div class="formula-note">${renderRich(f.note)}</div>` : ""}
            </div>`).join("")}
        </div>
      </article>` : ""}

      <article class="card">
        <h2>🔢 Klíčová čísla, teploty a hranice</h2>
        ${(cs.keyNumbers || []).map((k) => `
          <div class="kv-item">
            <div><strong>${renderRich(k.label)}</strong>${k.note ? `<span class="kv-note">${renderRich(k.note)}</span>` : ""}</div>
            <span class="kv-val">${renderRich(k.value)}</span>
          </div>`).join("")}
      </article>

      <article class="card">
        <h2>🧠 Mnemotechniky, rozlišováky &amp; zkouškové chytáky</h2>
        <div>${(cs.mnemonics || []).map((m) => `<div class="mnemonic-item">${renderRich(m)}</div>`).join("")}</div>
      </article>

      ${cs.quickCompare ? `<article class="card"><h2>📊 Rychlé srovnání</h2>${renderTable(cs.quickCompare)}</article>` : ""}
      ${diagram ? renderDiagramCard(topic, diagram, "", "📐 Schéma do paměti") : ""}
    `;
  }

  function renderPresentationRef(ref, extraClass = "") {
    if (!ref || !ref.file) return "";
    const isPdf = ref.kind !== "pptx";
    const label = isPdf
      ? `📄 Prezentace · str. ${ref.page}`
      : `📊 PPTX · snímek ${ref.page}`;
    const title = isPdf
      ? `Zdroj: „${ref.file}“ (strana ${ref.page})`
      : `Zdroj: „${ref.file}“ (snímek ${ref.page})`;
    if (window.UMV_STANDALONE || (!isPdf && window.UMV_HIDE_PPTX_LINK)) {
      return `<span class="tag${extraClass ? " " + extraClass : ""}" title="${escapeHtml(title)}">${label}</span>`;
    }
    const base = typeof window.UMV_REF_BASE === "string" ? window.UMV_REF_BASE : "../";
    const href = `${base}${encodeURIComponent(ref.file)}${isPdf && ref.page ? `#page=${ref.page}` : ""}`;
    return `<a class="btn btn-sm ref-btn${extraClass ? " " + extraClass : ""}" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(title)}">${label}</a>`;
  }

  function renderQuestionsTab(topic) {
    const masteredSet = new Set(state.progress.masteredOQ);
    const list = topic.openQuestions;
    const masteredCount = list.filter((q) => masteredSet.has(q.id)).length;
    if (state.oqIndex >= list.length) state.oqIndex = Math.max(0, list.length - 1);

    const modeHeader = `
      <div class="stepper-bar">
        <div class="mode-switch" role="group" aria-label="Režim zobrazení zkouškových otázek">
          <button type="button" class="${state.oqMode === "single" ? "active" : ""}" data-oq-mode="single">🃏 Po jedné</button>
          <button type="button" class="${state.oqMode === "preview" ? "active" : ""}" data-oq-mode="preview">📋 Přehled všech</button>
        </div>
        <div style="display:flex;align-items:center;gap:.65rem;font-size:.88rem;color:var(--text-muted);">
          <span>Zvládnuto: <strong>${masteredCount} / ${list.length}</strong></span>
          ${state.oqMode === "preview" ? `<button type="button" class="btn btn-sm" id="toggleAllOQ" aria-expanded="false">Rozbalit všechny odpovědi</button>` : ""}
        </div>
      </div>`;

    if (state.oqMode === "preview") {
      return `
        ${modeHeader}
        <section id="oqAccordion" aria-label="Přehled všech zkouškových otázek">
          ${list.map((oq, i) => {
            const isMastered = masteredSet.has(oq.id);
            return `
              <details class="oq-item">
                <summary>
                  <span class="diff-pill diff-${escapeHtml(oq.difficulty)}">${escapeHtml(oq.difficulty)}</span>
                  <span style="flex:1;">${i + 1}. ${renderRich(oq.question)}</span>
                  ${isMastered ? '<span style="color:var(--green);font-size:.8rem;flex:none;">✔ Umím</span>' : ""}
                </summary>
                <div class="oq-body">
                  ${oq.hint ? `<div class="hint-box"><strong>💡 Nápověda:</strong> ${renderRich(oq.hint)}</div>` : ""}
                  <div style="margin-bottom:.65rem;">${renderRich(oq.answer)}</div>
                  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;">
                    <div class="tag-row" style="margin:0;">${(oq.keyTerms || []).map((kt) => `<span class="tag">${escapeHtml(kt)}</span>`).join("")}</div>
                    <div style="display:flex;flex-wrap:wrap;gap:.45rem;">
                      ${renderPresentationRef(oq.ref)}
                      <button type="button" class="btn btn-sm" data-oq-jump="${i}">Otevřít po jedné</button>
                      <button type="button" class="btn btn-sm ${isMastered ? "btn-primary" : ""}" data-master-oq="${escapeHtml(oq.id)}">
                        ${isMastered ? "✔ Zvládnuto" : "Označit: Umím"}
                      </button>
                    </div>
                  </div>
                </div>
              </details>`;
          }).join("")}
        </section>`;
    }

    const oq = list[state.oqIndex];
    const isMastered = masteredSet.has(oq.id);
    return `
      ${modeHeader}
      <div class="step-dots" aria-label="Výběr otázky">
        ${list.map((item, i) => {
          const cls = ["step-dot"];
          if (masteredSet.has(item.id)) cls.push("ok");
          if (i === state.oqIndex) cls.push("current");
          return `<button type="button" class="${cls.join(" ")}" data-oq-step="${i}" title="Otázka ${i + 1}">${i + 1}</button>`;
        }).join("")}
      </div>

      <article class="single-oq-card">
        <div class="quiz-q-head">
          <strong>Otázka ${state.oqIndex + 1} / ${list.length}</strong>
          <span class="diff-pill diff-${escapeHtml(oq.difficulty)}">${escapeHtml(oq.difficulty)}</span>
          ${isMastered ? '<span style="color:var(--green);font-weight:700;">✔ Umím</span>' : ""}
          ${renderPresentationRef(oq.ref, "ref-btn-right")}
        </div>
        <p class="single-oq-question">${renderRich(oq.question)}</p>

        <div class="reveal-actions">
          ${oq.hint ? `<button type="button" class="btn btn-sm" id="toggleOQHint">${state.oqShowHint ? "🙈 Skrýt nápovědu" : "💡 Zobrazit nápovědu"}</button>` : ""}
          <button type="button" class="btn btn-primary btn-sm" id="toggleOQAnswer">${state.oqShowAnswer ? "🙈 Skrýt odpověď" : "👁️ Zobrazit vzorovou odpověď"}</button>
          <button type="button" class="btn btn-sm ${isMastered ? "btn-primary" : ""}" data-master-oq="${escapeHtml(oq.id)}">
            ${isMastered ? "✔ Označeno: Umím" : "Označit: Umím"}
          </button>
        </div>

        ${state.oqShowHint && oq.hint ? `<div class="hint-box"><strong>💡 Nápověda:</strong> ${renderRich(oq.hint)}</div>` : ""}

        ${state.oqShowAnswer ? `
          <div class="single-oq-answer">
            ${renderRich(oq.answer)}
            ${(oq.keyTerms && oq.keyTerms.length) ? `<div class="tag-row" style="margin-top:.75rem;">${oq.keyTerms.map((kt) => `<span class="tag">${escapeHtml(kt)}</span>`).join("")}</div>` : ""}
          </div>
        ` : `<p style="margin:.2rem 0 0;font-size:.86rem;color:var(--text-muted);">Zkus si odpověď nejdřív říct v hlavě nebo nahlas, pak ji odkryj pro kontrolu.</p>`}

        <div class="step-nav-footer">
          <button type="button" class="btn" id="oqPrevBtn" ${state.oqIndex === 0 ? "disabled" : ""}>← Předchozí</button>
          <span style="font-size:.82rem;color:var(--text-muted);">${state.oqIndex + 1} z ${list.length}</span>
          <button type="button" class="btn btn-primary" id="oqNextBtn" ${state.oqIndex >= list.length - 1 ? "disabled" : ""}>Další otázka →</button>
        </div>
      </article>
    `;
  }

  function renderQuizQuestionCard(q, idx, mode, answerRecord) {
    const letters = ["A", "B", "C", "D"];
    const answered = Boolean(answerRecord);
    let body = "";

    if (q.type === "mcq") {
      body = `<div class="quiz-options">
        ${q.options.map((opt, oi) => {
          let cls = "quiz-opt";
          if (answered) {
            if (oi === q.correct) cls += " correct";
            else if (answerRecord.userAnswer === oi && oi !== q.correct) cls += " wrong";
          } else if (mode === "exam" && answerRecord?.pending === oi) {
            cls += " selected";
          }
          return `<button type="button" class="${cls}" data-quiz-id="${escapeHtml(q.id)}" data-opt="${oi}" ${answered && mode !== "exam" ? "disabled" : ""}>
            <span class="opt-letter">${letters[oi] || oi + 1}</span>
            <span>${renderRich(opt)}</span>
          </button>`;
        }).join("")}
      </div>`;
    } else if (q.type === "tf") {
      const opts = [{ label: "Pravda", val: true }, { label: "Nepravda", val: false }];
      body = `<div class="quiz-options" style="grid-template-columns:1fr 1fr;">
        ${opts.map((o) => {
          let cls = "quiz-opt";
          if (answered) {
            if (o.val === q.correct) cls += " correct";
            else if (answerRecord.userAnswer === o.val && o.val !== q.correct) cls += " wrong";
          }
          return `<button type="button" class="${cls}" data-quiz-id="${escapeHtml(q.id)}" data-tf="${o.val}" ${answered && mode !== "exam" ? "disabled" : ""}>
            <span class="opt-letter">${o.val ? "✓" : "✕"}</span>
            <span>${o.label}</span>
          </button>`;
        }).join("")}
      </div>`;
    } else if (q.type === "fill") {
      const val = answered ? escapeHtml(answerRecord.userAnswer || "") : "";
      body = `<form class="fill-row" data-fill-form="${escapeHtml(q.id)}">
        <input type="text" class="fill-input" name="ans" placeholder="Napiš odpověď (číslo nebo pojem)…" value="${val}" ${answered && mode !== "exam" ? "disabled" : ""} autocomplete="off">
        ${!answered ? `<button type="submit" class="btn btn-primary btn-sm">Ověřit</button>` : ""}
      </form>`;
    }

    const fb = answered
      ? `<div class="quiz-feedback ${answerRecord.ok ? "ok" : "bad"}">
          <strong>${answerRecord.ok ? "✅ Správně!" : "❌ Chybně."}</strong>
          ${!answerRecord.ok && q.type === "fill" ? ` Správná odpověď: <strong>${escapeHtml(q.displayAnswer)}</strong>.` : ""}
          <div style="margin-top:.25rem;">${renderRich(q.explanation)}</div>
        </div>`
      : "";

    return `
      <article class="quiz-card" data-q-card="${escapeHtml(q.id)}">
        <div class="quiz-q-head">
          <strong>#${idx + 1}</strong>
          <span class="diff-pill diff-${escapeHtml(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
          <span class="tag">${q.type === "mcq" ? "Výběr A–D" : q.type === "tf" ? "Pravda / Nepravda" : "Doplň hodnotu"}</span>
          <span class="tag">${escapeHtml(q.source || "PDF")}</span>
          ${q.topicCode ? `<span class="tag">${escapeHtml(q.topicCode)}</span>` : ""}
          ${renderPresentationRef(q.ref, "ref-btn-right")}
        </div>
        <p class="quiz-q-text">${renderRich(q.question)}</p>
        ${body}
        ${fb}
      </article>`;
  }

  function getFilteredQuiz(topic) {
    return topic.quiz.filter((q) => {
      if (state.quizFilter === "PDF") return (q.source || "PDF") === "PDF";
      if (state.quizFilter === "PPTX") return q.source === "PPTX";
      if (state.quizFilter === "chytak") return q.difficulty === "chytak";
      return true;
    });
  }

  function renderQuizTab(topic) {
    const st = getTopicStats(topic);
    const items = getFilteredQuiz(topic);
    if (!items.length) {
      return `<div class="card"><p style="margin:0;">V tomto filtru nejsou žádné otázky.</p></div>`;
    }
    if (state.quizIndex >= items.length) state.quizIndex = Math.max(0, items.length - 1);
    const q = items[state.quizIndex];
    const rec = state.progress.answered[q.id];
    const doneInFilter = items.filter((it) => Boolean(state.progress.answered[it.id])).length;
    const okInFilter = items.filter((it) => state.progress.answered[it.id]?.ok).length;

    return `
      <div class="quiz-bar">
        <div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;">
          <button type="button" class="btn btn-sm ${state.quizFilter === "all" ? "btn-primary" : ""}" data-qfilter="all">Vše (${topic.quiz.length})</button>
          <button type="button" class="btn btn-sm ${state.quizFilter === "chytak" ? "btn-primary" : ""}" data-qfilter="chytak">🔥 Jen chytáky</button>
          ${topic.pptSupplement ? `<button type="button" class="btn btn-sm ${state.quizFilter === "PPTX" ? "btn-primary" : ""}" data-qfilter="PPTX">🔬 Jen z PPTX</button>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:.65rem;">
          <span style="font-size:.86rem;color:var(--text-muted);">Skóre: <strong>${st.correct} / ${st.total}</strong> (${st.pct} %)</span>
          <button type="button" class="btn btn-sm" id="resetTopicQuiz">↻ Znovu toto téma</button>
        </div>
      </div>

      ${doneInFilter === items.length ? `
        <div class="quiz-complete-banner">
          <div><strong>🎉 Kvíz dokončen!</strong> Správně <strong>${okInFilter} / ${items.length}</strong> (${Math.round((okInFilter / items.length) * 100)} %).</div>
          <button type="button" class="btn btn-sm btn-primary" id="resetTopicQuizDone">↻ Spustit znovu</button>
        </div>
      ` : ""}

      <div class="step-dots" aria-label="Přehled otázek kvízu">
        ${items.map((item, i) => {
          const a = state.progress.answered[item.id];
          const cls = ["step-dot"];
          if (a) cls.push(a.ok ? "ok" : "bad");
          if (i === state.quizIndex) cls.push("current");
          return `<button type="button" class="${cls.join(" ")}" data-quiz-step="${i}" title="Otázka ${i + 1}">${i + 1}</button>`;
        }).join("")}
      </div>

      ${renderQuizQuestionCard(q, state.quizIndex, "topic", rec)}

      <div class="step-nav-footer" style="border-top:none;padding-top:.2rem;margin-top:.2rem;">
        <button type="button" class="btn" id="quizPrevBtn" ${state.quizIndex === 0 ? "disabled" : ""}>← Předchozí</button>
        <span style="font-size:.84rem;color:var(--text-muted);">Otázka ${state.quizIndex + 1} / ${items.length}</span>
        <button type="button" class="btn btn-primary" id="quizNextBtn" ${state.quizIndex >= items.length - 1 ? "disabled" : ""}>Další otázka →</button>
      </div>
    `;
  }

  // Mistakes View (One-by-One)
  function renderMistakesView() {
    const all = getAllQuizItems();
    const map = new Map(all.map((q) => [q.id, q]));
    const list = state.mistakesQueue.map((id) => map.get(id)).filter(Boolean);

    if (!list.length) {
      return `<div class="card" style="text-align:center;padding:2.5rem 1.5rem;">
        <h2>🎉 Žádné uložené chyby k zopakování!</h2>
        <p style="color:var(--text-muted);">Každá otázka, ve které uděláš chybu (v tématu i v ostrém testu), se automaticky přidá sem, dokud ji nezodpovíš správně.</p>
        <button type="button" class="btn btn-primary" id="goExamFromEmpty">🎯 Spustit Ostrý test</button>
      </div>`;
    }

    if (state.mistakesIndex >= list.length) state.mistakesIndex = list.length - 1;
    const q = list[state.mistakesIndex];
    const rec = state.mistakesResults[q.id] || null;
    const cleared = Object.values(state.mistakesResults).filter((r) => r.ok).length;

    return `
      <section class="topic-header">
        <div class="topic-kicker"><span>🔁 Automatické opakování chyb</span><span>•</span><span>Opraveno v této sadě: ${cleared} / ${list.length}</span></div>
        <h1>Chybné otázky k zopakování (${list.length})</h1>
        <p class="topic-overview">Jakmile otázku zodpovíš správně, automaticky zmizí ze seznamu chyb.</p>
      </section>

      <div class="step-dots" aria-label="Přehled chybných otázek">
        ${list.map((item, i) => {
          const r = state.mistakesResults[item.id];
          const cls = ["step-dot"];
          if (r) cls.push(r.ok ? "ok" : "bad");
          if (i === state.mistakesIndex) cls.push("current");
          return `<button type="button" class="${cls.join(" ")}" data-mistake-step="${i}">${i + 1}</button>`;
        }).join("")}
      </div>

      ${renderQuizQuestionCard(q, state.mistakesIndex, "mistakes", rec)}

      <div class="step-nav-footer" style="border-top:none;padding-top:.2rem;margin-top:.2rem;">
        <button type="button" class="btn" id="mistakePrevBtn" ${state.mistakesIndex === 0 ? "disabled" : ""}>← Předchozí</button>
        <span style="font-size:.84rem;color:var(--text-muted);">Chyba ${state.mistakesIndex + 1} / ${list.length}</span>
        ${state.mistakesIndex < list.length - 1
          ? `<button type="button" class="btn btn-primary" id="mistakeNextBtn">Další chyba →</button>`
          : `<button type="button" class="btn btn-primary" id="mistakeFinishBtn">Dokončit opakování (${state.progress.mistakes.length} zbývá)</button>`}
      </div>
    `;
  }

  // Exam Simulator View
  let examTimerHandle = null;
  function stopExamTimer() {
    if (examTimerHandle) {
      clearInterval(examTimerHandle);
      examTimerHandle = null;
    }
  }

  function renderExamView() {
    if (!state.exam) {
      return `
        <section class="topic-header">
          <div class="topic-kicker"><span>🎯 Simulace ostrého zápočtového / zkouškového testu</span></div>
          <h1>Nastavení ostrého testu</h1>
          <p class="topic-overview">Namíchej si náhodný test napříč zvolenými tématy. Odpovědi se vyhodnotí až po odevzdání testu a chyby se uloží k zopakování.</p>
        </section>
        <form class="card" id="examSetupForm">
          <h2>1. Vyber témata do testu</h2>
          <div style="margin-bottom:.5rem;display:flex;gap:.5rem;">
            <button type="button" class="btn btn-sm" id="examCheckAll">Vybrat vše</button>
            <button type="button" class="btn btn-sm" id="examCheckNone">Zrušit výběr</button>
          </div>
          <div class="exam-topic-checks">
            ${TOPICS.filter((t) => !t.excludeFromExam).map((t) => `
              <label class="check-chip">
                <input type="checkbox" name="topics" value="${escapeHtml(t.id)}" checked>
                <span><strong>${escapeHtml(t.code)}</strong> – ${escapeHtml(t.shortTitle)}</span>
              </label>`).join("")}
          </div>
          <p style="font-size:.82rem;color:var(--text-muted);margin:.25rem 0 1rem;">Poznámka: Průřezový balíček „00 – Obecné základy“ je ze simulátoru ostrého testu záměrně vyňat, aby se otázky nemíchaly s okruhy 1–12.</p>
          <h2>2. Parametry testu</h2>
          <div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center;margin-bottom:1.1rem;">
            <label>Počet otázek:
              <select name="count" class="fill-input" style="min-width:110px;width:auto;margin-left:.35rem;">
                <option value="15">15 otázek</option>
                <option value="25" selected>25 otázek</option>
                <option value="40">40 otázek</option>
                <option value="60">60 otázek</option>
              </select>
            </label>
            <label>Časový limit:
              <select name="minutes" class="fill-input" style="min-width:130px;width:auto;margin-left:.35rem;">
                <option value="0">Bez limitu</option>
                <option value="15">15 minut</option>
                <option value="25" selected>25 minut</option>
                <option value="45">45 minut</option>
              </select>
            </label>
          </div>
          <button type="submit" class="btn btn-primary">🚀 Spustit ostrý test</button>
        </form>
      `;
    }

    const ex = state.exam;
    if (ex.submitted) {
      const pct = Math.round((ex.score / ex.questions.length) * 100);
      const passed = pct >= 60;
      return `
        <section class="topic-header">
          <div class="topic-kicker"><span>📊 Výsledek ostrého testu</span></div>
          <h1>${passed ? "✅ Úspěšně splněno!" : "⚠️ Je potřeba zopakovat"} — ${ex.score} / ${ex.questions.length} (${pct} %)</h1>
          <p class="topic-overview">Hranice zápočtu: 60 %. Všechny chybně zodpovězené otázky byly přidány do sekce <strong>Chyby</strong>.</p>
          <div style="margin-top:.85rem;display:flex;gap:.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="newExamBtn">🎯 Nový test</button>
            <button type="button" class="btn" id="examGoMistakes">🔁 Procvičit chyby (${state.progress.mistakes.length})</button>
          </div>
        </section>
        ${ex.questions.map((q, i) => renderQuizQuestionCard(q, i, "exam-review", ex.results[q.id])).join("")}
      `;
    }

    const answeredNow = Object.keys(ex.draft).length;
    if (ex.currentIndex >= ex.questions.length) ex.currentIndex = ex.questions.length - 1;
    const curQ = ex.questions[ex.currentIndex];
    return `
      <div class="card" style="position:sticky;top:calc(var(--header-h) + 8px);z-index:20;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem;padding:.85rem 1.15rem;">
        <div>
          <strong>Ostrý test</strong> · Otázka <strong>${ex.currentIndex + 1} / ${ex.questions.length}</strong> · Zodpovězeno: <strong id="examAnsweredCount">${answeredNow}</strong> / ${ex.questions.length}
        </div>
        <div style="display:flex;align-items:center;gap:.65rem;">
          ${ex.secondsLeft !== null ? `<span class="timer-pill" id="examTimer">${formatTime(ex.secondsLeft)}</span>` : ""}
          <button type="button" class="btn btn-primary btn-sm" id="submitExamBtn">Odevzdat a vyhodnotit</button>
          <button type="button" class="btn btn-ghost btn-sm" id="cancelExamBtn">Zrušit</button>
        </div>
      </div>

      <div class="step-dots" aria-label="Navigace otázkami ostrého testu">
        ${ex.questions.map((q, i) => {
          const cls = ["step-dot"];
          if (ex.draft[q.id] !== undefined) cls.push("draft");
          if (i === ex.currentIndex) cls.push("current");
          return `<button type="button" class="${cls.join(" ")}" data-exam-step="${i}">${i + 1}</button>`;
        }).join("")}
      </div>

      ${renderExamQuestionCard(curQ, ex.currentIndex, ex.draft[curQ.id])}

      <div class="step-nav-footer" style="border-top:none;padding-top:.2rem;margin-top:.2rem;">
        <button type="button" class="btn" id="examPrevBtn" ${ex.currentIndex === 0 ? "disabled" : ""}>← Předchozí</button>
        <span style="font-size:.84rem;color:var(--text-muted);">${ex.currentIndex + 1} / ${ex.questions.length}</span>
        ${ex.currentIndex < ex.questions.length - 1
          ? `<button type="button" class="btn btn-primary" id="examNextBtn">Další otázka →</button>`
          : `<button type="button" class="btn btn-primary" id="submitExamBtnBottom">✅ Odevzdat a vyhodnotit test</button>`}
      </div>
    `;
  }

  function renderExamQuestionCard(q, idx, draftVal) {
    const letters = ["A", "B", "C", "D"];
    let body = "";
    if (q.type === "mcq") {
      body = `<div class="quiz-options">
        ${q.options.map((opt, oi) => `
          <button type="button" class="quiz-opt ${draftVal === oi ? "selected" : ""}" data-exam-q="${escapeHtml(q.id)}" data-exam-opt="${oi}">
            <span class="opt-letter">${letters[oi]}</span><span>${renderRich(opt)}</span>
          </button>`).join("")}
      </div>`;
    } else if (q.type === "tf") {
      body = `<div class="quiz-options" style="grid-template-columns:1fr 1fr;">
        <button type="button" class="quiz-opt ${draftVal === true ? "selected" : ""}" data-exam-q="${escapeHtml(q.id)}" data-exam-tf="true"><span class="opt-letter">✓</span><span>Pravda</span></button>
        <button type="button" class="quiz-opt ${draftVal === false ? "selected" : ""}" data-exam-q="${escapeHtml(q.id)}" data-exam-tf="false"><span class="opt-letter">✕</span><span>Nepravda</span></button>
      </div>`;
    } else if (q.type === "fill") {
      body = `<input type="text" class="fill-input" data-exam-fill="${escapeHtml(q.id)}" value="${escapeHtml(draftVal || "")}" placeholder="Napiš odpověď…" autocomplete="off">`;
    }
    return `
      <article class="quiz-card">
        <div class="quiz-q-head">
          <strong>#${idx + 1}</strong>
          <span class="tag">${escapeHtml(q.topicCode)}</span>
          <span class="diff-pill diff-${escapeHtml(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
        </div>
        <p class="quiz-q-text">${renderRich(q.question)}</p>
        ${body}
      </article>`;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function checkQuizAnswer(q, userVal) {
    if (q.type === "mcq") return Number(userVal) === q.correct;
    if (q.type === "tf") return Boolean(userVal) === Boolean(q.correct);
    if (q.type === "fill") {
      const norm = normalizeAnswer(userVal);
      if (!norm) return false;
      return (q.acceptedAnswers || []).some((acc) => {
        const na = normalizeAnswer(acc);
        return norm === na || (na.length >= 4 && norm.includes(na));
      });
    }
    return false;
  }

  function recordAnswer(q, userVal) {
    const ok = checkQuizAnswer(q, userVal);
    state.progress.answered[q.id] = { ok, userAnswer: userVal };
    const idx = state.progress.mistakes.indexOf(q.id);
    if (!ok && idx === -1) state.progress.mistakes.push(q.id);
    if (ok && idx !== -1) state.progress.mistakes.splice(idx, 1);
    saveProgress();
    return { ok, userAnswer: userVal };
  }

  function submitExam() {
    if (!state.exam || state.exam.submitted) return;
    stopExamTimer();
    const ex = state.exam;
    let score = 0;
    const results = {};
    for (const q of ex.questions) {
      const userVal = ex.draft[q.id];
      const ok = userVal !== undefined && checkQuizAnswer(q, userVal);
      if (ok) score++;
      results[q.id] = { ok, userAnswer: userVal };
      recordAnswer(q, userVal);
    }
    ex.score = score;
    ex.results = results;
    ex.submitted = true;
    const pct = Math.round((score / ex.questions.length) * 100);
    state.progress.examHistory.push({
      score,
      total: ex.questions.length,
      pct,
      date: new Date().toLocaleDateString("cs-CZ")
    });
    saveProgress();
    renderMain();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Global Search
  function renderSearchView(query) {
    const q = normalizeAnswer(query);
    if (q.length < 2) {
      return `<div class="card"><p style="margin:0;color:var(--text-muted);">Zadej alespoň 2 znaky pro hledání napříč shrnutími, taháky, vzorci i otázkami.</p></div>`;
    }
    const hits = [];
    for (const t of TOPICS) {
      const addHit = (tab, kind, snippet) => {
        if (normalizeAnswer(snippet).includes(q)) {
          hits.push({ topicId: t.id, topicCode: t.code, topicTitle: t.shortTitle, tab, kind, snippet });
        }
      };
      for (const s of t.summary.sections) {
        addHit("summary", `Shrnutí · ${s.heading}`, `${s.heading}: ${(s.bullets || []).join(" ")}`);
      }
      if (t.summary.pptSection) {
        addHit("summary", "Doplněk PPTX", `${t.summary.pptSection.title}: ${(t.summary.pptSection.bullets || []).join(" ")}`);
      }
      for (const kn of t.cheatSheet.keyNumbers || []) {
        addHit("cheat", "Klíčová hodnota", `${kn.label}: ${kn.value} (${kn.note || ""})`);
      }
      for (const fm of t.cheatSheet.formulas || []) {
        addHit("cheat", "Vzorec", `${fm.name}: ${fm.formula} [${fm.units || ""}] — ${fm.note || ""}`);
      }
      for (const oq of t.openQuestions) {
        addHit("questions", "Zkoušková otázka", `${oq.question} — ${oq.answer}`);
      }
      for (const qz of t.quiz) {
        addHit("quiz", "Kvíz", `${qz.question} — ${qz.explanation}`);
      }
    }

    const limited = hits.slice(0, 45);
    return `
      <section class="topic-header">
        <div class="topic-kicker"><span>🔍 Výsledky hledání</span></div>
        <h1>Hledaný výraz: „${escapeHtml(query)}“ (${hits.length} shod)</h1>
      </section>
      ${limited.length ? limited.map((h) => `
        <div class="search-result-item" data-jump-topic="${escapeHtml(h.topicId)}" data-jump-tab="${escapeHtml(h.tab)}">
          <div style="font-size:.78rem;color:var(--text-muted);margin-bottom:.2rem;">
            <strong>${escapeHtml(h.topicCode)}</strong> · ${escapeHtml(h.topicTitle)} · <span class="tag">${escapeHtml(h.kind)}</span>
          </div>
          <div style="font-size:.9rem;">${escapeHtml(stripToPlain(h.snippet).slice(0, 230))}${stripToPlain(h.snippet).length > 230 ? "…" : ""}</div>
        </div>`).join("") : `<div class="card"><p style="margin:0;">Nenalezena žádná shoda. Zkus zkrátit slovo (např. „martenz“, „brinell“, „727“).</p></div>`}
    `;
  }

  // Main render + event wiring
  function scrollCurrentStepDotIntoView() {
    requestAnimationFrame(() => {
      const cur = document.querySelector(".step-dots .step-dot.current");
      if (cur && cur.parentElement && cur.parentElement.scrollWidth > cur.parentElement.clientWidth) {
        cur.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      }
    });
  }

  function renderMain() {
    const main = document.getElementById("mainView");
    if (state.view === "dashboard") {
      main.innerHTML = renderDashboard();
    } else if (state.view === "topic") {
      const t = TOPICS.find((x) => x.id === state.topicId) || TOPICS[0];
      if (t) main.innerHTML = renderTopicView(t);
    } else if (state.view === "exam") {
      main.innerHTML = renderExamView();
    } else if (state.view === "mistakes") {
      main.innerHTML = renderMistakesView();
    } else if (state.view === "search") {
      main.innerHTML = renderSearchView(state.searchQuery);
    }
    scrollCurrentStepDotIntoView();
  }

  function activateTab(tabId) {
    state.tab = tabId;
    const tabs = document.querySelectorAll('.tablist [role="tab"]');
    tabs.forEach((btn) => {
      const sel = btn.dataset.tab === tabId;
      btn.setAttribute("aria-selected", sel ? "true" : "false");
      btn.tabIndex = sel ? 0 : -1;
    });
    ["summary", "cheat", "questions", "quiz"].forEach((id) => {
      const panel = document.getElementById(`panel-${id}`);
      if (panel) panel.hidden = id === tabId ? false : "until-found";
    });
  }

  function wireEvents() {
    document.getElementById("homeBtn").addEventListener("click", () => navigateTo("dashboard"));
    document.getElementById("navDashboard").addEventListener("click", () => navigateTo("dashboard"));
    document.getElementById("examModeBtn").addEventListener("click", () => navigateTo("exam"));
    document.getElementById("mistakesModeBtn").addEventListener("click", () => navigateTo("mistakes"));
    document.getElementById("menuToggle").addEventListener("click", () => {
      const isOpen = document.getElementById("sidebar").classList.contains("open");
      if (isOpen) closeMobileSidebar();
      else openMobileSidebar();
    });
    document.getElementById("sidebarClose")?.addEventListener("click", closeMobileSidebar);
    document.getElementById("drawerBackdrop")?.addEventListener("click", closeMobileSidebar);

    // Swipe-left to close drawer
    const sidebarEl = document.getElementById("sidebar");
    let drawerTouchX = 0;
    let drawerTouchY = 0;
    sidebarEl.addEventListener("touchstart", (e) => {
      if (!sidebarEl.classList.contains("open")) return;
      drawerTouchX = e.touches[0].clientX;
      drawerTouchY = e.touches[0].clientY;
    }, { passive: true });
    sidebarEl.addEventListener("touchend", (e) => {
      if (!sidebarEl.classList.contains("open")) return;
      const dx = e.changedTouches[0].clientX - drawerTouchX;
      const dy = Math.abs(e.changedTouches[0].clientY - drawerTouchY);
      if (dx < -60 && Math.abs(dx) > dy * 1.5) closeMobileSidebar();
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebarEl.classList.contains("open")) {
        closeMobileSidebar();
      }
    });

    // Mobile bottom navigation
    document.getElementById("bottomNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-bnav]");
      if (!btn) return;
      const key = btn.dataset.bnav;
      if (key === "topics") {
        if (sidebarEl.classList.contains("open")) closeMobileSidebar();
        else openMobileSidebar();
      } else if (key === "dashboard" || key === "exam" || key === "mistakes") {
        navigateTo(key);
      }
    });

    // Diagram fullscreen dialog
    const diagramDialog = document.getElementById("diagramDialog");
    document.getElementById("diagramDialogClose")?.addEventListener("click", () => diagramDialog?.close());
    diagramDialog?.addEventListener("click", (e) => {
      if (e.target === diagramDialog) diagramDialog.close();
    });

    // Mobile expandable search toggle + clear button
    const topbar = document.getElementById("topbar");
    const searchInput = document.getElementById("globalSearch");
    const searchClear = document.getElementById("searchClear");
    const mobileSearchBtn = document.getElementById("mobileSearchToggle");
    mobileSearchBtn?.addEventListener("click", () => {
      const open = topbar.classList.toggle("search-open");
      mobileSearchBtn.setAttribute("aria-expanded", String(open));
      if (open) searchInput.focus();
    });
    searchClear?.addEventListener("click", () => {
      searchInput.value = "";
      searchClear.hidden = true;
      state.searchQuery = "";
      if (state.view === "search") navigateTo("dashboard");
      searchInput.focus();
    });

    document.getElementById("topicNav").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-topic-id]");
      if (btn) {
        state.quizFilter = "all";
        navigateTo("topic", { topicId: btn.dataset.topicId, tab: state.view === "topic" ? state.tab : "summary" });
      }
    });

    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      if (searchClear) searchClear.hidden = state.searchQuery.length === 0;
      if (state.searchQuery.trim().length > 0) {
        state.view = "search";
        renderSidebar();
        renderMain();
        updateBottomNav();
      } else if (state.view === "search") {
        navigateTo("dashboard");
      }
    });

    // Find-in-page hidden="until-found" sync
    document.addEventListener("beforematch", (e) => {
      const panel = e.target.closest('[role="tabpanel"]');
      if (panel && panel.id.startsWith("panel-")) {
        activateTab(panel.id.replace("panel-", ""));
      }
    });

    // Delegated main clicks
    const main = document.getElementById("mainView");
    main.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-open-topic]");
      if (tile) {
        state.quizFilter = "all";
        return navigateTo("topic", { topicId: tile.dataset.openTopic, tab: "summary" });
      }

      const jump = e.target.closest("[data-jump-topic]");
      if (jump) {
        searchInput.value = "";
        return navigateTo("topic", { topicId: jump.dataset.jumpTopic, tab: jump.dataset.jumpTab });
      }

      if (e.target.id === "dashStartExam" || e.target.id === "goExamFromEmpty") return navigateTo("exam");
      if (e.target.id === "dashMistakes" || e.target.id === "examGoMistakes") return navigateTo("mistakes");
      if (e.target.id === "resetProgressBtn") {
        if (confirm("Opravdu vynulovat veškerý uložený pokrok a historii testů?")) {
          state.progress = { answered: {}, mistakes: [], masteredOQ: [], examHistory: [] };
          saveProgress();
          renderMain();
        }
        return;
      }

      // Tabs
      const tabBtn = e.target.closest('[role="tab"]');
      if (tabBtn) return activateTab(tabBtn.dataset.tab);

      // Diagram zoom modal
      const zoomBtn = e.target.closest("[data-zoom-diagram]");
      if (zoomBtn) {
        const d = DIAGRAMS[zoomBtn.dataset.zoomDiagram];
        const dlg = document.getElementById("diagramDialog");
        if (d && dlg && typeof dlg.showModal === "function") {
          document.getElementById("diagramDialogTitle").textContent = d.title || "Schéma";
          document.getElementById("diagramDialogBody").innerHTML = d.svg;
          const cap = document.getElementById("diagramDialogCaption");
          cap.textContent = d.caption || "";
          cap.hidden = !d.caption;
          dlg.showModal();
        }
        return;
      }

      // Jump-to-section mini-TOC
      const scrollChip = e.target.closest("[data-scroll-to]");
      if (scrollChip) {
        const targetEl = document.getElementById(scrollChip.dataset.scrollTo);
        if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // Font size toggle
      const fBtn = e.target.closest("button[data-font-size]");
      if (fBtn) {
        applyFontSize(fBtn.dataset.fontSize);
        document.querySelectorAll("button[data-font-size]").forEach((b) => {
          b.classList.toggle("active", b.dataset.fontSize === state.fontSize);
        });
        return;
      }

      // Open Questions one-by-one vs preview controls
      const oqModeBtn = e.target.closest("[data-oq-mode]");
      if (oqModeBtn) {
        state.oqMode = oqModeBtn.dataset.oqMode;
        renderMain();
        return;
      }
      const oqStep = e.target.closest("[data-oq-step]");
      if (oqStep) {
        state.oqIndex = Number(oqStep.dataset.oqStep);
        state.oqShowHint = false;
        state.oqShowAnswer = false;
        renderMain();
        return;
      }
      const oqJump = e.target.closest("[data-oq-jump]");
      if (oqJump) {
        state.oqMode = "single";
        state.oqIndex = Number(oqJump.dataset.oqJump);
        state.oqShowHint = false;
        state.oqShowAnswer = false;
        renderMain();
        return;
      }
      if (e.target.id === "toggleOQHint") {
        state.oqShowHint = !state.oqShowHint;
        renderMain();
        return;
      }
      if (e.target.id === "toggleOQAnswer") {
        state.oqShowAnswer = !state.oqShowAnswer;
        renderMain();
        return;
      }
      if (e.target.id === "oqPrevBtn" && state.oqIndex > 0) {
        state.oqIndex--;
        state.oqShowHint = false;
        state.oqShowAnswer = false;
        renderMain();
        return;
      }
      if (e.target.id === "oqNextBtn") {
        const topic = TOPICS.find((x) => x.id === state.topicId);
        if (topic && state.oqIndex < topic.openQuestions.length - 1) {
          state.oqIndex++;
          state.oqShowHint = false;
          state.oqShowAnswer = false;
          renderMain();
        }
        return;
      }

      // Expand/Collapse all Open Questions (preview mode)
      if (e.target.id === "toggleAllOQ") {
        const expand = e.target.getAttribute("aria-expanded") !== "true";
        document.querySelectorAll("#oqAccordion > details").forEach((d) => { d.open = expand; });
        e.target.setAttribute("aria-expanded", String(expand));
        e.target.textContent = expand ? "Sbalit všechny odpovědi" : "Rozbalit všechny odpovědi";
        return;
      }

      // Mark open question mastered
      const mBtn = e.target.closest("[data-master-oq]");
      if (mBtn) {
        const id = mBtn.dataset.masterOq;
        const idx = state.progress.masteredOQ.indexOf(id);
        if (idx === -1) state.progress.masteredOQ.push(id);
        else state.progress.masteredOQ.splice(idx, 1);
        saveProgress();
        renderMain();
        return;
      }

      // Quiz filters & step navigation
      const qf = e.target.closest("[data-qfilter]");
      if (qf) {
        state.quizFilter = qf.dataset.qfilter;
        state.quizIndex = 0;
        renderMain();
        return;
      }
      const qStep = e.target.closest("[data-quiz-step]");
      if (qStep) {
        state.quizIndex = Number(qStep.dataset.quizStep);
        renderMain();
        return;
      }
      if (e.target.id === "quizPrevBtn" && state.quizIndex > 0) {
        state.quizIndex--;
        renderMain();
        return;
      }
      if (e.target.id === "quizNextBtn") {
        const topic = TOPICS.find((x) => x.id === state.topicId);
        if (topic && state.quizIndex < getFilteredQuiz(topic).length - 1) {
          state.quizIndex++;
          renderMain();
        }
        return;
      }

      if (e.target.id === "resetTopicQuiz" || e.target.id === "resetTopicQuizDone") {
        const topic = TOPICS.find((x) => x.id === state.topicId);
        if (topic) {
          topic.quiz.forEach((q) => delete state.progress.answered[q.id]);
          state.quizIndex = 0;
          saveProgress();
          renderMain();
        }
        return;
      }

      // Mistakes step navigation
      const mStep = e.target.closest("[data-mistake-step]");
      if (mStep) {
        state.mistakesIndex = Number(mStep.dataset.mistakeStep);
        renderMain();
        return;
      }
      if (e.target.id === "mistakePrevBtn" && state.mistakesIndex > 0) {
        state.mistakesIndex--;
        renderMain();
        return;
      }
      if (e.target.id === "mistakeNextBtn" && state.mistakesIndex < state.mistakesQueue.length - 1) {
        state.mistakesIndex++;
        renderMain();
        return;
      }
      if (e.target.id === "mistakeFinishBtn") {
        navigateTo("mistakes");
        return;
      }

      // Practice / Mistakes MCQ & TF answers
      const qOpt = e.target.closest("[data-quiz-id]");
      if (qOpt) {
        const qId = qOpt.dataset.quizId;
        const q = getAllQuizItems().find((x) => x.id === qId);
        if (!q) return;
        const val = qOpt.dataset.opt !== undefined ? Number(qOpt.dataset.opt) : qOpt.dataset.tf === "true";
        const rec = recordAnswer(q, val);
        if (state.view === "mistakes") {
          state.mistakesResults[q.id] = rec;
        }
        renderMain();
        return;
      }

      // Exam controls & step navigation
      if (e.target.id === "examCheckAll") {
        document.querySelectorAll('#examSetupForm input[name="topics"]').forEach((c) => { c.checked = true; });
        return;
      }
      if (e.target.id === "examCheckNone") {
        document.querySelectorAll('#examSetupForm input[name="topics"]').forEach((c) => { c.checked = false; });
        return;
      }
      const exStep = e.target.closest("[data-exam-step]");
      if (exStep && state.exam && !state.exam.submitted) {
        state.exam.currentIndex = Number(exStep.dataset.examStep);
        renderMain();
        return;
      }
      if (e.target.id === "examPrevBtn" && state.exam && state.exam.currentIndex > 0) {
        state.exam.currentIndex--;
        renderMain();
        return;
      }
      if (e.target.id === "examNextBtn" && state.exam && state.exam.currentIndex < state.exam.questions.length - 1) {
        state.exam.currentIndex++;
        renderMain();
        return;
      }
      if (e.target.id === "submitExamBtn" || e.target.id === "submitExamBtnBottom") return submitExam();
      if (e.target.id === "cancelExamBtn" || e.target.id === "newExamBtn") {
        stopExamTimer();
        state.exam = null;
        renderMain();
        return;
      }

      const exBtn = e.target.closest("[data-exam-q]");
      if (exBtn && state.exam && !state.exam.submitted) {
        const qId = exBtn.dataset.examQ;
        const val = exBtn.dataset.examOpt !== undefined ? Number(exBtn.dataset.examOpt) : exBtn.dataset.examTf === "true";
        state.exam.draft[qId] = val;
        renderMain();
      }
    });

    // Keyboard arrow navigation for tabs
    main.addEventListener("keydown", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab) return;
      const tabs = Array.from(tab.parentElement.querySelectorAll('[role="tab"]'));
      const i = tabs.indexOf(tab);
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
        activateTab(next.dataset.tab);
      }
    });

    // Forms (Fill-in quiz + Exam Setup)
    main.addEventListener("submit", (e) => {
      const fillForm = e.target.closest("[data-fill-form]");
      if (fillForm) {
        e.preventDefault();
        const qId = fillForm.dataset.fillForm;
        const q = getAllQuizItems().find((x) => x.id === qId);
        const val = fillForm.elements.ans.value;
        if (!q || !val.trim()) return;
        const rec = recordAnswer(q, val);
        if (state.view === "mistakes") {
          state.mistakesResults[q.id] = rec;
        }
        renderMain();
        return;
      }

      if (e.target.id === "examSetupForm") {
        e.preventDefault();
        const fd = new FormData(e.target);
        const selectedTopics = new Set(fd.getAll("topics"));
        if (!selectedTopics.size) {
          alert("Vyber alespoň jedno téma.");
          return;
        }
        const count = Number(fd.get("count") || 25);
        const mins = Number(fd.get("minutes") || 0);
        const pool = getAllQuizItems().filter((q) => selectedTopics.has(q.topicId));
        // Fisher-Yates shuffle
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        state.exam = {
          questions: pool.slice(0, Math.min(count, pool.length)),
          draft: {},
          currentIndex: 0,
          submitted: false,
          score: 0,
          results: {},
          secondsLeft: mins > 0 ? mins * 60 : null
        };
        stopExamTimer();
        if (state.exam.secondsLeft !== null) {
          examTimerHandle = setInterval(() => {
            if (!state.exam || state.exam.submitted) return stopExamTimer();
            state.exam.secondsLeft--;
            const el = document.getElementById("examTimer");
            if (el) el.textContent = formatTime(Math.max(0, state.exam.secondsLeft));
            if (state.exam.secondsLeft <= 0) submitExam();
          }, 1000);
        }
        renderMain();
      }
    });

    main.addEventListener("input", (e) => {
      if (e.target.matches("[data-exam-fill]") && state.exam && !state.exam.submitted) {
        const qId = e.target.dataset.examFill;
        if (e.target.value.trim()) state.exam.draft[qId] = e.target.value;
        else delete state.exam.draft[qId];
        const cnt = document.getElementById("examAnsweredCount");
        if (cnt) cnt.textContent = String(Object.keys(state.exam.draft).length);
      }
    });

    // Swipe left/right on question cards for thumb navigation
    let cardTouchX = 0;
    let cardTouchY = 0;
    let cardSwipeActive = false;
    main.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      if (e.target.closest(".table-wrapper, .formula-expr, .diagram-scroll, .step-dots, .toc-links, .tablist, input, textarea, select")) {
        cardSwipeActive = false;
        return;
      }
      if (!e.target.closest(".single-oq-card, .quiz-card")) {
        cardSwipeActive = false;
        return;
      }
      cardSwipeActive = true;
      cardTouchX = e.touches[0].clientX;
      cardTouchY = e.touches[0].clientY;
    }, { passive: true });
    main.addEventListener("touchend", (e) => {
      if (!cardSwipeActive) return;
      cardSwipeActive = false;
      const dx = e.changedTouches[0].clientX - cardTouchX;
      const dy = Math.abs(e.changedTouches[0].clientY - cardTouchY);
      if (Math.abs(dx) < 65 || Math.abs(dx) < dy * 1.8) return;
      const dir = dx < 0 ? 1 : -1;
      if (state.view === "topic" && state.tab === "questions" && state.oqMode === "single") {
        document.getElementById(dir > 0 ? "oqNextBtn" : "oqPrevBtn")?.click();
      } else if (state.view === "topic" && state.tab === "quiz") {
        document.getElementById(dir > 0 ? "quizNextBtn" : "quizPrevBtn")?.click();
      } else if (state.view === "mistakes") {
        document.getElementById(dir > 0 ? "mistakeNextBtn" : "mistakePrevBtn")?.click();
      } else if (state.view === "exam" && state.exam && !state.exam.submitted) {
        document.getElementById(dir > 0 ? "examNextBtn" : "examPrevBtn")?.click();
      }
    }, { passive: true });
  }

  // Interactive floating tooltip for abbreviations (hover + click/tap + keyboard)
  function initAbbrTooltips() {
    let tip = document.getElementById("abbrTooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "abbrTooltip";
      tip.className = "abbr-tooltip";
      tip.setAttribute("role", "tooltip");
      tip.hidden = true;
      document.body.appendChild(tip);
    }

    let activeEl = null;
    let pinned = false;

    function positionTooltip(target) {
      const rect = target.getBoundingClientRect();
      tip.hidden = false;
      tip.style.left = "0px";
      tip.style.top = "0px";
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      const margin = 10;
      let left = rect.left + rect.width / 2 - tw / 2;
      left = Math.max(margin, Math.min(left, window.innerWidth - tw - margin));
      let top = rect.top - th - 8;
      if (top < margin) {
        top = rect.bottom + 8;
      }
      if (top + th > window.innerHeight - margin) {
        top = Math.max(margin, window.innerHeight - th - margin);
      }
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    }

    function showTooltip(el, isPinned) {
      const key = el.dataset.abbr;
      const desc = ABBR_DICT[key];
      if (!desc) return;
      if (activeEl && activeEl !== el) activeEl.classList.remove("abbr-active");
      activeEl = el;
      pinned = isPinned;
      el.classList.add("abbr-active");
      tip.innerHTML = `<span class="abbr-tooltip-key">${escapeHtml(key)}</span><span class="abbr-tooltip-desc">${escapeHtml(desc)}</span>`;
      positionTooltip(el);
    }

    function hideTooltip() {
      if (activeEl) activeEl.classList.remove("abbr-active");
      activeEl = null;
      pinned = false;
      tip.hidden = true;
    }

    // Hover (desktop mouse / pen)
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const el = e.target.closest(".abbr-tip");
      if (!el || pinned) return;
      showTooltip(el, false);
    });

    document.addEventListener("pointerout", (e) => {
      if (e.pointerType === "touch" || pinned) return;
      const el = e.target.closest(".abbr-tip");
      if (!el) return;
      if (!e.relatedTarget || !el.contains(e.relatedTarget)) {
        hideTooltip();
      }
    });

    // Click / tap (toggle pinned tooltip without triggering parent button/summary)
    document.addEventListener("click", (e) => {
      const el = e.target.closest(".abbr-tip");
      if (el) {
        e.preventDefault();
        e.stopPropagation();
        if (pinned && activeEl === el) hideTooltip();
        else showTooltip(el, true);
        return;
      }
      if (!e.target.closest("#abbrTooltip") && !tip.hidden) {
        hideTooltip();
      }
    }, true);

    // Keyboard accessibility
    document.addEventListener("focusin", (e) => {
      const el = e.target.closest(".abbr-tip");
      if (el) showTooltip(el, false);
    });
    document.addEventListener("focusout", (e) => {
      if (!pinned && e.target.closest(".abbr-tip")) hideTooltip();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !tip.hidden) hideTooltip();
      if ((e.key === "Enter" || e.key === " ") && e.target.closest(".abbr-tip")) {
        e.preventDefault();
        const el = e.target.closest(".abbr-tip");
        if (pinned && activeEl === el) hideTooltip();
        else showTooltip(el, true);
      }
    });
    window.addEventListener("scroll", () => { if (!tip.hidden) hideTooltip(); }, { passive: true });
    window.addEventListener("resize", () => { if (activeEl && !tip.hidden) positionTooltip(activeEl); }, { passive: true });
  }

  // Boot
  applyFontSize(state.fontSize);
  initTheme();
  initAbbrTooltips();
  updateMistakesBadge();
  renderSidebar();
  wireEvents();
  renderMain();
  updateBottomNav();
})();

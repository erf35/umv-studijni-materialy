/* Clean, theme-aware inline SVG engineering diagrams for ÚMV 1–14 */
window.UMV_DIAGRAMS = {
  materials_overview: {
    title: "Mapa konstrukčních materiálů a jejich atomových vazeb",
    caption: "Přehled čtyř hlavních skupin technických materiálů (kovy, keramika a sklo, polymery, kompozity) včetně dominantních vazeb a typických vlastností.",
    svg: `<svg viewBox="0 0 760 250" role="img" aria-label="Mapa konstrukčních materiálů a atomových vazeb" class="umv-svg">
      <!-- Root node -->
      <rect x="230" y="10" width="300" height="36" rx="10" class="svg-card"/>
      <text x="380" y="33" text-anchor="middle" class="svg-title">KONSTRUKČNÍ MATERIÁLY (ÚMV)</text>
      <!-- Connectors -->
      <path d="M380 46 V64 M100 64 H660 M100 64 V80 M286 64 V80 M474 64 V80 M660 64 V80" fill="none" class="svg-edge"/>
      <!-- 1. Kovy -->
      <g transform="translate(14,80)">
        <rect x="0" y="0" width="172" height="156" rx="12" class="svg-card"/>
        <text x="86" y="24" text-anchor="middle" class="svg-title">1. Kovy a slitiny</text>
        <text x="86" y="44" text-anchor="middle" class="svg-meta">Kovová vazba (e⁻ plyn)</text>
        <text x="86" y="68" text-anchor="middle" class="svg-sub">• Železné: oceli, litiny</text>
        <text x="86" y="86" text-anchor="middle" class="svg-sub">• Neželezné: Al, Cu, Ti, Mg</text>
        <text x="86" y="108" text-anchor="middle" class="svg-sub">• Mřížky: BCC, FCC, HCP</text>
        <text x="86" y="132" text-anchor="middle" class="svg-meta">Vodiče · tvárné · pevné</text>
      </g>
      <!-- 2. Keramika & Sklo -->
      <g transform="translate(200,80)">
        <rect x="0" y="0" width="172" height="156" rx="12" class="svg-card"/>
        <text x="86" y="24" text-anchor="middle" class="svg-title">2. Keramika a sklo</text>
        <text x="86" y="44" text-anchor="middle" class="svg-meta">Iontová / kovalentní</text>
        <text x="86" y="68" text-anchor="middle" class="svg-sub">• Keramika: hrubá/jemná/tech.</text>
        <text x="86" y="86" text-anchor="middle" class="svg-sub">• Sklo (amorfní): SiO₂, PbO,</text>
        <text x="86" y="102" text-anchor="middle" class="svg-sub">  borokřemičité, speciální</text>
        <text x="86" y="132" text-anchor="middle" class="svg-meta">Tvrdé · izolanty · křehké</text>
      </g>
      <!-- 3. Polymery & Drevo -->
      <g transform="translate(388,80)">
        <rect x="0" y="0" width="172" height="156" rx="12" class="svg-card"/>
        <text x="86" y="24" text-anchor="middle" class="svg-title">3. Polymery a dřevo</text>
        <text x="86" y="44" text-anchor="middle" class="svg-meta">Kovalentní + sekundární</text>
        <text x="86" y="68" text-anchor="middle" class="svg-sub">• Termoplasty (tavitelné)</text>
        <text x="86" y="86" text-anchor="middle" class="svg-sub">• Termosety (hustá síť)</text>
        <text x="86" y="104" text-anchor="middle" class="svg-sub">• Elastomery · Dřevo</text>
        <text x="86" y="132" text-anchor="middle" class="svg-meta">Lehké · tvarovatelné</text>
      </g>
      <!-- 4. Kompozity -->
      <g transform="translate(574,80)">
        <rect x="0" y="0" width="172" height="156" rx="12" class="svg-card"/>
        <text x="86" y="24" text-anchor="middle" class="svg-title">4. Kompozity</text>
        <text x="86" y="44" text-anchor="middle" class="svg-meta">Matrice + výztuž</text>
        <text x="86" y="68" text-anchor="middle" class="svg-sub">• Vláknové (sklo, C, aramid)</text>
        <text x="86" y="86" text-anchor="middle" class="svg-sub">• Sendviče (potahy + jádro)</text>
        <text x="86" y="104" text-anchor="middle" class="svg-sub">• Slinuté karbidy (tř. 18)</text>
        <text x="86" y="132" text-anchor="middle" class="svg-meta">Špičková R_ms = R_m/ρ</text>
      </g>
    </svg>`
  },
  lattices: {
    title: "Základní krystalové mřížky kovů (K8, K12, H12)",
    caption: "Porovnání kubické prostorově centrované (BCC/K8), plošně centrované (FCC/K12) a hexagonální těsně uspořádané (HCP/H12) mřížky.",
    svg: `<svg viewBox="0 0 760 250" role="img" aria-label="Schéma krystalových mřížek K8, K12 a H12" class="umv-svg">
      <defs>
        <radialGradient id="atomGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#60a5fa"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </radialGradient>
        <radialGradient id="atomAccent" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#d97706"/>
        </radialGradient>
      </defs>
      <!-- K8 / BCC -->
      <g transform="translate(20,16)">
        <rect x="0" y="0" width="225" height="218" rx="12" class="svg-card"/>
        <text x="112" y="24" text-anchor="middle" class="svg-title">K8 (BCC) – Prostorově centr.</text>
        <g transform="translate(55,44)">
          <rect x="26" y="0" width="84" height="84" fill="none" class="svg-edge-back"/>
          <line x1="0" y1="26" x2="26" y2="0" class="svg-edge-back"/>
          <line x1="84" y1="26" x2="110" y2="0" class="svg-edge"/>
          <line x1="0" y1="110" x2="26" y2="84" class="svg-edge-back"/>
          <line x1="84" y1="110" x2="110" y2="84" class="svg-edge"/>
          <rect x="0" y="26" width="84" height="84" fill="none" class="svg-edge"/>
          <line x1="0" y1="26" x2="110" y2="84" class="svg-dash"/>
          <circle cx="26" cy="0" r="8" fill="url(#atomGrad)"/><circle cx="110" cy="0" r="8" fill="url(#atomGrad)"/>
          <circle cx="26" cy="84" r="8" fill="url(#atomGrad)"/><circle cx="110" cy="84" r="8" fill="url(#atomGrad)"/>
          <circle cx="55" cy="55" r="11" fill="url(#atomAccent)"/>
          <circle cx="0" cy="26" r="9" fill="url(#atomGrad)"/><circle cx="84" cy="26" r="9" fill="url(#atomGrad)"/>
          <circle cx="0" cy="110" r="9" fill="url(#atomGrad)"/><circle cx="84" cy="110" r="9" fill="url(#atomGrad)"/>
        </g>
        <text x="112" y="182" text-anchor="middle" class="svg-meta">n = 2 atomy | K = 8 | zaplnění 68 %</text>
        <text x="112" y="200" text-anchor="middle" class="svg-sub">Fe-α, Fe-δ, Cr, W, Mo, V</text>
      </g>
      <!-- K12 / FCC -->
      <g transform="translate(267,16)">
        <rect x="0" y="0" width="225" height="218" rx="12" class="svg-card"/>
        <text x="112" y="24" text-anchor="middle" class="svg-title">K12 (FCC) – Plošně centr.</text>
        <g transform="translate(55,44)">
          <rect x="26" y="0" width="84" height="84" fill="none" class="svg-edge-back"/>
          <line x1="0" y1="26" x2="26" y2="0" class="svg-edge-back"/>
          <line x1="84" y1="26" x2="110" y2="0" class="svg-edge"/>
          <line x1="0" y1="110" x2="26" y2="84" class="svg-edge-back"/>
          <line x1="84" y1="110" x2="110" y2="84" class="svg-edge"/>
          <rect x="0" y="26" width="84" height="84" fill="none" class="svg-edge"/>
          <!-- Face centers -->
          <circle cx="68" cy="42" r="8" fill="url(#atomAccent)" opacity="0.7"/>
          <circle cx="55" cy="13" r="8" fill="url(#atomAccent)"/>
          <circle cx="55" cy="97" r="8" fill="url(#atomAccent)"/>
          <circle cx="13" cy="55" r="8" fill="url(#atomAccent)"/>
          <circle cx="97" cy="55" r="8" fill="url(#atomAccent)"/>
          <circle cx="42" cy="68" r="9" fill="url(#atomAccent)"/>
          <!-- Corners -->
          <circle cx="26" cy="0" r="7.5" fill="url(#atomGrad)"/><circle cx="110" cy="0" r="7.5" fill="url(#atomGrad)"/>
          <circle cx="26" cy="84" r="7.5" fill="url(#atomGrad)"/><circle cx="110" cy="84" r="7.5" fill="url(#atomGrad)"/>
          <circle cx="0" cy="26" r="8.5" fill="url(#atomGrad)"/><circle cx="84" cy="26" r="8.5" fill="url(#atomGrad)"/>
          <circle cx="0" cy="110" r="8.5" fill="url(#atomGrad)"/><circle cx="84" cy="110" r="8.5" fill="url(#atomGrad)"/>
        </g>
        <text x="112" y="182" text-anchor="middle" class="svg-meta">n = 4 atomy | K = 12 | zaplnění 74 %</text>
        <text x="112" y="200" text-anchor="middle" class="svg-sub">Fe-γ, Al, Cu, Ni, Au, Ag (tvárné)</text>
      </g>
      <!-- H12 / HCP -->
      <g transform="translate(514,16)">
        <rect x="0" y="0" width="225" height="218" rx="12" class="svg-card"/>
        <text x="112" y="24" text-anchor="middle" class="svg-title">H12 (HCP) – Hexagonální</text>
        <g transform="translate(46,42)">
          <!-- Top hex -->
          <polygon points="33,12 99,12 126,28 99,44 33,44 6,28" fill="none" class="svg-edge"/>
          <!-- Bottom hex -->
          <polygon points="33,86 99,86 126,102 99,118 33,118 6,102" fill="none" class="svg-edge"/>
          <!-- Verticals -->
          <line x1="6" y1="28" x2="6" y2="102" class="svg-edge"/>
          <line x1="33" y1="44" x2="33" y2="118" class="svg-edge"/>
          <line x1="99" y1="44" x2="99" y2="118" class="svg-edge"/>
          <line x1="126" y1="28" x2="126" y2="102" class="svg-edge"/>
          <line x1="33" y1="12" x2="33" y2="86" class="svg-edge-back"/>
          <line x1="99" y1="12" x2="99" y2="86" class="svg-edge-back"/>
          <!-- Mid triangle atoms -->
          <circle cx="48" cy="64" r="9" fill="url(#atomAccent)"/>
          <circle cx="84" cy="64" r="9" fill="url(#atomAccent)"/>
          <circle cx="66" cy="76" r="9" fill="url(#atomAccent)"/>
          <!-- Top/Bottom atoms -->
          <circle cx="66" cy="28" r="8" fill="url(#atomGrad)"/><circle cx="66" cy="102" r="8" fill="url(#atomGrad)"/>
          <circle cx="33" cy="12" r="7" fill="url(#atomGrad)"/><circle cx="99" cy="12" r="7" fill="url(#atomGrad)"/>
          <circle cx="6" cy="28" r="7.5" fill="url(#atomGrad)"/><circle cx="126" cy="28" r="7.5" fill="url(#atomGrad)"/>
          <circle cx="33" cy="44" r="8" fill="url(#atomGrad)"/><circle cx="99" cy="44" r="8" fill="url(#atomGrad)"/>
          <circle cx="6" cy="102" r="7.5" fill="url(#atomGrad)"/><circle cx="126" cy="102" r="7.5" fill="url(#atomGrad)"/>
          <circle cx="33" cy="118" r="8" fill="url(#atomGrad)"/><circle cx="99" cy="118" r="8" fill="url(#atomGrad)"/>
        </g>
        <text x="112" y="182" text-anchor="middle" class="svg-meta">n = 6 atomů | K = 12 | zaplnění 74 %</text>
        <text x="112" y="200" text-anchor="middle" class="svg-sub">Mg, Ti-α, Zn, Co (horší tvárnost)</text>
      </g>
    </svg>`
  },
  "phase-diagrams": {
    title: "Rovnovážné binární fázové diagramy a pákové pravidlo",
    caption: "Vlevo: neomezená rozpustnost v tuhém stavu (čočkový diagram) s vyznačením pákového pravidla. Vpravo: eutektický diagram.",
    svg: `<svg viewBox="0 0 760 255" role="img" aria-label="Binární fázové diagramy: neomezená rozpustnost a eutektický diagram" class="umv-svg">
      <!-- Left: Isomorphous -->
      <g transform="translate(20,14)">
        <rect x="0" y="0" width="350" height="228" rx="12" class="svg-card"/>
        <text x="175" y="24" text-anchor="middle" class="svg-title">1) Neomezená rozpustnost (čočkový)</text>
        <g transform="translate(46,42)">
          <line x1="0" y1="0" x2="0" y2="148" class="svg-axis"/>
          <line x1="0" y1="148" x2="260" y2="148" class="svg-axis"/>
          <line x1="260" y1="0" x2="260" y2="148" class="svg-axis-light"/>
          <path d="M 0,115 Q 115,35 260,25" fill="none" class="svg-curve-blue"/>
          <path d="M 0,115 Q 155,112 260,25" fill="none" class="svg-curve-amber"/>
          <!-- Tie line -->
          <line x1="60" y1="78" x2="188" y2="78" class="svg-curve-red" stroke-dasharray="5,3"/>
          <circle cx="60" cy="78" r="4" class="svg-dot-blue"/>
          <circle cx="122" cy="78" r="4.5" class="svg-dot-red"/>
          <circle cx="188" cy="78" r="4" class="svg-dot-amber"/>
          <line x1="122" y1="78" x2="122" y2="148" class="svg-dash"/>
          <text x="88" y="72" text-anchor="middle" class="svg-small">a (L)</text>
          <text x="155" y="72" text-anchor="middle" class="svg-small">b (α)</text>
          <text x="65" y="34" class="svg-label">Tavenina L</text>
          <text x="125" y="96" class="svg-label-sm">L + α</text>
          <text x="165" y="130" class="svg-label">Tuhý roztok α</text>
          <text x="175" y="32" class="svg-small">Likvidus</text>
          <text x="192" y="96" class="svg-small">Solidus</text>
          <text x="-8" y="10" text-anchor="end" class="svg-small">T</text>
          <text x="0" y="164" text-anchor="middle" class="svg-small">100% A</text>
          <text x="122" y="164" text-anchor="middle" class="svg-small">w₀</text>
          <text x="260" y="164" text-anchor="middle" class="svg-small">100% B</text>
        </g>
        <text x="175" y="220" text-anchor="middle" class="svg-sub">Pákové pravidlo: podíl L = b/(a+b), podíl α = a/(a+b)</text>
      </g>
      <!-- Right: Eutectic -->
      <g transform="translate(390,14)">
        <rect x="0" y="0" width="350" height="228" rx="12" class="svg-card"/>
        <text x="175" y="24" text-anchor="middle" class="svg-title">2) Eutektický diagram (částečná rozp.)</text>
        <g transform="translate(46,42)">
          <line x1="0" y1="0" x2="0" y2="148" class="svg-axis"/>
          <line x1="0" y1="148" x2="260" y2="148" class="svg-axis"/>
          <line x1="260" y1="0" x2="260" y2="148" class="svg-axis-light"/>
          <!-- Liquidus -->
          <polyline points="0,25 145,86 260,38" fill="none" class="svg-curve-blue"/>
          <!-- Solidus + Eutectic line -->
          <polyline points="0,25 36,86 226,86 260,38" fill="none" class="svg-curve-amber"/>
          <!-- Solvus -->
          <path d="M 36,86 Q 28,120 18,148" fill="none" class="svg-curve-green"/>
          <path d="M 226,86 Q 236,120 245,148" fill="none" class="svg-curve-green"/>
          <circle cx="145" cy="86" r="5" class="svg-dot-red"/>
          <text x="145" y="75" text-anchor="middle" class="svg-bold">E (L → α + β)</text>
          <text x="125" y="34" text-anchor="middle" class="svg-label">Tavenina L</text>
          <text x="48" y="64" class="svg-small">L+α</text>
          <text x="195" y="68" class="svg-small">L+β</text>
          <text x="11" y="116" class="svg-small">α</text>
          <text x="242" y="116" class="svg-small">β</text>
          <text x="132" y="124" text-anchor="middle" class="svg-label">α + β (eutektikum)</text>
          <text x="0" y="164" text-anchor="middle" class="svg-small">A</text>
          <text x="145" y="164" text-anchor="middle" class="svg-small">w_E</text>
          <text x="260" y="164" text-anchor="middle" class="svg-small">B</text>
        </g>
        <text x="175" y="220" text-anchor="middle" class="svg-sub">Izotermická reakce při T_E: L_E ⇄ α + β (0 stupňů volnosti)</text>
      </g>
    </svg>`
  },
  "fe-c": {
    title: "Metastabilní rovnovážný diagram Fe–Fe₃C (klíčové body ke zkoušce)",
    caption: "Nejdůležitější teploty (727 °C, 912 °C, 1147 °C, 1538 °C) a obsahy uhlíku (0,022 %, 0,77 %, 2,11 %, 4,3 %, 6,67 % C).",
    svg: `<svg viewBox="0 0 760 315" role="img" aria-label="Metastabilní diagram Fe-Fe3C s klíčovými body" class="umv-svg">
      <rect x="8" y="8" width="744" height="299" rx="12" class="svg-card"/>
      <g transform="translate(68,28)">
        <!-- Grid & Axes -->
        <line x1="0" y1="0" x2="0" y2="232" class="svg-axis"/>
        <line x1="0" y1="232" x2="640" y2="232" class="svg-axis"/>
        <line x1="640" y1="0" x2="640" y2="232" class="svg-axis"/>
        <!-- Dividing steel vs cast iron (2.11%) -->
        <line x1="205" y1="0" x2="205" y2="232" class="svg-dash-accent"/>
        <text x="102" y="14" text-anchor="middle" class="svg-bold">OCELI (&lt; 2,11 % C)</text>
        <text x="422" y="14" text-anchor="middle" class="svg-bold">LITINY (2,11–6,67 % C)</text>

        <!-- Liquidus A-B-C-D -->
        <polyline points="0,22 415,112 640,42" fill="none" class="svg-curve-blue" stroke-width="2.5"/>
        <!-- Solidus A-E-C-F -->
        <polyline points="0,22 205,112 640,112" fill="none" class="svg-curve-amber" stroke-width="2.2"/>
        <!-- A3 (G-S), Acm (S-E), A1 (P-S-K) -->
        <polyline points="0,148 78,186 205,112" fill="none" class="svg-curve-red" stroke-width="2.2"/>
        <line x1="10" y1="186" x2="640" y2="186" class="svg-curve-red" stroke-width="2.2"/>
        <!-- Ferrite boundary G-P-Q -->
        <polyline points="0,148 10,186 4,232" fill="none" class="svg-curve-green" stroke-width="2"/>

        <!-- Key points -->
        <circle cx="0" cy="22" r="4" class="svg-dot-blue"/>
        <circle cx="205" cy="112" r="4.5" class="svg-dot-amber"/>
        <circle cx="415" cy="112" r="5" class="svg-dot-red"/>
        <circle cx="78" cy="186" r="5" class="svg-dot-red"/>
        <circle cx="0" cy="148" r="4" class="svg-dot-green"/>

        <!-- Region labels -->
        <text x="295" y="48" text-anchor="middle" class="svg-label">Tavenina L</text>
        <text x="72" y="114" text-anchor="middle" class="svg-label">Austenit (γ)</text>
        <text x="165" y="74" class="svg-small">L + γ</text>
        <text x="530" y="92" class="svg-small">L + Fe₃C (prim.)</text>
        <text x="315" y="152" text-anchor="middle" class="svg-label-sm">γ + Ledeburit (L₁) + Fe₃C (sek.)</text>
        <text x="525" y="152" text-anchor="middle" class="svg-label-sm">L₁ + Fe₃C (prim.)</text>
        <text x="42" y="214" text-anchor="middle" class="svg-small">α + P</text>
        <text x="142" y="214" text-anchor="middle" class="svg-small">P + Fe₃C (sek.)</text>
        <text x="315" y="214" text-anchor="middle" class="svg-label-sm">P + Fe₃C (sek.) + Ledeburit (L₂)</text>
        <text x="525" y="214" text-anchor="middle" class="svg-label-sm">L₂ + Fe₃C (prim.)</text>

        <!-- Point annotations -->
        <text x="415" y="96" text-anchor="middle" class="svg-bold">C (4,3 % | 1147 °C)</text>
        <text x="214" y="102" text-anchor="start" class="svg-bold">E (2,11 %)</text>
        <text x="84" y="177" text-anchor="start" class="svg-bold">S (0,77 % | 727 °C)</text>
        <text x="130" y="146" class="svg-small">Acm</text>
        <text x="34" y="160" class="svg-small">A₃</text>
        <text x="360" y="179" text-anchor="middle" class="svg-bold">A₁ (linie P–S–K)</text>

        <!-- Y-axis ticks -->
        <text x="-8" y="26" text-anchor="end" class="svg-small">1538 °C</text>
        <text x="-8" y="116" text-anchor="end" class="svg-small">1147 °C</text>
        <text x="-8" y="152" text-anchor="end" class="svg-small">912 °C</text>
        <text x="-8" y="190" text-anchor="end" class="svg-small">727 °C</text>
        <text x="-8" y="232" text-anchor="end" class="svg-small">20 °C</text>

        <!-- X-axis ticks -->
        <text x="0" y="249" text-anchor="middle" class="svg-small">0 %</text>
        <text x="78" y="249" text-anchor="middle" class="svg-bold">0,77 %</text>
        <text x="205" y="249" text-anchor="middle" class="svg-bold">2,11 %</text>
        <text x="415" y="249" text-anchor="middle" class="svg-bold">4,3 %</text>
        <text x="640" y="249" text-anchor="middle" class="svg-bold">6,67 % (Fe₃C)</text>
        <text x="320" y="268" text-anchor="middle" class="svg-sub">Hmotnostní podíl uhlíku w(C) [%] — S: Perlit (eutektoid), C: Ledeburit (eutektikum)</text>
      </g>
    </svg>`
  },
  "steel-classes": {
    title: "Přehled značení ocelí: ČSN (třídy 10–19) vs. ČSN EN 10027",
    caption: "Rychlá orientační mapa pro převod a čtení značek ocelí u zkoušky.",
    svg: `<svg viewBox="0 0 760 225" role="img" aria-label="Přehled značení ocelí ČSN a EN 10027" class="umv-svg">
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="358" height="200" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">ČSN 42 0002 (5místné číselné: 1X YZZ)</text>
        <g transform="translate(16,42)" class="svg-small">
          <rect x="0" y="0" width="326" height="26" rx="6" class="svg-pill-blue"/>
          <text x="10" y="17" class="svg-bold">10–11: Obvyklých jakostí</text><text x="180" y="17">11 373 (S235), 11 523 (S355)</text>
          <rect x="0" y="34" width="326" height="26" rx="6" class="svg-pill-green"/>
          <text x="10" y="51" class="svg-bold">12: Ušlechtilé uhlíkové</text><text x="180" y="51">12 050 (C45) – 0,45 % C</text>
          <rect x="0" y="68" width="326" height="26" rx="6" class="svg-pill-amber"/>
          <text x="10" y="85" class="svg-bold">13–16: Konstrukční legované</text><text x="180" y="85">Mn/Si (13), Cr (14), CrMo (15), Ni (16)</text>
          <rect x="0" y="102" width="326" height="26" rx="6" class="svg-pill-red"/>
          <text x="10" y="119" class="svg-bold">17: Korozivzdorné &amp; žáruvzd.</text><text x="180" y="119">17 240 (18/10 Cr-Ni, 1.4301)</text>
          <rect x="0" y="136" width="326" height="26" rx="6" class="svg-pill-purple"/>
          <text x="10" y="153" class="svg-bold">19: Nástrojové oceli</text><text x="180" y="153">19 191 (uhlíková), 19 830 (RO)</text>
        </g>
      </g>
      <g transform="translate(388,12)">
        <rect x="0" y="0" width="358" height="200" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">ČSN EN 10027-1 (symboly) &amp; -2 (čísla)</text>
        <g transform="translate(16,42)" class="svg-small">
          <rect x="0" y="0" width="326" height="34" rx="6" class="svg-pill-blue"/>
          <text x="10" y="15" class="svg-bold">Skupina 1 (dle použití + R_e):</text>
          <text x="10" y="29">S235JR (stav. Re≥235), E295 (strojní), P (tlakové)</text>
          <rect x="0" y="42" width="326" height="34" rx="6" class="svg-pill-green"/>
          <text x="10" y="57" class="svg-bold">Skupina 2 – uhlíkové:</text>
          <text x="10" y="71">C45 → 0,45 % C (číslo = 100 × % C)</text>
          <rect x="0" y="84" width="326" height="34" rx="6" class="svg-pill-amber"/>
          <text x="10" y="99" class="svg-bold">Skupina 2 – nízkolegované (&lt;5 %):</text>
          <text x="10" y="113">42CrMo4 → 0,42 % C, ~1 % Cr (dělitel 4), stopy Mo</text>
          <rect x="0" y="126" width="326" height="34" rx="6" class="svg-pill-red"/>
          <text x="10" y="141" class="svg-bold">Skupina 2 – vysokolegované (≥5 %):</text>
          <text x="10" y="155">X5CrNi18-10 → 0,05 % C, 18 % Cr, 10 % Ni (bez dělitelů)</text>
        </g>
      </g>
    </svg>`
  },
  "ira-ara": {
    title: "Diagram anizotermického rozpadu austenitu (ARA) a režimy ochlazování",
    caption: "Závislost výsledné mikrostruktury oceli na rychlosti ochlazování z austenitizační teploty (logaritmická časová osa).",
    svg: `<svg viewBox="0 0 760 270" role="img" aria-label="ARA diagram rozpadu austenitu a chladicí křivky" class="umv-svg">
      <rect x="10" y="10" width="740" height="250" rx="12" class="svg-card"/>
      <g transform="translate(65,30)">
        <line x1="0" y1="0" x2="0" y2="195" class="svg-axis"/>
        <line x1="0" y1="195" x2="645" y2="195" class="svg-axis"/>
        <!-- A1, Ms, Mf -->
        <line x1="0" y1="34" x2="645" y2="34" class="svg-dash"/>
        <text x="-8" y="38" text-anchor="end" class="svg-bold">A₁ (727°C)</text>
        <line x1="0" y1="142" x2="360" y2="142" class="svg-curve-red" stroke-dasharray="6,4"/>
        <text x="-8" y="146" text-anchor="end" class="svg-bold">M_s</text>
        <line x1="0" y1="176" x2="360" y2="176" class="svg-curve-red" stroke-dasharray="3,4"/>
        <text x="-8" y="180" text-anchor="end" class="svg-small">M_f</text>

        <!-- Pearlite/Bainite C-curves -->
        <path d="M 520,42 C 295,46 215,62 215,82 C 215,102 275,112 245,134" fill="none" class="svg-curve-blue" stroke-width="2.5"/>
        <path d="M 615,44 C 420,52 345,68 345,86 C 345,108 395,120 365,138" fill="none" class="svg-curve-amber" stroke-width="2.5"/>
        <text x="290" y="76" text-anchor="middle" class="svg-bold">Perlit (P)</text>
        <text x="310" y="124" text-anchor="middle" class="svg-bold">Bainit (B)</text>
        <text x="120" y="164" text-anchor="middle" class="svg-bold">Martenzit (M)</text>
        <text x="118" y="76" text-anchor="middle" class="svg-label-sm">Podchlazený austenit (A)</text>

        <!-- Cooling curves -->
        <path d="M 0,10 Q 52,18 98,192" fill="none" class="svg-curve-red" stroke-width="2.2"/>
        <text x="72" y="189" class="svg-small">1: Kalení (v &gt; v_k) → M</text>

        <path d="M 0,10 Q 155,22 252,192" fill="none" class="svg-curve-green" stroke-width="2"/>
        <text x="235" y="189" class="svg-small">2: Olej → B + M</text>

        <path d="M 0,10 Q 290,34 450,192" fill="none" class="svg-curve-amber" stroke-width="2"/>
        <text x="415" y="189" class="svg-small">3: Vzduch (norm.) → jemný P</text>

        <path d="M 0,10 Q 430,38 615,192" fill="none" class="svg-curve-blue" stroke-width="2"/>
        <text x="545" y="174" class="svg-small">4: Pec (žíh.) → hrubý P</text>

        <text x="320" y="216" text-anchor="middle" class="svg-sub">log čas τ [s]  (1 s  —  10 s  —  100 s  —  10³ s  —  10⁴ s)</text>
      </g>
    </svg>`
  },
  nonferrous: {
    title: "Neželezné kovy a princip precipitačního vytvrzování (Al slitiny)",
    caption: "Rozdělení neželezných kovů podle hustoty + teplotní režim vytvrzování (rozpouštěcí žíhání → kalení → stárnutí).",
    svg: `<svg viewBox="0 0 760 225" role="img" aria-label="Rozdělení neželezných kovů a vytvrzování slitin hliníku" class="umv-svg">
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="358" height="200" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Klasifikace dle hustoty (hranice ~4,5–5 g/cm³)</text>
        <g transform="translate(16,42)" class="svg-small">
          <rect x="0" y="0" width="326" height="68" rx="8" class="svg-pill-blue"/>
          <text x="10" y="18" class="svg-bold">LEHKÉ KOVY (nízká hustota, vysoká měrná pevnost)</text>
          <text x="10" y="36">• Al (2,7 g/cm³): dural (Al-Cu-Mg), silumin (Al-Si)</text>
          <text x="10" y="54">• Mg (1,74 g/cm³): nejlehčí konstr. | Ti (4,5 g/cm³): korozivzdorný</text>
          <rect x="0" y="80" width="326" height="68" rx="8" class="svg-pill-amber"/>
          <text x="10" y="98" class="svg-bold">TĚŽKÉ KOVY (vodivost, kluzné vlastnosti, koroze)</text>
          <text x="10" y="116">• Cu (8,9 g/cm³): mosazi (Cu-Zn), bronzy (Cu-Sn, Cu-Al, Cu-Be)</text>
          <text x="10" y="134">• Ni (žárupevné superslitiny), Zn (pozink), Sn/Pb (pájky, ložiska)</text>
        </g>
      </g>
      <g transform="translate(388,12)">
        <rect x="0" y="0" width="358" height="200" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Vytvrzování Al slitin (např. Al-Cu / dural)</text>
        <g transform="translate(40,42)">
          <line x1="0" y1="0" x2="0" y2="122" class="svg-axis"/>
          <line x1="0" y1="122" x2="295" y2="122" class="svg-axis"/>
          <polyline points="0,115 35,28 110,28 126,115 168,115 186,68 258,68 282,115" fill="none" class="svg-curve-red" stroke-width="2.5"/>
          <text x="72" y="20" text-anchor="middle" class="svg-small">1. Rozpouštěcí žíhání</text>
          <text x="148" y="84" text-anchor="middle" class="svg-small">2. Kalení</text>
          <text x="148" y="96" text-anchor="middle" class="svg-small">(přesyc. α)</text>
          <text x="225" y="60" text-anchor="middle" class="svg-small">3. Umělé stárnutí</text>
          <text x="225" y="84" text-anchor="middle" class="svg-sub">(precipitáty θ')</text>
          <text x="-8" y="12" text-anchor="end" class="svg-small">T</text>
          <text x="150" y="140" text-anchor="middle" class="svg-sub">Čas τ — růst R_m a tvrdosti díky brzdění dislokací</text>
        </g>
      </g>
    </svg>`
  },
  nkm: {
    title: "Nekovové materiály (NKM): Dřevo, keramika a sklo",
    caption: "Klíčové rozdíly ve struktuře, anizotropii a mechanickém chování.",
    svg: `<svg viewBox="0 0 760 205" role="img" aria-label="Porovnání dřeva, keramiky a skla" class="umv-svg">
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="234" height="180" rx="12" class="svg-card"/>
        <text x="117" y="24" text-anchor="middle" class="svg-title">DŘEVO (přírodní kompozit)</text>
        <text x="117" y="48" text-anchor="middle" class="svg-bold">Silná ANIZOTROPIE (L ≫ R, T)</text>
        <text x="16" y="74" class="svg-small">• Celulóza (tah) + Lignin (tlak/matrice)</text>
        <text x="16" y="94" class="svg-small">• Podél vláken (L): nejvyšší pevnost</text>
        <text x="16" y="114" class="svg-small">• Hygroskopické: sesychání/bobtnání</text>
        <text x="16" y="134" class="svg-small">• Bod nasycení vláken ≈ 30 % vlhkosti</text>
        <text x="16" y="154" class="svg-small">• Vady: suky, trhliny, hniloba</text>
      </g>
      <g transform="translate(263,12)">
        <rect x="0" y="0" width="234" height="180" rx="12" class="svg-card"/>
        <text x="117" y="24" text-anchor="middle" class="svg-title">KERAMIKA (krystalická)</text>
        <text x="117" y="48" text-anchor="middle" class="svg-bold">Iontové + kovalentní vazby</text>
        <text x="16" y="74" class="svg-small">• Extrémní tvrdost, žáruvzdornost</text>
        <text x="16" y="94" class="svg-small">• Pevnost v tlaku ≫ pevnost v tahu</text>
        <text x="16" y="114" class="svg-small">• Křehký lom (minimální plast. def.)</text>
        <text x="16" y="134" class="svg-small">• Výroba: prášek → tváření → slinování</text>
        <text x="16" y="154" class="svg-small">• Al₂O₃, ZrO₂, SiC, Si₃N₄, WC</text>
      </g>
      <g transform="translate(512,12)">
        <rect x="0" y="0" width="234" height="180" rx="12" class="svg-card"/>
        <text x="117" y="24" text-anchor="middle" class="svg-title">SKLO (amorfní podchl. tavenina)</text>
        <text x="117" y="48" text-anchor="middle" class="svg-bold">Neuspořádaná síť SiO₄</text>
        <text x="16" y="74" class="svg-small">• Izotropní, opticky průhledné</text>
        <text x="16" y="94" class="svg-small">• Nemá ostrou T_t, ale přechod T_g</text>
        <text x="16" y="114" class="svg-small">• Citlivé na povrchové vruby/trhliny</text>
        <text x="16" y="134" class="svg-small">• Zpevnění: tepelné/chemické kalení</text>
        <text x="16" y="154" class="svg-small">• Sklotvorný oxid: SiO₂ + tavidla Na₂O</text>
      </g>
    </svg>`
  },
  polymers: {
    title: "Struktura makromolekul polymerů a teplotní stavy (T_g, T_m)",
    caption: "Rozdíl mezi termoplasty, elastomery a reaktoplasty (duroplasty) + chování modulu pružnosti s teplotou.",
    svg: `<svg viewBox="0 0 760 225" role="img" aria-label="Struktura termoplastů, elastomerů a reaktoplastů" class="umv-svg">
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="232" height="200" rx="12" class="svg-card"/>
        <text x="116" y="24" text-anchor="middle" class="svg-title">TERMOPLASTY</text>
        <g transform="translate(26,42)" fill="none" stroke-width="2.6">
          <path d="M 8,14 C 45,2 75,30 120,14 C 150,4 165,24 176,12" class="svg-curve-blue"/>
          <path d="M 8,42 C 50,55 85,26 130,42 C 155,50 168,35 176,44" class="svg-curve-blue"/>
          <path d="M 8,70 C 40,58 95,84 140,68 C 160,60 170,74 176,68" class="svg-curve-blue"/>
        </g>
        <text x="116" y="142" text-anchor="middle" class="svg-bold">Lineární / větvené řetězce</text>
        <text x="116" y="162" text-anchor="middle" class="svg-small">Opakovaně tavitelné &amp; recyklovatelné</text>
        <text x="116" y="180" text-anchor="middle" class="svg-sub">PE, PP, PVC, PS, PA, PET, PC, PMMA</text>
      </g>
      <g transform="translate(264,12)">
        <rect x="0" y="0" width="232" height="200" rx="12" class="svg-card"/>
        <text x="116" y="24" text-anchor="middle" class="svg-title">ELASTOMERY (Pryže)</text>
        <g transform="translate(26,42)" fill="none" stroke-width="2.4">
          <path d="M 10,18 Q 50,2 90,22 T 175,16" class="svg-curve-green"/>
          <path d="M 10,50 Q 55,66 95,46 T 175,54" class="svg-curve-green"/>
          <path d="M 10,80 Q 60,68 110,84 T 175,76" class="svg-curve-green"/>
          <line x1="65" y1="14" x2="68" y2="54" class="svg-curve-red"/>
          <line x1="138" y1="50" x2="142" y2="80" class="svg-curve-red"/>
        </g>
        <text x="116" y="142" text-anchor="middle" class="svg-bold">Řídce síťované (vulkanizace)</text>
        <text x="116" y="162" text-anchor="middle" class="svg-small">Velké vratné deformace (T &gt; T_g)</text>
        <text x="116" y="180" text-anchor="middle" class="svg-sub">NR, SBR, EPDM, NBR, silikon</text>
      </g>
      <g transform="translate(514,12)">
        <rect x="0" y="0" width="232" height="200" rx="12" class="svg-card"/>
        <text x="116" y="24" text-anchor="middle" class="svg-title">REAKTOPLASTY (Duroplasty)</text>
        <g transform="translate(32,38)" fill="none" stroke-width="2.2">
          <line x1="10" y1="16" x2="160" y2="16" class="svg-curve-amber"/>
          <line x1="10" y1="48" x2="160" y2="48" class="svg-curve-amber"/>
          <line x1="10" y1="80" x2="160" y2="80" class="svg-curve-amber"/>
          <line x1="35" y1="16" x2="35" y2="80" class="svg-curve-red"/>
          <line x1="85" y1="16" x2="85" y2="80" class="svg-curve-red"/>
          <line x1="135" y1="16" x2="135" y2="80" class="svg-curve-red"/>
          <line x1="35" y1="16" x2="85" y2="48" class="svg-curve-red"/>
          <line x1="85" y1="48" x2="135" y2="80" class="svg-curve-red"/>
        </g>
        <text x="116" y="142" text-anchor="middle" class="svg-bold">Hustě 3D prostorově síťované</text>
        <text x="116" y="162" text-anchor="middle" class="svg-small">Netavitelné, rozklad při T, tuhé/křehké</text>
        <text x="116" y="180" text-anchor="middle" class="svg-sub">Epoxidy (EP), fenolplast (PF), UP</text>
      </g>
    </svg>`
  },
  composites: {
    title: "Architektura kompozitních materiálů a pravidlo směsí",
    caption: "Složení kompozitu (matrice + výztuž + fázové rozhraní) a hlavní typy vyztužení.",
    svg: `<svg viewBox="0 0 760 220" role="img" aria-label="Typy kompozitních materiálů: částicové, vláknité, lamináty, sendviče" class="umv-svg">
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="174" height="196" rx="12" class="svg-card"/>
        <text x="87" y="24" text-anchor="middle" class="svg-title">Částicové</text>
        <rect x="27" y="40" width="120" height="84" rx="8" class="svg-pill-blue"/>
        <circle cx="48" cy="60" r="7" class="svg-dot-amber"/><circle cx="82" cy="56" r="8" class="svg-dot-amber"/>
        <circle cx="118" cy="64" r="6" class="svg-dot-amber"/><circle cx="62" cy="94" r="8" class="svg-dot-amber"/>
        <circle cx="102" cy="96" r="7" class="svg-dot-amber"/><circle cx="132" cy="100" r="6" class="svg-dot-amber"/>
        <text x="87" y="148" text-anchor="middle" class="svg-small">Kvazi-izotropní</text>
        <text x="87" y="168" text-anchor="middle" class="svg-sub">Slinuté karbidy WC-Co,</text>
        <text x="87" y="183" text-anchor="middle" class="svg-sub">beton, cermety</text>
      </g>
      <g transform="translate(200,12)">
        <rect x="0" y="0" width="174" height="196" rx="12" class="svg-card"/>
        <text x="87" y="24" text-anchor="middle" class="svg-title">Vláknité (UD)</text>
        <rect x="27" y="40" width="120" height="84" rx="8" class="svg-pill-green"/>
        <line x1="34" y1="54" x2="140" y2="54" class="svg-curve-red" stroke-width="4"/>
        <line x1="34" y1="72" x2="140" y2="72" class="svg-curve-red" stroke-width="4"/>
        <line x1="34" y1="90" x2="140" y2="90" class="svg-curve-red" stroke-width="4"/>
        <line x1="34" y1="108" x2="140" y2="108" class="svg-curve-red" stroke-width="4"/>
        <text x="87" y="148" text-anchor="middle" class="svg-small">Silně anizotropní</text>
        <text x="87" y="168" text-anchor="middle" class="svg-sub">E_∥ = V_f·E_f + V_m·E_m</text>
        <text x="87" y="183" text-anchor="middle" class="svg-sub">CFRP, GFRP, aramid</text>
      </g>
      <g transform="translate(386,12)">
        <rect x="0" y="0" width="174" height="196" rx="12" class="svg-card"/>
        <text x="87" y="24" text-anchor="middle" class="svg-title">Lamináty (vrstvené)</text>
        <g transform="translate(27,40)">
          <rect x="0" y="0" width="120" height="20" rx="3" class="svg-pill-blue"/>
          <rect x="0" y="22" width="120" height="20" rx="3" class="svg-pill-amber"/>
          <rect x="0" y="44" width="120" height="20" rx="3" class="svg-pill-green"/>
          <rect x="0" y="66" width="120" height="20" rx="3" class="svg-pill-blue"/>
          <text x="60" y="14" text-anchor="middle" class="svg-small">0°</text>
          <text x="60" y="36" text-anchor="middle" class="svg-small">+45° / −45°</text>
          <text x="60" y="58" text-anchor="middle" class="svg-small">90°</text>
          <text x="60" y="80" text-anchor="middle" class="svg-small">0°</text>
        </g>
        <text x="87" y="148" text-anchor="middle" class="svg-small">Řízená anizotropie</text>
        <text x="87" y="168" text-anchor="middle" class="svg-sub">Riziko delaminace,</text>
        <text x="87" y="183" text-anchor="middle" class="svg-sub">prepregy, autokláv</text>
      </g>
      <g transform="translate(572,12)">
        <rect x="0" y="0" width="174" height="196" rx="12" class="svg-card"/>
        <text x="87" y="24" text-anchor="middle" class="svg-title">Sendvičové panely</text>
        <g transform="translate(27,40)">
          <rect x="0" y="0" width="120" height="14" rx="2" class="svg-dot-blue"/>
          <rect x="0" y="16" width="120" height="52" rx="2" class="svg-pill-amber"/>
          <polyline points="8,68 24,16 40,68 56,16 72,68 88,16 104,68 116,28" fill="none" class="svg-edge"/>
          <rect x="0" y="70" width="120" height="14" rx="2" class="svg-dot-blue"/>
        </g>
        <text x="87" y="148" text-anchor="middle" class="svg-small">Max. ohybová tuhost</text>
        <text x="87" y="168" text-anchor="middle" class="svg-sub">Pevné potahy (tah/tlak)</text>
        <text x="87" y="183" text-anchor="middle" class="svg-sub">+ lehké jádro (voština/pěna)</text>
      </g>
    </svg>`
  },
  tensile: {
    title: "Smluvní tahový diagram σ–ε (výrazná mez kluzu vs. smluvní R_p0,2)",
    caption: "Klíčové charakteristiky ze zkoušky tahem (ČSN EN ISO 6892-1): E, R_eH, R_eL, R_p0,2, R_m, A (tažnost), Z (kontrakce).",
    svg: `<svg viewBox="0 0 760 255" role="img" aria-label="Tahový diagram s výraznou mezí kluzu a s určením Rp0,2" class="umv-svg">
      <!-- Left: Distinct yield point -->
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="358" height="230" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Ocel s výraznou mezí kluzu</text>
        <g transform="translate(46,38)">
          <line x1="0" y1="0" x2="0" y2="156" class="svg-axis"/>
          <line x1="0" y1="156" x2="290" y2="156" class="svg-axis"/>
          <!-- Curve -->
          <path d="M 0,156 L 42,76 L 54,88 L 76,86 C 110,60 155,28 190,28 C 228,28 248,54 265,78" fill="none" class="svg-curve-blue" stroke-width="2.6"/>
          <!-- True stress dashed -->
          <path d="M 190,28 Q 230,16 265,6" fill="none" class="svg-dash-accent"/>
          <text x="230" y="12" class="svg-small">skutečné σ_sk</text>
          <!-- Points -->
          <circle cx="42" cy="76" r="4" class="svg-dot-red"/>
          <circle cx="54" cy="88" r="4" class="svg-dot-amber"/>
          <circle cx="190" cy="28" r="4.5" class="svg-dot-red"/>
          <circle cx="265" cy="78" r="4.5" class="svg-dot-green"/>
          <!-- Guides -->
          <line x1="0" y1="76" x2="42" y2="76" class="svg-dash"/>
          <line x1="0" y1="28" x2="190" y2="28" class="svg-dash"/>
          <line x1="190" y1="28" x2="190" y2="156" class="svg-dash"/>
          <!-- Labels -->
          <text x="-6" y="32" text-anchor="end" class="svg-bold">R_m</text>
          <text x="-6" y="79" text-anchor="end" class="svg-bold">R_eH</text>
          <text x="58" y="102" class="svg-small">R_eL</text>
          <text x="18" y="138" class="svg-small">E = tg α</text>
          <text x="115" y="148" text-anchor="middle" class="svg-small">rovnoměrná def.</text>
          <text x="235" y="148" text-anchor="middle" class="svg-small">krček</text>
          <text x="268" y="96" class="svg-small">lom</text>
          <text x="-6" y="8" text-anchor="end" class="svg-small">σ</text>
          <text x="288" y="172" text-anchor="end" class="svg-small">ε [%]</text>
        </g>
      </g>
      <!-- Right: Rp0.2 -->
      <g transform="translate(388,12)">
        <rect x="0" y="0" width="358" height="230" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Smluvní mez kluzu R_p0,2 (Al, nerez)</text>
        <g transform="translate(46,38)">
          <line x1="0" y1="0" x2="0" y2="156" class="svg-axis"/>
          <line x1="0" y1="156" x2="290" y2="156" class="svg-axis"/>
          <!-- Curve -->
          <path d="M 0,156 L 45,84 Q 90,34 185,26 Q 235,26 268,62" fill="none" class="svg-curve-green" stroke-width="2.6"/>
          <!-- Parallel 0.2% offset line -->
          <line x1="38" y1="156" x2="104" y2="50" class="svg-curve-red" stroke-dasharray="5,3" stroke-width="2"/>
          <circle cx="96" cy="63" r="5" class="svg-dot-red"/>
          <line x1="0" y1="63" x2="96" y2="63" class="svg-dash"/>
          <text x="-6" y="67" text-anchor="end" class="svg-bold">R_p0,2</text>
          <text x="38" y="171" text-anchor="middle" class="svg-bold">0,2 %</text>
          <text x="110" y="68" class="svg-small">rovnoběžka s</text>
          <text x="110" y="82" class="svg-small">lineární částí</text>
          <text x="180" y="128" text-anchor="middle" class="svg-sub">A = (L_u − L₀)/L₀ · 100 %</text>
          <text x="180" y="145" text-anchor="middle" class="svg-sub">Z = (S₀ − S_u)/S₀ · 100 %</text>
          <text x="-6" y="8" text-anchor="end" class="svg-small">σ</text>
          <text x="288" y="172" text-anchor="end" class="svg-small">ε [%]</text>
        </g>
      </g>
    </svg>`
  },
  impact: {
    title: "Charpyho zkouška rázem v ohybu a přechodová teplota (KCV)",
    caption: "Princip měření spotřebované práce KV a rozdíl křehkého/houževnatého chování mezi mřížkami K8 (BCC) a K12 (FCC).",
    svg: `<svg viewBox="0 0 760 245" role="img" aria-label="Charpyho kladivo a přechodová křivka vrubové houževnatosti" class="umv-svg">
      <!-- Left: Charpy -->
      <g transform="translate(14,12)">
        <rect x="0" y="0" width="358" height="220" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Charpyho kladivo (ČSN EN ISO 148-1)</text>
        <g transform="translate(40,42)">
          <!-- Pivot -->
          <circle cx="135" cy="12" r="5" class="svg-dot-blue"/>
          <!-- Start arm (H) -->
          <line x1="135" y1="12" x2="36" y2="54" class="svg-edge"/>
          <rect x="20" y="44" width="22" height="22" rx="4" class="svg-dot-blue"/>
          <!-- Swing arc -->
          <path d="M 38,64 A 108,108 0 0 0 226,76" fill="none" class="svg-dash"/>
          <!-- End arm (h) -->
          <line x1="135" y1="12" x2="226" y2="74" class="svg-curve-amber" stroke-width="2"/>
          <rect x="218" y="66" width="20" height="20" rx="4" class="svg-dot-amber"/>
          <!-- Specimen at bottom -->
          <rect x="115" y="122" width="40" height="12" rx="2" class="svg-dot-red"/>
          <text x="135" y="150" text-anchor="middle" class="svg-small">Tyč 10×10×55 mm (vrub V/U)</text>
          <text x="20" y="34" class="svg-bold">H</text>
          <text x="242" y="64" class="svg-bold">h</text>
          <text x="135" y="170" text-anchor="middle" class="svg-bold">KV = m·g·(H − h) [J]  |  KCV = KV / S₀ [J/cm²]</text>
        </g>
      </g>
      <!-- Right: Transition temperature -->
      <g transform="translate(388,12)">
        <rect x="0" y="0" width="358" height="220" rx="12" class="svg-card"/>
        <text x="179" y="24" text-anchor="middle" class="svg-title">Přechodová křivka KCV = f(T)</text>
        <g transform="translate(46,42)">
          <line x1="0" y1="0" x2="0" y2="136" class="svg-axis"/>
          <line x1="0" y1="136" x2="288" y2="136" class="svg-axis"/>
          <!-- K12 curve (no brittle transition) -->
          <path d="M 10,32 Q 140,26 278,24" fill="none" class="svg-curve-green" stroke-width="2.4"/>
          <text x="72" y="20" class="svg-small">K12 (austenit, Al) – bez přechodu</text>
          <!-- K8 S-curve -->
          <path d="M 10,122 L 90,118 C 132,116 146,48 188,44 L 278,42" fill="none" class="svg-curve-red" stroke-width="2.6"/>
          <!-- Transition band -->
          <rect x="116" y="38" width="52" height="98" class="svg-pill-amber" opacity="0.45"/>
          <text x="142" y="151" text-anchor="middle" class="svg-bold">T_tr (přechod)</text>
          <text x="55" y="108" text-anchor="middle" class="svg-small">Křehký</text>
          <text x="55" y="120" text-anchor="middle" class="svg-small">(štěpný) lom</text>
          <text x="232" y="64" text-anchor="middle" class="svg-small">Houževnatý</text>
          <text x="232" y="76" text-anchor="middle" class="svg-small">(tvárný) lom</text>
          <text x="-8" y="12" text-anchor="end" class="svg-small">KCV</text>
          <text x="285" y="151" text-anchor="end" class="svg-small">T [°C]</text>
        </g>
      </g>
    </svg>`
  },
  hardness: {
    title: "Zkoušky tvrdosti (Brinell, Vickers, Rockwell) a Nanotvrdost",
    caption: "Srovnání tvaru vnikacích tělísek (indentorů), vyhodnocované veličiny a principu křivky F–h dle Oliver–Pharra.",
    svg: `<svg viewBox="0 0 760 230" role="img" aria-label="Indentory Brinell, Vickers, Rockwell a křivka nanotvrdosti" class="umv-svg">
      <!-- HBW -->
      <g transform="translate(12,12)">
        <rect x="0" y="0" width="176" height="206" rx="12" class="svg-card"/>
        <text x="88" y="24" text-anchor="middle" class="svg-title">Brinell (HBW)</text>
        <circle cx="88" cy="70" r="26" fill="none" class="svg-curve-blue" stroke-width="2.5"/>
        <line x1="22" y1="86" x2="154" y2="86" class="svg-axis"/>
        <path d="M 67,86 A 26,26 0 0 0 109,86" fill="none" class="svg-curve-red" stroke-width="3"/>
        <text x="88" y="122" text-anchor="middle" class="svg-bold">Kulička ze slin. karbidu</text>
        <text x="88" y="142" text-anchor="middle" class="svg-small">Měří se průměr vtisku d</text>
        <text x="88" y="160" text-anchor="middle" class="svg-small">HBW = 0,102 · F / S_vtisku</text>
        <text x="88" y="182" text-anchor="middle" class="svg-sub">Hrubozrnné: litiny, měkčí oceli</text>
      </g>
      <!-- HV -->
      <g transform="translate(200,12)">
        <rect x="0" y="0" width="176" height="206" rx="12" class="svg-card"/>
        <text x="88" y="24" text-anchor="middle" class="svg-title">Vickers (HV)</text>
        <polygon points="56,56 120,56 88,98" fill="none" class="svg-curve-green" stroke-width="2.5"/>
        <line x1="22" y1="82" x2="154" y2="82" class="svg-axis"/>
        <text x="88" y="72" text-anchor="middle" class="svg-small">136°</text>
        <text x="88" y="122" text-anchor="middle" class="svg-bold">Diamant. jehlan (136°)</text>
        <text x="88" y="142" text-anchor="middle" class="svg-small">Měří se úhlopříčky d₁, d₂</text>
        <text x="88" y="160" text-anchor="middle" class="svg-small">HV = 0,1891 · F / d²</text>
        <text x="88" y="182" text-anchor="middle" class="svg-sub">Univerzální i mikrotvrdost</text>
      </g>
      <!-- HRC -->
      <g transform="translate(388,12)">
        <rect x="0" y="0" width="176" height="206" rx="12" class="svg-card"/>
        <text x="88" y="24" text-anchor="middle" class="svg-title">Rockwell (HRC / HRB)</text>
        <polygon points="58,52 118,52 88,100" fill="none" class="svg-curve-amber" stroke-width="2.5"/>
        <line x1="22" y1="82" x2="154" y2="82" class="svg-axis"/>
        <text x="88" y="70" text-anchor="middle" class="svg-small">120°</text>
        <text x="88" y="122" text-anchor="middle" class="svg-bold">Diam. kužel 120° (HRC)</text>
        <text x="88" y="142" text-anchor="middle" class="svg-small">Měří se hloubka e (F₀→F₁→F₀)</text>
        <text x="88" y="160" text-anchor="middle" class="svg-small">HRC = 100 − e / 0,002</text>
        <text x="88" y="182" text-anchor="middle" class="svg-sub">Rychlá provozní (kalené oceli)</text>
      </g>
      <!-- Nanoindentation -->
      <g transform="translate(576,12)">
        <rect x="0" y="0" width="172" height="206" rx="12" class="svg-card"/>
        <text x="86" y="24" text-anchor="middle" class="svg-title">Nanotvrdost (PPTX)</text>
        <g transform="translate(24,40)">
          <line x1="0" y1="0" x2="0" y2="68" class="svg-axis"/>
          <line x1="0" y1="68" x2="128" y2="68" class="svg-axis"/>
          <path d="M 0,68 Q 52,58 106,10" fill="none" class="svg-curve-blue" stroke-width="2.2"/>
          <path d="M 106,10 Q 94,48 76,68" fill="none" class="svg-curve-red" stroke-width="2.2"/>
          <text x="4" y="12" class="svg-small">F</text>
          <text x="122" y="79" text-anchor="end" class="svg-small">h</text>
          <text x="44" y="34" class="svg-small">zatíž.</text>
          <text x="108" y="54" class="svg-small">odlehč.</text>
        </g>
        <text x="86" y="138" text-anchor="middle" class="svg-bold">Berkovichův indentor</text>
        <text x="86" y="156" text-anchor="middle" class="svg-small">Oliver–Pharr analýza F(h)</text>
        <text x="86" y="174" text-anchor="middle" class="svg-small">Určí H_IT i modul E_IT</text>
        <text x="86" y="192" text-anchor="middle" class="svg-sub">Tenké vrstvy, fáze, povlaky</text>
      </g>
    </svg>`
  }
};

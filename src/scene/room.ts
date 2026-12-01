export function roomMarkup(): string {
  return `
<svg class="room" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="r-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f161b"/>
      <stop offset="0.42" stop-color="#0a0e12"/>
      <stop offset="0.75" stop-color="#05070a"/>
      <stop offset="1" stop-color="#020304"/>
    </linearGradient>
    <linearGradient id="r-wainscot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#181d23"/>
      <stop offset="1" stop-color="#07090c"/>
    </linearGradient>
    <linearGradient id="r-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0d10"/>
      <stop offset="1" stop-color="#030405"/>
    </linearGradient>
    <linearGradient id="r-glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#152229" stop-opacity=".95"/>
      <stop offset="0.35" stop-color="#0a1217" stop-opacity=".96"/>
      <stop offset="0.55" stop-color="#1d1826" stop-opacity=".95"/>
      <stop offset="1" stop-color="#05080a" stop-opacity=".98"/>
    </linearGradient>
    <linearGradient id="r-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#39424c"/>
      <stop offset="0.3" stop-color="#232a32"/>
      <stop offset="0.7" stop-color="#161b21"/>
      <stop offset="1" stop-color="#0b0e12"/>
    </linearGradient>
    <linearGradient id="r-door" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#242a31"/>
      <stop offset="0.45" stop-color="#161b21"/>
      <stop offset="1" stop-color="#090b0e"/>
    </linearGradient>
    <radialGradient id="r-mirror-glow" cx="0.55" cy="0.45" r="0.7">
      <stop offset="0" stop-color="#b0417a" stop-opacity=".2"/>
      <stop offset="0.55" stop-color="#3e2c60" stop-opacity=".08"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <filter id="r-blur"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="r-blur2"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="r-soft"><feGaussianBlur stdDeviation="1.2"/></filter>
    <pattern id="r-grilles" width="64" height="64" patternUnits="userSpaceOnUse">
      <rect width="64" height="64" fill="#0b0e12"/>
      <path d="M0 12 H64 M0 24 H64 M0 36 H64 M0 48 H64" stroke="#1d232a" stroke-width="2"/>
      <path d="M8 0 V64 M24 0 V64 M40 0 V64 M56 0 V64" stroke="#141920" stroke-width="1"/>
    </pattern>
  </defs>

  <!-- стена -->
  <rect width="1600" height="560" fill="url(#r-wall)"/>
  <rect width="1600" height="560" fill="url(#r-wall)" opacity=".55"/>
  <g opacity=".35">
    <path d="M0 64 H1600 M0 128 H1600 M0 192 H1600 M0 256 H1600 M0 320 H1600 M0 384 H1600 M0 448 H1600" stroke="#263038" stroke-width="1"/>
    <path d="M160 0 V560 M320 0 V560 M480 0 V560 M640 0 V560 M800 0 V560 M960 0 V560 M1120 0 V560 M1280 0 V560 M1440 0 V560" stroke="#1c242b" stroke-width="1"/>
    <path d="M0 190 H1600 M0 386 H1600" stroke="#0b0f13" stroke-width="4"/>
  </g>

  <!-- потолочные балки и трубы -->
  <g>
    <path d="M0 0 H1600 V42 H0 Z" fill="#07090b"/>
    <path d="M0 46 H1600" stroke="#202832" stroke-width="7"/>
    <path d="M0 58 H1600" stroke="#0a0d10" stroke-width="3"/>
    <g stroke="#2b333c" stroke-width="10" stroke-linecap="round" opacity=".8">
      <path d="M0 86 C200 92 260 74 420 82 C620 92 720 70 900 80 C1080 90 1180 74 1360 82 C1460 86 1530 80 1600 84" fill="none"/>
      <path d="M0 108 C160 104 300 116 460 106 C640 94 760 110 940 102 C1120 94 1300 110 1460 100 C1520 96 1560 98 1600 100" stroke="#171d23" stroke-width="6" fill="none"/>
    </g>
    <g fill="#38424c">
      <rect x="392" y="74" width="14" height="30" rx="2"/>
      <rect x="878" y="74" width="14" height="30" rx="2"/>
      <rect x="1338" y="74" width="14" height="30" rx="2"/>
    </g>
  </g>

  <!-- плинтус и нижняя панель -->
  <rect x="0" y="470" width="1600" height="90" fill="url(#r-wainscot)"/>
  <path d="M0 470 H1600" stroke="#3a444e" stroke-width="2" opacity=".6"/>
  <path d="M0 502 H1600" stroke="#05070a" stroke-width="3"/>
  <g opacity=".5">
    <path d="M0 530 H1600" stroke="#1d242b" stroke-width="1"/>
    <path d="M120 470 V560 M420 470 V560 M720 470 V560 M1020 470 V560 M1320 470 V560" stroke="#0a0d10" stroke-width="2"/>
  </g>
  <rect x="0" y="560" width="1600" height="340" fill="url(#r-floor)"/>
  <path d="M0 560 H1600" stroke="#242b32" stroke-width="2" opacity=".6"/>

  <!-- зеркало одностороннего наблюдения -->
  <g>
    <rect x="112" y="142" width="356" height="264" rx="3" fill="#07090b"/>
    <rect x="124" y="154" width="332" height="240" fill="url(#r-glass)"/>
    <rect x="124" y="154" width="332" height="240" fill="url(#r-mirror-glow)" opacity=".9"/>
    <!-- отражение неоновой вывески -->
    <g opacity=".38" filter="url(#r-blur)">
      <path d="M214 330 L214 252 L246 252 L246 330 Z" fill="#c74b9b"/>
      <path d="M256 330 L256 224 L288 224 L288 330 Z" fill="#7a4bd1"/>
      <path d="M298 330 L298 268 L330 268 L330 330 Z" fill="#c74b9b"/>
      <path d="M340 330 L340 240 L372 240 L372 330 Z" fill="#5b8cd6"/>
    </g>
    <g opacity=".22">
      <path d="M128 176 C240 210 330 180 452 228" stroke="#b9d8e8" stroke-width="10" fill="none" filter="url(#r-blur)"/>
      <path d="M148 356 C248 320 350 352 438 314" stroke="#e7c7a0" stroke-width="6" fill="none" filter="url(#r-blur)"/>
    </g>
    <!-- царапины и блик -->
    <path d="M150 340 L240 190" stroke="#8fa6b5" stroke-width="1" opacity=".16"/>
    <path d="M300 370 L390 230" stroke="#8fa6b5" stroke-width="1" opacity=".12"/>
    <path d="M126 156 H454 V396 H126 Z" fill="none" stroke="#39444d" stroke-width="2"/>
    <path d="M138 168 H442 V384 H138 Z" fill="none" stroke="#07090b" stroke-width="6" opacity=".55"/>
    <g transform="translate(432 170)">
      <circle r="4" fill="#ff3b3b"/>
      <circle r="9" fill="#ff3b3b" opacity=".16"/>
    </g>
    <text x="146" y="390" font-family="monospace" font-size="10" fill="#5e707c" opacity=".55">OBS-4C / REC</text>
  </g>

  <!-- вентиляция -->
  <g transform="translate(1030 86)">
    <rect width="96" height="88" fill="#0a0d10" stroke="#2b343d" stroke-width="2"/>
    <image href="./assets/textures/vent.png" x="10" y="8" width="76" height="72" style="image-rendering:pixelated" opacity=".85"/>
    <rect x="4" y="82" width="88" height="4" fill="#05070a"/>
  </g>

  <!-- камера -->
  <g transform="translate(1418 70)">
    <path d="M18 0 V26" stroke="#2b333c" stroke-width="4"/>
    <image href="./assets/textures/camera.png" width="72" height="72" style="image-rendering:pixelated" opacity=".9"/>
    <circle cx="54" cy="18" r="3" fill="#ff3b3b" class="led-blink"/>
    <circle cx="54" cy="18" r="7" fill="#ff3b3b" opacity=".18"/>
  </g>

  <!-- дверь: тяжёлый шлюз, настоящие текстуры -->
  <g class="door-zone">
    <rect x="1214" y="98" width="330" height="454" rx="3" fill="#05070a" stroke="#2a333c" stroke-width="2"/>
    <rect x="1226" y="110" width="306" height="430" fill="#0a0d11" stroke="#3b4650" stroke-width="2"/>
    <path d="M1226 110 H1532 V540 H1226 Z" fill="none" stroke="#05070a" stroke-width="5"/>
    <!-- болты рамы -->
    <g fill="#39434d">
      <circle cx="1238" cy="122" r="3"/><circle cx="1520" cy="122" r="3"/>
      <circle cx="1238" cy="528" r="3"/><circle cx="1520" cy="528" r="3"/>
      <circle cx="1238" cy="320" r="2"/><circle cx="1520" cy="320" r="2"/>
    </g>
    <!-- полотно двери -->
    <image href="/assets/textures/door-blast.png" x="1240" y="124" width="278" height="402" preserveAspectRatio="xMidYMid slice" style="image-rendering:pixelated" opacity=".62"/>
    <rect x="1240" y="124" width="278" height="402" fill="#05080b" opacity=".58"/>
    <rect x="1240" y="124" width="278" height="402" fill="none" stroke="#080a0d" stroke-width="4"/>
    <path d="M1240 300 H1518" stroke="#1a2128" stroke-width="2" opacity=".55"/>
    <!-- блик и грязь -->
    <path d="M1250 136 C1330 170 1440 150 1508 190" stroke="#9fb3c0" stroke-width="1" opacity=".08" fill="none"/>
    <image href="/assets/textures/dirtlight.png" x="1240" y="124" width="278" height="402" opacity=".16" style="mix-blend-mode:overlay"/>
    <!-- простая служебная табличка без логотипа -->
    <g transform="translate(1262 148)" opacity=".5">
      <rect width="104" height="30" rx="2" fill="#0b0e12" stroke="#2f3942" stroke-width="1"/>
      <text x="9" y="13" font-family="monospace" font-size="6" fill="#7c8792" letter-spacing="1">AIRLOCK 04</text>
      <text x="9" y="24" font-family="monospace" font-size="5" fill="#58636d" letter-spacing="1">AUTHORIZED PERSONNEL</text>
    </g>
    <!-- статус-панель -->
    <g transform="translate(1262 466)">
      <rect width="150" height="28" fill="#090c10" stroke="#39434d" stroke-width="1"/>
      <circle cx="14" cy="14" r="3" fill="#ff4a4a" class="led-blink slow"/>
      <circle cx="14" cy="14" r="6" fill="#ff4a4a" opacity=".16"/>
      <text x="26" y="18" font-family="monospace" font-size="8" fill="#8b97a2" letter-spacing="1">LOCKED · 4-C</text>
    </g>
    <!-- номер и трафарет -->
    <text x="1408" y="486" font-family="monospace" font-size="26" fill="#5d6a75" opacity=".45" letter-spacing="4">4-C</text>
    <text x="1248" y="530" font-family="monospace" font-size="7" fill="#5d6a75" opacity=".6" letter-spacing="1">QILLU SECTOR LUST · DECK -4 · AIRLOCK 04</text>
    <!-- ручка -->
    <path d="M1446 300 V380" stroke="#12171d" stroke-width="10" stroke-linecap="round"/>
    <path d="M1446 300 V380" stroke="#4c5864" stroke-width="2" stroke-linecap="round" opacity=".6"/>
  </g>

  <!-- рубильник блокировки слева от двери -->
  <g class="door-switch" transform="translate(1120 300)" opacity=".42">
    <path d="M52 -20 V-52" stroke="#222a32" stroke-width="3" opacity=".65"/>
    <rect x="-10" y="-10" width="112" height="128" rx="2" fill="#07090c" stroke="#1d242b" stroke-width="1.2"/>
    <rect x="-5" y="-5" width="102" height="118" rx="1" fill="none" stroke="#10151a" stroke-width="1"/>
    <g transform="translate(6 4)" opacity=".55">
      <image href="/assets/textures/switch-frame.png" width="88" height="88" style="image-rendering:pixelated"/>
      <image href="/assets/textures/switch-base.png" width="88" height="88" style="image-rendering:pixelated"/>
      <image href="/assets/textures/switch-off.png" width="88" height="88" style="image-rendering:pixelated"/>
      <image href="/assets/textures/switch-button.png" width="88" height="88" style="image-rendering:pixelated"/>
    </g>
    <text x="0" y="108" font-family="monospace" font-size="6" fill="#5d6a75" letter-spacing="1" opacity=".7">DOOR LOCK</text>
    <text x="0" y="118" font-family="monospace" font-size="5" fill="#46525c" letter-spacing="1" opacity=".6">БЛОКИРОВКА · PULL</text>
    <circle cx="96" cy="102" r="2.5" fill="#7a3a3a" opacity=".7"/>
    <path d="M-10 126 H102" stroke="#12171c" stroke-width="1" opacity=".8"/>
  </g>



  <!-- хронометр -->
  <g transform="translate(1032 110)">
    <rect width="150" height="44" rx="2" fill="#080b0e" stroke="#2e3841" stroke-width="1"/>
    <text class="room-clock" x="12" y="30" font-family="monospace" font-size="24" fill="#e0a45a" letter-spacing="3">02:14</text>
    <text x="104" y="18" font-family="monospace" font-size="7" fill="#6d6a5f" letter-spacing="1">STN TIME</text>
    <circle cx="132" cy="30" r="2.5" fill="#e0a45a" opacity=".7"/>
  </g>

  <!-- служебный плакат -->
  <g transform="translate(58 432)">
    <rect width="126" height="74" fill="#0c0f12" stroke="#2a333b" stroke-width="1"/>
    <path d="M8 8 H118 V66 H8 Z" fill="none" stroke="#3a2a4c" stroke-width="1"/>
    <text x="14" y="24" font-family="monospace" font-size="8" fill="#8d74a5" letter-spacing="1">QILLU LEGAL</text>
    <text x="14" y="38" font-family="monospace" font-size="7" fill="#5e5268">ПРОТОКОЛ — ЭТО</text>
    <text x="14" y="48" font-family="monospace" font-size="7" fill="#5e5268">ФОРМА ЗАБОТЫ</text>
    <rect x="14" y="56" width="62" height="2" fill="#5e5268" opacity=".5"/>
    <rect x="82" y="52" width="32" height="12" fill="#7a3fa4" opacity=".25"/>
  </g>

  <!-- маленькая деталь: стикер на раме зеркала -->
  <g transform="translate(392 400) rotate(4)" opacity=".65">
    <rect width="58" height="16" fill="#151018" stroke="#3a2440" stroke-width=".5"/>
    <text x="5" y="11" font-family="monospace" font-size="6" fill="#9a7bb0" letter-spacing="1">NO FUTURE</text>
  </g>

  <!-- растение у двери (силуэт) -->
  <g transform="translate(1530 470)" opacity=".55">
    <image href="./assets/textures/plant.png" width="72" height="72" style="image-rendering:pixelated"/>
  </g>

  <!-- пыль на полу -->
  <path d="M0 600 C300 580 800 620 1200 592 C1400 580 1520 596 1600 588" stroke="#1a1f24" stroke-width="2" fill="none" opacity=".4"/>
</svg>
`;
}

export function tableMarkup(): string {
  return `
<svg class="table" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="t-top" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#332115"/>
      <stop offset="0.35" stop-color="#1d120b"/>
      <stop offset="0.72" stop-color="#0f0805"/>
      <stop offset="1" stop-color="#050302"/>
    </linearGradient>
    <linearGradient id="t-edge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b4a2c"/>
      <stop offset="0.2" stop-color="#3a2414"/>
      <stop offset="1" stop-color="#0c0806"/>
    </linearGradient>
    <linearGradient id="t-front" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22150d"/>
      <stop offset="1" stop-color="#050302"/>
    </linearGradient>
    <radialGradient id="t-spot" cx="0.46" cy="0.12" r="0.62">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity=".5"/>
      <stop offset="0.4" stop-color="#c8863e" stop-opacity=".12"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <filter id="t-blur"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>

  <!-- столешница: ровная, с лёгкой перспективой -->
  <path d="M210 520 H1390 L1432 800 H168 Z" fill="url(#t-top)"/>
  <path d="M210 520 H1390 L1432 800 H168 Z" fill="url(#t-spot)" opacity=".9"/>
  <!-- кромка -->
  <path d="M168 800 H1432 L1408 856 H192 Z" fill="url(#t-edge)"/>
  <path d="M168 800 H1432" stroke="#a8784a" stroke-width="2" opacity=".35"/>
  <!-- передняя панель -->
  <path d="M192 856 H1408 L1388 900 H212 Z" fill="url(#t-front)"/>
  <path d="M192 856 H1408" stroke="#3a2517" stroke-width="2" opacity=".7"/>

  <!-- текстура дерева -->
  <g opacity=".32" stroke="#a5774a" fill="none">
    <path d="M206 542 C480 534 1080 546 1398 538" stroke-width="1"/>
    <path d="M198 570 C480 562 1100 574 1408 566" stroke-width=".8"/>
    <path d="M190 602 C480 594 1110 606 1418 598" stroke-width="1"/>
    <path d="M182 638 C480 630 1120 642 1428 634" stroke-width=".7"/>
    <path d="M176 676 C480 668 1130 680 1436 672" stroke-width="1"/>
    <path d="M170 716 C480 708 1140 720 1442 712" stroke-width=".6"/>
    <path d="M166 758 C480 750 1150 762 1446 754" stroke-width=".5"/>
  </g>
  <g opacity=".18" stroke="#0a0604" fill="none">
    <path d="M230 548 C520 540 780 552 1080 544 C1240 540 1380 546 1400 542" stroke-width="2"/>
    <path d="M180 742 C520 734 960 746 1430 738" stroke-width="3"/>
  </g>

  <!-- царапины -->
  <g stroke="#b78a5a" opacity=".16">
    <path d="M360 590 L520 602"/>
    <path d="M980 620 L1120 610"/>
    <path d="M700 700 L780 690"/>
  </g>

  <!-- объём: фаска дальней кромки -->
  <path d="M210 520 H1390 L1404 538 H196 Z" fill="#7a5432" opacity=".55"/>
  <path d="M196 538 H1404" stroke="#120b07" stroke-width="3" opacity=".8"/>
  <path d="M210 520 H1390" stroke="#c79a63" stroke-width="1" opacity=".35"/>
  <path d="M196 538 H1404" stroke="#2a1a10" stroke-width="1" opacity=".7"/>

  <!-- объём: боковые кромки и тень под столом -->
  <ellipse cx="800" cy="846" rx="690" ry="54" fill="#000" opacity=".55" filter="url(#t-blur)"/>
  <path d="M210 520 L168 800 L154 806 L198 526 Z" fill="#2a1a10"/>
  <path d="M1390 520 L1432 800 L1446 806 L1402 526 Z" fill="#1a100a"/>
  <path d="M168 800 H1432 L1418 818 H182 Z" fill="#5a3a22" opacity=".5"/>
  <path d="M182 818 H1418 L1408 856 H192 Z" fill="url(#t-front)"/>
  <path d="M182 818 H1418" stroke="#9a7048" stroke-width="1" opacity=".45"/>

  <!-- тень от лампы -->
  <ellipse cx="800" cy="604" rx="360" ry="86" fill="#ffd9a0" opacity=".07" filter="url(#t-blur)"/>

  <!-- блик по кромке -->
  <path d="M180 512 C500 496 1100 512 1430 500" stroke="#e7b77b" stroke-width="1.5" opacity=".18"/>
</svg>
`;
}

export function lampMarkup(): string {
  return `
<svg class="lamp" viewBox="0 0 260 360" aria-hidden="true">
  <defs>
    <linearGradient id="l-metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1a1c1e"/>
      <stop offset="0.3" stop-color="#4a443a"/>
      <stop offset="0.55" stop-color="#8a744f"/>
      <stop offset="0.75" stop-color="#2e2a23"/>
      <stop offset="1" stop-color="#0c0c0b"/>
    </linearGradient>
    <linearGradient id="l-inner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b2317"/>
      <stop offset="0.6" stop-color="#8a622f"/>
      <stop offset="1" stop-color="#ffcf8a"/>
    </linearGradient>
    <radialGradient id="l-bulb" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff6df"/>
      <stop offset="0.35" stop-color="#ffd79a"/>
      <stop offset="0.7" stop-color="#ffb45c" stop-opacity=".7"/>
      <stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/>
    </radialGradient>
    <filter id="l-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="14" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <path d="M130 0 V86" stroke="#14161a" stroke-width="5"/>
  <path d="M130 0 V86" stroke="#3a3f45" stroke-width="1.5" opacity=".5"/>
  <path d="M94 96 C94 84 166 84 166 96 L166 108 H94 Z" fill="#1b1e22" stroke="#3d4147" stroke-width="1"/>
  <path d="M92 108 H168 L202 196 C202 208 58 208 58 196 Z" fill="url(#l-metal)"/>
  <path d="M62 190 C62 202 198 202 198 190 L196 199 C194 210 66 210 64 199 Z" fill="#0b0c0d"/>
  <path d="M74 196 C74 204 186 204 186 196 L183 188 C180 196 80 196 77 188 Z" fill="url(#l-inner)" opacity=".9"/>
  <ellipse cx="130" cy="202" rx="22" ry="7" fill="#3a2a16"/>
  <circle cx="130" cy="218" r="15" fill="url(#l-bulb)" filter="url(#l-glow)"/>
  <circle cx="130" cy="218" r="7" fill="#fff3d6"/>
  <path d="M130 226 C130 250 130 262 130 278" stroke="#ffcf8a" stroke-width="1" opacity=".25"/>
  <path d="M168 108 C182 108 188 116 188 124" stroke="#5b5548" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M130 208 V226" stroke="#5a4a32" stroke-width="2"/>
  <path d="M146 110 C154 110 158 114 158 118" stroke="#b99b6a" stroke-width="1" opacity=".3" fill="none"/>
  <!-- цепочка -->
  <path d="M158 112 C162 126 160 142 156 156" stroke="#6b604d" stroke-width="1" opacity=".55" fill="none"/>
  <circle cx="156" cy="160" r="2" fill="#8a744f"/>
</svg>
`;
}
export const HAIR_SPILL =
  '<svg viewBox="0 0 330 320" aria-hidden="true">' +
  '<defs><linearGradient id="hs-a" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#5d1d86"/><stop offset=".55" stop-color="#3a0f56"/><stop offset="1" stop-color="#1a0625"/>' +
  '</linearGradient><linearGradient id="hs-b" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#a45fe0"/><stop offset="1" stop-color="#4c156f" stop-opacity=".1"/></linearGradient></defs>' +
  '<path d="M270 0 C236 58 206 128 190 206 C180 254 176 292 178 320 L212 320 C206 276 214 226 232 176 C250 124 278 66 300 18 Z" fill="url(#hs-a)"/>' +
  '<path d="M292 0 C270 70 250 150 246 232 C244 268 246 296 250 320 L276 320 C270 280 272 242 282 198 C296 138 312 74 324 20 Z" fill="url(#hs-a)" opacity=".85"/>' +
  '<path d="M214 20 C194 94 178 178 174 262" stroke="url(#hs-b)" stroke-width="2" fill="none" opacity=".55"/>' +
  '<path d="M248 10 C238 92 230 176 232 260" stroke="#8d43c7" stroke-width="1.4" fill="none" opacity=".35"/>' +
  '<path d="M196 120 C186 186 182 250 186 312" stroke="#2a0b3f" stroke-width="5" fill="none" opacity=".4"/>' +
  '</svg>';
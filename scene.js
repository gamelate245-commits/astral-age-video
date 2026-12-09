// Astral Age — "One Minute of Star Magic" (60s, vertical 720x1280)
// Scene script for the stickman-animator engine (render.py + headless Chromium).
// Original story: Astra, a hooded traveller, walks the star road, wakes the
// Starkeeper, receives a star, and lights the sky. 8 shots x 7.5s; the judge's
// 8 stills land mid-shot, so every shot is a distinct, finished image.
const W = 720, H = 1280, GROUND = 1020, SHOT = 7.5;

// --- deterministic pseudo-random (mulberry32) ---
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261209);
const STARS = [];
for (let i = 0; i < 150; i++) {
  STARS.push({ x: rnd() * W, y: rnd() * 1000, r: 0.6 + rnd() * 1.8, ph: rnd() * 6.28, sp: 0.4 + rnd() * 1.6 });
}
const RIDGE = [[0, 1030], [90, 1006], [190, 1024], [300, 1002], [420, 1022], [540, 1004], [640, 1020], [720, 1008]];

function starsSVG(t) {
  let s = "";
  for (const st of STARS) {
    const o = (0.35 + 0.65 * Math.abs(Math.sin(t * st.sp + st.ph))).toFixed(2);
    s += `<circle cx="${st.x.toFixed(0)}" cy="${st.y.toFixed(0)}" r="${st.r.toFixed(1)}" fill="#fff" opacity="${o}"/>`;
  }
  return s;
}
function ridgeSVG() {
  const pts = RIDGE.map((p) => p.join(",")).join(" ");
  return `<polygon points="0,1280 0,1030 ${pts} 720,1280" fill="#0d0618"/>`;
}
function groundGlowSVG(x, color, op) {
  return `<ellipse cx="${x}" cy="${GROUND + 6}" rx="150" ry="26" fill="${color}" opacity="${op}"/>`;
}
function softBlob(cx, cy, rx, ry, color, op) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#soft${color})" opacity="${op}"/>`;
}
function softDefs() {
  const g = (id, c) => `<radialGradient id="soft${c}"><stop offset="0" stop-color="${c}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${c}" stop-opacity="0.18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  return `<defs>${g("violet", "#7b2ff7")}${g("magenta", "#ff2e88")}${g("teal", "#00e5ff")}${g("gold", "#ffd166")}${g("white", "#ffffff")}
  <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#e8a34c"/></linearGradient></defs>`;
}
function planetSVG(cx, cy, r) {
  return `<defs><radialGradient id="pl" cx="0.42" cy="0.38" r="0.75">
    <stop offset="0" stop-color="#fff3c4"/><stop offset="0.55" stop-color="#f2b95c"/><stop offset="1" stop-color="#b96a2e"/>
  </radialGradient></defs>
  <g transform="rotate(-18 ${cx} ${cy})">
    <ellipse cx="${cx}" cy="${cy}" rx="${r * 1.76}" ry="${r * 0.32}" fill="none" stroke="#ffd166" stroke-width="7" opacity="0.55"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r * 2.05}" ry="${r * 0.42}" fill="none" stroke="#ffd166" stroke-width="2.5" opacity="0.3"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pl)"/>`;
}
function constellationSVG(t, pts, lightT) {
  // pts: [[x,y],...]; lines + stars light up progressively with lightT (0..1)
  let s = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const on = Math.min(1, Math.max(0, lightT * pts.length - i));
    s += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[i + 1][0]}" y2="${pts[i + 1][1]}" stroke="#9fd8ff" stroke-width="2" opacity="${(on * 0.8).toFixed(2)}"/>`;
  }
  pts.forEach((p, i) => {
    const on = Math.min(1, Math.max(0, lightT * pts.length - i));
    const tw = 0.6 + 0.4 * Math.sin(t * 2 + i);
    s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" opacity="${(on * tw).toFixed(2)}"/><circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#9fd8ff" opacity="${(on * 0.25).toFixed(2)}"/>`;
  });
  return s;
}
function sigilSVG(t, cx, cy, R) {
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ticks += `<line x1="${(cx + Math.cos(a) * (R - 14)).toFixed(0)}" y1="${(cy + Math.sin(a) * (R - 14)).toFixed(0)}" x2="${(cx + Math.cos(a) * (R + 6)).toFixed(0)}" y2="${(cy + Math.sin(a) * (R + 6)).toFixed(0)}" stroke="#ffd166" stroke-width="3"/>`;
  }
  let runes = "";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    runes += `<circle cx="${(cx + Math.cos(a) * (R * 0.78)).toFixed(0)}" cy="${(cy + Math.sin(a) * (R * 0.78)).toFixed(0)}" r="7" fill="#7df9ff" opacity="0.9"/>`;
  }
  const rot = (t * 9).toFixed(1);
  const pulse = (0.65 + 0.35 * Math.sin(t * 2.4)).toFixed(2);
  return `<g opacity="${pulse}">
    <circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="url(#softgold)" opacity="0.5"/>
    <g transform="rotate(${rot} ${cx} ${cy})">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#ffd166" stroke-width="3" opacity="0.85"/>
      <circle cx="${cx}" cy="${cy}" r="${R * 0.78}" fill="none" stroke="#7df9ff" stroke-width="2" opacity="0.6"/>
      ${ticks}${runes}
    </g>
    <path d="M${cx},${cy - 26} L${cx + 6},${cy - 6} L${cx + 26},${cy} L${cx + 6},${cy + 6} L${cx},${cy + 26} L${cx - 6},${cy + 6} L${cx - 26},${cy} L${cx - 6},${cy - 6} Z" fill="#ffd166"/>
  </g>`;
}
function portalSVG(t, cx, cy, R) {
  let arcs = "";
  for (let k = 0; k < 3; k++) {
    const rr = R - k * 34, rot = ((k % 2 ? -1 : 1) * t * (26 + k * 12)).toFixed(1);
    arcs += `<g transform="rotate(${rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${k === 0 ? "#7df9ff" : k === 1 ? "#ff7ad9" : "#ffd166"}" stroke-width="${10 - k * 2}" stroke-dasharray="${(rr * 0.9).toFixed(0)} ${(rr * 0.55).toFixed(0)}" opacity="0.85"/></g>`;
  }
  const pulse = (0.7 + 0.3 * Math.sin(t * 3)).toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${R + 60}" fill="url(#softmagenta)" opacity="${pulse}"/>${arcs}
  <circle cx="${cx}" cy="${cy}" r="${R * 0.42}" fill="url(#softwhite)" opacity="0.9"/>
  <circle cx="${cx}" cy="${cy}" r="55" fill="#eaf6ff" opacity="0.85"/>`;
}
function chromeIslandSVG(t, cx, cy, s, ph) {
  const bob = Math.sin(t * 0.9 + ph) * 12;
  return `<g transform="translate(${cx} ${cy + bob}) scale(${s})">
    <polygon points="0,-70 62,-10 30,58 -30,58 -62,-10" fill="#c9d6e8" stroke="#ffffff" stroke-width="2" opacity="0.95"/>
    <polygon points="0,-70 62,-10 0,0" fill="#ffffff" opacity="0.55"/>
    <polygon points="0,-70 -62,-10 0,0" fill="#7d8aa5" opacity="0.5"/>
    <circle cx="0" cy="-92" r="10" fill="#7df9ff" opacity="0.9"/>
  </g>`;
}
function auroraSVG(t) {
  const rib = (base, amp, col, ph, wdt) => {
    let d = "";
    for (let x = -20; x <= 740; x += 40) {
      const y = base + Math.sin(x * 0.011 + t * 1.1 + ph) * amp + Math.sin(x * 0.004 - t * 0.6) * 22;
      d += (x === -20 ? "M" : "L") + x + "," + y.toFixed(0);
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wdt}" stroke-linecap="round" opacity="0.5"/>`;
  };
  return rib(300, 42, "#00e5ff", 0, 26) + rib(420, 52, "#ff7ad9", 2.1, 30) + rib(540, 36, "#9d7bea", 4.2, 22);
}
function starSpiritSVG(t, cx, cy) {
  const bob = Math.sin(t * 1.5) * 10;
  const y = cy + bob;
  let sparks = "";
  for (let i = 0; i < 5; i++) {
    const a = t * 0.8 + (i / 5) * 6.28, r = 78 + 10 * Math.sin(t * 2 + i * 2);
    sparks += `<circle cx="${(cx + Math.cos(a) * r).toFixed(0)}" cy="${(y + Math.sin(a) * r * 0.7).toFixed(0)}" r="3" fill="#fff" opacity="${(0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i))).toFixed(2)}"/>`;
  }
  return `<g>
    <circle cx="${cx}" cy="${y}" r="95" fill="url(#softgold)" opacity="0.85"/>
    <circle cx="${cx}" cy="${y}" r="48" fill="#ffe9a8" stroke="#ffd166" stroke-width="3"/>
    <circle cx="${cx - 16}" cy="${y - 6}" r="5" fill="#241145"/><circle cx="${cx + 16}" cy="${y - 6}" r="5" fill="#241145"/>
    <path d="M${cx - 14},${y + 12} Q${cx},${y + 24} ${cx + 14},${y + 12}" fill="none" stroke="#241145" stroke-width="3" stroke-linecap="round"/>
    ${sparks}</g>`;
}
function giftStarSVG(t, cx, cy, s) {
  const p = 1 + 0.15 * Math.sin(t * 4);
  return `<g transform="translate(${cx} ${cy}) scale(${(s * p).toFixed(2)})">
    <path d="M0,-30 L7,-7 L30,0 L7,7 L0,30 L-7,7 L-30,0 L-7,-7 Z" fill="#ffd166" opacity="0.45" transform="scale(1.8)"/>
    <path d="M0,-30 L7,-7 L30,0 L7,7 L0,30 L-7,7 L-30,0 L-7,-7 Z" fill="#ffe9a8" stroke="#ffd166" stroke-width="2"/>
  </g>`;
}
function titleSVG(t, t0, t1, y, main, sub) {
  const fadeIn = Math.min(1, (t - t0) / 1.2), fadeOut = Math.min(1, (t1 - t) / 1.0);
  const o = Math.max(0, Math.min(fadeIn, fadeOut));
  if (o <= 0.01) return "";
  return `<g opacity="${o.toFixed(2)}" text-anchor="middle" font-family="Georgia, 'Liberation Serif', serif">
    <text x="360" y="${y}" font-size="66" letter-spacing="8" fill="url(#goldText)">ASTRAL AGE</text>
    <text x="360" y="${y + 46}" font-size="24" letter-spacing="2" fill="#cfe8ff">${sub}</text>
  </g>`;
}

// --- the hooded traveller "Astra" (custom SVG prop character) ---
// x, feetY = feet position; s = scale; arm = down|up|point|wave|bow; leanDeg; walk (bool)
function travellerSVG(t, x, feetY, s, arm, leanDeg, walk) {
  const bob = walk ? Math.abs(Math.sin(t * 5.2)) * -5 : Math.sin(t * 1.2) * -2;
  const sway = walk ? Math.sin(t * 5.2) * 5 : Math.sin(t * 1.1) * 2;
  const y = feetY + bob;
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3b2166" stroke-width="11" stroke-linecap="round"/>`;
  let armR, armL;
  if (arm === "up") { armR = line(16, -128, 34, -184); armL = line(-16, -128, -34, -184); }
  else if (arm === "point") { armR = line(16, -128, 60, -166); armL = line(-16, -128, -30, -78); }
  else if (arm === "wave") { const w = Math.sin(t * 7) * 10; armR = line(16, -128, 38 + w, -182); armL = line(-16, -128, -30, -78); }
  else if (arm === "bow") { armR = line(16, -128, 30, -66); armL = line(-16, -128, -30, -66); }
  else { armR = line(16, -128, 44, -58); armL = line(-16, -128, -44, -58); }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s}) rotate(${leanDeg})">
    <path d="M-38,0 C-44,-60 -30,-112 -20,-128 L20,-128 C30,-112 44,-60 38,0 Q${sway.toFixed(1)},12 -38,0 Z" fill="#3b2166" stroke="#8b6fd8" stroke-width="2"/>
    ${armR}${armL}
    <circle cx="0" cy="-104" r="6" fill="none" stroke="#ffd166" stroke-width="2"/>
    <circle cx="0" cy="-104" r="2" fill="#ffd166"/>
    <path d="M-22,-130 C-30,-165 -12,-178 0,-178 C12,-178 30,-165 22,-130 C10,-142 -10,-142 -22,-130 Z" fill="#2c1749" stroke="#8b6fd8" stroke-width="2"/>
    <ellipse cx="0" cy="-152" rx="11" ry="13" fill="#12081f"/>
    <circle cx="-4.5" cy="-154" r="2.2" fill="#7df9ff"/><circle cx="4.5" cy="-154" r="2.2" fill="#7df9ff"/>
    <circle cx="-4.5" cy="-154" r="4.5" fill="#7df9ff" opacity="0.3"/><circle cx="4.5" cy="-154" r="4.5" fill="#7df9ff" opacity="0.3"/>
  </g>`;
}

// --- backgrounds per shot ---
function bgShot(t, shot) {
  const defs = softDefs();
  const stars = starsSVG(t);
  const ridge = ridgeSVG();
  if (shot === 0) {
    return `${defs}<defs><linearGradient id="bg0" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0620"/><stop offset="0.55" stop-color="#241145"/><stop offset="1" stop-color="#3d1a5e"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg0)"/>
    ${softBlob(150, 330, 260, 150, "violet", 0.9)}${softBlob(600, 700, 280, 170, "magenta", 0.8)}${softBlob(330, 120, 220, 110, "teal", 0.7)}
    ${stars}${planetSVG(540, 250, 105)}${ridge}`;
  }
  if (shot === 1) {
    return `${defs}<defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#04182e"/><stop offset="0.55" stop-color="#0b2a4d"/><stop offset="1" stop-color="#123a5c"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg1)"/>
    ${softBlob(200, 260, 240, 130, "teal", 0.8)}${softBlob(560, 640, 260, 150, "violet", 0.7)}
    ${stars}${constellationSVG(t, [[90, 260], [210, 190], [330, 240], [450, 160], [570, 220], [640, 150]], (t - SHOT) / SHOT)}
    <polygon points="60,1020 86,870 112,1020" fill="#7c5cbf"/><polygon points="120,1020 138,910 156,1020" fill="#9d7bea"/>
    <polygon points="600,1020 626,850 652,1020" fill="#5aa9e6"/><polygon points="660,1020 678,900 696,1020" fill="#7c5cbf"/>
    ${ridge}`;
  }
  if (shot === 2) {
    return `${defs}<defs><linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12082e"/><stop offset="0.55" stop-color="#2c1258"/><stop offset="1" stop-color="#451a6e"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg2)"/>
    ${softBlob(360, 420, 300, 220, "violet", 0.9)}${softBlob(120, 800, 240, 150, "magenta", 0.7)}
    ${stars}${sigilSVG(t, 360, 430, 190)}${ridge}`;
  }
  if (shot === 3) {
    return `${defs}<defs><linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a0b33"/><stop offset="0.5" stop-color="#3d1150"/><stop offset="1" stop-color="#0b2a4d"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg3)"/>
    ${softBlob(360, 560, 320, 240, "magenta", 0.9)}${softBlob(140, 220, 220, 130, "teal", 0.7)}
    ${stars}${portalSVG(t, 360, 560, 210)}
    ${chromeIslandSVG(t, 130, 300, 0.8, 0)}${chromeIslandSVG(t, 600, 820, 0.65, 2)}${ridge}`;
  }
  if (shot === 4 || shot === 5) {
    return `${defs}<defs><linearGradient id="bg4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#061a3a"/><stop offset="0.55" stop-color="#0d2f5e"/><stop offset="1" stop-color="#123a5c"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg4)"/>
    ${softBlob(360, 430, 320, 230, "gold", shot === 5 ? 1.0 : 0.8)}${softBlob(140, 760, 240, 150, "teal", 0.7)}
    ${stars}${chromeIslandSVG(t, 120, 260, 0.7, 1)}${chromeIslandSVG(t, 610, 300, 0.75, 3)}${ridge}`;
  }
  if (shot === 6) {
    return `${defs}<defs><linearGradient id="bg6" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1030"/><stop offset="0.55" stop-color="#1c2a5e"/><stop offset="1" stop-color="#2c1a5e"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg6)"/>
    ${softBlob(360, 300, 300, 180, "teal", 0.8)}${softBlob(560, 700, 260, 160, "magenta", 0.7)}
    ${stars}${auroraSVG(t)}
    ${constellationSVG(t, [[210, 210], [280, 150], [360, 185], [440, 150], [510, 210], [360, 260]], Math.min(1, (t - 45) / 3))}
    ${ridge}`;
  }
  // shot 7 — dawn bookend
  return `${defs}<defs><linearGradient id="bg7" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#160a2e"/><stop offset="0.5" stop-color="#3d1a5e"/><stop offset="0.8" stop-color="#8a3a6e"/><stop offset="1" stop-color="#c96a4a"/>
  </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg7)"/>
  ${softBlob(150, 330, 260, 150, "violet", 0.9)}${softBlob(600, 700, 280, 170, "magenta", 0.8)}${softBlob(360, 1080, 420, 160, "gold", 0.9)}
  ${stars}${planetSVG(540, 250, 105)}${ridge}`;
}

scene = new Scene({ w: W, h: H, bg: (t) => bgShot(t, Math.min(7, Math.floor(t / SHOT))) });
scene.camera(0, { zoom: 1, dur: 0 });
scene.camera(0.1, { zoom: 1.07, dur: 7.4, ease: "inOutCubic" });
scene.camera(45, { zoom: 1.07, dur: 0 });
scene.camera(45.1, { zoom: 1.0, dur: 7.4, ease: "inOutCubic" });

// traveller in every shot
scene.prop(0, 60, (t) => {
  const shot = Math.min(7, Math.floor(t / SHOT));
  const lt = t - shot * SHOT; // time inside shot
  if (shot === 0) return groundGlowSVG(360, "#7b2ff7", 0.35) + travellerSVG(t, 360, GROUND, 2.0, "down", 0, false);
  if (shot === 1) { const x = 110 + (lt / SHOT) * 500; return groundGlowSVG(x, "#00e5ff", 0.3) + travellerSVG(t, x, GROUND, 1.6, "down", 4, true); }
  if (shot === 2) return groundGlowSVG(360, "#ffd166", 0.35) + travellerSVG(t, 360, GROUND, 1.7, "point", 0, false);
  if (shot === 3) { const x = 200 + (lt / SHOT) * 160; return groundGlowSVG(x, "#ff7ad9", 0.3) + travellerSVG(t, x, GROUND, 1.6, "down", 4, true); }
  if (shot === 4) return groundGlowSVG(360, "#ffd166", 0.35) + travellerSVG(t, 360, GROUND, 1.7, "bow", 12, false);
  if (shot === 5) return groundGlowSVG(360, "#ffd166", 0.45) + travellerSVG(t, 360, GROUND, 1.7, "up", 0, false);
  if (shot === 6) return groundGlowSVG(360, "#00e5ff", 0.4) + travellerSVG(t, 360, GROUND, 1.8, "up", 0, false);
  return groundGlowSVG(360, "#ffd166", 0.4) + travellerSVG(t, 360, GROUND, 2.0, "wave", 0, false);
});
// the Starkeeper (shots 4-5): floats down, hovers, then rises away
scene.prop(30, 45, (t) => {
  const lt = t - 30;
  const cy = lt < 1.5 ? 120 + (lt / 1.5) * 330 : lt > 13 ? 450 - ((lt - 13) / 2) * 330 : 450;
  return starSpiritSVG(t, 360, cy);
});
// the gift star: descends from the spirit into Astra's raised hands, then stays held high
scene.prop(37.5, 60, (t) => {
  if (t < 41) { const u = (t - 37.5) / 3.5; return giftStarSVG(t, 360, 470 + u * 220, 1.0); }
  if (t < 45) return giftStarSVG(t, 360, 690, 1.1);
  return giftStarSVG(t, 360, 620, 1.25);
});
// light burst at the handover (shot 5, t 41-43), centred on Astra's hands
scene.prop(41, 43, (t) => {
  const u = (t - 41) / 2;
  return `<circle cx="360" cy="690" r="${(60 + u * 260).toFixed(0)}" fill="none" stroke="#ffe9a8" stroke-width="${(10 - u * 8).toFixed(1)}" opacity="${(0.9 * (1 - u)).toFixed(2)}"/>`;
});
// titles (kept below the planet so the gold letters stay readable)
scene.prop(0, 7.5, (t) => titleSVG(t, 1.0, 7.5, 430, 0, "a one-minute star spell"));
scene.prop(52.5, 60, (t) => titleSVG(t, 54.0, 60, 430, 0, "the journey begins"));
// caption in shot 4
scene.prop(30, 37.5, (t) => {
  const o = Math.max(0, Math.min((t - 31) / 1.0, (37.5 - t) / 1.0));
  if (o <= 0.01) return "";
  return `<text x="360" y="880" font-family="Georgia, 'Liberation Serif', serif" font-size="26" font-style="italic" fill="#dfeaff" text-anchor="middle" opacity="${o.toFixed(2)}">The Starkeeper wakes</text>`;
});

DURATION = 60;

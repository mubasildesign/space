// One small live piece per tool. Key = the tool's page link.
// html: markup inside the tile. run(root): optional; returns a frame function (time in ms, pointer {x,y,on} from -1 to 1).
// A tool with no piece here gets a moving stack of its icon.
window.ART = (() => {
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fit = (c) => { // canvas sized to its box, sharp on any screen
  const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.offsetWidth * d), h = Math.round(c.offsetHeight * d);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [w, h, d, r];
};

let MOUSE = null; addEventListener('pointermove', e => MOUSE = [e.clientX, e.clientY], { passive: true });
const A = {};

A['pixel-trichy'] = { html: `<div class="tri"><img src="art/srirangam.webp" alt="" draggable="false"></div>`,
  run(el) { const i = el.querySelector('img'); let x = 0, y = 0;
    return (t, p) => { const k = still ? 0 : 1, gx = p.on ? p.x : Math.sin(t / 9000) * .7 * k, gy = p.on ? p.y : Math.cos(t / 11000) * .7 * k; x += (gx - x) * .04; y += (gy - y) * .04; i.style.transform = `translate(${-x * 5}%,${-y * 5}%) scale(1.14)`; }; } };

const eye = (n, cx, d) => `<g class="ey ey${n}"><circle cx="${cx}" cy="26" r="9.6" fill="#fff"/><circle cx="${cx}" cy="26" r="7.4" stroke="#5c1240" stroke-width="1.5"/><circle class="pu" cx="${cx}" cy="26" r="3.9" fill="#2a0419" stroke="none"/></g><path d="${d}"/>`;
A.tadaa = { html: `<svg class="tad" viewBox="0 0 143 42" fill="none" stroke="#fff" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 8V29.2Q9.5 35.6 15.6 35.6M3.5 17.5H15.6"/><circle cx="31.6" cy="26" r="9.6"/><path d="M41.2 16.4V31.4Q41.2 35.6 44.6 35.6"/><circle cx="63" cy="26" r="9.6"/><path d="M72.6 6V31.4Q72.6 35.6 76 35.6"/>${eye(1, 94.4, 'M104 16.4V31.4Q104 35.6 107.4 35.6')}${eye(2, 125.8, 'M135.4 16.4V31.4Q135.4 35.6 138.8 35.6')}</svg>`,
  run(el) { const s = el.querySelector('svg'), P = [...el.querySelectorAll('.pu')], pos = [[0, 0], [0, 0]]; 
    return t => { const m = MOUSE, r = s.getBoundingClientRect(), k = r.width / 143;
      P.forEach((c, i) => { const cx = r.left + (i ? 125.8 : 94.4) * k, cy = r.top + 26 * k; let dx = Math.sin(t / 1700), dy = .4;
        if (m) { dx = m[0] - cx; dy = m[1] - cy; } const l = Math.hypot(dx, dy) || 1, f = Math.min(1, l / (40 * (m ? 1 : .02))) * 2.6;
        pos[i][0] += (dx / l * f - pos[i][0]) * .16; pos[i][1] += (dy / l * f - pos[i][1]) * .16; c.setAttribute('transform', `translate(${pos[i][0]} ${pos[i][1]})`); }); }; } };

A['pocket-grid'] = { html: `<div class="pkt"><div class="scr"><canvas></canvas></div><div class="pad"><i></i><i></i><i></i><i></i><b></b></div></div>`,
  run(el) { const c = el.querySelector('canvas'), g = c.getContext('2d'), W = 17, H = 15; let S, f, dir, last = 0, score = 0;
    const has = (x, y) => S.some(q => q[0] === x && q[1] === y);
    const food = () => { do { f = [Math.random() * W | 0, 2 + Math.random() * (H - 2) | 0]; } while (has(...f)); };
    const reset = () => { S = [[8, 8], [7, 8], [6, 8], [5, 8], [4, 8], [3, 8]]; dir = [1, 0]; score = 0; f = [13, 5]; };
    const step = () => { const [hx, hy] = S[0]; let best = null, bs = 1e9; // greedy snake that checks how much room it leaves
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = hx + dx, y = hy + dy; if (x < 0 || y < 2 || x >= W || y >= H || has(x, y)) continue;
        const seen = new Set([x + ',' + y]), q = [[x, y]]; while (q.length && seen.size < S.length + 6) { const [a, b] = q.pop(); for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (u >= 0 && v >= 2 && u < W && v < H && !has(u, v) && !seen.has(u + ',' + v)) { seen.add(u + ',' + v); q.push([u, v]); } }
        const s = Math.abs(x - f[0]) + Math.abs(y - f[1]) + (seen.size < S.length + 6 ? 500 - seen.size : 0) + (dx === dir[0] && dy === dir[1] ? 0 : .3); if (s < bs) { bs = s; best = [dx, dy]; } }
      if (!best || S.length > 60) return reset(); dir = best; const n = [hx + dir[0], hy + dir[1]]; S.unshift(n); if (n[0] === f[0] && n[1] === f[1]) { score += 10; food(); } else S.pop(); };
    const G = { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71111', 8: '75757', 9: '75717' };
    reset();
    return t => { if (t - last > 130 && !(still && last)) { last = t; step(); } const [w, h] = fit(c), u = Math.min(w / W, h / H), ox = (w - u * W) / 2, oy = (h - u * H) / 2;
      g.fillStyle = '#a9b891'; g.fillRect(0, 0, w, h);
      const cell = (x, y, on) => { g.fillStyle = on ? '#1a2412' : '#9cab83'; const a = u * .08; g.fillRect(ox + x * u + a, oy + y * u + a, u - a * 2, u - a * 2); if (on) { g.fillStyle = '#a9b891'; g.fillRect(ox + x * u + u * .2, oy + y * u + u * .2, u * .6, u * .6); g.fillStyle = '#1a2412'; g.fillRect(ox + x * u + u * .3, oy + y * u + u * .3, u * .4, u * .4); } };
      for (let y = 2; y < H; y++) for (let x = 0; x < W; x++) cell(x, y, has(x, y) || (x === f[0] && y === f[1] && t % 500 < 340));
      const px = u * .27; g.fillStyle = '#1a2412'; String(score).padStart(4, '0').split('').forEach((n, i) => [...G[n]].forEach((r, y) => { for (let x = 0; x < 3; x++) if (r >> (2 - x) & 1) g.fillRect(ox + u * .2 + (i * 4 + x) * px, oy + u * .2 + y * px, px * .92, px * .92); }));
      g.fillRect(ox, oy + u * 1.82, u * W, Math.max(1, u * .07)); }; } };

A.cleo = { html: `<div class="cle"><p class="q"></p><p class="a"></p></div>`,
  run(el) { const [q, a] = el.querySelectorAll('p'), L = [['Do you ship to Madurai?', 'Yes, in 2 to 3 days. Delivery is free above ₹999.'], ['Can I return a saree?', 'You can, within 7 days, if the tag is still on it.'], ['Are you open on Sunday?', 'We open at 10 and close at 6 on Sundays.']];
    let i = 0, s = 0; q.textContent = L[0][0]; a.textContent = L[0][1];
    return t => { if (still) return; if (!s) s = t - 5200; const d = t - s;
      if (d > 7600) { s = t; i = (i + 1) % L.length; q.textContent = ''; a.textContent = ''; el.firstChild.className = 'cle'; return; }
      if (d < 5200 || i) { q.textContent = L[i][0].slice(0, d / 38 | 0); q.hidden = !q.textContent; const n = (d - 1900) / 24 | 0; a.hidden = d < 1150; el.firstChild.classList.toggle('dots', d < 1900); a.textContent = d < 1900 ? '\u00a0' : L[i][1].slice(0, n); } }; } };

const C = [['Kumkum', 'குங்குமம்', '#B81D2E'], ['Vermilion', 'சிவப்பு', '#E34234'], ['Tangerine', 'ஆரஞ்சு', '#F07C1F'], ['Turmeric', 'மஞ்சள்', '#E7A81E'], ['Banana', 'வாழைப்பழம்', '#F3E04B'], ['Sugarcane', 'கரும்பு', '#A6BF6A'], ['Parrot Green', 'கிளி பச்சை', '#3EA055'], ['Emerald', 'மரகதம்', '#17875A'], ['Peacock Blue', 'மயில் நீலம்', '#0F5F7C'], ['Sky', 'வானம்', '#6EB5E8'], ['Neel Blue', 'நீலம்', '#1F4E9E'], ['Jamun', 'நாவல்', '#5B2A86'], ['Lotus Pink', 'தாமரை', '#EFA4C0'], ['Gulab Rose', 'ரோஜா', '#E0457B']];
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; };
A['colors-of-india'] = { html: `<div class="coi">${C.map(c => `<i style="background:${c[2]};color:${lum(c[2]) > 140 ? '#1d1d1d' : '#fff'}"><span><b>${c[0]}</b><em lang="ta">${c[1]}</em><small>${c[2]}</small></span></i>`).join('')}</div>`,
  run(el) { const I = [...el.querySelectorAll('i')]; let k = 3, last = 0; const set = n => { if (n !== k || !last) { k = n; I.forEach((e, j) => e.classList.toggle('on', j === n)); } }; set(3); let over = false;
    el.addEventListener('pointerover', e => { const j = I.indexOf(e.target.closest('i')); if (j >= 0) { over = true; set(j); } }); el.addEventListener('pointerleave', () => over = false);
    return t => { if (!last) last = t; if (!over && !still && t - last > 2600) { last = t; set((k + 5) % I.length); } if (over) last = t; }; } };

const sheet = (n, s) => `<svg class="ly l${n}" viewBox="0 0 300 220">${s}</svg>`;
A['landing-page-forge'] = { html: `<div class="for"><div class="iso">
${sheet(1, `<rect x="2" y="2" width="296" height="216" rx="12" fill="#1d1d1d"/><g fill="none" stroke="#e5483d" stroke-width="1.5"><path d="M20 0V220M280 0V220M0 36H300M0 60H300M0 160H300"/><path d="M110 0V220M200 0V220" stroke-dasharray="4 5"/></g>`)}
${sheet(2, `<rect x="2" y="2" width="296" height="216" rx="12" fill="#ffd9d3"/><g fill="none" stroke="#1d1d1d" stroke-width="2"><rect x="20" y="20" width="260" height="14"/><rect x="20" y="56" width="118" height="20"/><rect x="20" y="84" width="90" height="10"/><rect x="20" y="106" width="60" height="18"/><path d="M160 56H280V136H160ZM160 56 280 136M280 56 160 136"/><rect x="20" y="158" width="78" height="42"/><rect x="111" y="158" width="78" height="42"/><rect x="202" y="158" width="78" height="42"/></g>`)}
${sheet(3, `<rect x="2" y="2" width="296" height="216" rx="12" fill="#fff"/><circle cx="26" cy="27" r="6" fill="#e5483d"/><path d="M38 27H70M206 27H226M236 27H256" stroke="#1d1d1d" stroke-width="4" stroke-linecap="round"/><path d="M22 64H132M22 80H104" stroke="#1d1d1d" stroke-width="11" stroke-linecap="round"/><path d="M20 98H118M20 107H96" stroke="#b9b9b9" stroke-width="4" stroke-linecap="round"/><rect x="18" y="120" width="60" height="19" rx="9.5" fill="#1d1d1d"/><rect x="156" y="52" width="126" height="88" rx="8" fill="#ffc2ba"/><circle cx="222" cy="90" r="24" fill="#e5483d"/><path d="M156 140V122L186 98 210 120 238 92 282 130V132Q282 140 274 140Z" fill="#1d1d1d"/><g fill="#f1efec"><rect x="18" y="158" width="80" height="44" rx="7"/><rect x="110" y="158" width="80" height="44" rx="7"/><rect x="202" y="158" width="80" height="44" rx="7"/></g><g fill="#e5483d"><circle cx="33" cy="173" r="5"/><circle cx="125" cy="173" r="5"/><circle cx="217" cy="173" r="5"/></g><path d="M30 189H76M122 189H162M214 189H262" stroke="#1d1d1d" stroke-width="4" stroke-linecap="round"/>`)}</div></div>`,
  run(el) { const L = [...el.querySelectorAll('.ly')], iso = el.querySelector('.iso'); let g = 60, rx = 0, ry = 0;
    return (t, p) => { const to = p.on ? 118 : 58 + (still ? 0 : Math.sin(t / 1500) * 14); g += (to - g) * .09; rx += ((p.on ? p.y : 0) - rx) * .08; ry += ((p.on ? p.x : 0) - ry) * .08; iso.style.transform = `rotateX(${54 - rx * 6}deg) rotateZ(${-36 + ry * 8}deg)`; L.forEach((e, i) => e.style.transform = `translateZ(${(i - 1) * g}px)`); }; } };

const HX = '00000000003f7fe8000000000000000080000000027bffe01c0000400000000001c000003be07fe0000301f81a000003e700000174f07fc000022bffc7000003fffe1fdef65c3f800780dfffffff83f7ffff1fffff9e7c100faffffffffff9fffff03ffffd9870201fffffffffffe07ff580fffff86020007bfffffffffcc07f080041fff078000239ffffffffc10008300100fffc7c000233ffffffffc18008400000fffefe00053ffffffffff08000000000fffff800037ffffffffff000000000007fffe60001fffffffffff80000000000ffffe80000ffcf7ffffff00000000001ffff800005d7877ffffff30000000001ffff00000707ff3fffffe20000000001fffc000007057f3ffffe200000000001fffc000000f00fffffff920000000000fff8000007f00fffffff8c0000000000fff0000007f9afffffffc00000000000fe1000000fffffbfffffc00000000000bc1000001ffff78fffffc000000000003c0000001ffff7d0ffffa000000000001c0800003ffffbf8ffff0000000000001c8200003ffffbf03c7a0000000000000f8000003ffffdf0383c00000000000001c000003fffffc0381e000000000000004000003ffffe0018160800000000000045c0001fffffc01010200000000000000fe0001fffffc00000080000000000000ff800053fff800028600000000000000ffc00000fff800018c00000000000001ffc00001fff000009d80000000000001fff00001ffe00000cd04000000000001fffc0000ffc000004007000000000001fffe00007fc000002003800000000000fffe00007fc000000080400000000000fffe00007fc0000000100000000000007ffc0000ffc4000000320000000000003ffc0000ffcc000000fb0100000000001ffc0000ff88000001ff0000000000001ffc00007f18000007ff8000000000001ff000007f1800000fff8000000000001fe000007e0000000fff8000000000001fe000003e0000000fff8000000000001fe000003c0000000fff8000000000000fc00000380000001c3f0000000000001f80000000000000001e0002000000001f80000000000000001c0100000000000e0000000000000000000202000000000e0000000000000000080806000000000c0000000000000000002000000000000e0000000000000000000000000000000c00000000000000000000000000000006000000000000000000000000000000030000000000000000000000000000000000000000000000000000000000000000000000000000000000000', IN = new Set([2393,2394,2522,2649,2650,2651,2776,2777,2778,2779,2780,2781,2783,2784,2904,2905,2906,2907,2908,2909,2910,2912,3032,3033,3034,3035,3036,3037,3038,3162,3163,3164,3165,3290,3291,3292,3418,3419,3420,3547,3548,3675]), DOT = []; for (let i = 0; i < 128 * 58; i++) if (parseInt(HX[i >> 2], 16) >> (3 - i % 4) & 1) DOT.push([i % 128, i / 128 | 0, IN.has(i)]);
A['au-ag'] = { html: `<canvas class="met"></canvas>`,
  run(el) { const c = el.firstChild, g = c.getContext('2d'); let mx = 88, my = 30, on = 0;
    return (t, p) => { const [w, h] = fit(c), u = Math.max(w / 122, h / 60), ox = (w - 128 * u) / 2 + (w < h * 1.4 ? -(88 - 64) * u : 0), oy = (h - 58 * u) / 2 + u * 3; on += ((p.on ? 1 : 0) - on) * .08;
      if (p.on) { mx = ((p.x + 1) / 2 * w - ox) / u; my = ((p.y + 1) / 2 * h - oy) / u; } g.clearRect(0, 0, w, h); const s = still ? 1200 : t, wave = (s / 26) % 170;
      for (const [x, y, ind] of DOT) { const r = Math.hypot(x - 88.5, (y - 30.5)); let k = .2 + .1 * Math.sin(x * .35 + y * .2 + s / 900); const d = Math.abs(r - wave); if (d < 9) k += (1 - d / 9) * .75 * (1 - wave / 175); if (on > .02) { const m = Math.hypot(x - mx, y - my); if (m < 11) k += (1 - m / 11) * on; } if (ind) k = 1; k = Math.min(1, k);
        const z = u * (.3 + k * .42); g.fillStyle = ind ? '#1b1608' : `rgb(${226 - k * 92 | 0},${178 - k * 82 | 0},${62 - k * 40 | 0})`; g.fillRect(ox + x * u + (u - z) / 2, oy + y * u + (u - z) / 2, z, z); } }; } };

A.brandprint = { html: `<div class="bpr"><div class="pg"><b>Northwind</b><h4>Your brand, ready for every screen</h4><span></span><u></u><div class="scan"></div></div><div class="md"><strong>brand.md</strong><div class="pl"><i style="background:#5b2a86"></i><i style="background:#ea5b0c"></i><i style="background:#2a9d8f"></i><i style="background:#1d1b16"></i></div><p>Violet leads, orange acts</p><p>Serif headlines, pill buttons</p><p>Calm, direct voice</p></div></div>` };

A.kuri = { html: `<div class="kur"><div class="rad"><i></i><i></i><i></i><i></i><em></em><b></b></div>${[['Textile shop', 'No website', 10, 14], ['Dental clinic', 'Slow on mobile', 38, 74], ['Bakery', 'Not on Maps', 62, 38]].map((x, i) => `<p style="left:${x[2]}%;top:${x[3]}%;--d:${i * 2}s"><strong>${x[0]}</strong> ${x[1]}</p>`).join('')}</div>` };

A.dhuttu = { html: `<div class="dhu"><div class="num" aria-hidden="true"><s>₹</s>${[0, 1, 2, 3].map(() => `<span><i>${[...' 0123456789'].map(n => `<u>${n}</u>`).join('')}</i></span>`).join('')}</div><p><svg viewBox="0 0 60 24">${[...Array(12)].map((_, i) => `<rect x="${i * 5 + 1}" y="2" width="2.6" height="20" rx="1.3" style="--i:${i}"/>`).join('')}</svg><q></q></p></div>`,
  run(el) { const N = [...el.querySelectorAll('.num span i')], q = el.querySelector('q'), L = [['380', 'Add 380 for Swiggy lunch'], ['1240', 'Train to Trichy, 1240'], ['65', 'Tea and bajji, 65'], ['500', 'Petrol for 500']]; let i = 0, last = 0;
    const show = () => { q.textContent = L[i][1]; const s = L[i][0].padStart(4); N.forEach((e, j) => { const n = s[j] === ' ' ? 0 : +s[j] + 1; e.style.transform = `translateY(${-n * 100 / 11}%)`; e.parentNode.classList.toggle('no', !n); }); }; show();
    return t => { if (!last) last = t; if (!still && t - last > 3200) { last = t; i = (i + 1) % L.length; show(); } }; } };

A.atlas = { html: `<div class="atl"><div><h4>Suggested</h4><p class="mv"><strong>Fix the login email</strong><small>Drafted from your note</small><span><b>Approve</b></span></p><p><strong>Add a refunds page</strong><small>Drafted from support notes</small></p></div><div><h4>Doing</h4><p class="nw"><strong>Fix the login email</strong><small>Due Friday</small></p><p><strong>New pricing page</strong><small>Due Monday</small></p><p><strong>Hero video</strong><small>In review</small></p></div><div><h4>Done</h4><p><strong>Move the blog</strong><small>Closed today</small></p><p><strong>Pick a typeface</strong><small>Closed yesterday</small></p></div></div>` };
A['portrait-mascot'] = { html: `<div class="mas"><i></i></div>`,
  run(el) { const i = el.querySelector('i'); let was = ''; // 3x3 sheets: eight directions around a forward look, and nine expressions
    return t => { const r = i.getBoundingClientRect(), k = t % 9000; let s = 'look', n = 4;
      if (!still && k > 7400) { s = 'mood'; n = [1, 2, 8, 4][(t / 9000 | 0) % 4]; }
      else { const m = MOUSE, dx = m ? m[0] - r.left - r.width / 2 : Math.sin(t / 1500) * r.width, dy = m ? m[1] - r.top - r.height * .45 : Math.cos(t / 2300) * r.height * .8, X = r.width * .3, Y = r.height * .3; n = (dy < -Y ? 0 : dy > Y ? 2 : 1) * 3 + (dx < -X ? 0 : dx > X ? 2 : 1); }
      if (was !== s + n) { was = s + n; i.style.backgroundImage = `url(face-${s}.webp)`; i.style.backgroundPosition = `${n % 3 * 50}% ${(n / 3 | 0) * 50}%`; } }; } };

const BR = [['#1d1c1a', '#f3c33c', '#fffdf6', 'Oru', 'Coffee, roasted slow'], ['#0d4b3f', '#ff8a5c', '#f2f8f0', 'Vanam', 'Walk a little further'], ['#4a1fa0', '#b8f04a', '#f7f4ff', 'Pulse', 'Your week, in one beat'], ['#b3264f', '#ffd0dc', '#fff6f3', 'Malli', 'Flowers by breakfast']];
A['brand-studio'] = { html: `<div class="bst"><div class="b1"><b data-n></b><h4 data-l></h4><u></u></div><div class="b2"><b data-n></b><i></i></div><div class="b3"><i></i><i></i><i></i><b>Aa</b></div><div class="b4"><h4 data-l></h4><i></i></div></div>`,
  run(el) { const s = el.querySelector('.bst'); let i = 0, last = 0; const show = () => { const b = BR[i]; ['--a', '--b', '--c'].forEach((k, j) => s.style.setProperty(k, b[j])); s.querySelectorAll('[data-n]').forEach(n => n.textContent = b[3]); s.querySelectorAll('[data-l]').forEach(n => n.textContent = b[4]); }; show();
    return t => { if (!last) last = t; if (!still && t - last > 3400) { last = t; i = (i + 1) % BR.length; show(); } }; } };

const EM = [['diwali wishes, sweet boxes, order by friday', 'Light up the table', 'Sweet boxes packed by hand. Order by Friday.', 'Order a box', '#7a1740', '#ffb84d'], ['new roast is out, fruity, try it iced', 'Meet the new roast', 'Bright, fruity and even better over ice.', 'Taste it', '#0d4b3f', '#ff8a5c'], ['sunday newsletter, 3 good reads', 'Three good reads', 'Short enough to finish with your tea.', 'Start reading', '#2b50c8', '#ffd84d']];
A['brand-email-builder'] = { html: `<div class="eml"><p class="nt"></p><div class="ml"><div class="ar"><i></i><i></i><i></i></div><h4></h4><p></p><b></b></div></div>`,
  run(el) { const s = el.querySelector('.eml'), n = s.querySelector('.nt'), m = s.querySelector('.ml'), f = ['h4', 'p', 'b'].map(q => m.querySelector(q)); let i = -1, t0 = 0;
    const next = t => { i = (i + 1) % EM.length; t0 = t; m.classList.remove('in'); }; const fill = () => { const e = EM[i]; f.forEach((x, j) => x.textContent = e[j + 1]); s.style.setProperty('--a', e[4]); s.style.setProperty('--b', e[5]); m.classList.add('in'); };
    return t => { if (i < 0) { next(t); if (still) { n.textContent = EM[0][0]; fill(); } } if (still) return; const d = t - t0, e = EM[i][0], l = Math.min(e.length, d / 38 | 0); if (n.textContent.length !== l || d < 60) n.textContent = e.slice(0, l); if (d > e.length * 38 + 350 && !m.classList.contains('in')) fill(); if (d > 7600) next(t); }; } };

// AI Office: a small pixel office. One agent walks over to wherever the pointer is.
A['ai-office'] = { html: `<div class="ofc"><canvas width="168" height="112"></canvas></div>`,
  run(el) { const c = el.querySelector('canvas'), g = c.getContext('2d'), R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x | 0, y | 0, w, h); };
    const room = (x, y, w, h, a, b) => { for (let j = 0; j < h; j += 7) for (let i = 0; i < w; i += 7) R((i + j) / 7 % 2 ? a : b, x + i, y + j, Math.min(7, w - i), Math.min(7, h - j)); };
    const HAIR = ['#2a1a16', '#5a2f1c', '#1c2140', '#7b3b20'], SKIN = ['#c98a5c', '#8a5636', '#e0ab7d', '#a56a42'], SH = ['#e5483d', '#3f7be0', '#f0a43a', '#3fa06e', '#8a5fd6', '#e277a5'];
    const D = []; [[16, 22], [46, 22], [16, 48], [46, 48], [96, 22], [126, 22], [16, 82], [46, 82], [96, 82], [126, 82]].forEach((p, i) => D.push({ x: p[0], y: p[1], i, on: i !== 3 && i !== 8 }));
    const head = (x, y, i) => { R(HAIR[i % 4], x, y, 8, 4); R(HAIR[i % 4], x, y + 3, 1, 3); R(HAIR[i % 4], x + 7, y + 3, 1, 3); R(SKIN[i % 4], x + 1, y + 3, 6, 4); R('#201612', x + 2, y + 4, 1, 1); R('#201612', x + 5, y + 4, 1, 1); };
    let ax = 84, ay = 62, still0 = 0;
    return (t, p) => { if (still && still0++) return; const T = still ? 0 : t; g.clearRect(0, 0, 168, 112);
      R('#c9a16c', 0, 0, 168, 112); for (let y = 10; y < 112; y += 5) R('#bd9460', 0, y, 168, 1); R('#4c556e', 0, 0, 168, 3); R('#e9edf5', 0, 3, 168, 9); R('#cfd7e6', 0, 11, 168, 1);
      [12, 52, 98, 134].forEach(x => { R('#8493b3', x, 4, 16, 7); R('#a9d3f5', x + 1, 5, 14, 5); R('#d6ecfd', x + 3, 5, 3, 5); });
      room(6, 14, 70, 48, '#dbd8f3', '#cfcaee'); room(92, 14, 70, 48, '#f3dde8', '#ecd0df'); room(6, 74, 70, 36, '#dcebd3', '#cfe2c4'); room(92, 74, 70, 36, '#fbe9cc', '#f5dfb8');
      R('#3b6d4a', 80, 14, 7, 8); R('#4f8f60', 82, 12, 3, 9); R('#b56a3c', 81, 22, 5, 4);
      R('#b5633f', 128, 46, 26, 13); R('#3e8b86', 131, 48, 20, 7); R('#62aea6', 131, 48, 20, 2);
      const tx = p.on ? (p.x + 1) * 84 : 84 + Math.sin(T / 3100) * 66, ty = p.on ? (p.y + 1) * 56 : 66 + Math.sin(T / 1900) * 5, dx = Math.max(4, Math.min(156, tx - 4)) - ax, dy = Math.max(16, Math.min(94, ty - 8)) - ay, l = Math.hypot(dx, dy); if (l > 1) { const v = Math.min(.8, l * .06); ax += dx / l * v; ay += dy / l * v; }
      const walk = () => { const q = l > 2 ? (T / 130 | 0) % 2 : 0; g.globalAlpha = .18; R('#000', ax - 1, ay + 15, 10, 2); g.globalAlpha = 1; R('#22253a', ax + 1, ay + 12, 2, 4 - q); R('#22253a', ax + 5, ay + 12, 2, 3 + q); R('#5b4bd6', ax, ay + 7, 8, 6); head(ax | 0, ay | 0, 2); }; let done = false;
      D.forEach(d => { if (!done && ay + 14 < d.y + 14) { walk(); done = true; } const b = d.on && Math.sin(T / 420 + d.i * 1.7) > .55 ? 1 : 0; if (d.on) { R(SH[d.i % 6], d.x + 6, d.y + 1 + b, 8, 6); head(d.x + 6, d.y - 6 + b, d.i); }
        R('#a8743f', d.x, d.y + 6, 24, 4); R('#c58c50', d.x, d.y + 5, 24, 2); R('#7f552c', d.x + 1, d.y + 10, 22, 5); R('#3c4664', d.x + 14, d.y, 9, 6); R(d.on ? ((T / 260 + d.i * 3 | 0) % 5 ? '#4d8df0' : '#8fbcff') : '#5b6480', d.x + 15, d.y + 1, 7, 4);
        if (d.on) R(['#4caf50', '#3f7be0', '#f0a43a', '#4caf50'][(d.i + (T / 2600 | 0)) % 4], d.x + 3, d.y - 4, 3, 3); }); if (!done) walk(); }; } };
// Pocket Pals: the real pets, drawn by the extension's own pals.js. They gather around the pointer and play when it touches them.
A['pocket-pals'] = { html: `<canvas class="ppl"></canvas>`,
  run(c) { if (c.tagName !== 'CANVAS') c = c.querySelector('canvas'); const g = c.getContext('2d'), H = 138; let W = 0, last = 0, bg, N = 5; const Y = [71, 76, 66, 60, 70];
    const pets = ['Mochi', 'Sprout', 'Pip', 'Cosmo', 'Button'].map((n, i) => ({ p: Pals.list.find(x => x.name === n), i, x: 0, y: 0, cv: document.createElement('canvas'), key: '' }));
    const scene = () => { bg = document.createElement('canvas'); bg.width = W; bg.height = H; const b = bg.getContext('2d'), R = (f, x, y, w, h) => { b.fillStyle = f; b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      ['#93c9fb', '#a5d3fc', '#b8ddfd', '#cbe8fe', '#def3ff'].forEach((f, i) => R(f, 0, i * 22, W, 60));
      [[.1, 20, 1], [.68, 12, 1.2], [.42, 38, .7]].forEach(([x, y, k]) => { R('#fffdf4', x * W, y + 6, 38 * k, 5); R('#fffdf4', x * W + 6 * k, y + 2, 26 * k, 4); R('#fffdf4', x * W + 12 * k, y - 2, 12 * k, 4); });
      for (let x = 0; x < W; x += 4) { const u = x / W * 6; R('#9ed3c2', x, 82 - Math.round((Math.sin(u + 1) * 9 + Math.sin(u * 2.1) * 3) / 3) * 3, 4, 60); } for (let x = 0; x < W; x += 4) { const u = x / W * 6; R('#a9dd7f', x, 96 - Math.round(Math.sin(u * 1.2 + 3.4) * 8 / 3) * 3, 4, 60); }
      R('#5fae6c', 0, 106, W, 2); R('#c9f08e', 0, 108, W, 2); R('#92d670', 0, 110, W, 40); for (let i = 0; i < W / 9; i++) { const x = i * 37 % W, y = 114 + i * 13 % 22; if (i % 4) R('#6fbf62', x, y, 2, 2); else { R('#fff', x - 2, y, 6, 2); R('#fff', x, y - 2, 2, 6); R('#ffb547', x, y, 2, 2); } } };
    return (t, p) => { const r = c.getBoundingClientRect(); if (!c.offsetWidth) return; const w = Math.round(H * c.offsetWidth / c.offsetHeight); if (w !== W) { const was = W; W = c.width = w; c.height = H; scene(); N = Math.max(3, Math.min(5, W / 48 | 0)); pets.forEach(a => a.x = was ? a.x * W / was : (a.i + .5) / N * W); } else if (still) return;
      const dt = Math.min(50, t - last); last = t; const mx = p.on ? (p.x + 1) / 2 * W : -999, my = p.on ? (p.y + 1) / 2 * H : -999; g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0);
      pets.slice(0, N).sort((a, b) => Y[a.i] - Y[b.i]).forEach(a => { const home = (a.i + .5) / N * W + Math.sin(t / 2600 + a.i * 2) * 9, to = Math.max(20, Math.min(W - 20, p.on ? mx + (a.i - (N - 1) / 2) * 36 : home)), d = to - a.x, go = Math.abs(d) > 2, v = Math.min(Math.abs(d), dt * .055 * (390 / a.p.pace + .6)); if (go) a.x += Math.sign(d) * v;
        const play = p.on && Math.abs(mx - a.x) < 17 && my > 48, st = still ? 'idle' : play ? 'play' : go && p.on ? 'walk' : a.i === 0 && !p.on ? 'sleep' : 'idle', f = Math.floor(t / (play ? 90 : a.p.pace / 2.4)) % 8, k = st + f; if (a.key !== k) { a.key = k; Pals.paint(a.cv, a.p, st, f); }
        const hop = still ? 0 : play ? Math.abs(Math.sin(t / 150)) * 15 : go && p.on ? Math.abs(Math.sin(t / 120 + a.i)) * a.p.lift * .7 : 0, base = Y[a.i]; g.globalAlpha = .16; g.fillStyle = '#123'; g.fillRect(Math.round(a.x) - 16, base + 58, 32, 3); g.globalAlpha = 1; g.drawImage(a.cv, Math.round(a.x) - 32, Math.round(base - hop)); }); }; } };
// Bulk Content Editor: a scan line runs down a page and swaps every match it passes. The pointer moves the line.
const BK = [['Northwind Cloud', 'Northwind Cloud™'], ['Smart Routing', 'Smart Paths'], ['Live Assist', 'Live Help']];
A['bulk-content-editor'] = { html: `<div class="blk"><div class="pg"><h4><q></q> for teams</h4><p>Everything in <q></q> now loads faster.</p><p>Read how <q></q> works, or ask us.</p><p>Try <q></q> today.</p><s></s></div><div class="fr"><span></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg><b></b><em></em></div></div>`,
  run(el) { const pg = el.querySelector('.pg'), Q = [...pg.querySelectorAll('q')], bar = pg.querySelector('s'), from = el.querySelector('.fr span'), to = el.querySelector('.fr b'), n = el.querySelector('.fr em'); let i = -1, t0 = 0, y = 0;
    const next = t => { i = (i + 1) % BK.length; t0 = t; from.textContent = BK[i][0]; to.textContent = BK[i][1]; Q.forEach(q => { q.textContent = BK[i][0]; q.className = ''; }); };
    return (t, p) => { if (i < 0) next(t); const H = pg.offsetHeight, d = t - t0; if (still) y = H; else if (p.on) { const r = pg.getBoundingClientRect(), b = el.getBoundingClientRect(); y += (Math.max(0, Math.min(H, b.top + (p.y + 1) / 2 * b.height - r.top)) - y) * .2; t0 = t - 4200; } else { y = H * Math.max(0, Math.min(1, (d - 700) / 3000)); if (d > 6400) { next(t); y = 0; } }
      bar.style.transform = `translateY(${y}px)`; bar.style.opacity = still || y <= 1 || y >= H - 1 ? 0 : 1; let k = 0; Q.forEach(q => { const on = y > q.offsetTop + q.offsetHeight * .5; k += on; if (on !== (q.className === 'ok')) { q.className = on ? 'ok' : ''; q.textContent = BK[i][on ? 1 : 0]; } }); n.textContent = `${k} of ${Q.length} changed`; }; } };
// HTML editor: click a part on the page and the matching line of HTML highlights and updates live.
const HE = [
  { i: 0, tag: 'h1', code: '<h1>Fresh bread</h1>', text: 'Fresh bread' },
  { i: 0, tag: 'h1', code: '<h1>Baked daily</h1>', text: 'Baked daily' },
  { i: 1, tag: 'p', code: '<p>Warm at 7 am.</p>', text: 'Warm at 7 am.' },
  { i: 2, tag: 'a', code: '<a>Order now</a>', text: 'Order now', btn: 1 },
];
A['html-editor'] = {
  html: `<div class="hed"><div class="hc"><div class="ht"><i></i><i></i><i></i><span>index.html</span></div><div class="hl"><code>&lt;section&gt;</code><code class="ed"></code><code class="ed"></code><code class="ed"></code><code>&lt;/section&gt;</code></div></div><div class="hp"><div class="hpg"><div class="el" data-t="h1"><b></b></div><div class="el" data-t="p"><span></span></div><div class="el bt" data-t="a"><em></em></div></div></div></div>`,
  run(el) {
    const lines = [...el.querySelectorAll('.hl .ed')], els = [...el.querySelectorAll('.hpg .el')];
    const h1 = els[0].firstChild, pEl = els[1].firstChild, aEl = els[2].firstChild;
    const set = (idx, step) => {
      const s = step === 0 ? HE[0] : step === 1 ? HE[1] : step === 2 ? HE[2] : HE[3];
      const active = idx >= 0 ? idx : s.i;
      const h1Text = step >= 1 ? 'Baked daily' : 'Fresh bread';
      lines[0].textContent = ' ' + (step >= 1 ? '<h1>Baked daily</h1>' : '<h1>Fresh bread</h1>');
      lines[1].textContent = ' <p>Warm at 7 am.</p>';
      lines[2].textContent = ' <a>Order now</a>';
      h1.textContent = h1Text;
      pEl.textContent = 'Warm at 7 am.';
      aEl.textContent = 'Order now';
      lines.forEach((l, j) => l.classList.toggle('on', j === active));
      els.forEach((e, j) => e.classList.toggle('on', j === active));
      els[2].classList.toggle('hi', active === 2);
    };
    let lastStep = -1, lastHover = -2;
    set(0, 1);
    return (t, p) => {
      const hover = p.on ? (p.y < -0.22 ? 0 : p.y > 0.28 ? 2 : 1) : -1;
      const step = still ? 1 : Math.floor((t / 2200) % 4);
      if (step !== lastStep || hover !== lastHover) { lastStep = step; lastHover = hover; set(hover, step); }
    };
  }
};

// Tiny flipbook: bouncing hand-drawn ball with faint onion-skin frame and a looping filmstrip.
A['tiny-flipbook'] = {
  html: `<div class="flp"><div class="fpg"><canvas></canvas><span class="fon">Onion</span></div><div class="ftl">${[0,1,2,3,4,5,6,7].map(i => `<i>${i+1}</i>`).join('')}</div></div>`,
  run(el) {
    const c = el.querySelector('canvas'), g = c.getContext('2d'), cells = [...el.querySelectorAll('.ftl i')];
    const F = [
      { x: 0.24, y: 0.28, sx: 1, sy: 1 },
      { x: 0.34, y: 0.42, sx: 0.94, sy: 1.08 },
      { x: 0.43, y: 0.68, sx: 0.86, sy: 1.18 },
      { x: 0.50, y: 0.82, sx: 1.28, sy: 0.72 },
      { x: 0.58, y: 0.64, sx: 0.88, sy: 1.16 },
      { x: 0.68, y: 0.38, sx: 0.96, sy: 1.05 },
      { x: 0.77, y: 0.26, sx: 1, sy: 1 },
      { x: 0.50, y: 0.36, sx: 1, sy: 1 }
    ];
    const drawBall = (w, h, f, alpha, col) => {
      g.save();
      g.globalAlpha = alpha;
      g.translate(w * f.x, h * f.y);
      g.scale(f.sx, f.sy);
      const r = Math.min(w, h) * 0.14;
      g.beginPath();
      for (let a = 0; a <= 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const wob = 1 + Math.sin(ang * 3 + f.x * 9) * 0.045;
        const px = Math.cos(ang) * r * wob, py = Math.sin(ang) * r * wob;
        a ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath();
      g.strokeStyle = col;
      g.lineWidth = Math.max(2, r * 0.22);
      g.lineJoin = 'round';
      g.stroke();
      if (alpha > 0.5) { g.fillStyle = col; g.globalAlpha = alpha * 0.18; g.fill(); }
      g.restore();
    };
    let last = -1;
    return (t, p) => {
      const idx = still ? 3 : p.on ? Math.max(0, Math.min(7, Math.floor(((p.x + 1) / 2) * 8))) : Math.floor((t / 135) % 8);
      const [w, h] = fit(c);
      if (idx === last && c.dataset.w === String(w)) return;
      last = idx; c.dataset.w = String(w);
      g.clearRect(0, 0, w, h);
      // subtle paper ground line
      g.strokeStyle = '#1c1c2222'; g.lineWidth = Math.max(1.5, h * 0.012);
      g.beginPath(); g.moveTo(w * 0.1, h * 0.89); g.lineTo(w * 0.9, h * 0.89); g.stroke();
      // dotted arc trail
      g.fillStyle = '#d9480f40';
      for (let i = 0; i < idx; i++) { g.beginPath(); g.arc(w * F[i].x, h * F[i].y, Math.max(2, h * 0.016), 0, Math.PI * 2); g.fill(); }
      // onion skin (previous frame)
      const prev = F[(idx + 7) % 8];
      drawBall(w, h, prev, 0.26, '#2746b8');
      // current frame
      drawBall(w, h, F[idx], 1, '#d9480f');
      // small impact lines on bounce frame
      if (idx === 3) {
        g.strokeStyle = '#d9480f'; g.lineWidth = Math.max(1.5, h * 0.015); g.lineCap = 'round';
        [[0.34,0.84,0.28,0.78],[0.66,0.84,0.72,0.78]].forEach(([a,b,d,e]) => { g.beginPath(); g.moveTo(w*a,h*b); g.lineTo(w*d,h*e); g.stroke(); });
      }
      cells.forEach((n, i) => n.classList.toggle('on', i === idx));
    };
  }
};

// Stamp maker: scalloped postage stamp with distinct travel scenes cycling through Photo, Engraved, Two inks and Faded styles.
const SM_SCENES = [
  `<rect width="112" height="122" fill="#8fd3fe"/><circle cx="78" cy="34" r="16" fill="#ffd95a"/><path d="M10 42h24a6 6 0 0 0 0-12 9 9 0 0 0-17-2 6 6 0 0 0-7 14z" fill="#fff" opacity=".88"/><path d="M0 78l28-28 24 22 30-30 30 28v52H0z" fill="#2f7a62"/><path d="M0 92l22-16 26 18 32-24 32 18v34H0z" fill="#184d3d"/><path d="M16 102l4-14 4 14zM26 104l5-18 5 18zM92 100l4-13 4 13z" fill="#0e3127"/>`,
  `<rect width="112" height="122" fill="#f0ead8"/><circle cx="28" cy="32" r="13" fill="#d9ceb2"/><path d="M0 86q26-34 52-40 22-5 36 16l24 22v38H0z" fill="#6d685c"/><path d="M46 46v-16h12v16M49 30v-8h6v8M51 22v-5h2v5" fill="#2c2924"/><path d="M0 98q32-10 56 0t56-4v28H0z" fill="#2c2924"/><g stroke="#2c2924" stroke-opacity=".2" stroke-width="1">${[10,18,26,34,42,50,58,66,74].map(y=>`<path d="M0 ${y}h112"/>`).join('')}</g>`,
  `<rect width="112" height="122" fill="#ffdfd2"/><circle cx="32" cy="40" r="17" fill="#e85d3f"/><path d="M0 88q14-6 28 0t28 0 28 0 28 0v34H0z" fill="#1c409c"/><path d="M0 100q14-5 28 0t28 0 28 0 28 0v22H0z" fill="#112866"/><path d="M72 88l4-38h10l4 38z" fill="#fff"/><path d="M73.5 72h13v8h-13zM74.8 56h10.4v7h-10.4z" fill="#e85d3f"/><path d="M72 50h18v-5l-9-7-9 7z" fill="#112866"/><path d="M16 26q5-5 10 0q5-5 10 0" fill="none" stroke="#1c409c" stroke-width="2" stroke-linecap="round"/>`,
  `<rect width="112" height="122" fill="#ebe5d5"/><circle cx="80" cy="36" r="15" fill="#eab38c"/><path d="M0 72q30-22 62-8t50-4v62H0z" fill="#89a894"/><path d="M0 86q28-14 58-2t54-6v44H0z" fill="#638472"/><path d="M0 100q34-12 66 0t46-6v28H0z" fill="#446254"/><g fill="none" stroke="#e9e4d4" stroke-opacity=".35" stroke-width="1.3"><path d="M6 88q26-10 52 0"/><path d="M18 98q28-8 56 2"/><path d="M44 108q26-6 58-2"/></g>`,
];
const SM = [
  ['Photo', 's-pho', 'KODAIKANAL', '₹5'],
  ['Engraved', 's-eng', 'TRICHY', '₹10'],
  ['Two inks', 's-two', 'GOA', '₹5'],
  ['Faded', 's-fad', 'MUNNAR', '₹2'],
];
A['stamp-maker'] = {
  html: `<div class="smk"><div class="env"><div class="pmk"><div class="pcr"><b>AIR</b><span>MAIL</span></div><svg class="pwy" viewBox="0 0 60 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 8q7-5 14 0t14 0 14 0 14 0"/><path d="M2 16q7-5 14 0t14 0 14 0 14 0"/><path d="M2 24q7-5 14 0t14 0 14 0 14 0"/></svg></div><div class="smp s-pho"><svg class="perf" viewBox="0 0 136 168" aria-hidden="true"><defs><mask id="stperf"><rect width="136" height="168" fill="#fff"/>${[10,24,38,52,66,80,94,108,122].map(x=>`<circle cx="${x}" cy="0" r="4.5" fill="#000"/><circle cx="${x}" cy="168" r="4.5" fill="#000"/>`).join('')}${[10,24,38,52,66,80,94,108,122,136,150,164].map(y=>`<circle cx="0" cy="${y}" r="4.5" fill="#000"/><circle cx="136" cy="${y}" r="4.5" fill="#000"/>`).join('')}</mask></defs><rect x="2" y="2" width="132" height="164" fill="#fffdf7" mask="url(#stperf)"/></svg><div class="sart"><div class="shd"><span>POSTAGE</span><em data-v></em></div><div class="sbox"></div><div class="sft"><b data-p></b></div></div></div></div><span class="spil" data-s></span></div>`,
  run(el) {
    // Make SVG mask ID unique per tile instance so card + modal never collide.
    const uid = 'stp' + Math.random().toString(36).slice(2, 7);
    const mask = el.querySelector('mask'), rect = el.querySelector('.perf > rect');
    mask.id = uid; rect.setAttribute('mask', `url(#${uid})`);
    const card = el.querySelector('.smp'), box = el.querySelector('.sbox'), place = el.querySelector('[data-p]'), val = el.querySelector('[data-v]'), pill = el.querySelector('[data-s]'), env = el.querySelector('.env');
    let last = -1, rx = 0, ry = 0;
    const set = i => {
      const [name, cls, p, v] = SM[i];
      card.className = 'smp ' + cls;
      box.innerHTML = `<svg viewBox="0 0 112 122" preserveAspectRatio="xMidYMid slice">${SM_SCENES[i]}</svg>`;
      place.textContent = p; val.textContent = v; pill.textContent = name;
    };
    set(0);
    return (t, p) => {
      const idx = still ? 0 : Math.floor((t / 2300) % SM.length);
      if (idx !== last) { last = idx; set(idx); }
      const tx = p.on ? p.y * -9 : Math.sin(t / 2400) * 2.5 * (still ? 0 : 1);
      const ty = p.on ? p.x * 11 : Math.cos(t / 2900) * 3.5 * (still ? 0 : 1);
      rx += (tx - rx) * 0.1; ry += (ty - ry) * 0.1;
      env.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
  }
};

// Rubber stamp: uneven, tilted ink impressions stamped onto paper with deterministic grain cutouts.
A['rubber-stamp'] = {
  html: `<div class="rst"><canvas></canvas><div class="rhd"><i></i><b></b></div></div>`,
  run(el) {
    const c = el.querySelector('canvas'), g = c.getContext('2d'), head = el.querySelector('.rhd');
    const WORDS = [
      ['HANDMADE', 'WITH CARE', '#c92a2a', 'round'],
      ['APPROVED', 'FINAL COPY', '#1d4ed8', 'box'],
      ['FRAGILE', 'HANDLE SOFT', '#18181b', 'box'],
      ['நன்றி', 'TRICHY', '#7a1740', 'oval'],
    ];
    let stamps = [], last = -9999, count = 0;
    const renderAll = (w, h) => {
      g.clearRect(0, 0, w, h);
      const sz = Math.min(w, h) * 0.27;
      for (const s of stamps) {
        const [word, sub, col, shape] = WORDS[s.k];
        const px = w * s.x, py = h * s.y;
        const off = document.createElement('canvas'); off.width = Math.ceil(sz * 2.8); off.height = Math.ceil(sz * 2.4);
        const o = off.getContext('2d'), cx = off.width / 2, cy = off.height / 2;
        o.strokeStyle = col; o.fillStyle = col; o.globalAlpha = 0.88;
        o.lineWidth = Math.max(2, sz * 0.085);
        if (shape === 'round') {
          o.beginPath(); o.arc(cx, cy, sz * 0.86, 0, Math.PI * 2); o.stroke();
          o.lineWidth = Math.max(1, sz * 0.032);
          o.beginPath(); o.arc(cx, cy, sz * 0.72, 0, Math.PI * 2); o.stroke();
        } else if (shape === 'oval') {
          o.beginPath(); o.ellipse(cx, cy, sz * 1.02, sz * 0.64, 0, 0, Math.PI * 2); o.stroke();
          o.lineWidth = Math.max(1, sz * 0.03);
          o.beginPath(); o.ellipse(cx, cy, sz * 0.88, sz * 0.52, 0, 0, Math.PI * 2); o.stroke();
        } else {
          o.strokeRect(cx - sz * 1.08, cy - sz * 0.44, sz * 2.16, sz * 0.88);
          o.lineWidth = Math.max(1, sz * 0.03);
          o.strokeRect(cx - sz * 0.98, cy - sz * 0.35, sz * 1.96, sz * 0.70);
        }
        o.textAlign = 'center'; o.textBaseline = 'middle';
        o.font = `700 ${Math.round(sz * (shape === 'round' ? 0.25 : 0.3))}px ${word === 'நன்றி' ? 'Anek, sans-serif' : 'Uncut, Arial, sans-serif'}`;
        o.fillText(word, cx, cy - sz * 0.04);
        o.font = `600 ${Math.round(sz * 0.14)}px DM, Arial, sans-serif`;
        o.fillText(sub, cx, cy + sz * 0.23);
        // knock out deterministic grain specks so every press looks worn
        o.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 120; i++) {
          const s1 = Math.sin(s.seed * 91.3 + i * 213.7) * 43758.5453;
          const s2 = Math.sin(s.seed * 47.9 + i * 179.1) * 43758.5453;
          const rx = (s1 - Math.floor(s1)) * off.width, ry = (s2 - Math.floor(s2)) * off.height;
          o.globalAlpha = 0.25 + (i % 4) * 0.16;
          o.fillRect(rx, ry, Math.max(1, sz * 0.032), Math.max(1, sz * 0.028));
        }
        g.save(); g.translate(px, py); g.rotate(s.r);
        g.globalAlpha = s.a;
        g.drawImage(off, -cx, -cy);
        g.restore();
      }
    };
    const pushStamp = (t, nx, ny) => {
      const spots = [[0.30, 0.38, -0.18], [0.69, 0.35, 0.14], [0.50, 0.66, -0.07]];
      const [bx, by, br] = spots[count % spots.length];
      stamps.push({ k: count % WORDS.length, x: nx ?? bx, y: ny ?? by, r: br + ((count % 3) - 1) * 0.05, seed: count + 1, a: 1 });
      if (stamps.length > 3) stamps.shift();
      stamps.forEach((s, i) => s.a = i === stamps.length - 1 ? 1 : i === stamps.length - 2 ? 0.72 : 0.45);
      count++; last = t;
    };
    el.addEventListener('pointerdown', e => {
      const r = el.getBoundingClientRect();
      pushStamp(performance.now(), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      const [w, h] = fit(c); renderAll(w, h);
    });
    let sized = '';
    pushStamp(0); pushStamp(0);
    return (t, p) => {
      const [w, h] = fit(c);
      let dirty = sized !== `${w}x${h}`;
      sized = `${w}x${h}`;
      if (!still && t - last > 2100) { pushStamp(t); dirty = true; }
      if (dirty) renderAll(w, h);
      const d = t - last;
      const press = !still && d < 320 ? Math.sin((d / 320) * Math.PI) : 0;
      const s = stamps[stamps.length - 1];
      const hx = p.on ? (p.x + 1) * 50 : s.x * 100;
      const hy = p.on ? (p.y + 1) * 50 : s.y * 100;
      head.style.left = `${hx}%`; head.style.top = `${hy}%`;
      head.style.opacity = p.on || press > 0.05 ? 1 : 0;
      head.style.transform = `translate(-50%,-100%) scale(${1 - press * 0.14}) translateY(${press * 14}px)`;
    };
  }
};

// Reference board: one picture broken down into Colours, Layout, Light and Texture.
const RB_SW = [['#e05a3a', 38], ['#f4b942', 26], ['#1d3557', 22], ['#f5eee1', 14]];
A['reference-board'] = {
  html: `<div class="rfb"><div class="rmain"><svg viewBox="0 0 120 150"><rect width="120" height="150" fill="#f5eee1"/><circle cx="76" cy="54" r="28" fill="#e05a3a"/><path d="M0 98Q40 62 78 96T120 88V150H0Z" fill="#1d3557"/><path d="M0 116Q36 100 68 120T120 112V150H0Z" fill="#f4b942"/></svg><div class="rgrid"><i></i><i></i><b></b><b></b></div></div><div class="rparts"><div class="rp c"><small>Colours</small><div class="rsw">${RB_SW.map(([c,w])=>`<i style="background:${c};flex:${w}"></i>`).join('')}</div></div><div class="rp l"><small>Layout</small><div class="rly"><i></i><i></i><b></b></div></div><div class="rp v"><small>Light</small><div class="rlt"><i></i><i></i><i></i><i></i></div></div><div class="rp t"><small>Texture</small><div class="rtx"></div></div></div></div>`,
  run(el) {
    const parts = [...el.querySelectorAll('.rp')], grid = el.querySelector('.rgrid');
    let last = -1;
    return (t, p) => {
      const idx = p.on ? Math.max(0, Math.min(3, Math.floor(((p.y + 1) / 2) * 4))) : still ? 0 : Math.floor((t / 2200) % 4);
      if (idx !== last) {
        last = idx;
        parts.forEach((n, i) => n.classList.toggle('on', i === idx));
        grid.classList.toggle('on', idx === 1);
      }
    };
  }
};

// Print sheet: A4 sheet filling up with cards or stickers, showing bleed and cut marks.
A['print-sheet'] = {
  html: `<div class="psh"><div class="a4"><div class="cm">${'<i></i>'.repeat(8)}</div><div class="pgd">${'<div class="crd"><i></i><span></span></div>'.repeat(8)}</div></div><span class="psb"></span></div>`,
  run(el) {
    const sheet = el.querySelector('.a4'), grid = el.querySelector('.pgd'), cards = [...grid.children], badge = el.querySelector('.psb');
    let last = '';
    return (t, p) => {
      const sticker = p.on ? p.x > 0 : !still && Math.floor(t / 4600) % 2 === 1;
      const shown = still ? 8 : Math.min(8, 1 + Math.floor(((t % 4600) / 240)));
      const key = `${sticker}-${shown}`;
      if (key === last) return;
      last = key;
      sheet.classList.toggle('stk', sticker);
      cards.forEach((c, i) => c.classList.toggle('on', i < shown));
      badge.textContent = sticker ? `A4 · ${shown} ${shown === 1 ? 'sticker' : 'stickers'} · 300 dpi` : `A4 · ${shown} ${shown === 1 ? 'card' : 'cards'} · Cut marks`;
    };
  }
};

// Image convertor (exact slug): before/after wipe slider shrinking PNG to WebP.
A['image-convertor'] = {
  html: `<div class="imv"><div class="fr"><svg class="bf" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice"><rect width="240" height="160" fill="#7fc1f2"/><circle cx="176" cy="48" r="24" fill="#ffe066"/><path d="M0 108L58 58L114 98L168 50L240 96V160H0Z" fill="#2e6f73"/><path d="M0 124L44 96L104 128L166 94L240 122V160H0Z" fill="#17464b"/><path d="M0 138Q60 128 120 140T240 136V160H0Z" fill="#0b282c"/></svg><div class="af"><svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice"><rect width="240" height="160" fill="#7cbce9"/><circle cx="176" cy="48" r="24" fill="#ffd84d"/><path d="M0 108L58 58L114 98L168 50L240 96V160H0Z" fill="#2a686c"/><path d="M0 124L44 96L104 128L166 94L240 122V160H0Z" fill="#154045"/><path d="M0 138Q60 128 120 140T240 136V160H0Z" fill="#092428"/></svg></div><span class="lb l">PNG · 2.4 MB</span><span class="lb r">WebP · 148 KB <b>−94%</b></span><div class="hd"><i></i></div></div></div>`,
  run(el) {
    const af = el.querySelector('.af'), hd = el.querySelector('.hd');
    let cur = 50;
    return (t, p) => {
      const target = still ? 50 : p.on ? Math.max(8, Math.min(92, (p.x + 1) * 50)) : 50 + Math.sin(t / 1500) * 26;
      cur += (target - cur) * 0.14;
      af.style.clipPath = `inset(0 0 0 ${cur}%)`;
      hd.style.left = `${cur}%`;
    };
  }
};

// Dashboard builder: interactive KPIs and bar chart updating when a filter pill toggles.
const DB = [
  ['All', '₹12.4L', '34%', [46, 68, 54, 86, 72, 94]],
  ['North', '₹7.1L', '39%', [38, 62, 48, 92, 60, 76]],
  ['South', '₹5.3L', '29%', [64, 44, 72, 58, 88, 66]],
];
A['dashboard-builder'] = {
  html: `<div class="dbd"><div class="dc"><div class="dtop"><div class="dpil">${DB.map(x => `<span>${x[0]}</span>`).join('')}</div><small>Live sheet</small></div><div class="dkpi"><div><small>Revenue</small><b data-a></b></div><div><small>Win rate</small><b data-b></b></div></div><div class="dbars">${[0,1,2,3,4,5].map(()=>'<i></i>').join('')}</div></div></div>`,
  run(el) {
    const pills = [...el.querySelectorAll('.dpil span')], bars = [...el.querySelectorAll('.dbars i')];
    const ka = el.querySelector('[data-a]'), kb = el.querySelector('[data-b]');
    let last = -1;
    const set = i => {
      const [, rev, win, arr] = DB[i];
      pills.forEach((n, j) => n.classList.toggle('on', j === i));
      ka.textContent = rev; kb.textContent = win;
      bars.forEach((b, j) => { b.style.height = arr[j] + '%'; b.classList.toggle('hi', arr[j] === Math.max(...arr)); });
    };
    set(0);
    return (t, p) => {
      const idx = p.on ? Math.max(0, Math.min(2, Math.floor(((p.x + 1) / 2) * 3))) : still ? 0 : Math.floor((t / 2700) % 3);
      if (idx !== last) { last = idx; set(idx); }
    };
  }
};

// Kiln: calm designer studio board where a work piece glides from Explore → Design → Shipped.
A.kiln = {
  html: `<div class="kln"><div><h4>Explore</h4><div class="kc mv"><i style="--sw:#d4532b"></i><strong>Brand mark v3</strong><small>2 options</small></div><div class="kc"><i style="--sw:#4c6ef5"></i><strong>Poster grid</strong><small>Brief ready</small></div></div><div><h4>Design</h4><div class="kc nw"><i style="--sw:#d4532b"></i><strong>Brand mark v3</strong><small class="st-b">In review</small></div><div class="kc"><i style="--sw:#2b8a3e"></i><strong>Box dieline</strong><small>Packaging</small></div></div><div><h4>Shipped</h4><div class="kc"><i style="--sw:#f08c00"></i><strong>Type sheet</strong><small>Final PDF</small></div><div class="kc"><i style="--sw:#18181b"></i><strong>Icon pack</strong><small>48 glyphs</small></div></div></div>`
};

// Somewhere: spatial file board — a cursor drags a loose photo into a section with snapping ruler guides and a quick Find pulse.
A.somewhere = {
  html: `<div class="smw"><div class="rl t"><span>0</span><span>120</span><span>240</span><span>360</span></div><div class="rl l"><span>0</span><span>80</span><span>160</span></div><div class="gd v"></div><div class="gd h"></div><div class="sw-sec"><span class="sttl">Client deck</span><div class="fls"><div class="fi sw-slot"><div class="th ph"></div><small>hero.jpg</small></div><div class="fi"><div class="th pd"><i></i><i></i><i></i></div><small>brief.pdf</small></div><div class="fi"><div class="th fd"></div><small>Assets</small></div></div></div><div class="drg"><div class="th im"><i></i><b></b></div><small>hero.jpg</small></div><div class="fnd"><span>⌘F</span> <b>hero</b></div><span class="crd">x 296 · y 58</span><svg class="cur" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 3l14 10.5-6.2.8L9.6 20 5 3z" fill="#18181b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`,
  run(el) {
    const sec = el.querySelector('.sw-sec'), slot = el.querySelector('.sw-slot'), drg = el.querySelector('.drg');
    const gv = el.querySelector('.gd.v'), gh = el.querySelector('.gd.h'), cur = el.querySelector('.cur');
    const crd = el.querySelector('.crd'), fnd = el.querySelector('.fnd');
    const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const lerp = (a, b, k) => a + (b - a) * k;
    return (t, p) => {
      const rw = el.offsetWidth || 360, rh = el.offsetHeight || 240;
      const er = el.getBoundingClientRect(), ph = slot.querySelector('.th.ph'), sr = ph.getBoundingClientRect();
      const secR = sec.getBoundingClientRect();
      // Target position = exact center + size of the thumbnail slot inside Client deck
      const tx = sr.width ? ((sr.left - er.left + sr.width * 0.5) / rw) * 100 : 28;
      const ty = sr.height ? ((sr.top - er.top + sr.height * 0.5) / rh) * 100 : 66;
      const slotW = sr.width || 68;
      const looseScale = 0.78;
      drg.style.width = `${slotW}px`;
      // Starting position = loose file centered cleanly between top ruler (15px) and Client deck top edge
      const looseVisualH = slotW * looseScale * 0.75 + 19; // thumbnail + pill label
      const secTopPx = secR.height ? (secR.top - er.top) : rh * 0.48;
      const bandTop = 15 + 8;
      const bandBot = Math.max(bandTop + looseVisualH, secTopPx - 12);
      const centerPx = (bandTop + bandBot - 19) * 0.5;
      const sx = 76;
      const sy = (centerPx / rh) * 100;
      let cx, cy, sc = 1, lift = 0, showCur = 1, activeSec = 0, findOn = 0, inSlot = 0;

      if (still) {
        cx = tx; cy = ty; sc = 1; showCur = 0; inSlot = 1;
      } else if (p.on) {
        const px = Math.max(12, Math.min(90, (p.x + 1) * 50));
        const py = Math.max(16, Math.min(88, (p.y + 1) * 50));
        cx = tx; cy = ty; inSlot = 1; showCur = 0;
        gv.style.left = `${px}%`; gh.style.top = `${py}%`;
        crd.textContent = `x ${Math.round(px * 3.6)} · y ${Math.round(py * 2.4)}`;
        drg.style.left = `${cx}%`; drg.style.top = `${cy}%`;
        drg.style.transform = `translate(-50%,-50%) scale(1)`;
        drg.classList.remove('lift', 'found'); drg.classList.add('in');
        sec.classList.remove('on'); fnd.classList.remove('on'); slot.classList.remove('on');
        cur.style.opacity = 0;
        return;
      } else {
        const phase = (t % 6800) / 6800; // 6.8s calm narrative cycle
        if (phase < 0.16) {
          // Cursor approaches loose hero.jpg
          const k = ease(phase / 0.16);
          cx = sx; cy = sy; sc = looseScale;
          cur.style.left = `${lerp(90, sx + 2.5, k)}%`;
          cur.style.top = `${lerp(12, sy + 5, k)}%`;
        } else if (phase < 0.46) {
          // Grab and drag smoothly into Client deck
          const k = ease((phase - 0.16) / 0.30);
          cx = lerp(sx, tx, k);
          cy = lerp(sy, ty, k) - Math.sin(k * Math.PI) * 5;
          sc = lerp(looseScale, 1.0, k) + Math.sin(k * Math.PI) * 0.06;
          lift = 1; activeSec = k > 0.45 ? 1 : 0;
          cur.style.left = `${cx + 2.5}%`;
          cur.style.top = `${cy + 5}%`;
        } else if (phase < 0.62) {
          // Dropped & settled cleanly into slot
          cx = tx; cy = ty; sc = 1; inSlot = 1; showCur = 0;
        } else if (phase < 0.86) {
          // Quick ⌘F Find pulse locating hero.jpg on the board
          cx = tx; cy = ty; sc = 1; inSlot = 1; showCur = 0; findOn = 1;
        } else {
          // Gently reset back to loose spot for next loop
          const k = ease((phase - 0.86) / 0.14);
          cx = lerp(tx, sx, k);
          cy = lerp(ty, sy, k);
          sc = lerp(1.0, looseScale, k);
          showCur = 0;
        }
      }

      drg.style.left = `${cx}%`;
      drg.style.top = `${cy}%`;
      drg.style.transform = `translate(-50%,-50%) scale(${sc.toFixed(3)}) rotate(${lift ? -3 : 0}deg)`;
      drg.classList.toggle('lift', !!lift);
      drg.classList.toggle('found', !!findOn);
      drg.classList.toggle('in', !!inSlot);
      sec.classList.toggle('on', !!activeSec);
      slot.classList.toggle('on', !inSlot);
      fnd.classList.toggle('on', !!findOn);
      gv.style.left = `${cx}%`;
      gh.style.top = `${cy}%`;
      crd.textContent = `x ${Math.round(cx * 3.6)} · y ${Math.round(cy * 2.4)}`;
      cur.style.opacity = showCur ? 1 : 0;
    };
  }
};

// Carousel builder (Carousel Studio): swipeable social slide deck styled from the app's own Signal, Butter and Ultra palettes.
A['carousel-builder'] = {
  html: `<div class="crb"><div class="ctrk"><article class="csl s1"><div class="ctop"><span>01</span><i></i></div><b>Good design is editing.</b><div class="cbot"><small>Swipe →</small></div></article><article class="csl s2"><div class="ctop"><span>02</span><i></i></div><em>3×</em><small>Clearer decks get saved more.</small><u aria-hidden="true"></u></article><article class="csl s3"><div class="ctop"><span>03</span><i></i></div><b>Ready to share.</b><span class="ccta">Export PDF</span></article></div><div class="cnav">${[0,1,2].map(i=>`<i data-s="${i}"></i>`).join('')}</div></div>`,
  run(el) {
    const slides = [...el.querySelectorAll('.csl')], dots = [...el.querySelectorAll('.cnav i')];
    let cur = 0, pos = 0;
    const paint = active => {
      slides.forEach((s, i) => {
        const d = i - pos;
        const abs = Math.abs(d);
        const x = d * 108;
        const sc = Math.max(0.84, 1 - abs * 0.11);
        const rot = d * 3.5;
        s.style.transform = `translate(-50%,-50%) translateX(${x}%) scale(${sc}) rotate(${rot}deg)`;
        s.style.opacity = abs > 1.6 ? 0 : Math.max(0.45, 1 - abs * 0.35);
        s.style.zIndex = 3 - Math.round(abs);
        s.classList.toggle('on', i === active);
      });
      dots.forEach((n, i) => n.classList.toggle('on', i === active));
    };
    paint(0);
    return (t, p) => {
      const target = still ? 0 : p.on ? Math.max(0, Math.min(2, Math.floor(((p.x + 1) / 2) * 3))) : Math.floor((t / 2300) % 3);
      cur = target;
      pos += (cur - pos) * (still ? 1 : 0.11);
      paint(cur);
    };
  }
};
A['carousel-studio'] = A['carousel-builder'];

return A;
})();

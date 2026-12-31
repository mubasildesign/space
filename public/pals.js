// Each pose is painted on a native 64px grid. Only repaint when a frame changes.
const Pals = (() => {
  const list = [
    // name, temperament, base, shade, accent, step ms, jump height, stride, play reaction
    ["Sprout", "Curious", "a6ec71", "59bd65", "158965", 390, 8, "hop", "🌱"],
    ["Nimbus", "Dreamy", "f7fcff", "a4d9ff", "7485ed", 700, 3, "float", "☁"],
    ["Mochi", "Snuggly", "ffa5c1", "ed689a", "cf416f", 460, 5, "squish", "♥"],
    ["Pip", "Nosy", "ffdc63", "f79844", "ff624c", 260, 7, "hop", "★"],
    ["Ember", "Daring", "ff914d", "f34f4d", "ffdd64", 280, 9, "hop", "🔥"],
    ["Boo", "Mischievous", "cdb1ff", "9778e8", "7851c9", 510, 5, "float", "☾"],
    ["Nori", "Shy", "69e6ce", "31b3ae", "166f85", 550, 3, "squish", "♫"],
    ["Cosmo", "Restless", "8896ff", "5855bf", "ffdf76", 385, 5, "float", "✦"],
    ["Button", "Bashful", "fff2bf", "ffbf88", "ed5163", 480, 4, "step", "🍄"],
    ["Fizz", "Bubbly", "6adfff", "4395ee", "a3ffeb", 360, 6, "squish", "🫧"],
    ["Crumb", "Peckish", "f4b66a", "c67c4f", "844040", 330, 4, "step", "🍪"],
    ["Luma", "Sunny", "fff27d", "ffb342", "f98748", 440, 7, "float", "☀"],
  ].map(([name, mood, a, b, c, pace, lift, gait, joy]) => ({
    name,
    mood,
    base: "#" + a,
    shade: "#" + b,
    trim: "#" + c,
    pace,
    lift,
    gait,
    joy,
  }));
  const ink = "#302239",
    white = "#fffdfa";
  // Reuse a small set of discrete lighting ramps, keeping every pixel opaque.
  const ramps = new Map();
  function palette(color) {
    if (ramps.has(color)) return ramps.get(color);
    const mix = (end, k) =>
      "#" +
      [1, 3, 5]
        .map((i) =>
          Math.round(
            parseInt(color.slice(i, i + 2), 16) * (1 - k) + parseInt(end.slice(i, i + 2), 16) * k,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    const shades = [
      mix("#46215f", 0.23),
      mix("#50206f", 0.12),
      color,
      mix("#ffffdb", 0.2),
      mix("#fffef5", 0.42),
      mix("#ffffff", 0.72),
    ];
    ramps.set(color, shades);
    return shades;
  }
  function paint(canvas, p, state = "idle", frame = 0) {
    const { name, base: a, shade: b, trim: c } = p;
    const asleep = state === "sleep",
      play = state === "play",
      eating = state === "feed";

    const f = frame % 8,
      wave = [0, 1, 2, 1, 0, -1, -2, -1][f],
      up = wave > 0 ? 1 : 0,
      walk = state === "walk",
      held = state === "held",
      stretch = state === "stretch",
      sip = state === "water",
      reach = play || held || stretch,
      stride = walk || held ? wave : 0;
    const cells = Array(4096).fill(null);
    function rect(x, y, w, h, col) {
      for (let j = Math.max(3, y); j < Math.min(61, y + h); j++)
        cells.fill(col, j * 64 + Math.max(3, x), j * 64 + Math.min(61, x + w));
    }
    function ellipse(x, y, w, h, col) {
      for (let j = 0; j < h; j++) {
        const pad = Math.round((w / 2) * (1 - Math.sqrt(1 - ((2 * j + 1) / h - 1) ** 2)));
        rect(x + pad, y + j, w - 2 * pad, 1, col);
      }
    }
    let lift = 0,
      lean = 0;
    const box = (x, y, w, h, color) => rect(x * 2 + lean, y * 2 + lift, w * 2, h * 2, color);
    const dot = (x, y, color) => box(x, y, 1, 1, color);
    const oval = (x, y, w, h, color) => ellipse(x * 2 + lean, y * 2 + lift, w * 2, h * 2, color);
    function bun(x, y, w, h, top = a, bottom = b) {
      oval(x, y, w, h, bottom);
      oval(x, y, w, h - 2, top);
    }
    function rows(x, y, art, colors) {
      art.forEach((s, j) =>
        [...s].forEach((k, i) => {
          if (colors[k]) dot(x + i, y + j, colors[k]);
        }),
      );
    }
    // Feet alternate while walking. A floating pal has a continuous lower silhouette.
    if (p.gait !== "float") {
      for (const side of [-1, 1]) {
        let x = 26 + side * (9 + (reach ? 1 : 0)) + stride,
          y = 49 - (stretch ? 3 : reach ? 2 : 0) - Math.max(0, side * stride * 2);
        ellipse(x - 1, y - 1, 14, 11, ink);
        ellipse(x, y, 12, 9, b);
        ellipse(x + 1, y, 10, 6, a);
      }
    }
    lift = asleep
      ? 3 + up
      : stretch
        ? -2 - Math.max(0, wave)
        : walk || play
          ? 1 - Math.abs(wave) * (p.gait === "squish" ? 2 : 1)
          : held
            ? -2
            : Math.round(wave / 2);
    lean = stretch || walk || held ? wave : 0;
    let eye = 17;
    switch (name) {
      case "Sprout":
        box(15, 7, 2, 6, c);
        rows(
          7 + up,
          3,
          [
            "          ggggg",
            " gg      ggggdd",
            "ggggg   ggggdd",
            "dggggg gggddd",
            " dddgggdddd",
            "   ddddddd",
          ],
          { g: "#5bdb56", d: c },
        );
        bun(7, 10, 18, 16);
        bun(5, 15, 22, 12);
        oval(10, 12, 4, 2, "#dbff98");
        break;
      case "Nimbus":
        for (const [x, y, w, h] of [
          [4, 14, 11, 12],
          [9, 8, 14, 17],
          [18, 12, 10, 14],
          [7, 16, 18, 12],
        ])
          bun(x, y, w, h);
        box(9, 16, 14, 6, a);
        box(6, 24, 3, 1, c);
        box(23, 24, 3, 1, c);
        break;
      case "Mochi":
        bun(4, 12, 24, 15);
        bun(2, 20, 28, 7);
        box(7, 18, 18, 5, a);
        oval(8, 14, 5, 2, white);
        oval(14, 13, 2, 2, white);
        rows(16 + up, 7, [" pp pp", "ppppppp", "ppppppp", " ppppp", "  ppp", "   p"], { p: c });
        eye = 18;
        break;
      case "Pip":
        for (const x of [10, 21]) {
          box(x, 7, 1, 6, ink);
          box(x + (x < 15 ? -2 : 0), 6, 3, 2, ink);
          bun(x + (x < 15 ? -5 : 1), 3 + up, 5, 5, c, b);
        }
        bun(6, 10, 20, 17);
        box(14, 24, 4, 2, white);
        for (const x of [4, 24]) {
          oval(x, 14, 4, 8, b);
          box(x, 16, 4, 3, c);
        }
        break;
      case "Ember":
        rows(
          6,
          3,
          [
            "            r",
            "           rr",
            "          yrr",
            "        yyrrr",
            "       yyrrro",
            " r    yyrrroo    r",
            " rr  yyrrrooo   rr",
            " rroyyrrrooooo orr",
            " rroyyrroooooooorr",
            "  rooooooooooooor",
            "  rooooooooooooor",
          ],
          { r: b, o: a, y: c },
        );
        bun(6, 10, 20, 17);
        oval(10, 15, 12, 10, c);
        box(8, 13, 2, 2, c);
        break;
      case "Boo":
        bun(6, 6, 20, 20);
        box(6, 15, 20, 9, a);
        for (let i = 0; i < 3; i++) bun(5 + 7 * i, 20, 8, 7 + (i === up ? 1 : 0));
        box(9, 18, 14, 5, a);
        oval(10, 9, 5, 2, "#eedbff");
        box(20, 10, 5, 1, c);
        box(22, 8, 1, 5, c);
        eye = 15;
        break;
      case "Nori":
        for (const x of [3, 22])
          for (let j = 0; j < 3; j++) bun(x, 9 + j * 4 + (j === 0 ? up : 0), 7, 5, "#ff99ae", "#e75788");
        bun(6, 10, 20, 17);
        oval(9, 15, 14, 10, "#b8ffe3");
        box(14, 10, 4, 2, c);
        break;
      case "Cosmo":
        bun(6, 6, 20, 21);
        oval(9, 10, 14, 13, "#c4ccff");
        for (let x = 2; x < 30; x++) {
          const y = 25 - Math.floor((x - 2) / 6);
          box(x, y, 1, 3, ink);
          box(x, y + 1, 1, 1, c);
        }
        box(4, 8, 5, 1, c);
        box(6, 6, 1, 5, c);
        box(20, 8, 2, 2, white);
        eye = 14;
        break;
      case "Button":
        bun(7, 12, 18, 15);
        oval(3, 5, 26, 12, ink);
        bun(3, 4, 26, 12, c, "#bc3453");
        for (const [x, y, w] of [
          [6, 10, 4],
          [11, 6, 5],
          [20, 8, 4],
        ])
          oval(x, y, w, 3, white);
        eye = 18;
        break;
      case "Fizz":
        bun(5, 9, 22, 18);
        bun(8, 3 + up, 7, 7);
        bun(19, 5 - up, 5, 5);
        oval(9, 5 + up, 3, 2, white);
        oval(9, 12, 5, 2, white);
        box(14, 23, 5, 2, c);
        break;
      case "Crumb":
        bun(5, 10, 22, 17);
        bun(5, 7, 12, 11);
        bun(14, 7, 13, 11);
        box(8, 12, 16, 9, a);
        for (const [x, y] of [
          [8, 10],
          [14, 13],
          [21, 9],
          [23, 22],
          [8, 21],
        ])
          box(x, y, 2, 2, c);
        break;
      case "Luma":
        for (let j = 0; j < 10; j++) box(15 - j, 3 + j, 2 + j * 2, 1, a);
        for (let j = 0; j < 7; j++) box(2 + j, 12 + j, 28 - j * 2, 1, j < 5 ? a : b);
        for (let j = 0; j < 9; j++)
          for (const x of [7, 18]) box(x, 19 + j, 8 - Math.floor(j / 2), 1, j < 6 ? a : b);
        bun(7, 11, 18, 15);
        box(15, 8, 2, 3, white);
        eye = 16;
        break;
    }

    // A broad key light from the upper left and a thin reflected rim at the bottom.

    const rim = palette(a)[5];
    const faceY = eye * 2 + lift;
    for (let i = 0; i < cells.length; i++) {
      const v = cells[i];
      if (!v || v === ink || v === white) continue;
      const x = (i % 64) - lean,
        y = (i >> 6) - faceY;
      const d = (x - 25) ** 2 + (y + 9) ** 2;
      const edge = !cells[i - 1] || !cells[i - 64];
      let tone = d < 88 ? 4 : d < 270 ? 3 : d < 525 ? 2 : d < 806 ? 1 : 0;
      if (edge && x + y < 41) tone = 5;
      else if (!cells[i - 128] || !cells[i - 2]) tone = Math.min(5, tone + 1);
      else if (!cells[i + 64] && y > 4) tone = 2;
      else if (y > 5 && (!cells[i + 192] || !cells[i + 2])) tone = 0;
      cells[i] = palette(v)[tone];
    }
    if (name === "Button") {
      oval(7, 8, 2, 1, "#ff9390");
      oval(17, 6, 2, 1, "#ff9390");
    }
    if (name === "Sprout") {
      box(9 + up, 5, 2, 1, "#baff81");
      box(19 + up, 4, 2, 1, "#baff81");
    }
    if (name === "Mochi") box(17 + up, 8, 2, 1, "#ffcbdd");
    if (name === "Pip") for (const x of [6, 23]) box(x, 4 + up, 2, 1, white);
    if (name === "Boo") {
      box(21, 10, 3, 1, white);
      box(22, 9, 1, 3, white);
    }

    // Individual material details: waxy leaves, glass bubbles, flame and toasted crust.
    if (name === "Sprout") {
      oval(10, 12, 3, 1, white);
      dot(14, 12, "#f7ffcb");
      box(17 + up, 6, 3, 1, "#86e740");
      box(11 + up, 6, 2, 1, "#86e740");
    }
    if (name === "Nimbus") {
      oval(12, 10, 6, 2, white);
      oval(7, 15, 3, 2, white);
      box(19, 11, 2, 1, "#dbeaff");
    }
    if (name === "Ember") {
      box(15, 9, 2, 2, "#fff393");
      dot(17, 8, "#fff393");
      box(12, 12, 3, 1, "#ffdd85");
    }
    if (name === "Nori") {
      for (const x of [4, 24])
        for (let j = 0; j < 3; j++) box(x, 10 + j * 4 + (j ? 0 : up), 2, 1, "#ffd6dd");
      box(11, 12, 2, 1, "#e6fff9");
    }
    if (name === "Luma") {
      dot(14, 12, white);
      dot(18, 12, white);
    }
    if (name === "Cosmo") {
      box(13, 8, 3, 1, "#d7e6ff");
      dot(12, 9, "#eff9ff");
      for (let j = 0; j < 5; j++) box(3 + 6 * j, 26 - j, 2, 1, "#fff6ba");
    }
    if (name === "Fizz") {
      oval(20, 6 - up, 2, 2, white);
      box(15, 12, 1, 1, white);
      oval(20, 13, 2, 1, "#bff8ff");
    }
    if (name === "Crumb") {
      for (const [x, y] of [
        [8, 10],
        [14, 13],
        [21, 9],
      ]) {
        box(x, y, 2, 1, "#ae5b39");
        dot(x, y + 2, "#ffda8f");
      }
      box(10, 8, 2, 1, "#ffdf98");
    }
    const cx = 32 + lean,
      cy = eye * 2 + lift + (asleep ? 2 : 0);
    for (const side of [-1, 1]) {
      const x = cx + 9 * side,
        cheek = x + side * 5;
      ellipse(cheek - 5, cy + 5, 10, 6, "#ffacac");
      ellipse(cheek - 4, cy + 6, 8, 4, "#ff7194");
      for (const j of [-2, 1]) {
        rect(cheek + j, cy + 7, 1, 2, "#ffded0");
        rect(cheek + j + 1, cy + 6, 1, 1, "#ffded0");
      }
      if (asleep || sip || state === "blink") {
        rect(x - 3, cy + 4, 6, 2, ink);
        for (const d of [-5, 3]) rect(x + d, cy + 3, 2, 2, ink);
      } else if (play || stretch || eating) {
        rect(x - 3, cy + 1, 6, 2, ink);
        for (const d of [-5, 3]) rect(x + d, cy + 2, 2, 4, ink);
        rect(x + (side < 0 ? -6 : 4), cy + 4, 2, 2, ink);
      } else {
        ellipse(x - 5, cy - 3, 10, 12, ink);
        ellipse(x - 4, cy + 1, 8, 7, "#714670");
        ellipse(x - 4, cy - 2, 8, 8, "#281d39");
        rect(x - 2, cy + 6, 4, 2, "#bf7ca3");
        ellipse(x - 3, cy - 1, 4, 4, white);
        rect(x + 1, cy + 3, 2, 2, "#fff8ff");
      }
    }
    let my = cy + 6;
    if (play || held || sip || asleep || stretch || (eating && up)) {
      const width = play ? 10 : held || stretch ? 6 : 4;
      ellipse(cx - width / 2, my - 1, width, play ? 8 : 5, ink);
      if (play || stretch) rect(cx - width / 2 + 2, my + (play ? 3 : 1), width - 4, 3, "#ff7492");
    } else {
      if (["Mochi", "Boo", "Nori", "Nimbus"].includes(name)) {
        rect(cx - 1, my, 2, 2, ink);
        for (const d of [-3, 1]) rect(cx + d, my + 1, 2, 2, ink);
        for (const d of [-4, 3]) rect(cx + d, my, 1, 2, ink);
      } else {
        ellipse(cx - 4, my - 1, 8, 6, ink);
        rect(cx - 2, my + 2, 4, 2, "#ff8195");
      }
    }
    // Keep snack and drink beside the mouth, with a paw gripping each.
    if (!["Cosmo", "Luma"].includes(name) || sip || eating || stretch || held) {
      for (const side of [-1, 1]) {
        const x = cx + side * (asleep ? 10 : reach ? 20 : 17),
          y =
            lift +
            (reach ? 30 + (stretch ? -3 : 0) + side * wave * 2 : asleep ? 46 : 45 - side * stride * 2);
        if (reach) {
          ellipse(x - 6 - side * 3, y - 1, 12, 12, b);
          ellipse(x - 5 - side * 3, y - 1, 10, 9, a);
        }
        ellipse(x - 6, y - 5, 12, 12, palette(b)[0]);
        ellipse(x - 6, y - 6, 12, 11, b);
        ellipse(x - 5, y - 6, 10, 9, a);
        ellipse(x - 4, y - 5, 7, 5, palette(a)[3]);
        rect(x - 3, y - 4, 4, 2, rim);
        if (play || stretch) {
          ellipse(x - 3, y - 1, 6, 4, "#ff91a1");
          for (const n of [-3, 0, 3]) rect(x + n - 1, y - 4, 2, 2, "#ffadb4");
        }
      }
    }
    if (eating) {
      const x = cx + 5 + Math.abs(wave),
        y = my + 1 + (up ? -2 : 0);
      ellipse(x, y, 16, 16, ink);
      ellipse(x + 2, y + 2, 12, 12, "#cd7642");
      ellipse(x + 2, y + 2, 12, 10, "#ffce74");
      for (const [u, v] of [
        [4, 5],
        [9, 8],
        [6, 10],
        [9, 3],
      ])
        rect(x + u, y + v, 2, 2, "#8d473d");
      ellipse(x + 11, y + 8, 7, 6, b);
      ellipse(x + 12, y + 8, 5, 4, a);
    }
    if (sip) {
      const x = cx + 9,
        y = my - 1 + up;
      rect(cx, my + 1, 6, 2, ink);
      rect(cx + 5, my + 2, 11, 2, ink);
      rect(x + 4, y, 3, 6, ink);
      rect(x, y + 4, 13, 14, ink);
      rect(x + 2, y + 6, 9, 10, white);
      rect(x + 2, y + 8 + wave, 9, 8 - wave, "#56dfff");
      rect(x + 3, y + 9, 2, 4, white);
      ellipse(x + 9, y + 8, 8, 7, b);
      ellipse(x + 10, y + 8, 6, 5, a);
    }
    lift = lean = 0;
    // A second beat that belongs to this mascot, independent of the shared gait.
    if (play) {
      const star = (x, y, color) => {
        box(x - 1, y, 3, 1, color);
        box(x, y - 1, 1, 3, color);
        dot(x, y, white);
      };
      switch (name) {
        case "Sprout":
          oval(3 + up * 2, 8 - up * 3, 4, 2, c);
          dot(4 + up * 2, 7 - up * 3, a);
          break;
        case "Nimbus":
          for (const x of [7, 14, 21]) box(x, 27 + ((up + x) % 2), 1, 2, c);
          break;
        case "Mochi":
          rows(5, 6 - 2 * up, ["p p", "ppp", " p"], { p: c });
          break;
        case "Pip":
          star(up ? 26 : 5, 11, c);
          break;
        case "Ember":
          oval(4 + up, 6 - up * 3, 2, 3, c);
          oval(26 - up, 3 + up * 3, 2, 3, b);
          break;
        case "Boo":
          box(4 + up * 2, 5, 3, 1, c);
          box(5 + up * 2, 4, 1, 3, c);
          break;
        case "Nori":
          rows(19, 3 + up, ["  aa", "  a ", "aaa ", "aa  "], { a: c });
          break;
        case "Cosmo":
          star(24 + up, 6 - up * 2, c);
          break;
        case "Button":
          oval(5, 5 - up * 2, 2, 2, c);
          oval(24, 3 + up * 2, 2, 2, c);
          break;
        case "Fizz":
          bun(24, 7 - up * 3, 4, 4, c, b);
          break;
        case "Crumb":
          box(5, 3 + up * 2, 2, 2, c);
          box(10, 5 - up * 2, 2, 2, a);
          box(25, 3 + up, 2, 2, b);
          break;
        case "Luma":
          star(6 + up, 5, c);
          star(24 - up, 5, c);
          break;
      }
    }
    // A softer inner line and dark silhouette keep details distinct on busy pages.
    for (const color of ["#503655", ink, white]) {
      const src = cells.slice();
      for (let k = 0; k < 4096; k++)
        if (
          !src[k] &&
          (src[k - 64] || src[k + 64] || (k % 64 && src[k - 1]) || (k % 64 !== 63 && src[k + 1]))
        )
          cells[k] = color;
    }
    if (canvas.width !== 64 || canvas.height !== 64) canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 64, 64);
    for (let i = 0; i < 4096;) {
      const start = i,
        color = cells[i++];
      while (i % 64 && cells[i] === color) i++;
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(start % 64, start >> 6, i - start, 1);
      }
    }
  }

  // The original name is a stable asset ID. User labels never become paths or markup.
  const nameKey = (p) => "nickname." + p.name;
  function displayName(p, prefs) {
    const value = prefs[nameKey(p)];
    return typeof value === "string" && value.trim() ? value.trim().slice(0, 24) : p.name;
  }
  function readPreview() {
    try {
      return JSON.parse(localStorage.getItem("pocket-pals-preview")) || {};
    } catch {
      return {};
    }
  }
  return { list, paint, nameKey, displayName, readPreview };
})();

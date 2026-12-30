// Procedural pixel landscape drawn once per orientation.
export function sky(vertical) {
  const c = document.createElement("canvas");
  c.width = vertical ? 530 : 920;
  c.height = vertical ? 900 : 540;
  const g = c.getContext("2d"),
    w = c.width,
    h = c.height;
  let seed = 51;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const grad = g.createLinearGradient(0, 0, 0, h);
  [
    "#302662",
    "#664591",
    "#ce75a1",
    "#ffaf88",
    "#f9a388",
    "#c37dab",
    "#67568e",
    "#302c5b",
  ].forEach((v, i) => grad.addColorStop(i / 7, v));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  const sx = w * (vertical ? 0.49 : 0.596),
    sy = h * (vertical ? 0.32 : 0.28);
  const halo = g.createRadialGradient(sx, sy, 5, sx, sy, 200);
  halo.addColorStop(0, "#ffef9eaa");
  halo.addColorStop(1, "#ff925000");
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 165; i++) {
    g.fillStyle = rnd() < 0.5 ? "#ffeded88" : "#ffe7c65a";
    const x = rnd() * w,
      y = rnd() * h * 0.29;
    g.fillRect(x, y, 1.4, 1.4);
    if (i % 12 === 0) {
      g.fillRect(x - 2, y, 5, 1);
      g.fillRect(x, y - 2, 1, 6);
    }
  }
  g.fillStyle = "#fff5be";
  for (let i = -36; i <= 36; i += 2) {
    const d = Math.round(Math.sqrt(36 ** 2 - i * i) / 2) * 2;
    g.fillRect(sx - d, sy + i, d * 2, 2);
  }
  for (let i = 0; i < 67; i++) {
    const x = rnd() * w,
      y = h * (0.07 + rnd() * 0.42),
      size = 20 + rnd() * 88;
    for (let j = 0; j < 6; j++) {
      g.fillStyle = j % 2 ? "#ffe9c42c" : "#ffbca836";
      g.fillRect(
        Math.round(x + (rnd() * size) / 2),
        Math.floor(y + j * 2),
        Math.floor(rnd() * size),
        3,
      );
    }
  }
  for (let j = 0; j < 4; j++) {
    const layer = ["#c67490", "#985e8c", "#614d83", "#393c6d"][j];
    const mountain = g.createLinearGradient(
      0,
      h * (0.32 + j * 0.12),
      0,
      h * (0.64 + j * 0.11),
    );
    mountain.addColorStop(0, layer);
    mountain.addColorStop(1, j === 3 ? "#211f42" : "#e698af");
    let k = 0;
    for (let x = 0; x < w; x += 3) {
      k = k * 0.94 + (rnd() - 0.5) * 6;
      const y = Math.floor(
        h * (0.44 + j * 0.13) +
          Math.sin(x * 0.014 + j * 6) * 25 +
          Math.sin(x * 0.042 + j * 13) * 12 +
          Math.sin(x * 0.006 + j * 4) * 38 +
          k,
      );
      g.fillStyle = mountain;
      g.fillRect(x, y, 3, h - y);
      if (rnd() < 0.32) {
        const ht = 3 + rnd() * (6 + j * 4);
        g.fillRect(x, y - ht, 2, ht + 1);
        g.fillRect(x - 2, y - ht * 0.55, 6, ht * 0.6);
      }
    }
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = "#fce4f313";
    g.fillRect(
      rnd() * w - 60,
      h * (0.48 + 0.45 * rnd()),
      12 + 130 * rnd(),
      1 + 5 * rnd(),
    );
  }
  return c.toDataURL();
}

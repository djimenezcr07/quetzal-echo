import * as T from "three";
import { islands, available } from "./course";
import { sky } from "./sky";
const stage = document.querySelector("#stage");
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: "low-power",
});
const camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.1, 150);
camera.position.set(0, 31, 55);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xfff1e1, 0xb3a1ee, 2.1));
const sun = new T.DirectionalLight(0xffdfaa, 2.4);
sun.position.set(8, 12, -6);
scene.add(sun);
const fill = new T.DirectionalLight(0xbbeeff, 1.05);
fill.position.set(-5, 4, 8);
scene.add(fill);
const box = new T.BoxGeometry(),
  lit = new T.MeshLambertMaterial();
const matrix = new T.Matrix4(),
  color = new T.Color();
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function build(parent, design) {
  const parts = [];
  const block = (x, y, z, w, h, d, c) => parts.push([x, y, z, w, h, d, c]);
  design(block);
  const mesh = new T.InstancedMesh(box, lit, parts.length);
  parts.forEach(([x, y, z, w, h, d, c], i) => {
    matrix.makeScale(w, h, d).setPosition(x, y, z);
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, color.set(c));
  });
  parent.add(mesh);
  return mesh;
}
let seed = 2026;
const rnd = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const choose = (list) => list[Math.floor(rnd() * list.length)];
const grass = [0x46996c, 0x52ab72, 0x68b66e, 0x8ecb74, 0x5aa975],
  stone = [0x382d54, 0x453559, 0x544168, 0x60486c, 0x493658];
const roots = [],
  gems = [],
  rings = [],
  streams = [];
function tree(b, x, y, z, s, pink) {
  const palette = pink
    ? [0xff7e99, 0xe84980, 0xffaca6, 0xb34077]
    : [0x228268, 0x20605c, 0x309465, 0x60b87b];
  b(x, y + 1.15 * s, z, 0.38 * s, 2.3 * s, 0.38 * s, 0x593751);
  for (let dir of [-1, 1]) {
    b(
      x + dir * 0.38 * s,
      y + 1.2 * s,
      z,
      0.8 * s,
      0.27 * s,
      0.26 * s,
      0x673c55,
    );
    b(
      x + dir * 0.7 * s,
      y + 1.42 * s,
      z,
      0.23 * s,
      0.55 * s,
      0.29 * s,
      0x673c55,
    );
  }
  for (let j = 0; j < 26; j++) {
    const a = j * 2.4,
      r = (j % 5) * 0.285 * s;
    b(
      x + Math.sin(a) * r,
      y + 2.6 * s - r * 0.7 + rnd() * 0.4 * s,
      z + Math.cos(a) * r * 0.77,
      s * (0.72 + rnd() * 0.73),
      s * (0.6 + rnd() * 0.48),
      1.05 * s,
      choose(palette),
    );
  }
}
const gateMaterials = [];
function land(i, r) {
  const root = group(scene);
  roots.push(root);
  build(root, (b) => {
    const unit = 0.62;
    for (let a = -5; a <= 5; a++)
      for (let k = -5; k <= 5; k++) {
        const x = a * unit,
          z = k * unit,
          rho = Math.hypot(x, z);
        if (rho > r + (rnd() - 0.5) * 0.55) continue;
        const height =
          1.1 + Math.pow(1 - rho / (r + 0.5), 1.2) * r * 1.35 + rnd() * 0.76;
        b(x, -0.15, z, unit + 0.005, 0.3, unit + 0.005, choose(grass));
        b(
          x,
          -0.48,
          z,
          unit,
          0.37,
          unit,
          choose([0x72505b, 0x72465a, 0x8b5861]),
        );
        b(x, -height / 2 - 0.64, z, unit, height, unit, choose(stone));
        if (rho > r - 0.42 && rnd() < 0.45) {
          const len = 0.32 + rnd() * 0.95;
          b(
            x,
            -len / 2,
            z,
            0.635,
            len,
            0.63,
            choose([0x23586a, 0x307361, 0x3c8858]),
          );
          if (rnd() < 0.6)
            b(x, -len, z + 0.23, 0.09, len * 1.5, 0.12, 0x39926a);
        }
        if (rho > 1.28 && rnd() < 0.42) {
          b(x, 0.13, z, 0.17, 0.31, 0.13, 0x367b55);
          b(
            x,
            0.31,
            z,
            0.18,
            0.15,
            0.19,
            choose([0xffcf62, 0xffa1bc, 0xff6742, 0xfdf2ce]),
          );
        }
      }
    for (let k = 0; k < 12; k++) {
      const angle = (k * Math.PI) / 6;
      b(
        Math.sin(angle) * 0.97,
        0.074,
        Math.cos(angle) * 0.97,
        0.38,
        0.14,
        0.4,
        k % 3 === 0 ? 0xffbf58 : 0x83c7ac,
      );
    }
    b(0, 0.03, 0, 1.38, 0.1, 1.38, 0x357d73);
    if (i !== 5)
      tree(
        b,
        i === 0 || i === 1 ? -1.45 : 1.27,
        0,
        -1.05,
        i === 0 ? 1.14 : 0.83,
        [0, 3, 4].includes(i),
      );
    if (i === 5) {
      for (const side of [-1, 1]) {
        const x = side * 1.54;
        b(x, 1.77, -0.67, 0.57, 3.54, 0.64, 0x3c385c);
        for (let j = 0; j < 4; j++)
          b(x, 0.3 + j * 1.02, -0.67, 0.77, 0.19, 0.8, 0x98775d);
        b(x, 3.8, -0.67, 1, 0.4, 0.84, 0x593753);
        b(x, 4.2, -0.67, 0.48, 0.57, 0.57, 0xffcf69);
      }
      b(0, 3.5, -0.67, 4.1, 0.38, 0.72, 0x363655);
      b(0, 3.85, -0.67, 2.1, 0.36, 0.66, 0x704262);
      b(0, 4.15, -0.67, 1, 0.33, 0.7, 0xffad53);
      b(0, 3.3, -0.27, 0.54, 0.64, 0.22, 0xffcf66);
    }
  });
  if (i === 1 || i === 5 || i === 2) {
    for (let j = 0; j < 3; j++) {
      const material = new T.MeshBasicMaterial({
        color: [0x66f6de, 0x51b9db, 0x8bffeb][j],
        transparent: true,
        opacity: 0.7,
      });
      const water = new T.Mesh(box, material);
      water.scale.set(0.22, 5 + j * 0.45, 0.18);
      water.position.set(-0.95 + j * 0.22, -water.scale.y / 2, r - 0.18);
      streams.push(water);
      root.add(water);
    }
  }
  const ring = new T.Mesh(
    new T.RingGeometry(1.11, 1.18, 24),
    new T.MeshBasicMaterial({ color: 0xffdc76, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  root.add(ring);
  rings.push(ring);
  const gem = group(root);
  if (i > 0 && i < 5) {
    const stone = new T.Mesh(
      new T.OctahedronGeometry(0.48),
      new T.MeshStandardMaterial({
        color: 0xffbc33,
        emissive: 0xff6600,
        emissiveIntensity: 0.55,
        flatShading: true,
      }),
    );
    stone.scale.y = 1.55;
    gem.add(stone);
    const halo = new T.Mesh(
      new T.TorusGeometry(0.83, 0.026, 5, 16),
      new T.MeshBasicMaterial({ color: 0xfff1a5 }),
    );
    halo.rotation.y = 0.25;
    gem.add(halo);
  }
  if (i === 5)
    for (let j = 0; j < 6; j++) {
      const mat = new T.MeshBasicMaterial({
        color: 0x77ffde,
        transparent: true,
        opacity: 0.65,
      });
      const stripe = new T.Mesh(box, mat);
      stripe.scale.set(0.42, 3.21, 0.14);
      stripe.position.set((j - 2.5) * 0.42, 1.7, -0.63);
      root.add(stripe);
      gateMaterials.push(mat);
    }
  gems.push(gem);
}
islands.forEach((p, i) => land(i, p[3]));
const hero = group(scene),
  body = group(hero),
  wings = [],
  tails = [];
build(body, (b) => {
  b(0, 0.22, 0, 0.87, 0.86, 1.26, 0x007672);
  b(0, 0.22, 0.48, 0.81, 0.75, 0.69, 0xe3324d);
  b(0, 0.75, 0.42, 1.04, 0.9, 0.91, 0x00b28d);
  b(0, 1.25, 0.28, 0.85, 0.18, 0.78, 0x47ffaf);
  b(0, 1.41, 0.05, 0.46, 0.18, 0.48, 0x26e496);
  b(0, 0.65, 1.09, 0.41, 0.24, 0.45, 0xffc14e);
  b(0, 0.53, 1.23, 0.29, 0.12, 0.23, 0xf78e32);
  for (const dir of [-1, 1]) {
    b(dir * 0.39, 0.85, 0.89, 0.24, 0.27, 0.08, 0x09283c);
    b(dir * 0.41, 0.91, 0.939, 0.09, 0.09, 0.05, 0xffffff);
    b(dir * 0.24, -0.23, 0.31, 0.18, 0.14, 0.39, 0xffb547);
  }
});
for (const d of [-1, 1]) {
  const wing = group(body, d * 0.35, 0.45, 0);
  build(wing, (b) => {
    for (let j = 0; j < 4; j++) {
      b(
        (0.21 + 0.33 * j) * d,
        0,
        -j * 0.19,
        0.4,
        0.16,
        1.24 - j * 0.12,
        [0x24edaf, 0x0cc7ac, 0x068796, 0x234872][j],
      );
      b(
        (0.21 + 0.33 * j) * d,
        0.02,
        -j * 0.19 + 0.4,
        0.39,
        0.17,
        0.22,
        0x98ffbb,
      );
    }
  });
  wings.push(wing);
  for (let k = 0; k < 8; k++) {
    const tail = group(body, d * 0.2, 0.07, -0.65 - k * 0.29);
    build(tail, (b) =>
      b(
        0,
        0,
        0,
        0.24,
        0.12,
        0.38,
        k === 7 ? 0xffcb66 : k % 3 === 0 ? 0x23efaf : 0x00a996,
      ),
    );
    tails.push(tail);
  }
}
const marker = new T.Mesh(
  new T.TorusGeometry(0.58, 0.065, 6, 24),
  new T.MeshBasicMaterial({ color: 0x58ffe2 }),
);
scene.add(marker);
const sparks = new T.InstancedMesh(
  box,
  new T.MeshBasicMaterial({ color: 0xffedac }),
  128,
);
const particles = Array.from({ length: 128 }, () => [
  rnd() * 34 - 17,
  rnd() * 17 - 9,
  rnd() * 14 - 7,
  0.018 + rnd() * 0.05,
]);
scene.add(sparks);
const pathMaterial = new T.LineDashedMaterial({
  color: 0xffedb2,
  dashSize: 0.18,
  gapSize: 0.23,
  transparent: true,
  opacity: 0.87,
});
const paths = roots.map(() => {
  const line = new T.Line(new T.BufferGeometry(), pathMaterial);
  scene.add(line);
  return line;
});
let vertical = false,
  span = 0,
  width = 0,
  height = 0,
  route = -1;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function resize() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  vertical = width / height < 1;
  const coords = [
    [-4, 0, 8],
    [-4, 0, 0],
    [4, 0, 7],
    [-4, 0, -9],
    [4, 0, -3],
    [4, 0, -11],
  ];
  roots.forEach((root, i) => {
    root.position.fromArray(vertical ? coords[i] : islands[i]);
    root.scale.setScalar(vertical ? 0.77 : 1);
  });
  if (vertical) {
    roots[5].position.z = -12;
    roots[2].position.z = 9;
    roots[3].position.z = -11;
  }
  const w = vertical
    ? Math.max(15, (23 * width) / height)
    : Math.max(30.5, (18.1 * width) / height);
  span = w;
  const h = (w * height) / width;
  const shift = vertical ? 1.1 : 1.86;
  camera.left = -w / 2;
  camera.right = w / 2;
  camera.top = h / 2 + shift;
  camera.bottom = -h / 2 + shift;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio));
  renderer.setSize(width, height, false);
  stage.style.backgroundImage = "url(" + sky(vertical) + ")";
  route = -1;
}
new ResizeObserver(resize).observe(stage);
resize();
const point = new T.Vector3();
function arc(a, b, t) {
  return new T.Vector3()
    .lerpVectors(roots[a].position, roots[b].position, t)
    .add(new T.Vector3(0, 0.9 + Math.sin(t * Math.PI) * 2.4, 0));
}
export function render(s, now, targets) {
  const t = reduced ? 0 : now,
    flight = s.journey;
  if (route !== s.current) {
    route = s.current;
    paths.forEach((line, i) => {
      const points = Array.from({ length: 33 }, (_, k) =>
        arc(s.current, i, k / 32),
      );
      line.geometry.dispose();
      line.geometry = new T.BufferGeometry().setFromPoints(points);
      line.computeLineDistances();
    });
  }
  const here = roots[s.current].position;
  if (flight) {
    const f = Math.min(1, (now - flight.start) / flight.span);
    hero.position.copy(arc(flight.from, flight.to, f));
    const v = roots[flight.to].position
      .clone()
      .sub(roots[flight.from].position);
    hero.rotation.y = Math.atan2(v.x, v.z);
    hero.rotation.x = -0.38 * Math.cos(Math.PI * f);
  } else {
    hero.position.copy(here);
    hero.position.y += 1.02 + 0.11 * Math.sin(t * 3);
    hero.rotation.y = s.current === 5 ? -0.62 : 0.58;
    hero.rotation.x = 0;
  }
  hero.scale.setScalar(vertical ? 0.73 : 1);
  wings.forEach(
    (wing, i) =>
      (wing.rotation.z =
        (i ? 1 : -1) *
        (0.22 + Math.sin(t * (flight ? 15 : 5)) * (flight ? 0.9 : 0.3))),
  );
  tails.forEach((tail, i) => {
    tail.position.y =
      0.02 + Math.sin(t * 3 - (i % 8) * 0.48) * 0.19 - 0.06 * (i % 8);
    tail.position.x = (i < 8 ? -1 : 1) * (0.22 + (i % 8) * 0.036);
  });
  marker.visible = s.echo !== null;
  if (marker.visible) {
    marker.position.copy(roots[s.echo].position);
    marker.position.y += 0.5;
    marker.rotation.y = t * 2;
  }
  roots.forEach((root, i) => {
    const can = available(s, i),
      collected = s.crystals.includes(i);
    paths[i].visible = can;
    gems[i].visible = !collected;
    gems[i].position.y = 1.3 + Math.sin(t * 2 + i) * 0.16;
    gems[i].rotation.y = 0.46 * Math.sin(t * 2 + i);
    rings[i].visible = can || s.current === i;
    rings[i].material.color.set(s.current === i ? 0x69ffcf : 0xffdd72);
    const btn = targets[i];
    point.copy(root.position);
    point.y += vertical ? 2.12 : 2.73;
    point.project(camera);
    btn.style.left = ((point.x + 1) * width) / 2 + "px";
    btn.style.top = ((1 - point.y) * height) / 2 + "px";
  });
  gateMaterials.forEach((m, i) => {
    m.color.set(s.crystals.length === 4 ? 0x48ffe2 : 0x4b2765);
    m.opacity = 0.59 + 0.22 * Math.cos(t * 3 + i);
  });
  streams.forEach(
    (w, i) => (w.material.opacity = 0.6 + Math.sin(t * 3 + i) * 0.25),
  );
  particles.forEach(([x, y, z, size], i) =>
    sparks.setMatrixAt(
      i,
      matrix
        .makeScale(size, size, size)
        .setPosition(
          x + Math.sin(t * 0.65 + i),
          ((y + 9 + t * 0.36) % 18) - 9,
          z,
        ),
    ),
  );
  sparks.instanceMatrix.needsUpdate = true;
  renderer.render(scene, camera);
}
export function nearest(event) {
  const rect = canvas.getBoundingClientRect();
  return roots.findIndex((root) => {
    point.copy(root.position);
    point.y += 0.6;
    point.project(camera);
    return (
      Math.hypot(
        event.clientX - rect.left - ((1 + point.x) * width) / 2,
        event.clientY - rect.top - ((1 - point.y) * height) / 2,
      ) <
      (width / span) * (vertical ? 1.95 : 2.65)
    );
  });
}

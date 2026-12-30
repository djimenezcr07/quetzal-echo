import "@fontsource-variable/outfit";
import "@fontsource/space-mono/latin-700.css";
import {
  createIcons,
  BookOpen,
  Download,
  RotateCcw,
  Volume2,
  VolumeX,
  Gem,
  Wind,
  Undo2,
  MousePointerClick,
  ArrowUpRight,
  X,
} from "lucide";
import "./style.css";
import { game, available, jump, recall, tick, islands } from "./course";
const $ = (selector) => document.querySelector(selector);
const icons = {
  BookOpen,
  Download,
  RotateCcw,
  Volume2,
  VolumeX,
  Gem,
  Wind,
  Undo2,
  MousePointerClick,
  ArrowUpRight,
  X,
};
let en = localStorage.getItem("qe-lang") === "en",
  sound = false,
  ctx;
const t = (es, eng) => (en ? eng : es);
const s = game(),
  buttons = islands.map((_, i) => {
    const btn = document.createElement("button");
    btn.className = "point";
    btn.onclick = () => go(i);
    $("#points").append(btn);
    return btn;
  });
let time = 0,
  last = performance.now(),
  noticeEnd = 0;
function toast(text) {
  $("#notice").textContent = text;
  noticeEnd = time + 2.6;
}
function localize() {
  document.documentElement.lang = en ? "en" : "es";
  document
    .querySelectorAll("[data-es]")
    .forEach((el) => (el.textContent = el.dataset[en ? "en" : "es"]));
  $("#lang").textContent = t("EN", "ES");
  $("#reset").title = t("Reiniciar", "Restart");
  $("#reset").ariaLabel = $("#reset").title;
  $("#sound").ariaLabel = t("Sonido", "Sound");
  buttons.forEach((b, i) => {
    b.ariaLabel = t("Isla ", "Island ") + (i + 1);
    b.title = b.ariaLabel;
  });
  noticeEnd = 0;
}
function toggle() {
  $("#sound").innerHTML =
    '<i data-lucide="' + (sound ? "volume-2" : "volume-x") + '"></i>';
  createIcons({ icons });
  $("#sound").setAttribute("aria-pressed", sound);
}
function fx(up) {
  if (!sound || !ctx) return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    n = ctx.currentTime;
  osc.type = "sine";
  osc.frequency.setValueAtTime(up ? 460 : 760, n);
  osc.frequency.exponentialRampToValueAtTime(up ? 1190 : 285, n + 0.21);
  gain.gain.setValueAtTime(0.0001, n);
  gain.gain.exponentialRampToValueAtTime(0.065, n + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, n + 0.25);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(n + 0.26);
}
$("#sound").onclick = () => {
  sound = !sound;
  if (sound) {
    ctx ??= new AudioContext();
    ctx.resume();
    fx(true);
  }
  toggle();
};
$("#lang").onclick = () => {
  en = !en;
  localStorage.setItem("qe-lang", en ? "en" : "es");
  localize();
};
$("#help").onclick = () => $("#guide").showModal();
$(".close").onclick = () => $("#guide").close();
function reset() {
  Object.assign(s, game());
  noticeEnd = 0;
  $("#win").close();
}
$("#reset").onclick = $("#again").onclick = reset;
function back() {
  if (recall(s, time)) {
    fx(false);
    noticeEnd = 0;
  }
}
$("#echo").onclick = back;
function go(i) {
  if (s.journey || s.won || s.current === i) return;
  if (jump(s, i, time)) {
    fx(true);
    noticeEnd = 0;
    return;
  }
  toast(
    s.current === 3
      ? t("Usa el eco para salir", "Recall to leave")
      : i === 5 && s.crystals.length < 4
        ? t("Faltan cristales", "Collect all crystals first")
        : !available(s, i)
          ? t("Isla fuera de alcance", "Island out of reach")
          : t("Recargando impulso…", "Launch recharging…"),
  );
}
window.addEventListener("keydown", (e) => {
  if (
    e.repeat ||
    $("#guide").open ||
    $("#win").open ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  if (e.key === "Shift") back();
  if (/^[1-6]$/.test(e.key)) go(+e.key - 1);
});
function update() {
  const left = Math.max(0, s.next - time),
    echo = s.echo !== null && !s.journey && time < s.until && !s.won;
  const hint =
    s.current === 3
      ? t(
          "¡Sin viento! Vuelve al eco para conservar el cristal.",
          "No wind! Recall to keep this crystal.",
        )
      : s.crystals.length === 4
        ? t(
            "Llega a la isla 6 y cruza el portal.",
            "Reach island 6 and enter the portal.",
          )
        : t(
            "Toca una isla conectada o pulsa su número.",
            "Select a connected island or press its number.",
          );
  function set(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }
  set($("#hint"), hint);
  set($("#charge"), left ? left.toFixed(1) + " s" : t("Listo", "Ready"));
  $(".track div").style.width = (1 - left / 4) * 100 + "%";
  $("#echo").disabled = !echo;
  set($("#time"), echo ? Math.ceil(s.until - time) + "s" : "Shift");
  set($("#moves"), String(s.moves));
  set($("#amount"), s.crystals.length + " / 4");
  $("#notice").hidden = time >= noticeEnd;
  buttons.forEach((b, i) => {
    const selected = i === s.current && !s.journey;
    const state = selected ? "here" : available(s, i) ? "available" : "far";
    if (b.dataset.state !== state) b.dataset.state = state;
    set(b, (s.crystals.includes(i) ? "✓ " : "") + (i + 1));
  });
}
localize();
toggle();
update();
async function init() {
  let world;
  try {
    world = await import("./world");
    $("canvas").onclick = (e) => {
      const i = world.nearest(e);
      if (i >= 0) go(i);
    };
  } catch (e) {
    console.error(e);
    $("#stage").classList.add("flat");
  }
  function loop(now) {
    if (!document.hidden && !$("#guide").open)
      time += Math.min((now - last) / 1000, 0.15);
    last = now;
    const action = tick(s, time);
    if (action === "win") {
      $("#score").textContent =
        t("Cuatro cristales reunidos en ", "Four crystals collected in ") +
        s.moves +
        t(" impulsos.", " launches.");
      $("#win").showModal();
      fx(true);
    }
    if (action === "gem") {
      fx(true);
      toast(
        s.current === 3
          ? t(
              "¡Usa el eco antes de que se desvanezca!",
              "Recall before the echo fades!",
            )
          : t("Cristal recuperado", "Crystal collected"),
      );
    }
    if (action === "timeout")
      toast(t("Eco perdido. Repite la isla 4.", "Echo lost. Retry island 4."));
    world?.render(s, time, buttons);
    update();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
init();

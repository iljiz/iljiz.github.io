"use strict";

/* ---------- Данные ----------
   Аппликатуры из таблицы (строй E A D G B E). Порядок строк таблицы:
   A♭, A, B♭, B, C, D♭, D, E♭, E, F, F♯, G
   Порядок колонок: мажор, m, 6, 7, 9, m6, m7, maj7, dim, +, sus
   Формат: [лады по струнам от басовой к верхней ("x" – не играть, 0 – открытая), номер первого лада схемы] */
const SHAPES = [[["466544",4],["466444",4],["431111",1],["xx1112",1],["xx1312",1],["xxx444",1],["xx1102",1],["xx1113",1],["xx0101",1],["xx2110",1],["xx1124",1]],[["x02220",1],["x02210",1],["x02222",1],["x02223",1],["x02423",1],["x02212",1],["x02010",1],["x02120",1],["xx1212",1],["x03221",1],["x02230",1]],[["x13331",1],["x13321",1],["113333",1],["xx3334",3],["x10111",1],["xx3323",1],["xx3324",1],["x1323x",1],["xx2323",1],["xx0332",1],["xx3341",1]],[["x24442",1],["x24432",1],["224444",1],["x21202",1],["x21222",1],["xx4434",1],["x24232",2],["x2434x",1],["xx0101",1],["xx5443",3],["xx4452",2]],[["332010",1],["x35543",3],["xx2213",1],["x32310",1],["x32333",1],["xx1213",1],["xx1313",1],["x32000",1],["xx1212",1],["xx2110",1],["xx3013",1]],[["xx3121",1],["xx2120",1],["xx3324",1],["xx3424",1],["x43444",1],["xx2324",1],["xx2424",1],["x43111",1],["xx2323",1],["xx3221",1],["xx6674",4]],[["xx0232",1],["xx0231",1],["x00202",1],["xx0212",1],["200210",1],["xx0201",1],["xx0211",1],["xx0222",1],["xx0101",1],["xx0332",1],["xx0233",1]],[["xx5343",3],["xx4342",1],["xx1313",1],["xx1323",1],["111321",1],["xx1312",1],["xx1322",1],["xx1333",1],["xx1212",1],["xx1003",1],["xx1344",1]],[["022100",1],["022000",1],["022120",1],["022130",1],["020102",1],["022020",1],["020000",1],["021100",1],["xx2323",1],["xx2110",1],["022200",1]],[["133211",1],["133111",1],["xx0211",1],["131211",1],["xx3243",1],["xx0111",1],["131111",1],["xx3210",1],["xx0101",1],["xx3221",1],["xx3311",1]],[["244322",1],["244222",1],["x4434x",1],["xx4320",1],["xx4354",3],["xx1222",1],["xx2222",1],["xx4321",1],["xx1212",1],["xx4332",1],["xx4422",1]],[["320003",1],["355333",3],["320000",1],["320001",1],["300201",1],["xx2333",1],["353333",3],["xx5432",2],["xx2323",1],["xx1003",1],["xx0013",1]]];

const ROOT_PC = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7];   /* высота тоники каждой строки */
/* порядок показа строк: C, D♭, D, E♭, E, F, F♯, G, A♭, A, B♭, B */
const ROW_ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3];
const QUALITIES = ["", "m", "6", "7", "9", "m6", "m7", "maj7", "dim", "+", "sus"];
const MINOR_LIKE = new Set(["m", "m6", "m7", "dim"]);

const NAMES_MAJOR = ["A♭", "A", "B♭", "B", "C", "D♭", "D", "E♭", "E", "F", "F♯", "G"];
const NAMES_MINOR = ["G♯", "A", "B♭", "B", "C", "C♯", "D", "E♭", "E", "F", "F♯", "G"];
/* строка F♯/G♭ в таблице подписана вперемешку – повторяем как в оригинале */
const NAMES_FSHARP_ROW = ["F♯", "F♯m", "G♭6", "F♯7", "F♯9", "F♯m6", "F♯m7", "G♭maj7", "F♯dim", "G♭+", "G♭sus"];

const KEYS = [
  { id: "E",  label: "E",  shift: 0 },
  { id: "Eb", label: "E♭", shift: 1 },
  { id: "D",  label: "D",  shift: 2 },
  { id: "Db", label: "D♭", shift: 3 },
  { id: "C",  label: "C",  shift: 4 }
];

const NOTE_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const STANDARD_TUNING = [4, 9, 2, 7, 11, 4];               /* E A D G B E */

/* ---------- Рисование схемы ---------- */
const SVG_NS = "http://www.w3.org/2000/svg";
const L = 24, T = 28, SW = 15, FH = 19, ROWS = 4;

function el(name, attrs, text) {
  const n = document.createElementNS(SVG_NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}

function drawDiagram(frets, start) {
  const w = L + 5 * SW + 14, h = T + ROWS * FH + 6;
  const svg = el("svg", { viewBox: "0 0 " + w + " " + h, class: "diagram", "aria-hidden": "true" });

  for (let i = 0; i < 6; i++)
    svg.appendChild(el("line", { x1: L + i * SW, y1: T, x2: L + i * SW, y2: T + ROWS * FH, class: "grid" }));
  for (let j = 0; j <= ROWS; j++)
    svg.appendChild(el("line", { x1: L, y1: T + j * FH, x2: L + 5 * SW, y2: T + j * FH, class: "grid" }));

  if (start > 1)
    svg.appendChild(el("text", { x: L - 13, y: T + FH / 2 + 4, class: "fretnum", "text-anchor": "middle" }, String(start)));

  for (let i = 0; i < 6; i++) {
    const c = frets[i], x = L + i * SW;
    if (c === "x") {
      const s = 3.2, y = T - 10;
      svg.appendChild(el("path", { d: "M" + (x - s) + " " + (y - s) + "L" + (x + s) + " " + (y + s) +
        "M" + (x + s) + " " + (y - s) + "L" + (x - s) + " " + (y + s), class: "mute" }));
    } else if (c === "0") {
      svg.appendChild(el("circle", { cx: x, cy: T - 10, r: 3.6, class: "open" }));
    } else {
      const row = parseInt(c, 10) - start;
      svg.appendChild(el("circle", { cx: x, cy: T + row * FH + FH / 2, r: 6.2, class: "dot" }));
    }
  }
  return svg;
}

/* ---------- Сборка страницы ---------- */
/* ♭ и ♯ в шрифте текста нет – подставляется системный, и в жирном тексте они выглядят тяжелее.
   Оборачиваем знаки в span и задаём им обычное начертание. */
function setText(node, text) {
  node.textContent = "";
  text.split(/([♭♯])/).forEach(function (part) {
    if (!part) return;
    if (part === "♭" || part === "♯") {
      const s = document.createElement("span");
      s.className = "acc";
      s.textContent = part;
      node.appendChild(s);
    } else {
      node.appendChild(document.createTextNode(part));
    }
  });
}

const chart = document.getElementById("chart");
const tuningLine = document.getElementById("tuning");
const keyBar = document.getElementById("keys");

function chordName(row, q) {
  if (row === 10) return NAMES_FSHARP_ROW[q];
  const quality = QUALITIES[q];
  return (MINOR_LIKE.has(quality) ? NAMES_MINOR : NAMES_MAJOR)[row] + quality;
}

function render(key) {
  const shift = key.shift;
  chart.textContent = "";
  for (const r of ROW_ORDER) {
    /* звучащий корень строки r – ROOT_PC[r]; при строе на shift полутонов ниже
       играть нужно форму, чей корень на shift полутонов выше */
    const shapeRow = ROOT_PC.indexOf((ROOT_PC[r] + shift) % 12);
    for (let q = 0; q < 11; q++) {
      const sh = SHAPES[shapeRow][q];
      const card = document.createElement("figure");
      card.className = "chord";
      const cap = document.createElement("figcaption");
      const name = chordName(r, q);
      setText(cap, name);
      card.appendChild(cap);
      card.appendChild(drawDiagram(sh[0], sh[1]));
      card.setAttribute("aria-label", name + ": " + sh[0].split("").join(" "));
      chart.appendChild(card);
    }
  }
  const tuning = STANDARD_TUNING.map(function (p) { return NOTE_NAMES[((p - shift) % 12 + 12) % 12]; });
  setText(tuningLine, "Строй гитары: " + tuning.join(" "));
  document.title = "Аккорды · строй " + key.label;
}

function select(id) {
  const key = KEYS.find(function (k) { return k.id === id; }) || KEYS[0];
  keyBar.querySelectorAll("button").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.key === key.id));
  });
  render(key);
  try { localStorage.setItem("chord-key", key.id); } catch (e) {}
}

KEYS.forEach(function (k) {
  const b = document.createElement("button");
  b.type = "button";
  setText(b, k.label);
  b.dataset.key = k.id;
  b.addEventListener("click", function () { select(k.id); });
  keyBar.appendChild(b);
});

let saved = null;
try { saved = localStorage.getItem("chord-key"); } catch (e) {}
select(saved || "E");

/* ---------- Светлая / тёмная тема ---------- */
const themeBtn = document.getElementById("theme");

function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  themeBtn.textContent = t === "dark" ? "сделать светлым" : "сделать тёмным";
  try { localStorage.setItem("chord-theme", t); } catch (e) {}
}

themeBtn.addEventListener("click", function () {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
});
applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

// Fig 0 · "Painel de alavancas" (Etapa 0: o problema).
// Um corpo sem sistema nervoso: cada órgão só muda se alguém puxar a alavanca dele.
// Tier Figure (uma mecânica: alavanca → cabo → órgão). Tema dark.
//   node build.mjs           → SVG + pontos.json + preview.html
//   node build.mjs --audit   → prova a geometria ("audit passed")
import { k, A, ferramentas, bancada, itensSvg, exportar, pt, r1 } from "../comum.mjs";
import * as G from "../kit/lathe.mjs";
import { ORGAOS, ESQUECIDO, estadoDaFigura, emDia, textoReadout } from "../../src/modelos/etapa0.js";

const WIDTH = 600;
const HEIGHT = 380;

const PLATE = { x: -150, y: -80, w: 300, d: 150, r: 8 };
const CONSOLE = { x: -128, y: -68, w: 256, d: 34, r: 3 };
const CONSOLE_H = 16;
const FRONT = CONSOLE.y + CONSOLE.d; // face da frente do console (y)
const LX = [-90, -30, 30, 90]; // uma alavanca por órgão, na ordem de ORGAOS
const REST = -57; // alavanca solta (y)
const TRAVEL = 13; // curso ao puxar (+y, para o leitor)
const SHOE_H = 2.4;
const STEM_TOP = 36;
const KNOB_H = 6;
const PED_Y = 36;
const PED_R = 15;
const PED_H = 5;

// Estado parado da figura vem do MESMO modelo que o Vue usa.
const ESTADO = estadoDaFigura();

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), ...LX.map((x) => [x, REST, STEM_TOP + KNOB_H + 1]), [-134, -70, 22], [134, -70, 22]],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: 55 },
);
const { at, S, L, D } = ferramentas(P);
const R = A.recorder(P);

// ---------- console das alavancas ----------
function consoleBody() {
  const out = [];
  const seam = k.sideSeam(CONSOLE, 5, P, 4);
  out.push(S(k.slabOf(CONSOLE, 0, CONSOLE_H, P, 4, 1), { tone: "mid", inner: L(seam, { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(CONSOLE, 3), CONSOLE_H, P, 4), { tone: "faint" }));
  const screws = k.corners(CONSOLE, 6);
  out.push(D(screws.map(([x, y]) => at([x, y, CONSOLE_H])), { size: 0.45 }));
  R.put({ piece: "console", name: "console.body", at: [0, CONSOLE.y + CONSOLE.d / 2, CONSOLE_H / 2], svg: out.join(""), shapes: [R.solid(A.slab(CONSOLE, 0, CONSOLE_H, { name: "console.body" }, 4))] });
  for (const x of [CONSOLE.x - 6, CONSOLE.x + CONSOLE.w]) {
    const cheek = { x, y: CONSOLE.y - 2, w: 6, d: CONSOLE.d + 4, r: 1.5 };
    const svg = S(k.slabOf(cheek, 0, CONSOLE_H + 4, P, 3, 0.6), { tone: "mid" }) + D([at([x + 3, cheek.y + 4, CONSOLE_H + 4]), at([x + 3, cheek.y + cheek.d - 4, CONSOLE_H + 4])], { size: 0.45 });
    R.put({ piece: "console", at: [x + 3, cheek.y + cheek.d / 2, 10], svg, shapes: [R.solid(A.slab(cheek, 0, CONSOLE_H + 4, { name: R.nameFor("console.cheek") }, 3))] });
  }
}

// Ranhura e régua de curso ao lado de cada alavanca (no topo do console).
function slotAndScale(x) {
  const slot = { x: x - 2.6, y: REST - 4, w: 5.2, d: TRAVEL + 8, r: 2.6 };
  const strip = { x: x + 6, y: REST - 4, w: 4, d: TRAVEL + 8, r: 0.8 };
  const ticks = k.topTicks(strip.y + 2, strip.y + strip.d - 2, (TRAVEL + 4) / 8, 4, strip.x + 0.4, CONSOLE_H + 0.4, [1.4, 2.6], P, "y");
  const svg = [
    S(k.slabOf(slot, CONSOLE_H, 0.3, P, 4), { tone: "lo", crease: "none" }),
    L(k.planOutline(k.insetPlan(slot, 1), CONSOLE_H + 0.3, P, 4), { tone: "faint" }),
    S(k.slabOf(strip, CONSOLE_H, 0.4, P, 2), { tone: "lo", crease: "none" }),
    L(ticks.minor, { tone: "lo" }),
    L(ticks.major, { tone: "mid" }),
  ].join("");
  R.put({ piece: "console", at: [x + 2, REST + TRAVEL / 2, CONSOLE_H], svg, shapes: [R.solid(A.slab(slot, CONSOLE_H, 0.3, { name: R.nameFor("console.slot") }, 4)), R.solid(A.slab(strip, CONSOLE_H, 0.4, { name: R.nameFor("console.scale") }, 2))] });
}

// A alavanca de latão: sapata na ranhura, haste e manopla serrilhada.
// Construída na posição solta; o Vue a desloca com translateAlong (data-parte).
function lever(x, id, lit) {
  const shoe = { x: x - 4, y: REST - 3, w: 8, d: 6, r: 1.6 };
  const knobZ = STEM_TOP;
  const parts = [
    S(k.slabOf(shoe, CONSOLE_H + 0.3, SHOE_H, P, 3, 0.4), { tone: "mid" }),
    D([at([x - 2.4, REST, CONSOLE_H + 0.3 + SHOE_H]), at([x + 2.4, REST, CONSOLE_H + 0.3 + SHOE_H])], { size: 0.4 }),
    S(k.cylinder(x, REST, 1.5, CONSOLE_H + 0.3 + SHOE_H, knobZ - CONSOLE_H - 0.3 - SHOE_H, P, 16), { tone: lit ? "hi" : "mid", crease: "none", lit }),
    S(k.cylinder(x, REST, 2.6, knobZ - 2, 2, P, 20), { tone: "mid" }),
    S(k.cylinder(x, REST, 4.4, knobZ, KNOB_H, P, 32, 0.4), { tone: lit ? "hi" : "mid", crease: lit ? "lo" : "faint", lit }),
    L(k.knurl(x, REST, 4.4, knobZ + 0.8, knobZ + KNOB_H - 0.8, 26, P), { tone: "lo" }),
    L(k.ring(x, REST, 2.4, knobZ + KNOB_H, P, 20), { tone: "lo" }),
  ];
  const z0 = CONSOLE_H + 0.3;
  R.put({
    piece: "alavanca",
    name: `alavanca.${id}`,
    at: [x, REST, 20],
    svg: `<g data-parte="alavanca-${id}">${parts.join("")}</g>`,
    shapes: [
      R.solid(A.slab(shoe, z0, SHOE_H, { name: `alavanca.${id}.shoe` }, 3)),
      R.solid(A.cylinder(x, REST, 1.5, z0 + SHOE_H, knobZ - 2 - z0 - SHOE_H, { name: `alavanca.${id}.stem` })),
      R.solid(A.cylinder(x, REST, 2.6, knobZ - 2, 2, { name: `alavanca.${id}.collar` })),
      R.solid(A.cylinder(x, REST, 4.4, knobZ, KNOB_H, { name: `alavanca.${id}.knob` })),
    ],
  });
}

// Tomada na frente do console, de onde sai o cabo.
function socket(x) {
  const housing = { x: x - 4.5, y: FRONT, w: 9, d: 3, r: 1 };
  const plug = { x: x - 2.2, y: FRONT + 3, w: 4.4, d: 3, r: 1.4 };
  const svg = [
    S(k.slabOf(housing, 3, 9, P, 3, 0.4), { tone: "mid" }),
    D([at([x - 3, FRONT + 3, 10.4]), at([x + 3, FRONT + 3, 10.4])], { size: 0.35, tone: "lo" }),
    S(k.slabOf(plug, 5, 5, P, 3), { tone: "lo" }),
  ].join("");
  R.put({ piece: "console", at: [x, FRONT + 2, 7], svg, shapes: [R.solid(A.slab(housing, 3, 9, { name: R.nameFor("console.socket") }, 3)), R.solid(A.slab(plug, 5, 5, { name: R.nameFor("console.plug") }, 3))] });
}

// ---------- cabos (linhas sobre a bancada) ----------
const cableRoute = (x) => [
  [x, FRONT + 6, 7.5],
  [x, FRONT + 9, 0.7],
  [x, PED_Y - PED_R + 4, 0.7], // termina sob o pedestal (pintado depois)
];
function cables() {
  return LX.map((x) => {
    const pts = cableRoute(x).map(at);
    return `<g class="iso-wire" data-tone="lo">${L(k.pathOf ? k.pathOf(pts) : "M" + pts.map((p) => p.join(" ")).join("L"), { tone: "mid" })}<circle class="iso-wire-end" cx="${r1(pts[0][0])}" cy="${r1(pts[0][1])}" r="1"/></g>`;
  }).join("");
}
// Grampos que prendem o cabo na bancada.
function clip(x) {
  const plan = { x: x - 3, y: -8, w: 6, d: 3, r: 1 };
  const svg = S(k.slabOf(plan, 0, 1.8, P, 2, 0.3), { tone: "mid" }) + D([at([x - 2, -6.5, 1.8]), at([x + 2, -6.5, 1.8])], { size: 0.3, tone: "lo" });
  R.put({ piece: "cabo", at: [x, -6.5, 1], svg, shapes: [R.solid(A.slab(plan, 0, 1.8, { name: R.nameFor("cabo.clip") }, 2))] });
}

// ---------- órgãos em miniatura ----------
function pedestal(x) {
  const svg = S(k.cylinder(x, PED_Y, PED_R, 0, PED_H, P, 56, 0.6), { tone: "mid" }) + L(k.ring(x, PED_Y, PED_R - 2.5, PED_H, P, 48), { tone: "faint" }) + L(k.sideArc(x, PED_Y, PED_R, 1.6, P, 40), { tone: "faint" });
  R.put({ piece: "orgao", at: [x, PED_Y, 2], svg, shapes: [R.solid(A.cylinder(x, PED_Y, PED_R, 0, PED_H, { name: R.nameFor("orgao.pedestal") }))] });
}
function lamp(x, id) {
  const lx = x + 8.5, ly = PED_Y + 8.5;
  const svg = S(k.cylinder(lx, ly, 3, PED_H, 2, P, 20), { tone: "mid" }) + `<g data-parte="lampada-${id}">${S(G.sphereOf([lx, ly, PED_H + 2 + 2.6], 2.6, P), { tone: "mid" })}</g>`;
  R.put({ piece: "orgao", at: [lx, ly, PED_H + 3], svg, shapes: [R.solid(A.cylinder(lx, ly, 3, PED_H, 2, { name: R.nameFor("orgao.lamp.base") })), R.solid(A.ball([lx, ly, PED_H + 2 + 2.6], 2.6, { name: R.nameFor("orgao.lamp.bulb") }))] });
  return [lx, ly, PED_H + 2 + 2.6];
}
const Z0 = PED_H;
function coracao(x) {
  const cx = x - 2, cy = PED_Y - 1;
  const cup = 2.6, rb = 8;
  const cz = Z0 + 3 + Math.sqrt(rb * rb - cup * cup);
  const stubZ = cz + Math.sqrt(rb * rb - 4);
  R.put({ piece: "orgao", at: [cx, cy, Z0 + 1.5], svg: S(k.cylinder(cx, cy, cup, Z0, 3, P, 20), { tone: "mid" }), shapes: [R.solid(A.cylinder(cx, cy, cup, Z0, 3, { name: "coracao.cup" }))] });
  R.put({ piece: "orgao", at: [cx, cy, cz], svg: S(G.sphereOf([cx, cy, cz], rb, P), { tone: "hi" }), shapes: [R.solid(A.ball([cx, cy, cz], rb, { name: "coracao.body" }))] });
  const stub = S(k.cylinder(cx, cy, 2, stubZ, 4.5, P, 20), { tone: "mid" }) + S(k.cylinder(cx, cy, 2.7, stubZ + 4.5, 1.2, P, 20), { tone: "mid" });
  R.put({ piece: "orgao", at: [cx, cy, stubZ + 3], svg: stub, shapes: [R.solid(A.cylinder(cx, cy, 2, stubZ, 4.5, { name: "coracao.aorta" })), R.solid(A.cylinder(cx, cy, 2.7, stubZ + 4.5, 1.2, { name: "coracao.aorta.lip" }))] });
}
function pulmao(x) {
  const cy = PED_Y - 1;
  const PLEAT = 3;
  for (const dx of [-6.5, 6.5]) {
    const cx = x - 1 + dx;
    const full = { x: cx - 4.5, y: cy - 6, w: 9, d: 12, r: 3.6 };
    const svg = [];
    const shapes = [];
    for (let i = 0; i < 6; i++) {
      const plan = i % 2 ? k.insetPlan(full, 1) : full;
      svg.push(S(k.slabOf(plan, Z0 + i * PLEAT, PLEAT, P, 5), { tone: "hi", crease: "lo" }));
      shapes.push(R.solid(A.slab(plan, Z0 + i * PLEAT, PLEAT, { name: R.nameFor("pulmao.pleat") }, 5)));
    }
    R.put({ piece: "orgao", at: [cx, cy, Z0 + 9], svg: svg.join(""), shapes });
  }
  const top = Z0 + 18;
  const bar = { x: x - 13, y: cy - 2.5, w: 24, d: 5, r: 1.5 };
  const svg = [
    S(k.slabOf(bar, top, 2.4, P, 3, 0.4), { tone: "mid" }),
    D([at([x - 7.5, cy, top + 2.4]), at([x + 5.5, cy, top + 2.4])], { size: 0.35 }),
    S(k.cylinder(x - 1, cy, 1.8, top + 2.4, 6, P, 16), { tone: "mid" }),
    S(k.cylinder(x - 1, cy, 2.5, top + 8.4, 1.2, P, 16), { tone: "mid" }),
  ].join("");
  R.put({ piece: "orgao", at: [x - 1, cy, top + 3], svg, shapes: [R.solid(A.slab(bar, top, 2.4, { name: "pulmao.bar" }, 3)), R.solid(A.cylinder(x - 1, cy, 1.8, top + 2.4, 6, { name: "pulmao.trachea" })), R.solid(A.cylinder(x - 1, cy, 2.5, top + 8.4, 1.2, { name: "pulmao.trachea.lip" }))] });
}
function estomago(x) {
  const cx = x - 2, cy = PED_Y - 1;
  const svg = [
    S(k.cylinder(cx, cy, 8.5, Z0, 14, P, 48, 0.5), { tone: "hi", crease: "lo", inner: L(k.sideArc(cx, cy, 8.5, Z0 + 4, P, 32) + k.sideArc(cx, cy, 8.5, Z0 + 10, P, 32), { tone: "faint" }) }),
    S(k.cylinder(cx, cy, 6, Z0 + 14, 2, P, 40), { tone: "mid" }),
    S(k.cylinder(cx - 2, cy - 1, 1.6, Z0 + 16, 6, P, 16), { tone: "mid" }),
    S(k.cylinder(cx - 2, cy - 1, 2.3, Z0 + 22, 1.2, P, 16), { tone: "mid" }),
  ].join("");
  R.put({ piece: "orgao", at: [cx, cy, Z0 + 7], svg, shapes: [R.solid(A.cylinder(cx, cy, 8.5, Z0, 14, { name: "estomago.body" })), R.solid(A.cylinder(cx, cy, 6, Z0 + 14, 2, { name: "estomago.lid" })), R.solid(A.cylinder(cx - 2, cy - 1, 1.6, Z0 + 16, 6, { name: "estomago.esofago" })), R.solid(A.cylinder(cx - 2, cy - 1, 2.3, Z0 + 22, 1.2, { name: "estomago.esofago.lip" }))] });
}
function pele(x) {
  const cx = x - 3, cy = PED_Y - 2;
  const tile = { x: cx - 8.5, y: cy - 7.5, w: 17, d: 15, r: 2 };
  R.put({ piece: "orgao", at: [cx, cy, Z0 + 1], svg: S(k.slabOf(tile, Z0, 2, P, 3, 0.4), { tone: "mid" }), shapes: [R.solid(A.slab(tile, Z0, 2, { name: "pele.tile" }, 3))] });
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const cell = { x: tile.x + 1.2 + i * 5, y: tile.y + 1.2 + j * 4.4, w: 4.4, d: 3.8, r: 1.2 };
      R.put({ piece: "orgao", at: [cell.x + 2.2, cell.y + 1.9, Z0 + 3], svg: S(k.slabOf(cell, Z0 + 2, 2.2, P, 3, 0.3), { tone: "hi", crease: "lo" }), shapes: [R.solid(A.slab(cell, Z0 + 2, 2.2, { name: R.nameFor("pele.cell") }, 3))] });
    }
}

// ---------- montagem ----------
const base = bancada(R, P, PLATE, {
  ruler: { x: -92, y: PLATE.y + PLATE.d - 15, w: 228, d: 7, r: 1 },
  label: { x: -143, y: PLATE.y + PLATE.d - 30, w: 35, d: 13, r: 1.5 },
});
consoleBody();
const lamps = {};
ORGAOS.forEach(({ id }, i) => {
  const x = LX[i];
  slotAndScale(x);
  socket(x);
  lever(x, id, id === ESQUECIDO);
  clip(x);
  pedestal(x);
  ({ coracao, pulmao, estomago, pele })[id](x);
  lamps[id] = lamp(x, id);
});

A.settle(R, P);
const ordered = R.items.slice().sort((a, b) => a.key - b.key);
const firstFront = ordered.findIndex((item) => item.piece === "cabo" || item.piece === "orgao");
const body = [
  base,
  ordered.slice(0, firstFront).map((i) => i.svg).join(""),
  cables(),
  ordered.slice(firstFront).map((i) => i.svg).join(""),
];

const curso = k.axisVector(P, [0, TRAVEL, 0]);
const pontos = {
  fig: 0,
  orgaos: ORGAOS.map((o) => o.id),
  curso: pt(curso), // deslocamento de tela da alavanca puxada
  alavancas: Object.fromEntries(ORGAOS.map((o, i) => [o.id, pt(at([LX[i], REST, STEM_TOP + KNOB_H]))])),
  cabos: Object.fromEntries(ORGAOS.map((o, i) => [o.id, [...cableRoute(LX[i]).slice(0, 2), [LX[i], PED_Y - PED_R - 0.5, 0.7]].map((p) => pt(at(p)))])),
  lampadas: Object.fromEntries(ORGAOS.map((o) => [o.id, [...pt(at(lamps[o.id])), r1(2.6 * P.scale)]])),
  repouso: Object.fromEntries(ORGAOS.map((o) => [o.id, emDia(ESTADO, o.id)])),
};

exportar({
  nome: "00-alavancas",
  width: WIDTH,
  height: HEIGHT,
  label: "Uma bancada com quatro alavancas de latão num console. Cada alavanca puxa um cabo até um órgão em miniatura: coração, pulmão, estômago e pele. A alavanca da pele foi esquecida, então a lâmpada dela fica apagada e o órgão mostra o valor velho.",
  body,
  pontos,
  plate: {
    fig: "Fig 0",
    title: "Painel de alavancas",
    hint: "Clique em updateUI()",
    readout: textoReadout(ESTADO, "js"),
    keys: [
      { mark: "lit", label: "Alavanca esquecida: o órgão dela fica com o dado velho" },
      { mark: "raised", label: "Quatro órgãos, quatro cópias do mesmo dado" },
    ],
    caption: "Sem sistema nervoso, cada órgão só muda se alguém puxar a alavanca dele. É o JS puro: você atualiza o DOM à mão, e um updateUI() esquecido deixa dado velho na tela.",
  },
});

A.auditOrExit(R, P);

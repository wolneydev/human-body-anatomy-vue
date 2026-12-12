// Fig 2 · "Sinapse" (Etapa 2: reatividade).
// O terminal do neurônio (pendurado num pórtico) guarda vesículas. Abaixo da fenda,
// a célula seguinte tem 3 receptores. Ler um ref = o receptor se registra (track).
// Escrever = as vesículas caem e só os receptores registrados pulsam (trigger).
// Tier Figure, tema dark.  node build.mjs [--audit]
import { k, A, ferramentas, bancada, exportar, pt, r1 } from "../comum.mjs";
import * as G from "../kit/lathe.mjs";
import { RECEPTORES, estadoDaFigura, textoReadout } from "../../src/modelos/etapa2.js";

const WIDTH = 600;
const HEIGHT = 400;

const PLATE = { x: -104, y: -58, w: 208, d: 116, r: 8 };
const CELL = { x: -72, y: -20, w: 144, d: 36, r: 6 };
const CELL_H = 12;
const RX = [-40, 0, 40]; // um receptor (e um bico) por dependente
const RY = -2;
const CUP_R = 5, CUP_Z = CELL_H + 1, CUP_H = 4;
const CUP_TOP = CUP_Z + CUP_H;
const POST_X = 86, BEAM_Z = 80, BEAM_H = 8;
const HOP = { x: -56, y: -13, w: 112, d: 26, r: 5 };
const HOP_Z = 50, HOP_TOP = 64;
const NOZ_R = 3, NOZ_Z = 33; // bicos longos: a ponta aparece abaixo do terminal
const VES_R = 2.4;

const P = k.fitProjection([...k.boxCorners(PLATE, -17, 0), [0, -50, BEAM_Z + BEAM_H + 2], [POST_X + 4, 0, BEAM_Z + BEAM_H], [-POST_X - 4, 0, BEAM_Z + BEAM_H]], WIDTH, HEIGHT, { pad: 30, azimuth: 45 });
const { at, S, L, D } = ferramentas(P);
const R = A.recorder(P);

// ---------- célula pós-sináptica e receptores ----------
function cell() {
  const svg = S(k.slabOf(CELL, 0, CELL_H, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(CELL, 4, P, 6), { tone: "faint" }) }) + L(k.planOutline(k.insetPlan(CELL, 3.5), CELL_H, P, 6), { tone: "faint" }) + D(k.corners(CELL, 6).map(([x, y]) => at([x, y, CELL_H])), { size: 0.45 });
  R.put({ piece: "celula", name: "celula", at: [0, -2, 6], svg, shapes: [R.solid(A.slab(CELL, 0, CELL_H, { name: "celula" }, 6))] });
}
const receptorTops = RX.map((x) => [x, RY, CUP_TOP]);
function receptor(x) {
  const svg = [
    S(k.cylinder(x, RY, 7, CELL_H, 1, P, 32), { tone: "lo" }),
    S(k.cylinder(x, RY, CUP_R, CUP_Z, CUP_H, P, 32, 0.4), { tone: "hi", crease: "lo", inner: L(k.sideArc(x, RY, CUP_R, CUP_Z + 1.6, P, 24), { tone: "faint" }) }),
    `<path d="${k.pathOf(k.circleRing(x, RY, CUP_R - 1.4, 32).map(([a, b]) => at([a, b, CUP_TOP])), true)}" style="fill:var(--anatomy-shade-0)"/>`,
    L(k.ring(x, RY, CUP_R - 1.4, CUP_TOP, P, 32), { tone: "lo" }),
  ].join("");
  R.put({ piece: "celula", at: [x, RY, CUP_Z], svg, shapes: [R.solid(A.cylinder(x, RY, 7, CELL_H, 1, { name: R.nameFor("receptor.base") })), R.solid(A.cylinder(x, RY, CUP_R, CUP_Z, CUP_H, { name: R.nameFor("receptor.cup") }))] });
}

// ---------- pórtico (estrutura) ----------
function frame() {
  for (const sx of [-1, 1]) {
    const post = { x: sx * POST_X - 4, y: -5, w: 8, d: 10, r: 1.5 };
    const foot = k.insetPlan(post, -3);
    const svg = S(k.slabOf(foot, 0, 3, P, 3, 0.5), { tone: "mid" }) + S(k.slabOf(post, 3, BEAM_Z - 3, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(post, 40, P, 3), { tone: "faint" }) }) + D(k.corners(foot, 1.6).map(([x, y]) => at([x, y, 3])), { size: 0.4 });
    R.put({ piece: "portico", at: [sx * POST_X, 0, 40], svg, shapes: [R.solid(A.slab(foot, 0, 3, { name: R.nameFor("portico.pe") }, 3)), R.solid(A.slab(post, 3, BEAM_Z - 3, { name: R.nameFor("portico.coluna") }, 3))] });
  }
  const beam = { x: -POST_X - 6, y: -6, w: 2 * POST_X + 12, d: 12, r: 2 };
  const beamSvg = S(k.slabOf(beam, BEAM_Z, BEAM_H, P, 3, 0.6), { tone: "mid" }) + L(k.planOutline(k.insetPlan(beam, 2.4), BEAM_Z + BEAM_H, P, 3), { tone: "faint" }) + D([-POST_X, POST_X].flatMap((x) => [at([x - 2, -2, BEAM_Z + BEAM_H]), at([x + 2, 2, BEAM_Z + BEAM_H])]), { size: 0.45 });
  R.put({ piece: "portico", name: "portico.viga", at: [0, 0, BEAM_Z + 4], svg: beamSvg, shapes: [R.solid(A.slab(beam, BEAM_Z, BEAM_H, { name: "portico.viga" }, 3))] });
}

// O axônio chega por trás, apoiado numa coluna, com bainhas de mielina.
function axon() {
  const post = { x: -5, y: -52, w: 10, d: 8, r: 1.5 };
  R.put({ piece: "axonio", at: [0, -48, 40], svg: S(k.slabOf(post, 0, BEAM_Z, P, 3, 0.5), { tone: "mid" }), shapes: [R.solid(A.slab(post, 0, BEAM_Z, { name: "axonio.coluna" }, 3))] });
  // A fibra é cortada em trechos que terminam nas faces das bainhas: uma bainha que
  // "abraça" a fibra inteira seria ao mesmo tempo atrás e na frente dela (sem ordem possível).
  const SLEEVES = [-40, -29, -18];
  const SLEEVE_D = 7;
  const cuts = [-52, ...SLEEVES.flatMap((y) => [y, y + SLEEVE_D]), -6];
  for (let i = 0; i < cuts.length; i += 2) {
    const seg = { x: -4, y: cuts[i], w: 8, d: cuts[i + 1] - cuts[i], r: 1 };
    R.put({ piece: "axonio", at: [0, cuts[i] + seg.d / 2, BEAM_Z + 3], svg: S(k.slabOf(seg, BEAM_Z, 6, P, 2, 0.4), { tone: "mid" }), shapes: [R.solid(A.slab(seg, BEAM_Z, 6, { name: R.nameFor("axonio.fibra") }, 2))] });
  }
  for (const y of SLEEVES) {
    const sleeve = { x: -6, y, w: 12, d: SLEEVE_D, r: 3 };
    R.put({ piece: "axonio", at: [0, y + SLEEVE_D / 2, BEAM_Z + 3], svg: S(k.slabOf(sleeve, BEAM_Z - 1.2, 8.4, P, 5, 0.4), { tone: "mid" }), shapes: [R.solid(A.slab(sleeve, BEAM_Z - 1.2, 8.4, { name: R.nameFor("axonio.mielina") }, 5))] });
  }
}

// ---------- terminal pré-sináptico (o sujeito, lit) ----------
function terminal() {
  for (const x of [-52, 52]) {
    const hanger = { x: x - 3, y: -3, w: 6, d: 6, r: 1 };
    const svg = S(k.slabOf(hanger, HOP_TOP, BEAM_Z - HOP_TOP, P, 2, 0.4), { tone: "mid" }) + D([at([x, 3, HOP_TOP + 4]), at([x, 3, BEAM_Z - 4])], { size: 0.4, tone: "lo" });
    R.put({ piece: "terminal", at: [x, 0, (HOP_TOP + BEAM_Z) / 2], svg, shapes: [R.solid(A.slab(hanger, HOP_TOP, BEAM_Z - HOP_TOP, { name: R.nameFor("terminal.tirante") }, 2))] });
  }
  const svg = S(k.slabOf(HOP, HOP_Z, HOP_TOP - HOP_Z, P, 6, 1), { tone: "hi", crease: "lo", lit: true, inner: L(k.sideSeam(HOP, HOP_Z + 4, P, 6), { tone: "lo" }) }) + L(k.planOutline(k.insetPlan(HOP, 2.5), HOP_TOP, P, 6), { tone: "lo" });
  R.put({ piece: "terminal", name: "terminal", at: [0, 0, (HOP_Z + HOP_TOP) / 2], svg, shapes: [R.solid(A.slab(HOP, HOP_Z, HOP_TOP - HOP_Z, { name: "terminal" }, 6))] });
  RX.forEach((x) => {
    const svg = S(k.cylinder(x, 0, NOZ_R, NOZ_Z + 1.4, HOP_Z - NOZ_Z - 1.4, P, 24), { tone: "mid", crease: "none" }) + S(k.cylinder(x, 0, NOZ_R + 0.9, NOZ_Z, 1.4, P, 24), { tone: "mid" }) + `<path d="${k.pathOf(k.circleRing(x, 0, NOZ_R - 1, 20).map(([a, b]) => at([a, b, NOZ_Z])), true)}" style="fill:var(--anatomy-shade-0)"/>`;
    R.put({ piece: "terminal", at: [x, 0, NOZ_Z + 3], svg, shapes: [R.solid(A.cylinder(x, 0, NOZ_R, NOZ_Z + 1.4, HOP_Z - NOZ_Z - 1.4, { name: R.nameFor("terminal.bico") })), R.solid(A.cylinder(x, 0, NOZ_R + 0.9, NOZ_Z, 1.4, { name: R.nameFor("terminal.bico.anel") }))] });
  });
}

// Vesículas: 4 por canal, sobre o terminal. data-parte="vesiculas-i": o Vue esvazia e repõe.
function vesicles(i) {
  const x = RX[i];
  const balls = [[-4.2, -4.6], [4.2, -4.6], [-4.2, 4.6], [4.2, 4.6]].map(([dx, dy]) => [x + dx, dy, HOP_TOP + VES_R]).sort((a, b) => k.depthOf(a, P) - k.depthOf(b, P));
  const svg = `<g data-parte="vesiculas-${i}">${balls.map((c) => S(G.sphereOf(c, VES_R, P), { tone: "hi" })).join("")}</g>`;
  R.put({ piece: "terminal", at: [x, 0, HOP_TOP + VES_R], svg, shapes: balls.map((c) => R.solid(A.ball(c, VES_R, { name: R.nameFor("terminal.vesicula") }))) });
}

// ---------- montagem ----------
const base = bancada(R, P, PLATE, {
  ruler: { x: PLATE.x + 20, y: PLATE.y + PLATE.d - 15, w: PLATE.w - 64, d: 7, r: 1 },
  label: { x: PLATE.x + PLATE.w - 42, y: PLATE.y + PLATE.d - 30, w: 32, d: 13, r: 1.5 },
});
cell();
RX.forEach(receptor);
frame();
axon();
terminal();
RX.forEach((_, i) => vesicles(i));

A.settle(R, P);
const body = [base, R.items.slice().sort((a, b) => a.key - b.key).map((i) => i.svg).join("")];

exportar({
  nome: "02-sinapse",
  width: WIDTH,
  height: HEIGHT,
  label: "Um modelo de sinapse numa bancada. Um terminal de neurônio pendurado num pórtico guarda vesículas e tem três bicos. Abaixo, depois da fenda, uma célula tem três receptores. Ler o dado registra um receptor; escrever solta as vesículas, que só chegam aos receptores registrados.",
  body,
  pontos: {
    fig: 2,
    receptores: RECEPTORES,
    bicos: RX.map((x) => pt(at([x, 0, NOZ_Z]))),
    alvos: receptorTops.map((p) => pt(at(p))),
    // elipse da boca do receptor na tela (azimute 45°: eixos alinhados à tela)
    elipseReceptor: (() => {
      const c = at([0, RY, CUP_TOP]);
      const pts = k.circleRing(0, RY, CUP_R - 1.4, 64).map(([a, b]) => at([a, b, CUP_TOP]));
      return [r1(Math.max(...pts.map((p) => Math.abs(p[0] - c[0])))), r1(Math.max(...pts.map((p) => Math.abs(p[1] - c[1]))))];
    })(),
    raioVesicula: r1(VES_R * P.scale * 0.8),
  },
  plate: {
    fig: "Fig 2",
    title: "Sinapse",
    hint: "Clique em Comer",
    readout: textoReadout(estadoDaFigura()),
    keys: [
      { mark: "lit", label: "Terminal com vesículas: o ref que muda (set → trigger)" },
      { mark: "raised", label: "Três receptores: quem leu o ref (get → track)" },
    ],
    caption: "Ler um ref registra o receptor (track). Escrever esvazia as vesículas e só os receptores registrados pulsam (trigger). É o Proxy do Vue: get rastreia, set dispara.",
  },
});

A.auditOrExit(R, P);

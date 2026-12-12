// Fig 1 · "Encaixe do cérebro" (Etapa 1: nascimento).
// O crânio aberto é o #app vazio. O cérebro desce num trilho e encaixa (mount);
// 6 contatos na borda do crânio acendem na ordem real do fluxo.
// Tier Figure, tema dark.  node build.mjs [--audit]
import { k, A, ferramentas, bancada, exportar, pt, r1 } from "../comum.mjs";
import * as G from "../kit/lathe.mjs";
import { PASSOS, CURSO, textoReadout } from "../../src/modelos/etapa1.js";

const WIDTH = 600;
const HEIGHT = 400;
const AZ = 45;

const PLATE = { x: -92, y: -80, w: 184, d: 150, r: 8 };
const SK = [0, 14]; // centro do crânio
const NECK_R = 20, NECK_H = 6;
const OUT_R = 31, IN_R = 25;
const SK_Z = NECK_H; // base do crânio
const RIM = SK_Z + 16; // borda (topo da parede)
const FLOOR = RIM - 9; // fundo da cavidade (rasa: o cérebro fica à mostra)
const HEMI_R = 13, HEMI_DX = 5.5;
const BRAIN_Z = FLOOR + HEMI_R; // centro dos hemisférios encaixados
const POST = { x: -6, y: -58, w: 12, d: 12, r: 2 };
const POST_TOP = 108;
const RAIL = { x: -4, y: POST.y + POST.d, w: 8, d: 1.4, r: 0.5 };
const RAIL_Z = [10, 104];
const CAR_Y = RAIL.y + RAIL.d;
const CLAMP_Z = BRAIN_Z + Math.sqrt(HEMI_R * HEMI_R - HEMI_DX * HEMI_DX) - 0.6;
const ARM_Z = 54;
const CAR_Z = ARM_Z - 6;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [0, POST.y, POST_TOP + 2], [0, POST.y + 6, ARM_Z + CURSO + 12], [SK[0] - OUT_R, SK[1], RIM]],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: AZ },
);
const { at, S, L, D } = ferramentas(P);
const R = A.recorder(P);
const V = k.towardViewer(P); // direção (no chão) que aponta para o leitor
const phi = Math.atan2(V[1], V[0]);

// ---------- crânio em corte ----------
// Meio anel (planta) atrás ou na frente da linha perpendicular ao olhar.
function halfRing(r0, r1, back, steps = 40) {
  const a0 = phi + Math.PI / 2 + (back ? 0 : Math.PI);
  const outer = [], inner = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (Math.PI * i) / steps;
    outer.push([SK[0] + r1 * Math.cos(a), SK[1] + r1 * Math.sin(a)]);
    inner.push([SK[0] + r0 * Math.cos(a), SK[1] + r0 * Math.sin(a)]);
  }
  return [...outer, ...inner.reverse()];
}
const ellipse = (r, z, steps = 72) => k.pathOf(k.circleRing(SK[0], SK[1], r, steps).map(([x, y]) => at([x, y, z])), true);
// Metade de baixo (na tela) de uma elipse no plano z, fechada pela corda horizontal.
function lowerHalf(r, z, steps = 48) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = phi - Math.PI / 2 + (Math.PI * i) / steps;
    pts.push(at([SK[0] + r * Math.cos(a), SK[1] + r * Math.sin(a), z]));
  }
  return k.pathOf(pts, true);
}
const centre = at([SK[0], SK[1], RIM]);

function neck() {
  const svg = S(k.cylinder(SK[0], SK[1], NECK_R, 0, NECK_H, P, 56, 0.5), { tone: "mid" }) + L(k.sideArc(SK[0], SK[1], NECK_R, 2, P, 40), { tone: "faint" });
  R.put({ piece: "cranio", name: "cranio.neck", at: [SK[0], SK[1], 3], svg, shapes: [R.solid(A.cylinder(SK[0], SK[1], NECK_R, 0, NECK_H, { name: "cranio.neck" }))] });
}

function skullBack() {
  const wall = S(k.cylinder(SK[0], SK[1], OUT_R, SK_Z, RIM - SK_Z, P, 72, 0.6), {
    tone: "mid",
    inner: L(k.sideArc(SK[0], SK[1], OUT_R, SK_Z + 6, P, 56) + k.sideArc(SK[0], SK[1], OUT_R, SK_Z + 12, P, 56), { tone: "faint" }),
  });
  // A cavidade: elipse escura na borda e o fundo visto pela abertura.
  const cavity = [
    `<defs><clipPath id="f1-boca"><path d="${ellipse(IN_R, RIM)}"/></clipPath></defs>`,
    `<path d="${ellipse(IN_R, RIM)}" style="fill:var(--anatomy-shade-0)"/>`,
    `<g clip-path="url(#f1-boca)"><path d="${ellipse(IN_R, FLOOR)}" style="fill:var(--anatomy-shade-2)"/>`,
    L(k.ring(SK[0], SK[1], IN_R - 5, FLOOR, P, 56), { tone: "faint" }),
    `</g>`,
    L(ellipse(IN_R, RIM), { tone: "lo" }),
  ].join("");
  R.put({
    piece: "cranio",
    name: "cranio.back",
    at: [SK[0] - V[0] * 15, SK[1] - V[1] * 15, RIM - 6],
    svg: wall + cavity,
    shapes: [R.solid(A.extruded(halfRing(IN_R, OUT_R, true), SK_Z, RIM - SK_Z, { name: "cranio.back" })), R.solid(A.cylinder(SK[0], SK[1], IN_R, SK_Z, FLOOR - SK_Z, { name: "cranio.floor" }))],
  });
}

// A parede da frente é repintada por cima do cérebro, recortada à face da frente
// e à metade da frente da borda: o cérebro encaixado fica "dentro" do crânio.
function skullFront() {
  const below = `M0 ${r1(centre[1])}H${WIDTH}V${HEIGHT}H0Z`;
  const svg = [
    `<defs><clipPath id="f1-frente"><path clip-rule="evenodd" d="${below}${lowerHalf(IN_R, RIM)}"/></clipPath></defs>`,
    `<g clip-path="url(#f1-frente)">`,
    S(k.cylinder(SK[0], SK[1], OUT_R, SK_Z, RIM - SK_Z, P, 72, 0.6), {
      tone: "mid",
      inner: L(k.sideArc(SK[0], SK[1], OUT_R, SK_Z + 6, P, 56) + k.sideArc(SK[0], SK[1], OUT_R, SK_Z + 12, P, 56), { tone: "faint" }),
    }),
    face(),
    `</g>`,
    L(k.pathOf(Array.from({ length: 49 }, (_, i) => { const a = phi - Math.PI / 2 + (Math.PI * i) / 48; return at([SK[0] + IN_R * Math.cos(a), SK[1] + IN_R * Math.sin(a), RIM]); })), { tone: "lo" }),
  ].join("");
  R.put({ piece: "cranio", name: "cranio.front", at: [SK[0] + V[0] * 15, SK[1] + V[1] * 15, RIM - 6], svg, shapes: [R.solid(A.extruded(halfRing(IN_R, OUT_R, false), SK_Z, RIM - SK_Z, { name: "cranio.front" }))] });
}

// Órbitas e abertura nasal desenhadas SOBRE a superfície do cilindro (pontos exatos na parede).
const onWall = (da, z) => at([SK[0] + OUT_R * Math.cos(phi + da), SK[1] + OUT_R * Math.sin(phi + da), z]);
function face() {
  const blob = (da0, z0, wa, hz, steps = 28) => k.pathOf(Array.from({ length: steps }, (_, i) => { const t = (2 * Math.PI * i) / steps; return onWall(da0 + wa * Math.cos(t), z0 + hz * Math.sin(t)); }), true);
  const orbit = (side) => blob(side * 0.25, SK_Z + 10, 0.16, 3.4);
  const nose = k.pathOf([onWall(0, SK_Z + 7), onWall(-0.06, SK_Z + 3.4), onWall(0.06, SK_Z + 3.4)], true);
  const sock = (d) => `<path class="iso-line" data-tone="lo" d="${d}" style="fill:var(--anatomy-shade-0)"/>`;
  return [sock(orbit(-1)), sock(orbit(1)), sock(nose)].join("");
}

// 6 contatos na borda da frente: um por passo do fluxo.
const CONTACT_R = (IN_R + OUT_R) / 2;
// da esquerda para a direita na tela: o leitor lê os passos na ordem
const contactAngles = PASSOS.map((_, i) => phi + 1.15 - (2.3 * i) / (PASSOS.length - 1));
function contacts() {
  return contactAngles.map((a, i) => {
    const x = SK[0] + CONTACT_R * Math.cos(a), y = SK[1] + CONTACT_R * Math.sin(a);
    const svg = S(k.cylinder(x, y, 1.9, RIM, 0.8, P, 20), { tone: "mid" }) + S(k.cylinder(x, y, 1.1, RIM + 0.8, 0.9, P, 16), { tone: "lo" });
    R.put({ piece: "cranio", at: [x, y, RIM + 1], svg, shapes: [R.solid(A.cylinder(x, y, 1.9, RIM, 0.8, { name: R.nameFor("cranio.contact") })), R.solid(A.cylinder(x, y, 1.1, RIM + 0.8, 0.9, { name: R.nameFor("cranio.contact.cap") }))] });
    return [x, y, RIM + 1.7];
  });
}

// ---------- coluna com trilho ----------
function post() {
  const foot = { x: POST.x - 6, y: POST.y - 6, w: POST.w + 12, d: POST.d + 12, r: 2 };
  const footSvg = S(k.slabOf(foot, 0, 4, P, 3, 0.6), { tone: "mid" }) + D(k.corners(foot, 3).map(([x, y]) => at([x, y, 4])), { size: 0.45 });
  R.put({ piece: "coluna", at: [0, POST.y + 6, 2], svg: footSvg, shapes: [R.solid(A.slab(foot, 0, 4, { name: "coluna.foot" }, 3))] });
  const seams = [30, 70].map((z) => k.sideSeam(POST, z, P, 3)).join("");
  const postSvg = S(k.slabOf(POST, 4, POST_TOP - 4, P, 3, 0.5), { tone: "mid", inner: L(seams, { tone: "faint" }) }) + S(k.slabOf(k.insetPlan(POST, -1.2), POST_TOP, 2.5, P, 3, 0.4), { tone: "mid" }) + D([at([0, POST.y + 6, POST_TOP + 2.5])], { size: 0.5 });
  R.put({ piece: "coluna", at: [0, POST.y + 6, 50], svg: postSvg, shapes: [R.solid(A.slab(POST, 4, POST_TOP - 4, { name: "coluna.post" }, 3)), R.solid(A.slab(k.insetPlan(POST, -1.2), POST_TOP, 2.5, { name: "coluna.cap" }, 3))] });
  // Trilho onde o carro do cérebro desliza.
  const railSvg = S(k.slabOf(RAIL, RAIL_Z[0], RAIL_Z[1] - RAIL_Z[0], P, 2), { tone: "lo", crease: "none" }) + D([at([0, CAR_Y, RAIL_Z[0] + 2]), at([0, CAR_Y, RAIL_Z[1] - 2])], { size: 0.4 });
  R.put({ piece: "coluna", at: [0, RAIL.y, 55], svg: railSvg, shapes: [R.solid(A.slab(RAIL, RAIL_Z[0], RAIL_Z[1] - RAIL_Z[0], { name: "coluna.rail" }, 2))] });
}

// Giros (dobras) do cérebro: curvas que vão de borda a borda do disco do hemisfério,
// então toda linha termina no contorno.
function gyri(c, seed) {
  const [cx, cy] = at(c);
  // Contorno real: a projeção é afim, então a esfera vira a elipse { M·u : |u| = r }.
  const M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => k.axisVector(P, e)); // colunas de M
  const q = (i, j) => HEMI_R * HEMI_R * M.reduce((s, col) => s + col[i] * col[j], 0); // Q = r² M Mᵀ
  const det = q(0, 0) * q(1, 1) - q(0, 1) ** 2;
  const on = (a) => {
    const dx = Math.cos(a), dy = Math.sin(a);
    const t = 1 / Math.sqrt((dx * dx * q(1, 1) - 2 * dx * dy * q(0, 1) + dy * dy * q(0, 0)) / det);
    return [cx + dx * t, cy + dy * t];
  };
  // Bézier quadrática com o controle dentro da elipse: a curva fica no fecho convexo, logo dentro do disco.
  const arcs = [
    [-2.6, -0.5, 0.45],
    [2.8, 0.4, 0.4],
    [-1.8, 1.4, 0.25],
    [-0.2, 1.9, 0.5],
  ].map(([a, b, pull]) => {
    const [x0, y0] = on(a + seed * 1.15 + 0.3), [x1, y1] = on(b + seed * 1.15 + 0.3);
    const qx = (x0 + x1) / 2 + (cx - (x0 + x1) / 2) * pull, qy = (y0 + y1) / 2 + (cy - (y0 + y1) / 2) * pull;
    return `M${r1(x0)} ${r1(y0)}Q${r1(qx)} ${r1(qy)} ${r1(x1)} ${r1(y1)}`;
  });
  return L(arcs.join(""), { tone: "lo" });
}

// ---------- o cérebro no carro (peça móvel, data-parte="cerebro") ----------
function brainCarriage() {
  const car = { x: -8, y: CAR_Y, w: 16, d: 5, r: 1.2 };
  const arm = { x: -3.5, y: CAR_Y + 5, w: 7, d: SK[1] - CAR_Y - 5 + 3.5, r: 1.5 };
  const own = { owner: "cerebro" };
  // os dois hemisférios ficam lado a lado na direção da tela (perpendicular ao olhar)
  const h1 = [SK[0] + HEMI_DX * Math.sin(phi), SK[1] - HEMI_DX * Math.cos(phi), BRAIN_Z];
  const h2 = [SK[0] - HEMI_DX * Math.sin(phi), SK[1] + HEMI_DX * Math.cos(phi), BRAIN_Z];
  const parts = [
    S(k.slabOf(car, CAR_Z, 16, P, 3, 0.5), { tone: "mid" }),
    D([at([-5, CAR_Y + 5, CAR_Z + 3]), at([5, CAR_Y + 5, CAR_Z + 3]), at([-5, CAR_Y + 5, CAR_Z + 13]), at([5, CAR_Y + 5, CAR_Z + 13])], { size: 0.4, tone: "lo" }),
    S(k.slabOf(arm, ARM_Z, 5, P, 3, 0.5), { tone: "mid" }),
    D([at([0, CAR_Y + 12, ARM_Z + 5]), at([0, SK[1] - 6, ARM_Z + 5])], { size: 0.4 }),
    S(k.cylinder(SK[0], SK[1], 2.2, CLAMP_Z + 2, ARM_Z - CLAMP_Z - 2, P, 16), { tone: "mid", crease: "none" }),
    // o hemisfério mais distante primeiro (pintura de trás para frente)
    ...[h1, h2].sort((a, b) => k.depthOf(a, P) - k.depthOf(b, P)).map((c, i) => S(G.sphereOf(c, HEMI_R, P), { tone: "hi", lit: true, inner: gyri(c, i) })),
    S(k.cylinder(SK[0], SK[1], 4.5, CLAMP_Z, 2, P, 24), { tone: "mid" }),
  ];
  R.put({
    piece: "cerebro",
    name: "cerebro",
    at: [SK[0], SK[1], BRAIN_Z],
    svg: `<g data-parte="cerebro">${parts.join("")}</g>`,
    shapes: [
      R.solid(A.slab(car, CAR_Z, 16, { name: "cerebro.carro", ...own }, 3)),
      R.solid(A.slab(arm, ARM_Z, 5, { name: "cerebro.braco", ...own }, 3)),
      R.solid(A.cylinder(SK[0], SK[1], 2.2, CLAMP_Z + 2, ARM_Z - CLAMP_Z - 2, { name: "cerebro.haste", ...own })),
      R.solid(A.ball(h1, HEMI_R, { name: "cerebro.hemisferio.e", ...own })),
      R.solid(A.ball(h2, HEMI_R, { name: "cerebro.hemisferio.d", ...own })),
      R.solid(A.cylinder(SK[0], SK[1], 4.5, CLAMP_Z, 2, { name: "cerebro.presilha", ...own })),
    ],
  });
}

// ---------- montagem ----------
const base = bancada(R, P, PLATE, {
  ruler: { x: PLATE.x + 30, y: PLATE.y + PLATE.d - 15, w: PLATE.w - 46, d: 7, r: 1 },
  label: { x: PLATE.x + PLATE.w - 46, y: PLATE.y + 12, w: 34, d: 13, r: 1.5 },
});
neck();
skullBack();
post();
brainCarriage();
skullFront();
const contatos = contacts();

A.settle(R, P);
const body = [base, R.items.slice().sort((a, b) => a.key - b.key).map((i) => i.svg).join("")];

exportar({
  nome: "01-encaixe",
  width: WIDTH,
  height: HEIGHT,
  label: "Um crânio aberto sobre uma bancada com régua. Ao lado, uma coluna com trilho segura um cérebro num braço. O cérebro desce até a cavidade e encaixa; seis contatos na borda do crânio acendem em ordem, um para cada passo do fluxo do Vue.",
  body,
  pontos: {
    fig: 1,
    subir: pt(k.axisVector(P, [0, 0, 1])), // deslocamento de tela por unidade de altura
    curso: CURSO,
    contatos: contatos.map((c) => pt(at(c))),
    raioContato: r1(1.5 * P.scale),
  },
  plate: {
    fig: "Fig 1",
    title: "Encaixe do cérebro",
    hint: "Clique em religar",
    readout: textoReadout(4),
    keys: [
      { mark: "lit", label: "O cérebro: o app criado por createApp(App)" },
      { mark: "raised", label: "O crânio aberto: o <div id=\"app\"> vazio" },
    ],
    caption: "O #app é o crânio vazio. mount encaixa o cérebro e liga o corpo: render inicial, Virtual DOM e, por fim, o DOM real. Cada contato é um passo, na ordem do código.",
  },
});

A.auditOrExit(R, P);

// Ajudantes compartilhados pelos build.mjs das figuras (Fig 0 a Fig 9).
// Cada figura: monta a geometria com o kit da anatomy, prova com o audit e exporta
//   src/assets/figuras/<nome>.svg          → arte estática (figureSvg standalone "dark")
//   src/assets/figuras/<nome>.pontos.json  → coordenadas das peças móveis e dos sinais
//   figuras/<nome>/preview.html            → página da anatomy, para lines.mjs e capturas
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as A from "./kit/audit.mjs";

export { k, A };

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SKILL = join(process.env.HOME, ".claude/skills/anatomy");

// Arredonda para 0,1 px (pontos.json enxuto).
export const r1 = (n) => Math.round(n * 10) / 10;
export const pt = (p) => [r1(p[0]), r1(p[1])];

export function ferramentas(P) {
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  return { at, S, L, D, byDepth };
}

// Bancada: placa sobre pés, sulco, parafusos, régua e placa de identificação.
// Tudo gravado como "stand.*" (o chão do audit).
export function bancada(R, P, PLATE, { H = 12, FOOT = 5, ruler, label } = {}) {
  const { at, S, L, D, byDepth } = ferramentas(P);
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -H - FOOT, H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -H - FOOT, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -H - FOOT + 1.6, FOOT - 1.6, P, 28), { tone: "mid" }));
    R.solid(A.cylinder(x, y, 7, -H - FOOT, 1.6, { name: R.nameFor("stand.flange"), ground: true }));
    R.solid(A.cylinder(x, y, 5.4, -H - FOOT + 1.6, FOOT - 1.6, { name: R.nameFor("stand.foot"), ground: true }));
  }
  out.push(S(k.slabOf(PLATE, -H, H, P, 8, 1.6), { tone: "mid" }));
  R.solid(A.slab(PLATE, -H, H, { name: "stand.plate", ground: true }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  if (ruler) {
    out.push(S(k.slabOf(ruler, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    R.solid(A.slab(ruler, 0, 0.6, { name: "stand.ruler", ground: true }, 3));
    const ticks = k.topTicks(ruler.x + 4, ruler.x + ruler.w - 4, 4, 5, ruler.y + 0.8, 0.6, [2, 3.6], P);
    out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
    out.push(D([at([ruler.x + 2, ruler.y + ruler.d / 2, 0.6]), at([ruler.x + ruler.w - 2, ruler.y + ruler.d / 2, 0.6])], { size: 0.45 }));
  }
  if (label) out.push(placa(R, P, label, 0));
  return out.join("");
}

// Placa de identificação: chapa fina, contorno, três linhas de "texto" e dois parafusos.
export function placa(R, P, plan, z) {
  const { at, S, L, D } = ferramentas(P);
  R.solid(A.slab(plan, z, 0.8, { name: R.nameFor("stand.label"), ground: true }, 4));
  const top = z + 0.8;
  const x0 = plan.x + 5;
  const lines = [0.55, 0.8, 0.4].map((share, i) => {
    const y = plan.y + plan.d * (0.32 + i * 0.2);
    return L(k.lineOnTop([x0, y], [x0 + (plan.w - 10) * share, y], top, P), { tone: "lo", free: true });
  });
  return [
    S(k.slabOf(plan, z, 0.8, P, 4), { tone: "lo", crease: "none" }),
    L(k.planOutline(k.insetPlan(plan, 1.6), top, P, 4), { tone: "faint" }),
    ...lines,
    D([at([plan.x + plan.w - 3, plan.y + 3, top]), at([plan.x + plan.w - 3, plan.y + plan.d - 3, top])], { size: 0.45 }),
  ].join("");
}

// Ordena e devolve o SVG dos itens gravados (depois de A.settle).
export const itensSvg = (R, filtro = () => true) =>
  R.items
    .filter(filtro)
    .sort((a, b) => a.key - b.key)
    .map((item) => item.svg)
    .join("");

// Escreve SVG estático, pontos.json e a página de preview da anatomy.
export function exportar({ nome, width, height, label, body, pontos, plate }) {
  const svg = k.figureSvg({ width, height, label, body, standalone: "dark" });
  const assets = join(RAIZ, "src/assets/figuras");
  mkdirSync(assets, { recursive: true });
  writeFileSync(join(assets, `${nome}.svg`), svg);
  writeFileSync(join(assets, `${nome}.pontos.json`), JSON.stringify({ width, height, ...pontos }, null, 1));
  // Preview: o mesmo SVG (sem <style> embutido) dentro do card da anatomy.
  const inner = k.figureSvg({ width, height, label, body });
  const page = k.pageHtml({
    title: plate.title,
    theme: "dark",
    body: k.plateHtml({ ...plate, body: `<div class="iso-stage">${inner}</div>` }),
  });
  const dir = join(RAIZ, "figuras", nome);
  writeFileSync(join(dir, "preview.html"), page);
  console.log(`escreveu src/assets/figuras/${nome}.svg, ${nome}.pontos.json e figuras/${nome}/preview.html`);
}

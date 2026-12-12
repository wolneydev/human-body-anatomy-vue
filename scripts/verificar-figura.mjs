// Verificação da anatomy para uma figura: audit, line ends e capturas (desktop e 390 px).
//   node scripts/verificar-figura.mjs 00-alavancas [--zoom x,y,w,h ...]
// Se o Chromium do Playwright não achar libnss3, aponte ANATOMY_LIBS para uma pasta com as libs.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const nome = process.argv[2];
if (!nome) throw new Error("uso: node scripts/verificar-figura.mjs <nn-nome>");
const dir = join(import.meta.dirname, "..", "figuras", nome);
const skill = join(process.env.HOME, ".claude/skills/anatomy/scripts");
const libs = process.env.ANATOMY_LIBS;
const env = { ...process.env, ...(libs && existsSync(libs) ? { LD_LIBRARY_PATH: libs } : {}) };
let falhou = false;
const run = (args) => {
  try {
    return execFileSync("node", args, { cwd: dir, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (erro) {
    falhou = true; // audit ou lines falhou: mostra a saída em vez de quebrar
    return `${erro.stdout ?? ""}${erro.stderr ?? ""}`;
  }
};
mkdirSync(join(dir, "shots"), { recursive: true });

const audit = run(["build.mjs", "--audit"]);
console.log(audit.trim().split("\n").filter((l) => !/: 0\b/.test(l) || /audit/.test(l)).join("\n"));
console.log(run([join(skill, "lines.mjs"), "preview.html", "--out", "shots/lines.png"]).trim());
console.log(run([join(skill, "capture.mjs"), "preview.html", "--out", "shots/desktop.png"]).trim());
console.log(run([join(skill, "capture.mjs"), "preview.html", "--out", "shots/390.png", "--width", "390"]).trim());
const zooms = process.argv.slice(3).filter((a) => /^\d/.test(a));
zooms.forEach((z, i) => console.log(run([join(skill, "capture.mjs"), "preview.html", "--out", `shots/zoom-${i + 1}.png`, "--zoom", z]).trim()));
if (falhou) {
  console.log("verificação: FALHOU (veja acima)");
  process.exitCode = 1;
}

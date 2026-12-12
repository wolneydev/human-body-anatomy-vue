// Reconstrói todas as figuras (figuras/<nn-nome>/build.mjs). Passe --audit para provar cada uma.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const raiz = join(import.meta.dirname, "..", "figuras");
for (const nome of readdirSync(raiz).filter((n) => /^\d\d-/.test(n)).sort()) {
  const build = join(raiz, nome, "build.mjs");
  if (!existsSync(build)) continue;
  console.log(`\n== ${nome}`);
  console.log(execFileSync("node", [build, ...process.argv.slice(2)], { cwd: join(raiz, nome), encoding: "utf8" }).trim().split("\n").slice(-1)[0]);
}

// Starlight Salvage: pack the static arcade game and its screenshots into
// the output directory, then describe the packed copy in dossier.json.
//
// The grader runs this as an unprivileged user while the output directory
// itself is owned by root, so the program only ever removes entries
// *inside* the output directory and never the directory itself. It also
// leaves every file at 0644 and every directory at 0755, because the
// grader reads the output as a different user.

import {
  chmodSync,
  cpSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DOSSIER_MAX_BYTES, buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || repoRoot;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(repoRoot, "output");

mkdirSync(outDir, { recursive: true });

// Drop whatever an earlier run left behind, one entry at a time. The
// output directory itself stays put: the grader owns it, and deleting it
// fails the run.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(join(botDir, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(botDir, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

// The copies keep the read-only modes of the source tree, so give them
// world-readable modes before the packed copy is described.
fixModes(outDir);

// The dossier is built from the copied output, not from the source tree,
// so it describes exactly what is handed in.
const dossier = buildDossier(outDir, { text_max_bytes: DOSSIER_MAX_BYTES });
writeFileSync(join(outDir, "dossier.json"), dossier);
chmodSync(join(outDir, "dossier.json"), 0o644);

console.log(
  `Packed Starlight Salvage into ${outDir}; dossier.json is ${dossier.length} bytes.`,
);

// Give every entry below a directory world-readable modes. The directory
// passed in is left alone: it may belong to someone else.
function fixModes(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const info = lstatSync(path);
    if (info.isDirectory()) {
      chmodSync(path, 0o755);
      fixModes(path);
    } else if (info.isFile()) {
      chmodSync(path, 0o644);
    }
  }
}

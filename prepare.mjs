import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const revision = "3ba10f40a5de3506f5f72996027c193ab01dee78";
const overlay = fileURLToPath(new URL("./overlay/", import.meta.url));
const dest = resolve(process.argv[2] ?? "base");
if (existsSync(dest)) throw new Error("Use a new folder to avoid overwriting a checkout.");
mkdirSync(dest, { recursive: true });
const git = (...args) => execFileSync("git", args, { cwd: dest, stdio: "inherit" });
git("init", "-q");
git("remote", "add", "origin", "https://github.com/pingdotgg/t3code.git");
git("fetch", "--depth=1", "origin", revision);
git("checkout", "--detach", revision);
for (const dir of ["apps", "packages"]) {
  cpSync(join(overlay, dir), join(dest, dir), { recursive: true });
}
console.log("Rafa Code: " + dest);

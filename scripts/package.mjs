import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, utimes } from "node:fs/promises";
import { join } from "node:path";
const { id, version } = JSON.parse(await readFile("manifest.json", "utf8"));
const files = ["main.js", "manifest.json", "styles.css", "LICENSE"];
await mkdir("dist", { recursive: true });
const temp = await mkdtemp("dist/.package-");
const name = id + "-" + version + ".zip";
try {
  await mkdir(join(temp, id));
  await mkdir(join("dist", id), { recursive: true });
  for (const file of files) {
    const staged = join(temp, id, file);
    await copyFile(file, staged);
    const timestamp = new Date("2000-01-01T00:00:00Z");
    await utimes(staged, timestamp, timestamp);
  }
  execFileSync("zip", ["-X", "-q", name, ...files.map((f) => id + "/" + f)], {
    cwd: temp,
    env: { ...process.env, TZ: "UTC" },
  });
  for (const file of files) await rename(join(temp, id, file), join("dist", id, file));
  await rename(join(temp, name), join("dist", name));
  console.log("dist/" + name);
} finally {
  await rm(temp, { recursive: true, force: true });
}

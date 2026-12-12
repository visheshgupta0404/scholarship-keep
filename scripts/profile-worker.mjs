import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
const child = spawn(
  "cmd.exe",
  [
    "/d",
    "/s",
    "/c",
    "npx cf workers versions profile latest-deployed --worker scholarship-keep --profile-type cpu --duration-ms 1000",
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let out = [],
  err = [];
child.stdout.on("data", (x) => out.push(x));
child.stderr.on("data", (x) => err.push(x));
child.on("close", async (code) => {
  if (code === 0) {
    await writeFile("evaluation/worker-idle.cpu.pprof", Buffer.concat(out));
    console.log("Saved binary CPU profile; idle capture only.");
  } else console.log(Buffer.concat(err).toString());
});

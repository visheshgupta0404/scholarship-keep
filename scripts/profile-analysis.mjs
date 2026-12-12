import { spawn } from "node:child_process";
import { writeFile, rm } from "node:fs/promises";
import { sampleDocuments } from "../shared/sample.ts";
const base = "https://scholarship-keep.visheshg990.workers.dev";
const version = process.env.PROFILE_VERSION;
if (!version || !/^[a-f0-9-]{36}$/.test(version))
  throw new Error("Set PROFILE_VERSION to the deployed version UUID first.");
await rm("evaluation/worker-analysis.cpu.pprof", { force: true });
await rm("evaluation/worker-analysis-profile.json", { force: true });
const requestStarted = new Date().toISOString();
const time = Date.now();
const request = fetch(`${base}/api/analyse`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ documents: sampleDocuments }),
  signal: AbortSignal.timeout(85000),
}).then(async (response) => ({
  status: response.status,
  body: await response.json(),
  requestFinished: new Date().toISOString(),
  requestWallMs: Date.now() - time,
}));
await new Promise((r) => setTimeout(r, 5000));
const captureStarted = new Date().toISOString();
const child = spawn(
  "cmd.exe",
  [
    "/d",
    "/s",
    "/c",
    "npx cf workers versions profile latest-deployed --worker scholarship-keep --profile-type cpu --duration-ms 30000",
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);
const out = [],
  err = [];
child.stdout.on("data", (x) => out.push(x));
child.stderr.on("data", (x) => err.push(x));
const capture = new Promise((resolve, reject) => {
  child.on("error", reject);
  child.on("close", (code) =>
    resolve({
      code,
      bytes: Buffer.concat(out),
      error: Buffer.concat(err).toString(),
    }),
  );
});
const [result, analysis] = await Promise.all([capture, request]);
if (result.code === 0)
  await writeFile("evaluation/worker-analysis.cpu.pprof", result.bytes);
const report = {
  version,
  captureStarted,
  captureDurationRequestedMs: 30000,
  captureExitCode: result.code,
  captureBytes: result.bytes.length,
  captureError: result.error,
  requestStarted,
  requestFinished: analysis.requestFinished,
  requestWallMs: analysis.requestWallMs,
  status: analysis.status,
  analysisRequirements: analysis.body.data?.requirements?.length,
  error: analysis.body.error,
  note: "One fictional real analysis request starts BEFORE capture, no extra provider or plan. Capture targets one recently loaded isolate, so overlap does not alone prove it sampled this request. CPU total cannot be inferred from wall time.",
};
await writeFile(
  "evaluation/worker-analysis-capture.json",
  JSON.stringify(report, null, 2),
);
await writeFile(
  "work/profile-analysis-response.json",
  JSON.stringify(analysis.body, null, 2),
);
console.log(report);

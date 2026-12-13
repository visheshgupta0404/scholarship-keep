import fs from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import ffmpeg from "ffmpeg-static";
const root = "demo-assets/final",
  file = "Scholarship-Keep-Demo.mp4";
const edit = JSON.parse(await fs.readFile(root + "/edit.json", "utf8"));
const scenes = JSON.parse(
  await fs.readFile("scripts/final-demo-narration.json", "utf8"),
);
const capture = JSON.parse(await fs.readFile(root + "/capture.json", "utf8"));
const checks = [];
function check(name, ok) {
  checks.push({ name, passed: !!ok });
  if (!ok) throw Error(name);
}
const decoded = spawnSync(
  ffmpeg,
  [
    "-hide_banner",
    "-i",
    file,
    "-af",
    "loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json",
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
);
await fs.writeFile(root + "/validation-decode.log", decoded.stderr);
check(
  "Full video/audio decode",
  decoded.status === 0 &&
    !/error while decoding|invalid data found|corrupt decoded/i.test(
      decoded.stderr,
    ),
);
const duration = decoded.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
const seconds = +duration[1] * 3600 + +duration[2] * 60 + +duration[3];
check(
  "Under three minutes and matches edit",
  seconds < 180 && Math.abs(seconds - edit.totalSeconds) < 0.04,
);
check(
  "1080p H264 30fps square pixels",
  /Video: h264.*1920x1080 \[SAR 1:1 DAR 16:9\].*30 fps/.test(decoded.stderr),
);
check("Stereo AAC audio", /Audio: aac.*48000 Hz, stereo/.test(decoded.stderr));
const loud = JSON.parse(decoded.stderr.slice(decoded.stderr.lastIndexOf("{")));
check(
  "Narration loudness and peak",
  Math.abs(+loud.input_i + 16) < 1 && +loud.input_tp <= -1,
);
check(
  "No caption overlap or negative duration",
  edit.cues.every(
    (c, i) =>
      c.end > c.start &&
      c.start >= 0 &&
      c.end <= seconds &&
      (!i || c.start >= edit.cues[i - 1].end),
  ),
);
for (let i = 0; i < 8; i++)
  check(
    "Exact narration/caption transcript chapter " + (i + 1),
    edit.cues
      .filter((c) => c.scene === i)
      .map((c) => c.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim() === scenes[i].text.replace(/\s+/g, " ").trim(),
  );
check("Readable caption pace", edit.maxCaptionCharactersPerSecond <= 26);
check(
  "Five real successful API operations",
  capture.operations.length === 5 &&
    capture.operations.every((o) => o.status === 200),
);
check("No browser runtime errors during capture", capture.errors.length === 0);
const calendar = await fs.readFile(root + "/updated-calendar.ics", "utf8");
check(
  "Rebuilt calendar has revised date only",
  calendar.includes("20270122") && !calendar.includes("20270115"),
);
const bytes = await fs.readFile(file),
  md5 = createHash("md5").update(bytes).digest("hex"),
  sha256 = createHash("sha256").update(bytes).digest("hex");
const artifact = {
  checkedAt: new Date().toISOString(),
  file,
  durationSeconds: seconds,
  editDurationSeconds: edit.totalSeconds,
  width: 1920,
  height: 1080,
  fps: 30,
  sizeBytes: bytes.length,
  md5,
  sha256,
  audio: {
    codec: "AAC",
    sampleRate: 48000,
    channels: 2,
    integratedLUFS: +loud.input_i,
    truePeakDBTP: +loud.input_tp,
    perceptualListening:
      "Not completed: audio tool output unavailable to this model",
  },
  captions: {
    burnedIn: true,
    sidecar: "Scholarship-Keep-Demo.srt",
    count: edit.captionCount,
    maxCharactersPerSecond: edit.maxCaptionCharactersPerSecond,
    overlap: false,
    source: "Synthetic speech word-boundary timings, exact transcript checked",
  },
  checks,
  limitations: [
    "Fictional documents; synthetic printed-page image, not a physical camera",
    "Shortened processing waits labelled in edit",
    "Independent student, fluent Hindi and full screen-reader reviews pending",
    "No hackathon form submitted",
  ],
  visualReview:
    "Representative overview frames and targeted caption/update frames inspected",
  publicSharing: "pending upload verification",
};
await fs.mkdir("evaluation", { recursive: true });
await fs.writeFile(
  "evaluation/final-demo-validation.json",
  JSON.stringify(artifact, null, 2),
);
console.log(
  JSON.stringify({
    durationSeconds: seconds,
    sizeBytes: bytes.length,
    md5,
    checks: checks.length,
    LUFS: loud.input_i,
    peak: loud.input_tp,
  }),
);

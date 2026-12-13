import fs from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
const root = "demo-assets/final",
  fade = 0.4,
  lead = 0.35;
const capture = JSON.parse(await fs.readFile(root + "/capture.json", "utf8"));
const scenes = JSON.parse(
  await fs.readFile("scripts/final-demo-narration.json", "utf8"),
);
const round = (n) => Math.ceil(n * 30) / 30;
function audioDuration(file) {
  const r = spawnSync(ffmpeg, ["-hide_banner", "-i", file], {
    encoding: "utf8",
  });
  const m = r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!m) throw Error("Missing audio duration");
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}
const durations = [],
  media = structuredClone(capture.media);
for (let i = 0; i < 8; i++) {
  const parts = media[i];
  const ui =
    parts.reduce((a, p) => a + p.duration, 0) - fade * (parts.length - 1);
  const need = round(audioDuration(root + "/voice-" + i + ".mp3") + 1.1);
  if (need > ui) {
    const last = parts.at(-1);
    last.rawDuration = last.duration;
    last.duration += need - ui;
  }
  durations[i] = round(Math.max(ui, need));
}
const starts = [0];
for (let i = 1; i < 8; i++) starts[i] = starts[i - 1] + durations[i - 1] - fade;
const total = starts[7] + durations[7];
if (total >= 179.5) throw Error("Final duration exceeds safe limit: " + total);
function assTime(s) {
  const cs = Math.round(s * 100),
    h = Math.floor(cs / 360000),
    m = Math.floor((cs % 360000) / 6000),
    sec = Math.floor((cs % 6000) / 100),
    c = cs % 100;
  return (
    h +
    ":" +
    String(m).padStart(2, "0") +
    ":" +
    String(sec).padStart(2, "0") +
    "." +
    String(c).padStart(2, "0")
  );
}
function srtTime(s) {
  const ms = Math.round(s * 1000),
    h = Math.floor(ms / 3600000),
    m = Math.floor((ms % 3600000) / 60000),
    sec = Math.floor((ms % 60000) / 1000),
    f = ms % 1000;
  return (
    [h, m, sec].map((x) => String(x).padStart(2, "0")).join(":") +
    "," +
    String(f).padStart(3, "0")
  );
}
function balanced(text) {
  if (text.length < 49) return text;
  let best = -1,
    score = 1e9;
  for (let p = 0; p < text.length; p++)
    if (text[p] === " ") {
      const n = Math.abs(p - text.length / 2);
      if (n < score) {
        score = n;
        best = p;
      }
    }
  return text.slice(0, best) + "\\N" + text.slice(best + 1);
}
const cues = [],
  captionIssues = [];
for (let i = 0; i < 8; i++) {
  const source = scenes[i].text,
    bounds = JSON.parse(
      await fs.readFile(root + "/voice-" + i + ".json", "utf8"),
    );
  let pos = 0;
  const words = [];
  for (const b of bounds) {
    let word = b.text
      .replace(/&amp;/g, "&")
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"');
    let at = source.toLowerCase().indexOf(word.toLowerCase(), pos);
    if (at < 0) {
      captionIssues.push({ scene: i, word });
      continue;
    }
    let end = at + word.length;
    while (end < source.length && /[.,!?;:]/.test(source[end])) end++;
    words.push({
      from: at,
      to: end,
      start: b.offset / 1e7,
      end: (b.offset + b.duration) / 1e7,
    });
    pos = end;
  }
  if (pos < source.length && source.slice(pos).trim())
    throw Error("Unmapped caption ending: " + i);
  let first = 0;
  for (let j = 0; j < words.length; j++) {
    const text = source.slice(words[first].from, words[j].to),
      next = words[j + 1];
    const terminal = /[.!?]$/.test(text),
      compound = next && source.slice(words[j].to, next.from).includes("-");
    if (
      (text.length >= 68 && !compound) ||
      (terminal && j - first >= 3) ||
      j === words.length - 1
    ) {
      const start = starts[i] + lead + words[first].start;
      const end = Math.min(
        starts[i] + durations[i] - 0.2,
        starts[i] +
          lead +
          Math.max(
            words[j].end + 0.14,
            next
              ? Math.min(next.start - 0.02, words[j].end + 0.25)
              : words[j].end + 0.5,
          ),
      );
      cues.push({ scene: i, start, end, text });
      first = j + 1;
    }
  }
  const joined = cues
    .filter((c) => c.scene === i)
    .map((c) => c.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (joined !== source.replace(/\s+/g, " ").trim())
    throw Error("Caption transcript mismatch in scene " + i + ": " + joined);
}
for (let i = 0; i < cues.length - 1; i++)
  cues[i].end = Math.min(cues[i].end, cues[i + 1].start - 0.025);
if (captionIssues.length)
  throw Error("Unmapped speech boundaries: " + JSON.stringify(captionIssues));
const assHeader =
  "[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,Segoe UI,38,&H00272D1C,&H00272D1C,&H00F6F8F3,&H00F6F8F3,0,0,0,0,100,100,0,0,1,1,0,2,220,220,22,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n";
await fs.writeFile(
  root + "/captions.ass",
  assHeader +
    cues
      .map(
        (c) =>
          "Dialogue: 0," +
          assTime(c.start) +
          "," +
          assTime(c.end) +
          ",Default,,0,0,0,," +
          balanced(c.text),
      )
      .join("\n"),
);
const srt = cues
  .map(
    (c, i) =>
      i +
      1 +
      "\r\n" +
      srtTime(c.start) +
      " --> " +
      srtTime(c.end) +
      "\r\n" +
      balanced(c.text).replace(/\\N/g, "\r\n") +
      "\r\n",
  )
  .join("\r\n");
await fs.writeFile("Scholarship-Keep-Demo.srt", srt);
const maxCps = Math.max(...cues.map((c) => c.text.length / (c.end - c.start)));
if (maxCps > 26) throw Error("Captions too fast: " + maxCps);
async function run(args, name) {
  const p = spawn(ffmpeg, ["-hide_banner", "-y", ...args], {
    stdio: ["ignore", "ignore", "pipe"],
  });
  let log = "";
  p.stderr.on("data", (x) => (log += x));
  await new Promise((resolve, reject) => {
    p.on("error", reject);
    p.on("close", (code) =>
      code === 0
        ? resolve()
        : reject(Error("FFmpeg failed for " + name + ": " + log.slice(-1500))),
    );
  });
  await fs.writeFile(root + "/" + name + ".log", log);
}
const font = root + "/font.ttf",
  bold = root + "/font-bold.ttf";
await fs.writeFile(root + "/brand.txt", "Scholarship Keep");
await fs.writeFile(root + "/tagline.txt", "RENEWAL, EXPLAINED");
await fs.writeFile(
  root + "/domain.txt",
  "scholarship-keep.visheshg990.workers.dev",
);
await fs.writeFile(
  root + "/default-badge.txt",
  "REAL APP · PROCESSING WAITS SHORTENED",
);
for (let i = 0; i < 8; i++) {
  if (process.argv.includes("--master-only")) continue;
  const parts = media[i],
    args = [],
    filters = [];
  await fs.writeFile(root + "/chapter-" + i + ".txt", scenes[i].chapter);
  await fs.writeFile(root + "/label-" + i + ".txt", scenes[i].label);
  for (let j = 0; j < parts.length; j++) {
    const p = parts[j];
    if (p.type === "image")
      args.push(
        "-loop",
        "1",
        "-framerate",
        "30",
        "-t",
        String(p.duration),
        "-i",
        p.path,
      );
    else
      args.push(
        "-ss",
        String(p.start),
        "-t",
        String(p.rawDuration ?? p.duration),
        "-i",
        capture.rawPath,
      );
    filters.push(
      "[" +
        j +
        ":v]setpts=PTS-STARTPTS,fps=30,scale=1600:720,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=" +
        Math.max(0.1, p.duration - (p.rawDuration ?? p.duration) + 0.1) +
        ",trim=duration=" +
        p.duration +
        ",settb=AVTB[u" +
        j +
        "]",
    );
  }
  let v = "u0",
    length = parts[0].duration;
  for (let j = 1; j < parts.length; j++) {
    const out = "mix" + j;
    filters.push(
      "[" +
        v +
        "][u" +
        j +
        "]xfade=transition=fade:duration=" +
        fade +
        ":offset=" +
        (length - fade) +
        "[" +
        out +
        "]",
    );
    v = out;
    length += parts[j].duration - fade;
  }
  // Gentle guided push-in and pull-back within app footage only.
  // Headers and captions remain stationary; 10% magnification retains context.
  if (i >= 2 && i <= 6) {
    const frames = Math.ceil(durations[i] * 30);
    const z = "1+0.10*pow(sin(PI*on/" + (frames - 1) + "),2)";
    filters.push(
      "[" +
        v +
        "]scale=3200:1440,zoompan=z='" +
        z +
        "':x='(iw-iw/zoom)*0.70':y='(ih-ih/zoom)*0.45':d=1:s=1600x720:fps=30,setsar=1[guided]",
    );
    v = "guided";
  }
  let frame =
    "[" +
    v +
    "]scale=1792:806:flags=lanczos,pad=1920:1080:64:112:color=0xf6f8f3,drawbox=x=62:y=110:w=1796:h=810:color=0xcddcd3:t=2,drawbox=x=0:y=940:w=1920:h=140:color=0xf6f8f3:t=fill,drawbox=x=64:y=945:w=1792:h=2:color=0xc7dcd0:t=fill";
  const text = (file, x, y, size, color, b = false, enable = "") =>
    ",drawtext=fontfile='" +
    (b ? bold : font) +
    "':textfile='" +
    file +
    "':x=" +
    x +
    ":y=" +
    y +
    ":fontsize=" +
    size +
    ":fontcolor=" +
    color +
    (enable ? ":enable='" + enable + "'" : "");
  frame +=
    text(root + "/brand.txt", 64, 25, 30, "0x087b6e", true) +
    text(root + "/tagline.txt", 64, 67, 17, "0x61766b") +
    text(root + "/label-" + i + ".txt", 480, 28, 19, "0x087b6e", true) +
    text(root + "/chapter-" + i + ".txt", 480, 62, 28, "0x19382b", true) +
    text(root + "/domain.txt", 1240, 29, 21, "0x50675a") +
    text(root + "/default-badge.txt", 1240, 67, 16, "0x6d7e72");
  let at = 0;
  for (let j = 0; j < parts.length; j++) {
    const p = parts[j];
    if (p.badge) {
      const f = root + "/badge-" + i + "-" + j + ".txt";
      await fs.writeFile(f, p.badge);
      const enable =
        "between(t," + Math.max(0, at) + "," + (at + p.duration) + ")";
      frame +=
        ",drawbox=x=1220:y=61:w=650:h=32:color=0xf6f8f3:t=fill:enable='" +
        enable +
        "'" +
        text(f, 1240, 67, 16, "0x087b6e", false, enable);
    }
    at += p.duration - fade;
  }
  frame += ",trim=duration=" + durations[i] + ",setpts=PTS-STARTPTS[v]";
  filters.push(frame);
  args.push("-i", root + "/voice-" + i + ".mp3");
  filters.push(
    "[" +
      parts.length +
      ":a]loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,aformat=channel_layouts=stereo,adelay=350:all=1,apad,atrim=duration=" +
      durations[i] +
      ",asetpts=PTS-STARTPTS[a]",
  );
  args.push(
    "-filter_complex_threads",
    "1",
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[v]",
    "-map",
    "[a]",
    "-t",
    String(durations[i]),
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "18",
    "-threads",
    "3",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    root + "/scene-" + i + ".mp4",
  );
  await run(args, "render-scene-" + i);
  console.log("Rendered chapter", i + 1, "duration", durations[i].toFixed(2));
}
const args = [],
  filters = [];
for (let i = 0; i < 8; i++) {
  args.push("-i", root + "/scene-" + i + ".mp4");
  filters.push(
    "[" +
      i +
      ":v]settb=AVTB,setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[v" +
      i +
      "]",
  );
  filters.push(
    "[" +
      i +
      ":a]aresample=48000,atrim=duration=" +
      durations[i] +
      ",asetpts=PTS-STARTPTS[a" +
      i +
      "]",
  );
}
let v = "v0",
  a = "a0",
  length = durations[0];
for (let i = 1; i < 8; i++) {
  filters.push(
    "[" +
      v +
      "][v" +
      i +
      "]xfade=transition=fade:duration=" +
      fade +
      ":offset=" +
      (length - fade) +
      "[vm" +
      i +
      "]",
  );
  filters.push(
    "[" +
      a +
      "][a" +
      i +
      "]acrossfade=d=" +
      fade +
      ":c1=tri:c2=tri[am" +
      i +
      "]",
  );
  v = "vm" + i;
  a = "am" + i;
  length += durations[i] - fade;
}
filters.push(
  "[" +
    v +
    "]ass=filename='" +
    root +
    "/captions.ass':fontsdir='" +
    root +
    "',setsar=1[video]",
);
filters.push("[" + a + "]loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[audio]");
const output = "Scholarship-Keep-Demo.mp4";
try {
  await fs.copyFile(output, root + "/previous-draft.mp4");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
args.push(
  "-filter_complex_threads",
  "1",
  "-filter_complex",
  filters.join(";"),
  "-map",
  "[video]",
  "-map",
  "[audio]",
  "-t",
  String(total),
  "-c:v",
  "libx264",
  "-preset",
  "fast",
  "-crf",
  "19",
  "-threads",
  "4",
  "-pix_fmt",
  "yuv420p",
  "-profile:v",
  "high",
  "-level:v",
  "4.1",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-movflags",
  "+faststart",
  "-metadata",
  "title=Scholarship Keep - Edvinci AI Hackathon 2026",
  "-metadata",
  "comment=Genuine live app and model requests with fictional documents; synthetic narration; waiting times shortened; captions synchronized from speech boundaries.",
  output,
);
await run(args, "render-master");
await fs.writeFile(
  root + "/edit.json",
  JSON.stringify(
    {
      output,
      totalSeconds: total,
      sceneStarts: starts,
      sceneDurations: durations,
      transitionSeconds: fade,
      captionCount: cues.length,
      maxCaptionCharactersPerSecond: maxCps,
      voice: "Microsoft en-IN-PrabhatNeural, synthetic",
      voiceRate: "+12%",
      audioLeadSeconds: lead,
      cues,
      media,
      recordedAt: capture.recordedAt,
      notes: capture.note,
    },
    null,
    2,
  ),
);
console.log(
  "Final video encoded",
  total.toFixed(2),
  "seconds",
  cues.length,
  "caption cues",
);

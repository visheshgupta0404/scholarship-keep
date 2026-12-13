import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const root = "demo-assets/final";
await fs.copyFile("C:/Windows/Fonts/segoeui.ttf", root + "/font.ttf");
await fs.copyFile("C:/Windows/Fonts/segoeuib.ttf", root + "/font-bold.ttf");
const css = `*{box-sizing:border-box}body{margin:0;width:1600px;height:720px;background:#f6f8f3;color:#172e28;font-family:'Segoe UI',sans-serif}.page{padding:60px 70px;height:720px;position:relative}.eyebrow{font-size:21px;letter-spacing:3px;color:#087c6e;font-weight:700}.brand{font-size:34px;margin-top:17px;color:#087c6e;font-weight:650}.grid{display:grid;grid-template-columns:1.25fr 1fr;gap:80px;align-items:center}h1{font-size:68px;line-height:1.14;letter-spacing:-2px;margin:27px 0 22px;font-weight:650}p{font-size:28px;line-height:1.5;color:#4f625a;margin:18px 0}.card{background:#fff;border:1px solid #d4e2d8;border-radius:24px;padding:30px 38px;box-shadow:0 18px 50px #2346340a}.step{font-size:30px;font-weight:600;padding:18px 0}.small{font-size:20px;color:#65776f}.arrow{font-size:27px;color:#b37e3c;margin-left:8px}.foot{position:absolute;left:70px;right:70px;bottom:35px;border-top:1px solid #d5e1d6;padding-top:18px;font-size:20px;color:#61736a}.pill{display:inline-block;padding:8px 16px;border-radius:25px;background:#e6f1e8;color:#087564;font-size:20px;margin:8px 10px 8px 0}.link{font:26px/1.5 Consolas,monospace;color:#087c6e;overflow-wrap:anywhere}.label{font-size:22px;font-weight:650;margin:10px 0;color:#314d42}.metrics{font-size:20px;border-top:1px solid #dbe5dc;margin-top:22px;padding-top:16px;color:#53695e}`;
const intro = `<div class="page"><div class="eyebrow">EDVINCI AI HACKATHON 2026 · PS-03</div><div class="grid"><div><div class="brand">Scholarship Keep</div><h1>Don't miss the rule<br>behind the deadline.</h1><p>Source-backed next steps for<br>Indian college students.</p><span class="pill">English + Hindi</span><span class="pill">Public / fictional documents</span></div><div class="card"><div class="small">FROM FINE PRINT TO NEXT STEPS</div><div class="step">Source clause <span class="arrow">↓</span></div><div class="step">Condition + action <span class="arrow">↓</span></div><div class="step">Evidence + deadline <span class="arrow">↓</span></div><div class="step">Your checklist</div></div></div><div class="foot">AI for local communities · Solo build by Vishesh Gupta · Genuine live app and model requests</div></div>`;
const closing = `<div class="page"><div class="eyebrow">SCHOLARSHIP KEEP · A WORKING PROTOTYPE</div><div class="grid"><div><h1>Clear steps.<br>Visible evidence.<br>Honest unknowns.</h1><span class="pill">React + TypeScript</span><span class="pill">Gemini</span><span class="pill">Cloudflare Worker</span><span class="pill">Local PDF + OCR</span></div><div class="card"><div class="label">Try the public app</div><div class="link">scholarship-keep.<br>visheshg990.workers.dev</div><div class="label" style="margin-top:24px">Read the code + setup</div><div class="link">github.com/visheshgupta0404/<br>scholarship-keep</div><div class="metrics">108 unit checks · 27 browser regressions<br>Fictional and unfamiliar-policy live checks</div></div></div><div class="foot">Public / fictional documents only · Synthetic narration · The scholarship office decides renewal</div></div>`;
const b = await chromium.launch();
const p = await b.newPage({
  viewport: { width: 1600, height: 720 },
  deviceScaleFactor: 1,
});
for (const [name, body] of [
  ["intro", intro],
  ["closing", closing],
]) {
  await p.setContent(
    '<html><head><meta charset="utf-8"><style>' +
      css +
      "</style></head><body>" +
      body +
      "</body></html>",
  );
  await p.screenshot({ path: root + "/" + name + ".png" });
}
await b.close();

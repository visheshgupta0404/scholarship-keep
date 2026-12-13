import asyncio, json, sys
from pathlib import Path
sys.path.insert(0, str(Path("work/video-tools").resolve()))
import edge_tts
ROOT=Path("demo-assets/final")
async def main():
 scenes=json.loads(Path("scripts/final-demo-narration.json").read_text(encoding="utf-8"))
 sem=asyncio.Semaphore(2)
 async def make(i,s):
  async with sem:
   boundaries=[]
   voice=edge_tts.Communicate(s["text"],voice="en-IN-PrabhatNeural",rate="+12%",boundary="WordBoundary")
   with (ROOT/f"voice-{i}.mp3").open("wb") as f:
    async for chunk in voice.stream():
     if chunk["type"] == "audio": f.write(chunk["data"])
     elif chunk["type"] == "WordBoundary": boundaries.append({k:chunk[k] for k in ["offset","duration","text"]})
   (ROOT/f"voice-{i}.json").write_text(json.dumps(boundaries,ensure_ascii=False,indent=2),encoding="utf-8")
   print(f"Narration {i+1}/{len(scenes)} ready",flush=True)
 selected = {int(i) for i in sys.argv[1:]} if len(sys.argv)>1 else set(range(len(scenes)))
 await asyncio.gather(*(make(i,s) for i,s in enumerate(scenes) if i in selected))
asyncio.run(main())

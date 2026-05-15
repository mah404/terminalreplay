import { readRecording } from "../io.js";
import { getTheme } from "../themes.js";
import { writeFile } from "node:fs/promises";

export async function exportHtml(input: string, output: string, themeName?: string): Promise<void> {
  const recording = await readRecording(input);
  const theme = getTheme(themeName);
  const events = JSON.stringify(recording.events);
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${recording.title} · terminalreplay</title>
  <style>
    :root{--bg:${theme.background};--fg:${theme.foreground};--accent:${theme.accent}}
    *{box-sizing:border-box} body{margin:0;background:#05060b;color:var(--fg);font-family:Inter,system-ui,sans-serif;display:grid;min-height:100vh;place-items:center;padding:24px}
    .player{width:min(1100px,100%);background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.01));padding:1px;border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
    .shell{background:var(--bg);border-radius:23px;overflow:hidden}
    .bar{display:flex;gap:8px;align-items:center;height:48px;padding:0 18px;border-bottom:1px solid rgba(255,255,255,.08)}
    .dot{width:12px;height:12px;border-radius:999px}.r{background:#ff5f57}.y{background:#febc2e}.g{background:#28c840}
    .terminal{height:min(68vh,620px);overflow:auto;padding:24px;font:16px/1.5 Consolas,Menlo,monospace;white-space:pre-wrap}
    .controls{display:flex;gap:14px;align-items:center;padding:16px 18px;border-top:1px solid rgba(255,255,255,.08)}
    button{border:0;border-radius:999px;background:var(--accent);color:#05060b;padding:10px 16px;font-weight:700;cursor:pointer}
    input{flex:1}
  </style>
</head>
<body>
  <main class="player">
    <section class="shell">
      <div class="bar"><i class="dot r"></i><i class="dot y"></i><i class="dot g"></i></div>
      <div id="terminal" class="terminal"></div>
      <div class="controls">
        <button id="toggle">Pause</button>
        <input id="timeline" type="range" min="0" max="${recording.duration}" value="0" />
        <span id="time">0.0s</span>
      </div>
    </section>
  </main>
  <script>
    const events=${events};
    const duration=${recording.duration};
    const terminal=document.getElementById('terminal');
    const timeline=document.getElementById('timeline');
    const toggle=document.getElementById('toggle');
    const time=document.getElementById('time');
    let started=performance.now(), paused=false, pauseAt=0;
    function escapeHtml(value){return value.replace(/[&<>]/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]))}
    function stripAnsi(value){return value.replace(/[\\u001B\\u009B][[\\]()#;?]*(?:(?:(?:[a-zA-Z\\d]*(?:;[-a-zA-Z\\d\\/#&.:=?%@~_]+)*)?\\u0007)|(?:(?:\\d{1,4}(?:;\\d{0,4})*)?[\\dA-PR-TZcf-nq-uy=><~]))/g,'')}
    function render(at){
      let out='';
      for(const event of events){ if(event.time>at) break; if(event.type==='output') out+=event.data; }
      terminal.innerHTML=escapeHtml(stripAnsi(out));
      terminal.scrollTop=terminal.scrollHeight;
      timeline.value=at;
      time.textContent=(at/1000).toFixed(1)+'s';
    }
    function tick(now){
      const at=paused?pauseAt:Math.min(duration, now-started);
      render(at);
      if(at<duration) requestAnimationFrame(tick);
    }
    toggle.onclick=()=>{paused=!paused;if(paused){pauseAt=performance.now()-started;toggle.textContent='Play'}else{started=performance.now()-pauseAt;toggle.textContent='Pause';requestAnimationFrame(tick)}};
    timeline.oninput=()=>{pauseAt=Number(timeline.value);started=performance.now()-pauseAt;render(pauseAt)};
    requestAnimationFrame(tick);
  </script>
</body></html>`;
  await writeFile(output, html, "utf8");
}

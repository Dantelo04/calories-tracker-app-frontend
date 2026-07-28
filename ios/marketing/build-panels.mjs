/**
 * Build premium App Store marketing panels (1320×2868, APP_IPHONE_67) from raw
 * 1206×2622 simulator captures: dark brand backdrop + lime glow, bold caption,
 * and the screenshot inside a floating device frame. EN + ES.
 *
 * Run: node ios/marketing/build-panels.mjs
 * Source shots: /tmp/macro-shots/<lang>/{01-home,02-trends,03-streak,04-weight,05-result,06-camera}.png
 * Output:       /tmp/macro-shots/<lang>/upload/NN-*.png
 */
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const FONTS = resolve(HERE, "../../assets/fonts");
const SHOTS = "/tmp/macro-shots";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const W = 1320;
const H = 2868;
const VOLT = "#C8F24B";

const b64 = (p) => readFileSync(p).toString("base64");
const font = (f) => `data:font/ttf;base64,${b64(resolve(FONTS, f))}`;
const FONT_XB = font("Figtree-ExtraBold.ttf");

// Panel order tells the snap → see → track story. `src` maps to the captured file.
const PANELS = [
  { src: "06-camera", en: ["Just snap your plate", "AI reads your meal in seconds."], es: ["Escanea tu plato", "La IA analiza tu comida en segundos."] },
  { src: "05-result", en: ["Macros in seconds", "Calories, protein, carbs & fat — done."], es: ["Macros al instante", "Calorías, proteína, carbos y grasa."] },
  { src: "01-home", en: ["Hit your targets daily", "Every gram counts toward your goal."], es: ["Cumple con tus metas", "Cada gramo cuenta para tu objetivo."] },
  { src: "02-trends", en: ["See every trend", "Spot what's working at a glance."], es: ["Analiza tus tendencias", "Detecta lo que funciona de un vistazo."] },
  { src: "03-streak", en: ["Never break the streak", "Stay consistent, day after day."], es: ["Mantén tu racha", "Mantén la constancia, día tras día."] },
  { src: "04-weight", en: ["Watch the weight drop", "Track your cut all the way to goal."], es: ["Controla tus pesos", "Sigue tu definición hasta la meta."] },
];

function html(shotB64, head) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:FX;src:url(${FONT_XB}) format('truetype');font-weight:800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
.bg{width:${W}px;height:${H}px;position:relative;overflow:hidden;
  background:radial-gradient(120% 64% at 50% -6%, rgba(200,242,75,0.20) 0%, rgba(200,242,75,0.06) 30%, rgba(14,15,18,0) 56%), #0B0C0E;
  display:flex;flex-direction:column;align-items:center}
/* Fixed-height caption block so the bottom bleed is identical across 1- and 2-line headlines. */
.cap{width:1200px;text-align:center;height:316px;padding-top:92px;
  display:flex;align-items:flex-start;justify-content:center}
.head{font-family:FX;color:#fff;font-size:112px;line-height:1.0;letter-spacing:-2.5px}
/* flex:1 + flex-start: phone hangs from just under the caption; its enlarged bottom
   runs past the panel and is clipped by .bg overflow:hidden (the "bleed"). */
.phoneWrap{flex:1;display:flex;align-items:flex-start;justify-content:center;width:100%;overflow:hidden}
.phone{width:1140px;border-radius:98px;padding:15px;background:linear-gradient(150deg,#2B2D31,#0E0F12 60%);
  box-shadow:0 50px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.05), inset 0 0 0 2px rgba(255,255,255,0.04)}
.screen{width:100%;display:block;border-radius:88px}
</style></head><body>
<div class="bg">
  <div class="cap"><div class="head">${head}</div></div>
  <div class="phoneWrap">
    <div class="phone"><img class="screen" src="data:image/png;base64,${shotB64}"></div>
  </div>
</div></body></html>`;
}

function render(htmlPath, outPath) {
  execFileSync(
    CHROME,
    [
      "--headless",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--default-background-color=00000000",
      `--window-size=${W},${H}`,
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "ignore" },
  );
}

for (const lang of ["en", "es"]) {
  const outDir = `${SHOTS}/${lang}/upload`;
  mkdirSync(outDir, { recursive: true });
  PANELS.forEach((p, i) => {
    const shot = `${SHOTS}/${lang}/${p.src}.png`;
    if (!existsSync(shot)) throw new Error(`missing ${shot}`);
    const [head] = p[lang];
    const n = String(i + 1).padStart(2, "0");
    const tmpHtml = `${outDir}/_${n}.html`;
    const out = `${outDir}/${n}-${p.src.slice(3)}.png`;
    writeFileSync(tmpHtml, html(b64(shot), head));
    render(tmpHtml, out);
    console.log(`${lang} ${out}`);
  });
}
console.log("done");

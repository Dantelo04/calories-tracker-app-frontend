/**
 * Build the lead App Store panel (00-hero, 1320×2868, APP_IPHONE_67).
 *
 * Self-contained (no /tmp simulator captures): the phone shows a faithful HTML/CSS
 * mock of our real camera screen — corner focus brackets, "point at the plate" hint
 * pill, shutter/library/flip row, icons rendered from the REAL Ionicons font (same
 * @expo/vector-icons the app uses) — over the hero-food.png photo. Same dark + lime
 * backdrop as panels 01-06 so the whole set reads as one system.
 *
 * Run: node ios/marketing/build-hero.mjs
 * Output: assets/appstore-screenshots/<lang>/00-hero.png
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { VOLT, FONTFACE, render, b64 } from "./_cards.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_ROOT = resolve(HERE, "../../../assets/appstore-screenshots");
const FOOD = resolve(HERE, "../../assets/images/hero-food.png");
// The real Ionicons font the app uses (@expo/vector-icons) — embedded so the mock
// icons are pixel-identical to Camera.tsx, not hand-drawn SVGs.
const IONICONS = resolve(
  HERE,
  "../../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf",
);

const W = 1320;
const H = 2868;

const COPY = {
  en: { head: "Just take a picture of your food", hint: "Point at the full plate" },
  es: { head: "Solo sácale una foto a tu comida", hint: "Apunta al plato completo" },
};

// Real Ionicons glyph codepoints (from the package glyphmap) — same names as Camera.tsx.
const ION = {
  close: "",
  flashOff: "",
  restaurantOutline: "",
  imagesOutline: "",
  cameraReverseOutline: "",
};

function html(foodB64, c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTFACE}
@font-face{font-family:ion;src:url(data:font/ttf;base64,${IONB64}) format('truetype')}
.ion{font-family:ion;font-style:normal;font-weight:normal;line-height:1;display:inline-block}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
/* Same dark base + lime radial glow as panels 01-06, so the set reads as one system. */
.bg{width:${W}px;height:${H}px;position:relative;overflow:hidden;
  background:radial-gradient(120% 64% at 50% -6%, rgba(200,242,75,0.20) 0%, rgba(200,242,75,0.06) 30%, rgba(14,15,18,0) 56%), #0B0C0E;
  display:flex;flex-direction:column;align-items:center}
/* Fixed-height caption block so the bottom bleed is identical regardless of headline lines. */
.cap{width:1200px;text-align:center;height:400px;padding-top:100px;
  display:flex;align-items:flex-start;justify-content:center}
.head{font-family:FX;color:#fff;font-size:112px;line-height:1.0;letter-spacing:-2.5px}
/* Single phone hangs from just under the caption; enlarged bottom bleeds off-panel. */
.phoneWrap{flex:1;display:flex;align-items:flex-start;justify-content:center;width:100%;overflow:hidden}
.phone{width:1180px;border-radius:100px;padding:15px;background:linear-gradient(150deg,#2B2D31,#0E0F12 60%);
  box-shadow:0 50px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.05), inset 0 0 0 2px rgba(255,255,255,0.04)}
/* Camera-screen mock. Fixed portrait ratio matching the sim (1206×2622). */
.screen{position:relative;width:100%;aspect-ratio:1206/2622;border-radius:88px;overflow:hidden;background:#000}
/* object-position frames the bowl (center-right of the source, egg lifted up). */
.food{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
/* Top + bottom scrims for control legibility over a busy photo. */
.scrimTop{position:absolute;top:0;left:0;right:0;height:340px;
  background:linear-gradient(180deg,rgba(0,0,0,0.55),rgba(0,0,0,0))}
.scrimBot{position:absolute;bottom:0;left:0;right:0;height:640px;
  background:linear-gradient(0deg,rgba(0,0,0,0.72),rgba(0,0,0,0.15) 55%,rgba(0,0,0,0))}
/* Top row: close (left) + flash (right). */
.top{position:absolute;top:78px;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center}
.iconBtn{width:118px;height:118px;border-radius:50%;background:rgba(20,22,26,0.5);
  border:1.5px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:center}
.iconBtn .ion{color:#fff;font-size:62px}
/* Center: hint pill above the focus frame. */
.center{position:absolute;top:0;left:0;right:0;bottom:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:64px}
.hint{display:inline-flex;align-items:center;gap:22px;background:rgba(20,22,26,0.52);
  border:1.5px solid rgba(255,255,255,0.14);padding:30px 46px;border-radius:999px}
.hint .ion{font-family:ion;color:${VOLT};font-size:56px}
.hint span{font-family:FS;color:#fff;font-size:46px}
.frame{position:relative;width:820px;height:820px}
.corner{position:absolute;width:140px;height:140px;border:11px solid #fff;border-radius:22px;
  filter:drop-shadow(0 2px 8px rgba(0,0,0,0.4))}
.tl{top:0;left:0;border-right:none;border-bottom:none}
.tr{top:0;right:0;border-left:none;border-bottom:none}
.bl{bottom:0;left:0;border-right:none;border-top:none}
.br{bottom:0;right:0;border-left:none;border-top:none}
/* Bottom row: library · shutter · flip. */
.bottom{position:absolute;bottom:150px;left:0;right:0;display:flex;align-items:center;
  justify-content:center;gap:130px}
.sideBtn{width:140px;height:140px;border-radius:50%;background:rgba(20,22,26,0.5);
  border:1.5px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:center}
.sideBtn .ion{color:#fff;font-size:74px}
.shutter{width:210px;height:210px;border-radius:50%;background:rgba(255,255,255,0.22);
  border:9px solid #fff;display:flex;align-items:center;justify-content:center;
  box-shadow:0 0 0 4px rgba(0,0,0,0.25)}
.shutterIn{width:160px;height:160px;border-radius:50%;background:#fff}
</style></head><body>
<div class="bg">
  <div class="cap"><div class="head">${c.head}</div></div>
  <div class="phoneWrap">
    <div class="phone">
      <div class="screen">
        <img class="food" src="data:image/png;base64,${foodB64}">
        <div class="scrimTop"></div>
        <div class="scrimBot"></div>
        <div class="top">
          <div class="iconBtn"><span class="ion">${ION.close}</span></div>
          <div class="iconBtn"><span class="ion">${ION.flashOff}</span></div>
        </div>
        <div class="center">
          <div class="hint"><span class="ion">${ION.restaurantOutline}</span><span>${c.hint}</span></div>
          <div class="frame">
            <div class="corner tl"></div><div class="corner tr"></div>
            <div class="corner bl"></div><div class="corner br"></div>
          </div>
        </div>
        <div class="bottom">
          <div class="sideBtn"><span class="ion">${ION.imagesOutline}</span></div>
          <div class="shutter"><div class="shutterIn"></div></div>
          <div class="sideBtn"><span class="ion">${ION.cameraReverseOutline}</span></div>
        </div>
      </div>
    </div>
  </div>
</div></body></html>`;
}

const foodB64 = b64(FOOD);
const IONB64 = b64(IONICONS);
for (const lang of ["en", "es"]) {
  const outDir = resolve(OUT_ROOT, lang);
  mkdirSync(outDir, { recursive: true });
  const tmpHtml = `${outDir}/_00-hero.html`;
  const out = `${outDir}/00-hero.png`;
  writeFileSync(tmpHtml, html(foodB64, COPY[lang]));
  render(tmpHtml, out, W, H);
  console.log(`${lang} ${out}`);
}
console.log("done");

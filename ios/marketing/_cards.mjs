/**
 * Shared marketing vocabulary for the App Store generators (build-hero.mjs,
 * build-panels.mjs). Both render via headless Chrome from HTML/CSS.
 *
 * The look: a flat VOLT flood (the brand lime) with dark, near-black product
 * cards floating off the phone edges — the cards read as genuine fragments of
 * the dark-themed app. Card data below mirrors the real source screenshots.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const FONTS = resolve(HERE, "../../assets/fonts");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// ---- brand tokens (from frontend/styles/tokens/dark.ts) -------------------
export const VOLT = "#C6FF3A";
export const INK = "#0B0C0E";
export const CARD = "#15171A";
export const TXT = "#F4F5F7";
export const MUTE = "#8A8F98";
export const DOWN = "#FF5A5A";
export const MACRO = { protein: "#C6FF3A", carbs: "#5AC8FA", fat: "#FFB23E" };

// ---- file helpers ----------------------------------------------------------
export const b64 = (p) => readFileSync(p).toString("base64");
export const font = (f) => `data:font/ttf;base64,${b64(resolve(FONTS, f))}`;
export const FONT_XB = font("Figtree-ExtraBold.ttf");
export const FONT_SB = font("Figtree-SemiBold.ttf");
export const FONT_MD = font("Figtree-Medium.ttf");

export function render(htmlPath, outPath, W, H) {
  execFileSync(CHROME, [
    "--headless", "--disable-gpu", "--hide-scrollbars",
    "--force-device-scale-factor=1", "--default-background-color=00000000",
    `--window-size=${W},${H}`, `--screenshot=${outPath}`, `file://${htmlPath}`,
  ], { stdio: "ignore" });
}

// @font-face + shared card styles, injected once per host document.
export const FONTFACE = `
@font-face{font-family:FX;src:url(${FONT_XB}) format('truetype');font-weight:800}
@font-face{font-family:FS;src:url(${FONT_SB}) format('truetype');font-weight:600}
@font-face{font-family:FM;src:url(${FONT_MD}) format('truetype');font-weight:500}`;

export const CARD_CSS = `
.fcard{position:absolute;background:${CARD};border:1px solid rgba(255,255,255,0.07);
  border-radius:30px;box-shadow:0 34px 72px rgba(0,0,0,0.40);color:${TXT};
  padding:30px 34px;z-index:5}
.eb{font-family:FS;font-size:23px;letter-spacing:2px;text-transform:uppercase;color:${MUTE};
  margin-bottom:10px;white-space:nowrap}
.big{font-family:FX;font-size:78px;line-height:1;letter-spacing:-2px}
.sub{font-family:FM;font-size:26px;color:${MUTE};margin-top:10px;white-space:nowrap}
.rowb{display:flex;align-items:center;justify-content:space-between;gap:24px}
.name{font-family:FS;font-size:33px;display:flex;align-items:center;gap:14px;white-space:nowrap}
.kcal{font-family:FX;font-size:42px}
.chk{width:34px;height:34px;border-radius:50%;background:${VOLT};display:inline-flex;
  align-items:center;justify-content:center;flex:0 0 auto}
.chk svg{width:20px;height:20px}
.delta{font-family:FS;font-size:26px;padding:8px 18px;border-radius:999px;white-space:nowrap}
.bar{height:18px;border-radius:999px;background:rgba(255,255,255,0.10);margin-top:18px;overflow:hidden}
.barf{height:100%;border-radius:999px}
.mrow{display:flex;align-items:center;justify-content:space-between;font-family:FS;
  font-size:28px;margin-bottom:8px}
.mval{font-family:FM;color:${MUTE};font-size:24px}
.chip{background:${CARD};border:1px solid rgba(255,255,255,0.07);border-radius:22px;
  padding:18px 24px;text-align:center}
.chip .v{font-family:FX;font-size:44px;line-height:1}
.chip .l{font-family:FM;font-size:22px;color:${MUTE};margin-top:6px}
.flame{width:96px;height:96px;border-radius:50%;background:rgba(198,255,58,0.14);
  display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.pill{position:absolute;background:${CARD};border:1px solid rgba(255,255,255,0.07);
  color:${TXT};font-family:FS;font-size:34px;padding:20px 30px;border-radius:999px;
  display:inline-flex;align-items:center;gap:14px;white-space:nowrap;
  box-shadow:0 28px 60px rgba(0,0,0,0.40);z-index:6}
.dot{width:22px;height:22px;border-radius:50%;background:${VOLT};flex:0 0 auto}
.ai{position:absolute;width:140px;height:140px;border-radius:50%;background:${CARD};
  border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;
  box-shadow:0 28px 60px rgba(0,0,0,0.45);z-index:7}
.ai svg{width:66px;height:66px}`;

const CHECK = `<svg viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SPARK = `<svg viewBox="0 0 24 24" fill="${VOLT}"><path d="M12 0C12 6.6 6.6 12 0 12C6.6 12 12 17.4 12 24C12 17.4 17.4 12 24 12C17.4 12 12 6.6 12 0Z"/></svg>`;
const FLAME = `<svg viewBox="0 0 24 24" width="52" height="52" fill="${VOLT}"><path d="M12 2c1 3-2 4-2 7a2 2 0 104 0c0 2 3 3 3 6a5 5 0 11-10 0c0-4 4-5 5-13z"/></svg>`;

// ---- card builders (return absolutely-positioned HTML; `pos` = inline style) -
export const aiBadge = (pos) => `<div class="ai" style="${pos}">${SPARK}</div>`;

export const pill = (text, pos, dot = true) =>
  `<div class="pill" style="${pos}">${dot ? `<span class="dot"></span>` : ""}${text}</div>`;

export const foodRow = ({ name, sub, kcal }, pos) => `<div class="fcard" style="${pos}">
  <div class="rowb"><div class="name"><span class="chk">${CHECK}</span>${name}</div>
  <div class="kcal">${kcal}</div></div>
  <div class="sub">${sub}</div></div>`;

export const statCard = ({ eb, value, delta, deltaColor }, pos) => `<div class="fcard" style="${pos}">
  <div class="eb">${eb}</div>
  <div class="rowb"><div class="big">${value}</div>${
    delta ? `<div class="delta" style="background:${deltaColor === DOWN ? "rgba(255,90,90,0.16)" : "rgba(198,255,58,0.16)"};color:${deltaColor}">${delta}</div>` : ""
  }</div></div>`;

export const caloriesCard = ({ eb, value, sub, pct }, pos) => `<div class="fcard" style="${pos}">
  <div class="eb">${eb}</div>
  <div class="big" style="color:${VOLT}">${value}</div>
  <div class="bar"><div class="barf" style="width:${pct}%;background:${VOLT}"></div></div>
  <div class="sub">${sub}</div></div>`;

export const macroCard = ({ rows }, pos) => `<div class="fcard" style="${pos};min-width:420px">
  ${rows.map((r) => `<div style="margin-bottom:18px">
    <div class="mrow"><span style="color:${r.color}">${r.name}</span><span class="mval">${r.val}</span></div>
    <div class="bar" style="margin-top:0"><div class="barf" style="width:${r.pct}%;background:${r.color}"></div></div>
  </div>`).join("")}</div>`;

export const chipRow = ({ chips }, pos) => `<div style="${pos};display:flex;gap:16px;z-index:5">
  ${chips.map((c) => `<div class="chip"><div class="v" style="color:${c.color}">${c.val}</div><div class="l">${c.label}</div></div>`).join("")}</div>`;

export const streakCard = ({ value, label }, pos) => `<div class="fcard" style="${pos};text-align:center">
  <div class="flame">${FLAME}</div>
  <div class="big" style="color:${VOLT};font-size:96px">${value}</div>
  <div class="eb" style="margin:8px 0 0">${label}</div></div>`;

// Per-panel card layouts. Coordinates are tuned against a centered ~1060px phone
// inside the 1320-wide stage; cards bleed off the left/right edges.
export function panelCards(src, t) {
  switch (src) {
    case "06-camera":
      return (
        aiBadge("top:44px;left:36px") +
        foodRow({ name: t.chicken, sub: t.chickenSub, kcal: "297" }, "top:150px;right:24px;width:640px") +
        foodRow({ name: t.rice, sub: t.riceSub, kcal: "200" }, "top:340px;left:24px;width:560px")
      );
    case "05-result":
      return (
        pill(t.sure, "top:70px;left:36px") +
        caloriesCard({ eb: t.calories, value: "610", sub: t.perMeal, pct: 30 }, "top:250px;left:24px;width:470px") +
        chipRow({ chips: [
          { val: "63g", label: t.protein, color: MACRO.protein },
          { val: "66g", label: t.carbs, color: MACRO.carbs },
          { val: "20g", label: t.fat, color: MACRO.fat },
        ] }, "top:480px;right:24px")
      );
    case "01-home":
      return (
        caloriesCard({ eb: t.caloriesLeft, value: "1,259", sub: "1,440 / 2,699", pct: 53 }, "top:170px;left:24px;width:560px") +
        macroCard({ rows: [
          { name: t.protein, val: "147 / 270g", pct: 54, color: MACRO.protein },
          { name: t.carbs, val: "154 / 202g", pct: 76, color: MACRO.carbs },
          { name: t.fat, val: "36 / 90g", pct: 40, color: MACRO.fat },
        ] }, "top:450px;right:24px")
      );
    case "02-trends":
      return (
        statCard({ eb: t.avgProtein, value: "230g", delta: "-5.0%", deltaColor: DOWN }, "top:160px;right:24px;width:540px") +
        statCard({ eb: t.avgCalories, value: "2,406", delta: "-4.8%", deltaColor: DOWN }, "top:410px;left:24px;width:580px")
      );
    case "03-streak":
      return (
        streakCard({ value: "14", label: t.dayStreak }, "top:150px;left:36px;width:360px") +
        statCard({ eb: t.thisWeek, value: "5 / 7" }, "top:470px;right:36px;width:400px")
      );
    case "04-weight":
      return (
        statCard({ eb: t.currentWeight, value: "74.0 kg", delta: t.sinceStart, deltaColor: VOLT }, "top:170px;left:24px;width:560px") +
        statCard({ eb: t.toGo, value: "3.0 kg" }, "top:470px;right:36px;width:420px")
      );
    default:
      return "";
  }
}

// Card copy, EN + ES.
export const CARD_COPY = {
  en: {
    chicken: "Grilled chicken breast", chickenSub: "180g · 56g protein",
    rice: "Jasmine rice", riceSub: "150g · 4g protein",
    sure: "94% sure", calories: "Calories", perMeal: "this meal",
    caloriesLeft: "Calories left", protein: "Protein", carbs: "Carbs", fat: "Fat",
    avgProtein: "Avg protein / day", avgCalories: "Avg calories / day",
    dayStreak: "Day streak", thisWeek: "This week",
    currentWeight: "Current weight", sinceStart: "↓ 4.4 kg", toGo: "To go",
  },
  es: {
    chicken: "Pechuga a la plancha", chickenSub: "180g · 56g proteína",
    rice: "Arroz jazmín", riceSub: "150g · 4g proteína",
    sure: "94% de certeza", calories: "Calorías", perMeal: "esta comida",
    caloriesLeft: "Calorías restantes", protein: "Proteína", carbs: "Carbos", fat: "Grasa",
    avgProtein: "Proteína prom / día", avgCalories: "Calorías prom / día",
    dayStreak: "Racha de días", thisWeek: "Esta semana",
    currentWeight: "Peso actual", sinceStart: "↓ 4.4 kg", toGo: "Faltan",
  },
};

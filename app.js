import { FARE_PRESETS, RULE, halfFareApplies, dhakaTime, halfAmount, noteCombo, changeDue, formatTaka } from "./fare.js";

const STR = {
  bn: {
    title: "হাফ ভাড়া", langBtn: "English",
    applies: "এখন হাফ ভাড়া চলবে", notApplies: "এখন হাফ ভাড়ার সময় নয়",
    rule: "নিয়ম: সপ্তাহে সাত দিন, সকাল ৬টা থেকে রাত ১২টা, ইউনিফর্ম বা ছাত্র আইডি থাকলে মহানগর বাসে হাফ ভাড়া।",
    source: `নিয়মের তারিখ: ${RULE.sourceDate}। যাচাই করা হয়েছে: ${RULE.checkedDate}।`,
    fareHeading: "বাসে লেখা পুরো ভাড়ায় ট্যাপ করুন",
    handOver: (half) => `হাতে দিন: ${formatTaka(half)}`,
    combo: "নোট/কয়েন:",
    change: (note, due) => `${formatTaka(note)} দিলে ফেরত পাবেন ${formatTaka(due)}`,
    unverified: "খেয়াল করুন: Tk 10 ন্যূনতম ভাড়ার নিচে হাফ ভাড়া চলবে কি না, আর বেজোড় ভাড়ায় ৫০ পয়সা কীভাবে নেওয়া হয় — এই দুটি এখনো যাচাই হয়নি। উপরের অঙ্কটা ঠিক অর্ধেকের হিসাব।",
    showCard: "হেল্পারকে দেখান",
    safety: "হেল্পার না মানলে চলন্ত বাসে তর্ক করবেন না। ভাড়া দিয়ে বাসের নম্বর লিখে রাখুন, পরে অভিযোগ করুন।",
    card: "আসসালামু আলাইকুম। আমি একজন ছাত্র, ইউনিফর্ম / ছাত্র আইডি আছে। এখন হাফ ভাড়ার সময় (সকাল ৬টা–রাত ১২টা, সপ্তাহে সাত দিন)। অনুগ্রহ করে হাফ ভাড়া নিন।",
    cardAmount: (half) => `আমার ভাড়া: ${formatTaka(half)}`,
    cardNoFare: "আমার ভাড়া: পুরো ভাড়ার অর্ধেক",
  },
  en: {
    title: "Half Fare", langBtn: "বাংলা",
    applies: "Half fare applies right now", notApplies: "Half fare does not apply right now",
    rule: "Rule: seven days a week, 6:00 am to 12:00 am, on metropolitan city buses for students in uniform or with student ID.",
    source: `Rule date: ${RULE.sourceDate}. Checked: ${RULE.checkedDate}.`,
    fareHeading: "Tap the full fare shown in the bus",
    handOver: (half) => `Hand over: ${formatTaka(half)}`,
    combo: "Notes/coins:",
    change: (note, due) => `Pay with ${formatTaka(note)}, get ${formatTaka(due)} back`,
    unverified: "Note: whether half fare applies below the Tk 10 minimum fare, and how the 50 paisa on odd fares is taken in practice, are not verified yet. The amount above is the exact half.",
    showCard: "Show to the helper",
    safety: "If the helper refuses, do not argue on a moving bus. Pay, note the bus number, and report it later.",
    card: "আসসালামু আলাইকুম। আমি একজন ছাত্র, ইউনিফর্ম / ছাত্র আইডি আছে। এখন হাফ ভাড়ার সময় (সকাল ৬টা–রাত ১২টা, সপ্তাহে সাত দিন)। অনুগ্রহ করে হাফ ভাড়া নিন।",
    cardAmount: (half) => `আমার ভাড়া: ${formatTaka(half)}`,
    cardNoFare: "আমার ভাড়া: পুরো ভাড়ার অর্ধেক",
  },
};

let lang = "bn";
let selectedFare = null;
const $ = (id) => document.getElementById(id);

function render() {
  const s = STR[lang];
  document.documentElement.lang = lang;
  $("title").textContent = s.title;
  $("lang").textContent = s.langBtn;
  const { hour, minute } = dhakaTime();
  const applies = halfFareApplies(hour, minute);
  $("now-state").textContent = applies ? s.applies : s.notApplies;
  $("now").className = applies ? "yes" : "no";
  $("now-rule").textContent = s.rule;
  $("now-source").textContent = s.source;
  $("fare-heading").textContent = s.fareHeading;
  $("show-card").textContent = s.showCard;
  $("safety").textContent = s.safety;

  const presets = $("presets");
  presets.replaceChildren(...FARE_PRESETS.map((fare) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = formatTaka(fare);
    b.setAttribute("aria-pressed", String(fare === selectedFare));
    if (fare === selectedFare) b.className = "selected";
    b.addEventListener("click", () => { selectedFare = fare; render(); });
    return b;
  }));

  const result = $("result");
  if (selectedFare === null) { result.replaceChildren(); return; }
  const half = halfAmount(selectedFare);
  const lines = [
    s.handOver(half),
    `${s.combo} ${noteCombo(half).map((c) => `${formatTaka(c.denomination)} × ${c.count}`).join(" + ")}`,
  ];
  for (const note of [50, 100]) {
    const due = changeDue(note, half);
    if (due !== null && due > 0) lines.push(s.change(note, due));
  }
  lines.push(s.unverified);
  result.replaceChildren(...lines.map((line, i) => {
    const p = document.createElement("p");
    p.textContent = line;
    if (i === 0) p.className = "big";
    if (i === lines.length - 1) p.className = "small";
    return p;
  }));
}

$("lang").addEventListener("click", () => { lang = lang === "bn" ? "en" : "bn"; render(); });
$("show-card").addEventListener("click", () => {
  const s = STR[lang];
  $("card-text").textContent = s.card;
  $("card-amount").textContent = selectedFare === null ? s.cardNoFare : s.cardAmount(halfAmount(selectedFare));
  $("card").hidden = false;
});
$("close-card").addEventListener("click", () => { $("card").hidden = true; });

render();
setInterval(render, 30000); // keep the now-state honest across 06:00 / 00:00

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

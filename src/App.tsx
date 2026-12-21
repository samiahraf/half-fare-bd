/// <reference types="vite/client" />
import { useEffect, useRef, useState } from "react";
import {
  BusFront,
  BookOpen,
  Clock3,
  IdCard,
  Calculator,
  Minus,
  Plus,
  Ticket,
  ArrowRight,
  Wallet,
  ChevronDown,
  X,
  Banknote,
  ExternalLink,
  Languages,
  ScanLine,
  ShieldCheck,
  Route as RouteIcon,
  MapPin,
  Navigation,
  Loader2,
  WifiOff,
  CheckCircle2,
} from "lucide-react";
import {
  fetchRoutes,
  calcFare,
  FARE_RATE_PER_KM,
  MINIMUM_FARE,
  FARE_RATE_SOURCE,
  FARE_RATE_EFFECTIVE,
  type Route,
} from "./utils/routes";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
});
const source =
  "https://today.thefinancialexpress.com.bd/print/students-to-get-half-fare-in-city-bus-services-round-the-week-1727116544";
export default function App() {
  const [bn, setBn] = useState(
    () =>
      localStorage.lang === "bn" ||
      (!localStorage.lang && navigator.language.startsWith("bn")),
  );
  const [time, setTime] = useState(() => clock.format(new Date()));
  const [fare, setFare] = useState("40"),
    [paid, setPaid] = useState("50");
  const [panel, setPanel] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  // Route lookup state
  const [routes, setRoutes] = useState<Route[]>([]);
  const [routeStatus, setRouteStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [routeIdx, setRouteIdx] = useState(-1);
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(0);
  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    const id = setInterval(tick, 1000);
    window.addEventListener("focus", tick);
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = bn ? "bn" : "en";
    localStorage.lang = bn ? "bn" : "en";
  }, [bn]);
  // Fetch BRTA route data from GitHub on mount
  useEffect(() => {
    setRouteStatus("loading");
    fetchRoutes()
      .then((data) => {
        setRoutes(data.routes);
        setRouteStatus("ready");
      })
      .catch(() => setRouteStatus("error"));
  }, []);
  const t = (en: string, ba: string) => (bn ? ba : en);
  const digits = (s: string | number, b = bn) =>
    b ? String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) : String(s);
  const clean = (s: string) =>
    s
      .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
      .replace(/\D/g, "")
      .replace(/^0+/, "")
      .slice(0, 4);
  const money = (n: number, b = bn) =>
    "৳" + digits(n % 1 ? n.toFixed(2) : n, b);
  const hour = +time.slice(0, 2),
    active = hour >= 6;
  const now =
    digits((hour % 12 || 12) + time.slice(2)) + " " + (hour < 12 ? "AM" : "PM");
  const full = +fare,
    half = full / 2,
    amount = active ? half : full;
  // Derived values from route selection
  const selRoute = routeIdx >= 0 ? routes[routeIdx] : null;
  const routeDistance =
    selRoute && fromIdx < selRoute.stops.length && toIdx < selRoute.stops.length
      ? Math.abs(selRoute.stops[toIdx].distance - selRoute.stops[fromIdx].distance)
      : 0;
  const routeFare = routeDistance > 0 ? calcFare(routeDistance) : 0;
  const applyRouteFare = () => {
    if (routeFare > 0) setFare(String(routeFare));
  };
  const open = (name: string) => {
    setPanel(name);
    dialog.current?.showModal();
  };
  let rest = amount;
  const combo = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5].flatMap((d) => {
    const n = Math.floor(rest / d);
    rest -= n * d;
    return n ? [`${digits(n)} × ${money(d)}`] : [];
  });
  const warning = t(
    "Exact half shown. Confirm minimum fare and rounding with the conductor.",
    "সঠিক অর্ধেক দেখানো হয়েছে। সর্বনিম্ন ভাড়া ও খুচরার বিষয়ে কন্ডাক্টরের সঙ্গে কথা বলুন।",
  );
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand flex items-center">
            <span>
              <BusFront size={25} strokeWidth={2.4} />
            </span>
            Half Fare <b>BD</b>
          </div>
          <nav className="flex items-center">
            <button
              className="rules flex items-center gap-2"
              onClick={() => open("rules")}
            >
              <BookOpen size={18} />
              {t("Fare rules", "ভাড়ার নিয়ম")}
            </button>
            <button
              className="lang flex items-center gap-2"
              onClick={() => setBn(!bn)}
            >
              <Languages size={18} />
              {t("বাংলা", "English")}
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <img src="./bus.webp" alt="" />
          <div className="relative">
            <div className="status">
              <i className={active ? "" : "off"} />
              {t("Dhaka", "ঢাকা")}
              <span>•</span>
              {now}
            </div>
            <h1>
              {active
                ? t("Half fare is active", "হাফ ভাড়া চালু আছে")
                : t("Half fare is off", "হাফ ভাড়া এখন বন্ধ")}
            </h1>
            <p>
              <Clock3 />
              {t(
                "6:00 AM – 12:00 AM, every day",
                "প্রতিদিন সকাল ৬টা – রাত ১২টা",
              )}
            </p>
            <p>
              <IdCard />
              {t(
                "Carry your student ID or wear your uniform",
                "শিক্ষার্থী পরিচয়পত্র রাখুন অথবা ইউনিফর্ম পরুন",
              )}
            </p>
          </div>
        </section>
        <section className="box routes">
          <h2>
            <RouteIcon />
            {t("Look up real fares", "প্রকৃত ভাড়া খুঁজুন")}
          </h2>
          <p className="rate-info">
            <CheckCircle2 size={15} />
            {t(
              `Official rate: ৳${FARE_RATE_PER_KM}/km, min ৳${MINIMUM_FARE} · updated ${FARE_RATE_EFFECTIVE}`,
              `দাপ্তরিক হার: ৳${digits(FARE_RATE_PER_KM)}/কিমি, সর্বনিম্ন ৳${digits(MINIMUM_FARE)} · হালনাগাদ ${FARE_RATE_EFFECTIVE}`,
            )}
          </p>
          {routeStatus === "loading" && (
            <p className="route-status">
              <Loader2 className="spin" size={18} />
              {t("Loading routes...", "রুট লোড হচ্ছে...")}
            </p>
          )}
          {routeStatus === "error" && (
            <p className="route-status error">
              <WifiOff size={18} />
              {t("Could not load routes. Check your connection.", "রুট লোড করা যায়নি। ইন্টারনেট যোগাযোগ দেখুন।")}
            </p>
          )}
          {routeStatus === "ready" && (
            <>
              <div className="selects">
                <div className="select-group">
                  <label htmlFor="route-sel">
                    {t("Route", "রুট")}
                  </label>
                  <select
                    id="route-sel"
                    value={routeIdx}
                    onChange={(e) => {
                      const i = +e.target.value;
                      setRouteIdx(i);
                      if (i >= 0) {
                        setFromIdx(0);
                        setToIdx(routes[i].stops.length - 1);
                      }
                    }}
                  >
                    <option value={-1}>
                      {t("Select a route", "রুট নির্বাচন করুন")}
                    </option>
                    {routes.map((r, i) => (
                      <option key={i} value={i}>
                        {r.code[bn ? "bn" : "en"]} — {r.name[bn ? "bn" : "en"]}
                      </option>
                    ))}
                  </select>
                </div>
                {selRoute && (
                  <>
                    <div className="select-group">
                      <label htmlFor="from-sel">
                        <MapPin size={14} />
                        {t("From", "যেখান থেকে")}
                      </label>
                      <select
                        id="from-sel"
                        value={fromIdx}
                        onChange={(e) => setFromIdx(+e.target.value)}
                      >
                        {selRoute.stops.map((s, i) => (
                          <option key={i} value={i}>
                            {s.name[bn ? "bn" : "en"]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="select-group">
                      <label htmlFor="to-sel">
                        <Navigation size={14} />
                        {t("To", "যেখানে")}
                      </label>
                      <select
                        id="to-sel"
                        value={toIdx}
                        onChange={(e) => setToIdx(+e.target.value)}
                      >
                        {selRoute.stops.map((s, i) => (
                          <option key={i} value={i}>
                            {s.name[bn ? "bn" : "en"]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>
              {selRoute && routeDistance > 0 && (
                <div className="route-result">
                  <div className="route-stats">
                    <span>
                      {t("Distance", "দূরত্ব")}
                      <b>{digits(routeDistance.toFixed(1))} km</b>
                    </span>
                    <span>
                      {t("Full fare", "পুরো ভাড়া")}
                      <b>{money(routeFare)}</b>
                    </span>
                    <span className="student-fare">
                      {active
                        ? t("Student fare", "শিক্ষার্থী ভাড়া")
                        : t("After 6 AM", "সকাল ৬টার পর")}
                      <b>{money(active ? routeFare / 2 : routeFare)}</b>
                    </span>
                  </div>
                  <button
                    className="route-apply"
                    aria-pressed={full === routeFare}
                    onClick={applyRouteFare}
                  >
                    {full === routeFare
                      ? t("Applied to calculator ✓", "হিসাবে যুক্ত হয়েছে ✓")
                      : t("Use this fare", "এই ভাড়া ব্যবহার করুন")}
                    {full !== routeFare && <ArrowRight size={18} />}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
        <div className="cards">
          <section className="box calc">
            <h2>
              <Calculator />
              {t("Fare calculator", "ভাড়া হিসাব")}
            </h2>
            <label htmlFor="fare">{t("Full bus fare", "বাসের পুরো ভাড়া")}</label>
            <div className="entry">
              <button
                aria-label={t("Decrease fare", "ভাড়া কমান")}
                disabled={full <= 1}
                onClick={() => setFare(String(full - 1))}
              >
                <Minus />
              </button>
              <div
                className="field"
                onClick={() => document.getElementById("fare")?.focus()}
              >
                <span>৳</span>
                <input
                  id="fare"
                  inputMode="numeric"
                  value={digits(fare)}
                  placeholder="0"
                  onFocus={(e) => e.target.select()}
                  style={{ width: `${Math.max(1, fare.length)}ch` }}
                  onChange={(e) => setFare(clean(e.target.value))}
                />
              </div>
              <button
                aria-label={t("Increase fare", "ভাড়া বাড়ান")}
                disabled={full >= 9999}
                onClick={() => setFare(String(full + 1))}
              >
                <Plus />
              </button>
            </div>
            <p>{t("Quick select", "দ্রুত নির্বাচন")}</p>
            <div className="presets grid grid-cols-5">
              {[10, 15, 20, 25, 30, 35, 40, 50, 60, 80].map((n) => (
                <button
                  key={n}
                  aria-pressed={full === n}
                  onClick={() => setFare(String(n))}
                >
                  {money(n)}
                </button>
              ))}
            </div>
          </section>
          <section className="box ticket">
            <div className="flex items-center justify-between gap-2">
              <h2>
                <Ticket />
                {t("Your fare", "আপনার ভাড়া")}
              </h2>
              <span className="badge">
                {active ? t("50% OFF", "৫০% ছাড়") : t("Full fare", "পুরো ভাড়া")}
              </span>
            </div>
            <strong aria-live="polite">{full ? money(amount) : "—"}</strong>
            <div className="tear" />
            <div className="line">
              {t("Full fare", "পুরো ভাড়া")}
              <b>{money(full)}</b>
            </div>
            <div className="line savings">
              {t("You save", "সাশ্রয়")}
              <b>{money(full - amount)}</b>
            </div>
            <button
              className="cta"
              disabled={!full}
              onClick={() => open("card")}
            >
              <ScanLine size={21} />
              {t("Show fare card", "ভাড়া কার্ড দেখান")}
              <ArrowRight size={20} />
            </button>
          </section>
        </div>
        {full > 0 && active && (full % 2 !== 0 || half < 10) && (
          <p className="alert">{warning}</p>
        )}
        <details className="box change" open>
          <summary>
            <h2>
              <Wallet />
              {t("Change calculator", "ফেরত টাকার হিসাব")}
            </h2>
            <ChevronDown size={21} />
          </summary>
          <div className="payment">
            <div>
              <label htmlFor="cash">{t("Paying with", "দিচ্ছেন")}</label>
              <div className="flex gap-2 items-center">
                {[50, 100, 500].map((n) => (
                  <button
                    aria-pressed={+paid === n}
                    key={n}
                    onClick={() => setPaid("" + n)}
                  >
                    {money(n)}
                  </button>
                ))}
                <input
                  id="cash"
                  inputMode="numeric"
                  onFocus={(e) => e.target.select()}
                  placeholder={t("Other", "অন্য")}
                  value={digits(paid)}
                  onChange={(e) => setPaid(clean(e.target.value))}
                />
              </div>
            </div>
            <div aria-live="polite">
              {paid && +paid < amount
                ? t("Still owed", "আরও দিতে হবে")
                : t("Change back", "ফেরত পাবেন")}
              <b>{paid && full ? money(Math.abs(+paid - amount)) : "—"}</b>
            </div>
          </div>
          {full > 0 && (
            <p className="cash">
              <Banknote size={19} />
              {t("Exact payment", "ভাঙতি")} : {combo.join(" + ")}
            </p>
          )}
        </details>
        <footer>
          <ShieldCheck size={16} />
          {t(
            "For metropolitan city buses in Bangladesh only",
            "শুধু বাংলাদেশের মহানগরীর সিটি বাসের জন্য",
          )}
        </footer>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="heading"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            aria-label={t("Close", "বন্ধ করুন")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {panel === "rules" ? (
            <>
              <h2 id="heading">
                <BookOpen />
                {t("Fare rules", "ভাড়ার নিয়ম")}
              </h2>
              <p>
                {t(
                  "Students riding metropolitan city buses in Bangladesh qualify for 50% off every day from 6 AM until midnight. This does not cover intercity buses or Metro Rail.",
                  "বাংলাদেশের মহানগরীর সিটি বাসে প্রতিদিন সকাল ৬টা থেকে রাত ১২টা পর্যন্ত শিক্ষার্থীদের জন্য ৫০% ছাড়। আন্তঃনগর বাস বা মেট্রোরেলের জন্য নয়।",
                )}
              </p>
              <p>
                {t(
                  "Show a valid student ID or wear your school or college uniform.",
                  "বৈধ শিক্ষার্থী পরিচয়পত্র দেখান অথবা শিক্ষাপ্রতিষ্ঠানের ইউনিফর্ম পরুন।",
                )}
              </p>
              <p>{warning}</p>
              <p>
                {t(
                  "If refused, avoid arguing on a moving bus. Pay, note the bus number and report it later.",
                  "ভাড়া না নিলে চলন্ত বাসে তর্ক করবেন না। ভাড়া দিন, বাস নম্বর লিখে রাখুন এবং পরে অভিযোগ করুন।",
                )}
              </p>
              <p>
                {t(
                  `Current official fare rate: ৳${FARE_RATE_PER_KM}/km (minimum ৳${MINIMUM_FARE}) for non-AC diesel buses, effective ${FARE_RATE_EFFECTIVE}.`,
                  `বর্তমান দাপ্তরিক ভাড়া হার: ৳${digits(FARE_RATE_PER_KM)}/কিমি (সর্বনিম্ন ৳${digits(MINIMUM_FARE)}) নন-এসি ডিজেল বাসের জন্য, কার্যকর ${FARE_RATE_EFFECTIVE}।`,
                )}
              </p>
              <a href={source} target="_blank" rel="noreferrer">
                The Financial Express · 24 Sep 2024 <ExternalLink size={15} />
              </a>
              <a href={FARE_RATE_SOURCE} target="_blank" rel="noreferrer">
                {t("Fare rate source", "ভাড়া হারের উৎস")} <ExternalLink size={15} />
              </a>
            </>
          ) : (
            <div className="showcard" lang="bn">
              <h2 id="heading">
                <BusFront />
                শিক্ষার্থীর ভাড়া
              </h2>
              <p>
                {active
                  ? "আমি শিক্ষার্থী। আমার পরিচয়পত্র বা ইউনিফর্ম দেখে অনুগ্রহ করে হাফ ভাড়া নিন।"
                  : "এখন হাফ ভাড়ার সময় নয়। পুরো ভাড়া নিন।"}
              </p>
              <strong>{money(amount, true)}</strong>পুরো ভাড়া {money(full, true)}
              <p>
                সিটি বাসে প্রতিদিন সকাল ৬টা থেকে রাত ১২টা পর্যন্ত হাফ ভাড়া প্রযোজ্য।
              </p>
              <small>
                চলন্ত বাসে তর্ক করবেন না। প্রয়োজনে ভাড়া দিয়ে বাস নম্বর লিখে রাখুন এবং
                পরে অভিযোগ করুন।
              </small>
            </div>
          )}
        </article>
      </dialog>
    </>
  );
}

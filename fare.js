// Pure fare logic for half-fare-bd. No DOM, so node --test can import it.
//
// Rule shown in the app (Hwaryun T-HWARYUN-006, checked 20 Dec 2026):
// student half fare on metropolitan city buses, seven days a week,
// 6:00 am to 12:00 am, for students in uniform or with student ID.
// Source date is shown in the UI and README. Two points are NOT verified
// (half fare below the Tk 10 minimum, odd-taka rounding in practice),
// so this module only does exact half maths and never rounds silently.

export const RULE = {
  startHour: 6, // 06:00 inclusive
  endHour: 24, // 00:00 exclusive (midnight ends the day's window)
  sourceDate: "24 September 2024",
  checkedDate: "20 December 2026",
};

export const FARE_PRESETS = [10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100];

const DENOMINATIONS = [100, 50, 20, 10, 5, 2, 1, 0.5];

// hour/minute are Asia/Dhaka wall-clock values (0-23 / 0-59).
export function halfFareApplies(hour, minute = 0) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new RangeError("hour must be 0-23");
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new RangeError("minute must be 0-59");
  return hour >= RULE.startHour && hour < RULE.endHour;
}

// Dhaka wall-clock parts for a Date, whatever timezone the phone is set to.
export function dhakaTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return { hour: get("hour") % 24, minute: get("minute") };
}

export function halfAmount(fullFare) {
  if (!(fullFare > 0)) throw new RangeError("fare must be positive");
  return fullFare / 2;
}

// Exact notes/coins for an amount that is a multiple of 0.5 taka.
export function noteCombo(amount) {
  if (!(amount >= 0)) throw new RangeError("amount must not be negative");
  let rest = Math.round(amount * 2) / 2;
  if (Math.abs(rest - amount) > 1e-9) throw new RangeError("amount must be a multiple of 0.5");
  const combo = [];
  for (const d of DENOMINATIONS) {
    const count = Math.floor(rest / d + 1e-9);
    if (count > 0) { combo.push({ denomination: d, count }); rest = Math.round((rest - count * d) * 2) / 2; }
  }
  return combo;
}

export function changeDue(paidWith, amount) {
  if (paidWith < amount) return null;
  return Math.round((paidWith - amount) * 2) / 2;
}

export function formatTaka(amount) {
  return Number.isInteger(amount) ? `Tk ${amount}` : `Tk ${amount.toFixed(2)}`;
}

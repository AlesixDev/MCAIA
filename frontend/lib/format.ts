import { Animation } from "@/lib/api";

const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });

export function timeAgo(date: string) {
  const time = new Date(date).getTime();

  // Models renamed by older versions carry no readable date.
  if (Number.isNaN(time) || time <= 0) {
    return "–";
  }

  const seconds = (time - Date.now()) / 1000;

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relative.format(Math.trunc(seconds / size), unit);
    }
  }

  return "just now";
}

export function plural(count: number, word: string) {
  return `${count.toLocaleString("en")} ${word}${count === 1 ? "" : "s"}`;
}

export function countKeyframes(animation: Animation) {
  return Object.values(animation.bones).reduce(
    (total, track) =>
      total +
      (track.rotation?.length ?? 0) +
      (track.position?.length ?? 0) +
      (track.scale?.length ?? 0),
    0,
  );
}

const list = new Intl.ListFormat("en");
const NAMED_BONES = 3;

export function describe(animation: Animation) {
  const bones = Object.keys(animation.bones).map((name) => name.replaceAll("_", " "));
  const moved = bones.length <= NAMED_BONES ? list.format(bones) : `${bones.length} bones`;
  const ending = {
    loop: "and loops",
    once: "and plays once",
    hold_on_last_frame: "and holds the last pose",
  }[animation.loop];

  return `Done. It moves ${moved} for ${plural(Number(animation.length.toFixed(2)), "second")} ${ending}.`;
}

export const loopLabels = { loop: "Loops", once: "Plays once", hold_on_last_frame: "Holds the end" };

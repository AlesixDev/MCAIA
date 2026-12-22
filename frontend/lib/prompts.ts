export const promptIdeas = [
  { id: "idle", label: "Idle with soft breathing" },
  { id: "walk", label: "Walk cycle with heavy steps" },
  { id: "attack", label: "Punch forward with the right arm" },
  { id: "wave", label: "Wave with the right arm" },
  { id: "dance", label: "Dance like nobody is watching" },
];

const filler = new Set(
  "a an the and or with to of in on it its make let then very slowly quickly now please do can you me try some more i want like ahora por favor puedes quiero un una el la los las con que haz hazlo".split(" "),
);

// Names an animation after its prompt without replacing one that already exists.
export function nameFrom(prompt: string, taken: string[]) {
  const words = prompt
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  const base = words?.find((word) => !filler.has(word)) ?? "animation";

  if (!taken.includes(base)) {
    return base;
  }

  let count = 2;

  while (taken.includes(`${base}_${count}`)) {
    count += 1;
  }

  return `${base}_${count}`;
}

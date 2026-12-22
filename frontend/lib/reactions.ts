import { Animation, Rig, Vec3 } from "@/lib/api";

const THINKING_SECONDS = 2.4;

// Tilts to one side, then the other, as if pondering.
const tilt: Vec3[] = [
  [0, 0, 0],
  [-8, 14, 9],
  [-8, 14, 9],
  [-4, -12, -7],
  [-4, -12, -7],
  [0, 0, 0],
];

// What a creature does while its next animation is being written.
export function thinking(rig: Rig): Animation {
  const names = Object.keys(rig.bones);
  const bone = names.find((name) => /head|cabeza/i.test(name)) ?? rig.roots[0];

  return {
    name: "thinking",
    length: THINKING_SECONDS,
    loop: "loop",
    bones: {
      [bone]: {
        rotation: tilt.map((value, index) => ({
          time: (THINKING_SECONDS * index) / (tilt.length - 1),
          value,
          interpolation: "catmullrom",
        })),
      },
    },
  };
}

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

export type Mood = "calm" | "reading" | "hiding" | "refusing" | "thinking";

function pose(name: string, length: number, bones: Record<string, Vec3[]>): Animation {
  return {
    name,
    length,
    loop: "loop",
    bones: Object.fromEntries(
      Object.entries(bones).map(([bone, values]) => [
        bone,
        {
          rotation: values.map((value, index) => ({
            time: (length * index) / (values.length - 1),
            value,
            interpolation: "catmullrom",
          })),
        },
      ]),
    ),
  };
}

// How an example creature follows someone signing in.
export const moods: Record<Exclude<Mood, "thinking">, Animation> = {
  calm: pose("calm", 4, {
    head: [[0, 0, 0], [-2, 12, 2], [0, 0, 0], [-2, -12, -2], [0, 0, 0]],
    right_arm: [[0, 0, 3], [0, 0, 6], [0, 0, 3], [0, 0, 6], [0, 0, 3]],
    left_arm: [[0, 0, -3], [0, 0, -6], [0, 0, -3], [0, 0, -6], [0, 0, -3]],
  }),
  reading: pose("reading", 2.4, {
    head: [[24, 8, 0], [26, 0, 0], [24, -8, 0], [26, 0, 0], [24, 8, 0]],
    right_arm: [[0, 0, 3], [0, 0, 5], [0, 0, 3]],
    left_arm: [[0, 0, -3], [0, 0, -5], [0, 0, -3]],
  }),
  hiding: pose("hiding", 2, {
    head: [[6, 0, 0], [8, 0, 1], [6, 0, 0]],
    right_arm: [[-122, -34, 0], [-124, -34, 0], [-122, -34, 0]],
    left_arm: [[-122, 34, 0], [-124, 34, 0], [-122, 34, 0]],
  }),
  refusing: pose("refusing", 0.9, {
    head: [[4, 0, 0], [4, 26, 0], [4, -26, 0], [4, 26, 0], [4, 0, 0]],
    right_arm: [[0, 0, 10], [0, 0, 14], [0, 0, 10]],
    left_arm: [[0, 0, -10], [0, 0, -14], [0, 0, -10]],
  }),
};

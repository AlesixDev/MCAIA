import { Animation, Interpolation, Keyframe, LoopMode, Track, Vec3 } from "@/lib/api";

export type Example = { id: string; name: string };

export const examples: Example[] = [
  { id: "moss-golem", name: "Moss Golem" },
  { id: "ember-imp", name: "Ember Imp" },
  { id: "frost-guard", name: "Frost Guard" },
];

function frames(
  length: number,
  values: Vec3[],
  interpolation: Interpolation = "catmullrom",
): Keyframe[] {
  return values.map((value, index) => ({
    time: Number(((length * index) / (values.length - 1)).toFixed(3)),
    value,
    interpolation,
  }));
}

// Keyframes at chosen times, for motion that speeds up and slows down.
function keys(values: Array<[number, Vec3]>): Keyframe[] {
  return values.map(([time, value]) => ({ time, value, interpolation: "catmullrom" }));
}

function build(
  name: string,
  length: number,
  loop: LoopMode,
  description: string,
  bones: Record<string, Track>,
): Animation {
  return { name, length, loop, description, bones };
}

// Hand-written for the example rigs, so the app can be explored without the AI engine.
export const exampleAnimations: Animation[] = [
  build("idle", 3, "loop", "Idle with soft breathing", {
    body: {
      position: frames(3, [[0, 0, 0], [0, 0.45, 0], [0, 0, 0], [0, 0.45, 0], [0, 0, 0]]),
      rotation: frames(3, [[0, 0, -0.8], [0.6, 0, 0], [0, 0, 0.8], [0.6, 0, 0], [0, 0, -0.8]]),
    },
    head: {
      rotation: keys([
        [0, [1, 0, 0]],
        [0.6, [-1, 15, 2]],
        [1.2, [0, 16, 2]],
        [1.7, [3, -3, 0]],
        [2.1, [-1, -13, -2]],
        [2.6, [0, -12, -2]],
        [3, [1, 0, 0]],
      ]),
    },
    right_arm: {
      rotation: frames(3, [[2, 0, 3], [-2, 0, 6], [2, 0, 3], [-2, 0, 6], [2, 0, 3]]),
    },
    left_arm: {
      rotation: frames(3, [[-2, 0, -3], [2, 0, -6], [-2, 0, -3], [2, 0, -6], [-2, 0, -3]]),
    },
  }),
  build("walk", 1.1, "loop", "Walk cycle, heavy steps", {
    body: {
      position: frames(1.1, [
        [0, 0, 0],
        [0, 1.1, 0],
        [0, 0, 0],
        [0, 1.1, 0],
        [0, 0, 0],
      ]),
      rotation: frames(1.1, [[4, 5, 0], [3, 0, 2], [4, -5, 0], [3, 0, -2], [4, 5, 0]]),
    },
    head: {
      rotation: frames(1.1, [[-3, -5, 0], [-1, 0, -2], [-3, 5, 0], [-1, 0, 2], [-3, -5, 0]]),
    },
    right_leg: {
      rotation: frames(1.1, [[-32, 0, 0], [2, 0, 0], [30, 0, 0], [-6, 0, 0], [-32, 0, 0]]),
    },
    left_leg: {
      rotation: frames(1.1, [[30, 0, 0], [-6, 0, 0], [-32, 0, 0], [2, 0, 0], [30, 0, 0]]),
    },
    right_arm: {
      rotation: frames(1.1, [[24, 0, 4], [6, 0, 6], [-28, 0, 4], [-6, 0, 6], [24, 0, 4]]),
    },
    left_arm: {
      rotation: frames(1.1, [[-28, 0, -4], [-6, 0, -6], [24, 0, -4], [6, 0, -6], [-28, 0, -4]]),
    },
  }),
  build("attack", 0.9, "once", "Forward punch with the right arm", {
    body: {
      position: keys([
        [0, [0, 0, 0]],
        [0.28, [0, -0.4, 1]],
        [0.4, [0, 0, -2.4]],
        [0.54, [0, 0, -2]],
        [0.9, [0, 0, 0]],
      ]),
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [-5, 20, 0]],
        [0.4, [10, -24, 0]],
        [0.54, [8, -20, 0]],
        [0.9, [0, 0, 0]],
      ]),
    },
    head: {
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [4, -18, 0]],
        [0.4, [-6, 21, 0]],
        [0.54, [-5, 17, 0]],
        [0.9, [0, 0, 0]],
      ]),
    },
    right_arm: {
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [48, 0, 12]],
        [0.4, [-104, 0, 0]],
        [0.54, [-94, 0, 0]],
        [0.9, [0, 0, 0]],
      ]),
    },
    left_arm: {
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [-38, 0, -6]],
        [0.4, [34, 0, -12]],
        [0.54, [28, 0, -10]],
        [0.9, [0, 0, 0]],
      ]),
    },
    right_leg: {
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [8, 0, 0]],
        [0.4, [24, 0, 0]],
        [0.54, [22, 0, 0]],
        [0.9, [0, 0, 0]],
      ]),
    },
    left_leg: {
      rotation: keys([
        [0, [0, 0, 0]],
        [0.28, [-6, 0, 0]],
        [0.4, [-26, 0, 0]],
        [0.54, [-22, 0, 0]],
        [0.9, [0, 0, 0]],
      ]),
    },
  }),
];

export const exampleNames = exampleAnimations.map((animation) => animation.name);

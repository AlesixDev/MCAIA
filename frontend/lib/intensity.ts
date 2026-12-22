import { Animation } from "@/lib/api";
import { sample } from "@/lib/sample";

const POSITION_WEIGHT = 6;
const FLOOR = 0.14;

// How much the creature moves in each slice of the animation, from 0 to 1.
export function intensity(animation: Animation, slices: number) {
  const step = animation.length / slices;

  const amounts = Array.from({ length: slices }, (_, slice) => {
    const from = slice * step;
    const to = from + step;

    return Object.values(animation.bones).reduce((total, track) => {
      const turned = [sample(track.rotation, from, 0), sample(track.rotation, to, 0)];
      const moved = [sample(track.position, from, 0), sample(track.position, to, 0)];

      return [0, 1, 2].reduce(
        (sum, axis) =>
          sum +
          Math.abs(turned[1][axis] - turned[0][axis]) +
          Math.abs(moved[1][axis] - moved[0][axis]) * POSITION_WEIGHT,
        total,
      );
    }, 0);
  });
  const peak = Math.max(...amounts, 0.001);

  return amounts.map((amount) => FLOOR + (1 - FLOOR) * (amount / peak));
}

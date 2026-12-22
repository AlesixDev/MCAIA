import { Animation, Cube, Rig, Track, Vec3 } from "@/lib/api";
import { sample } from "@/lib/sample";

export type View = "front" | "angle" | "side";

type Texture = { image: HTMLImageElement; shaded: HTMLCanvasElement };

export type Sprite = { rig: Rig; textures: Array<Texture | null> };

export type Bounds = { left: number; top: number; right: number; bottom: number };

// Column-major 3x4 matrix: three axes and a translation.
type Matrix = number[];
type Point = [number, number];
type Side = "north" | "south" | "east" | "west" | "up" | "down";
type Face = { corners: Point[]; depth: number; cube: Cube; side: Side };

const DEGREE = Math.PI / 180;
const SHADE = 0.22;
// Degrees of swing, added over all bones, that no longer read from the front.
const WIDE_SWING = 40;
export const turns: Record<View, number> = { front: 0, angle: 35 * DEGREE, side: 90 * DEGREE };
const BOUND_SAMPLES = 12;
const IDENTITY: Matrix = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

const shade: Record<Side, number> = {
  north: 0,
  south: 0,
  east: 0.06,
  west: 0.06,
  up: 0,
  down: 0.22,
};

// Corner of the box per side: top left, top right, bottom left, bottom right, seen from outside.
const outlines: Record<Side, Vec3[]> = {
  north: [[1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]],
  south: [[0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1]],
  east: [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0]],
  west: [[0, 1, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1]],
  up: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]],
  down: [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0]],
};

const sides = Object.keys(outlines) as Side[];

function multiply(a: Matrix, b: Matrix): Matrix {
  const out: Matrix = [];

  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 3; row += 1) {
      out.push(
        a[row] * b[column * 3] +
          a[row + 3] * b[column * 3 + 1] +
          a[row + 6] * b[column * 3 + 2] +
          (column === 3 ? a[row + 9] : 0),
      );
    }
  }

  return out;
}

function apply(matrix: Matrix, [x, y, z]: Vec3): Vec3 {
  return [0, 1, 2].map(
    (row) => matrix[row] * x + matrix[row + 3] * y + matrix[row + 6] * z + matrix[row + 9],
  ) as Vec3;
}

function compose(position: Vec3, rotation: Vec3, scale: Vec3): Matrix {
  const [a, b, c] = rotation.map((value) => value * DEGREE);
  const [sx, cx] = [Math.sin(a), Math.cos(a)];
  const [sy, cy] = [Math.sin(b), Math.cos(b)];
  const [sz, cz] = [Math.sin(c), Math.cos(c)];

  return [
    cz * cy * scale[0],
    sz * cy * scale[0],
    -sy * scale[0],
    (cz * sy * sx - sz * cx) * scale[1],
    (sz * sy * sx + cz * cx) * scale[1],
    cy * sx * scale[1],
    (cz * sy * cx + sz * sx) * scale[2],
    (sz * sy * cx - cz * sx) * scale[2],
    cy * cx * scale[2],
    ...position,
  ];
}

function subtract(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function project([x, y, z]: Vec3, turn: number) {
  const sin = Math.sin(turn);
  const cos = Math.cos(turn);

  return { x: z * sin - x * cos, y: -y, depth: x * sin + z * cos };
}

export type Moment = { animation: Animation | null; time: number };

// What to draw: a moment of an animation, or a mix on its way from another one.
export type Shot = Moment & { turn: number; bounds: Bounds; from?: Moment; weight: number };

function mix(from: number, to: number, weight: number) {
  return from + (to - from) * weight;
}

export function mixBounds(from: Bounds, to: Bounds, weight: number): Bounds {
  return {
    left: mix(from.left, to.left, weight),
    top: mix(from.top, to.top, weight),
    right: mix(from.right, to.right, weight),
    bottom: mix(from.bottom, to.bottom, weight),
  };
}

function value(shot: Omit<Shot, "bounds">, bone: string, channel: keyof Track, rest: number): Vec3 {
  const now = sample(shot.animation?.bones[bone]?.[channel], shot.time, rest);

  if (!shot.from || shot.weight >= 1) {
    return now;
  }

  const before = sample(shot.from.animation?.bones[bone]?.[channel], shot.from.time, rest);

  return now.map((item, axis) => mix(before[axis], item, shot.weight)) as Vec3;
}

function collect(rig: Rig, shot: Omit<Shot, "bounds">) {
  const faces: Face[] = [];

  function walk(name: string, parent: Matrix, parentOrigin: Vec3) {
    const bone = rig.bones[name];

    if (!bone) {
      return;
    }

    const turn = value(shot, name, "rotation", 0);
    const move = value(shot, name, "position", 0);
    const scale = value(shot, name, "scale", 1);
    const rest = subtract(bone.origin, parentOrigin);

    const matrix = multiply(
      parent,
      compose(
        [rest[0] - move[0], rest[1] + move[1], rest[2] + move[2]],
        [bone.rotation[0] - turn[0], bone.rotation[1] - turn[1], bone.rotation[2] + turn[2]],
        scale,
      ),
    );

    for (const cube of bone.cubes ?? []) {
      const inflate = cube.inflate ?? 0;
      const from = subtract(cube.from, cube.origin).map((value) => value - inflate);
      const to = subtract(cube.to, cube.origin).map((value) => value + inflate);
      const placed = multiply(
        matrix,
        compose(subtract(cube.origin, bone.origin), cube.rotation, [1, 1, 1]),
      );

      for (const side of sides) {
        const points = outlines[side].map((corner) =>
          project(
            apply(placed, corner.map((end, axis) => (end ? to[axis] : from[axis])) as Vec3),
            shot.turn,
          ),
        );
        const [a, b, c] = points;
        const facing = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

        if (facing <= 0.001) {
          continue;
        }

        faces.push({
          corners: points.map((point) => [point.x, point.y]),
          depth: points.reduce((total, point) => total + point.depth, 0) / points.length,
          cube,
          side,
        });
      }
    }

    for (const child of bone.children ?? []) {
      walk(child, matrix, bone.origin);
    }
  }

  for (const root of rig.roots) {
    walk(root, IDENTITY, [0, 0, 0]);
  }

  return faces.sort((a, b) => b.depth - a.depth);
}

function darken(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  if (context) {
    context.drawImage(image, 0, 0);
    context.globalCompositeOperation = "source-atop";
    context.fillStyle = `rgb(0 0 0 / ${SHADE})`;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  return canvas;
}

function loadImage(source: string) {
  return new Promise<Texture | null>((resolve) => {
    const image = new Image();

    image.onload = () => resolve({ image, shaded: darken(image) });
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

const sprites = new WeakMap<Rig, Promise<Sprite>>();

export function loadSprite(rig: Rig) {
  const cached = sprites.get(rig);

  if (cached) {
    return cached;
  }

  const sprite = Promise.all(
    (rig.textures ?? [])
      .filter((texture) => texture.source.startsWith("data:"))
      .map((texture) => loadImage(texture.source)),
  ).then((textures) => ({ rig, textures }));

  sprites.set(rig, sprite);

  return sprite;
}

// The space the whole motion needs, so the creature never jumps or gets cut.
export function measure(rig: Rig, animation: Animation | null, view: View): Bounds {
  const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  const steps = animation ? BOUND_SAMPLES : 0;

  for (let step = 0; step <= steps; step += 1) {
    const time = steps ? ((animation?.length ?? 0) * step) / steps : 0;

    for (const [x, y] of collect(rig, { animation, time, turn: turns[view], weight: 1 }).flatMap(
      (face) => face.corners,
    )) {
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = Math.max(bounds.bottom, y);
    }
  }

  return Number.isFinite(bounds.left) ? bounds : { left: -8, right: 8, top: -16, bottom: 0 };
}

// Swings back and forth need some angle to be seen, everything else from the front.
export function bestView(animation: Animation): View {
  const reach = [0, 0, 0];

  for (const track of Object.values(animation.bones)) {
    for (const axis of [0, 1, 2]) {
      const values = (track.rotation ?? []).map((frame) => frame.value[axis]);

      if (values.length > 0) {
        reach[axis] += Math.max(...values) - Math.min(...values);
      }
    }
  }

  return reach[0] > Math.max(reach[2], WIDE_SWING) ? "angle" : "front";
}

export function paint(
  context: CanvasRenderingContext2D,
  { rig, textures }: Sprite,
  shot: Shot,
) {
  const { bounds, turn } = shot;
  const { width, height } = context.canvas;
  const scale = Math.min(
    width / Math.max(bounds.right - bounds.left, 1),
    height / Math.max(bounds.bottom - bounds.top, 1),
  );
  const offsetX = (width - (bounds.left + bounds.right) * scale) / 2;
  const offsetY = height - bounds.bottom * scale;
  const [textureWidth, textureHeight] = rig.resolution ?? [16, 16];

  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.imageSmoothingEnabled = false;

  for (const { corners, cube, side } of collect(rig, shot)) {
    const face = cube.faces?.[side];
    const texture = face ? textures[face.texture] : null;
    const image = texture?.image;
    const shaded = turn > 0.05 && turn < 1.5 && (side === "east" || side === "west");
    let [a, b, c, d] = corners;

    if (face) {
      const turns = Math.round((face.rotation ?? 0) / 90) % 4;

      for (let turn = 0; turn < turns; turn += 1) {
        [a, b, c, d] = [b, d, a, c];
      }

      if (face.uv[2] < face.uv[0]) {
        [a, b, c, d] = [b, a, d, c];
      }

      if (face.uv[3] < face.uv[1]) {
        [a, b, c, d] = [c, d, a, b];
      }
    }

    context.setTransform(
      (b[0] - a[0]) * scale,
      (b[1] - a[1]) * scale,
      (c[0] - a[0]) * scale,
      (c[1] - a[1]) * scale,
      a[0] * scale + offsetX,
      a[1] * scale + offsetY,
    );

    if (face && image) {
      const sx = image.naturalWidth / textureWidth;
      const sy = image.naturalHeight / textureHeight;

      context.drawImage(
        shaded && texture ? texture.shaded : image,
        Math.min(face.uv[0], face.uv[2]) * sx,
        Math.min(face.uv[1], face.uv[3]) * sy,
        Math.max(Math.abs(face.uv[2] - face.uv[0]) * sx, 0.01),
        Math.max(Math.abs(face.uv[3] - face.uv[1]) * sy, 0.01),
        0,
        0,
        1,
        1,
      );
    } else {
      context.fillStyle = `hsl(0 0% ${52 + (cube.name.length % 4) * 6}%)`;
      context.fillRect(0, 0, 1, 1);
    }

    if (shade[side] > 0 && !image) {
      context.fillStyle = `rgb(0 0 0 / ${shade[side]})`;
      context.fillRect(0, 0, 1, 1);
    }
  }

  context.setTransform(1, 0, 0, 1, 0, 0);
}

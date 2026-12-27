import * as THREE from "three";
import type { StickerName } from "../stickers";
import type { TourState } from "../tour-state";
import {
  canvasTexture,
  DISPLAY_FONT,
  drawSticker,
  HAND_FONT,
  type Draw,
  type StickerImages,
} from "./textures";

const PX_PER_UNIT = 170;
const WIDTH = 4.7;
const HEIGHT = 2.5;
const DEPTH = 3.5;
const BOARD = 0.05;
/** Radians from lying shut, up and over the edge, to hanging down outside the box. */
const LONG_FLAP_SWING = 3.93;
const SHORT_FLAP_SWING = 4.03;
const CARDBOARD = "#d99a56";
const CARDBOARD_INSIDE = "#c98842";
const BARCODE_GAPS = [5, 9, 4, 12, 6];
const BARCODE_BARS = [3, 5, 2, 6];

function cardboard(width: number, height: number, print?: Draw, base = CARDBOARD) {
  return canvasTexture(width * PX_PER_UNIT, height * PX_PER_UNIT, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 170; i++) {
      const fibre = Math.random() < 0.5 ? "90,50,15" : "255,225,180";
      ctx.fillStyle = `rgba(${fibre},${Math.random() * 0.13})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 7, 1);
    }
    ctx.fillStyle = "rgba(120,70,25,.05)";
    for (let x = 0; x < w; x += 7) ctx.fillRect(x, 0, 2, h);
    print?.(ctx, w, h);
  });
}

function printShippingLabel(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = "rgba(70,35,5,.4)";
  ctx.shadowBlur = 9;
  ctx.fillStyle = "#fff";
  ctx.fillRect(-165, -122, 330, 244);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1a2570";
  ctx.font = `700 21px ${HAND_FONT}`;
  ctx.fillText("Shipped by", -143, -84);
  ctx.fillText("Frontend developer", -143, 0);
  ctx.fillText("Ho Chi Minh City", -143, 29);
  for (let x = 0, i = 0; x < 280; x += BARCODE_GAPS[i++ % 5]) {
    ctx.fillRect(-143 + x, 52, BARCODE_BARS[i % 4], 50);
  }
  ctx.font = `46px ${DISPLAY_FONT}`;
  ctx.fillStyle = "#2b46ff";
  ctx.fillText("Quang Vinh", -145, -36);
}

function printWarning(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ffd83d";
  ctx.fillRect(-116, -37, 232, 74);
  ctx.fillStyle = "#1a2570";
  ctx.font = `30px ${DISPLAY_FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Handle exceptions", 0, -5);
  ctx.fillText("with care", 0, 26);
}

function placed(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  draw(ctx);
  ctx.restore();
}

/** The shipping box. Each flap runs from 0 (taped shut) to 1 (folded out). */
export function createCarton(images: StickerImages) {
  const group = new THREE.Group();
  const printed = (map: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
  const inside = printed(cardboard(2, 1, undefined, CARDBOARD_INSIDE));
  const stick = (
    ctx: CanvasRenderingContext2D,
    name: StickerName,
    x: number,
    y: number,
    width: number,
    rotation: number,
  ) => drawSticker(ctx, images[name], x, y, width, rotation, "rgba(70,35,5,.4)");

  const addWall = (
    width: number,
    map: THREE.Texture,
    x: number,
    z: number,
    rotationY: number,
  ) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(width, HEIGHT, BOARD), [
      inside,
      inside,
      inside,
      inside,
      printed(map),
      inside,
    ]);
    wall.position.set(x, HEIGHT / 2, z);
    wall.rotation.y = rotationY;
    wall.castShadow = wall.receiveShadow = true;
    group.add(wall);
  };

  const front = cardboard(WIDTH, HEIGHT, (ctx, w, h) => {
    placed(ctx, w * 0.27, h * 0.5, -0.05, printShippingLabel);
    stick(ctx, "brace", w * 0.61, h * 0.33, 128, 0.14);
    stick(ctx, "react", w * 0.86, h * 0.28, 118, -0.16);
    stick(ctx, "bug", w * 0.88, h * 0.72, 112, 0.24);
    placed(ctx, w * 0.67, h * 0.78, -0.04, printWarning);
  });
  const side = cardboard(DEPTH, HEIGHT, (ctx, w, h) => {
    ctx.fillStyle = "rgba(92,48,12,.82)";
    ctx.font = `76px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("This side up", w / 2, h * 0.86);
    for (const at of [0.36, 0.64]) {
      const x = w * at;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.14);
      ctx.lineTo(x + 52, h * 0.36);
      ctx.lineTo(x + 19, h * 0.36);
      ctx.lineTo(x + 19, h * 0.6);
      ctx.lineTo(x - 19, h * 0.6);
      ctx.lineTo(x - 19, h * 0.36);
      ctx.lineTo(x - 52, h * 0.36);
      ctx.fill();
    }
    stick(ctx, "typescript", w * 0.12, h * 0.2, 92, -0.2);
    stick(ctx, "claude", w * 0.89, h * 0.5, 96, 0.2);
  });
  addWall(WIDTH, front, 0, DEPTH / 2, 0);
  addWall(DEPTH, side, WIDTH / 2, 0, Math.PI / 2);
  addWall(DEPTH, side, -WIDTH / 2, 0, -Math.PI / 2);
  addWall(WIDTH, cardboard(WIDTH, HEIGHT), 0, -DEPTH / 2, Math.PI);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(WIDTH, BOARD, DEPTH), inside);
  bottom.position.y = BOARD / 2;
  bottom.receiveShadow = true;
  group.add(bottom);

  /** Returns the hinge; rotating it around x folds the flap. */
  const addFlap = (
    width: number,
    depth: number,
    map: THREE.Texture,
    x: number,
    y: number,
    z: number,
    rotationY: number,
  ) => {
    const geometry = new THREE.BoxGeometry(width, BOARD, depth);
    geometry.translate(0, 0, -depth / 2);
    const flap = new THREE.Mesh(geometry, [
      inside,
      inside,
      printed(map),
      inside,
      inside,
      inside,
    ]);
    flap.castShadow = flap.receiveShadow = true;
    const hinge = new THREE.Group();
    hinge.add(flap);
    const mount = new THREE.Group();
    mount.position.set(x, y, z);
    mount.rotation.y = rotationY;
    mount.add(hinge);
    group.add(mount);
    return hinge;
  };

  const frontFlap = addFlap(
    WIDTH,
    DEPTH / 2,
    cardboard(WIDTH, DEPTH / 2, (ctx, w, h) => {
      stick(ctx, "nextjs", w * 0.14, h * 0.6, 130, -0.2);
      stick(ctx, "tag", w * 0.45, h * 0.68, 140, 0.12);
      stick(ctx, "vue", w * 0.8, h * 0.62, 126, 0.2);
    }),
    0,
    HEIGHT + BOARD,
    DEPTH / 2,
    0,
  );
  const backFlap = addFlap(
    WIDTH,
    DEPTH / 2,
    cardboard(WIDTH, DEPTH / 2, (ctx, w, h) => {
      stick(ctx, "semicolon", w * 0.84, h * 0.62, 84, Math.PI + 0.3);
      stick(ctx, "enterKey", w * 0.5, h * 0.62, 130, Math.PI - 0.1);
      stick(ctx, "nestjs", w * 0.17, h * 0.62, 120, Math.PI + 0.1);
    }),
    0,
    HEIGHT + BOARD,
    -DEPTH / 2,
    Math.PI,
  );
  const shortFlap = cardboard(DEPTH, 1.6);
  const rightFlap = addFlap(DEPTH - 0.1, WIDTH * 0.36, shortFlap, WIDTH / 2, HEIGHT, 0, Math.PI / 2);
  const leftFlap = addFlap(DEPTH - 0.1, WIDTH * 0.36, shortFlap, -WIDTH / 2, HEIGHT, 0, -Math.PI / 2);

  // Each long flap carries half of the packing tape, so the print splits when the box opens.
  // The seam is the top edge of both strips; the back flap is mounted the other way round.
  for (const [hinge, isTurned] of [
    [frontFlap, false],
    [backFlap, true],
  ] as const) {
    const print = canvasTexture(WIDTH * PX_PER_UNIT, 0.36 * PX_PER_UNIT, (ctx, w, h) => {
      ctx.fillStyle = "#ef4e2b";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1c0b06";
      ctx.font = `52px ${DISPLAY_FONT}`;
      ctx.textBaseline = "middle";
      if (isTurned) {
        ctx.translate(w, 0);
        ctx.rotate(Math.PI);
      }
      ctx.fillText("git push   git push   git push   git push", 6, 0);
    });
    const tape = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDTH, 0.3),
      new THREE.MeshStandardMaterial({ map: print, roughness: 0.4 }),
    );
    tape.rotation.x = -Math.PI / 2;
    tape.position.set(0, BOARD / 2 + 0.006, -DEPTH / 2 + 0.15);
    hinge.add(tape);
  }

  const setFlaps = ({ front: f, back, right, left }: TourState["flaps"]) => {
    frontFlap.rotation.x = f * LONG_FLAP_SWING;
    backFlap.rotation.x = back * LONG_FLAP_SWING;
    rightFlap.rotation.x = right * SHORT_FLAP_SWING;
    leftFlap.rotation.x = left * SHORT_FLAP_SWING;
  };

  return { group, setFlaps };
}

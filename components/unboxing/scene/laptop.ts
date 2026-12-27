import * as THREE from "three";
import type { StickerName } from "../stickers";
import { flatPanel, roundedRect, solidPanel } from "./geometry";
import {
  canvasTexture,
  DISPLAY_FONT,
  drawSticker,
  HAND_FONT,
  type StickerImages,
} from "./textures";

const WIDTH = 6.1;
const DEPTH = 4.05;
const THICKNESS = 0.13;

/** [sticker, x, y, width, rotation] on the 1500 × 996 lid. The middle stays free. */
const LID_STICKERS: [StickerName, number, number, number, number][] = [
  ["react", 150, 150, 205, -0.2],
  ["brace", 395, 130, 210, 0.12],
  ["nextjs", 640, 125, 170, -0.1],
  ["handfight", 890, 140, 205, 0.1],
  ["typescript", 1130, 120, 165, -0.16],
  ["vue", 1340, 150, 185, 0.2],
  ["bug", 120, 395, 170, 0.2],
  ["rong", 330, 385, 200, -0.1],
  ["spendlens", 1160, 370, 180, 0.14],
  ["claude", 1370, 400, 175, -0.1],
  ["semicolon", 150, 650, 120, -0.2],
  ["nestjs", 345, 625, 190, 0.12],
  ["tag", 1130, 620, 200, -0.12],
  ["pinia", 1365, 650, 130, 0.16],
  ["nodejs", 160, 865, 220, -0.06],
  ["javascript", 395, 860, 150, 0.14],
  ["cursor", 590, 860, 150, -0.1],
  ["reactNative", 790, 865, 180, 0.08],
  ["tailwind", 990, 850, 190, -0.1],
  ["enterKey", 1190, 850, 165, 0.1],
  ["figma", 1375, 875, 110, -0.12],
];

/** Key widths per row, relative to a normal key: [y, height, widths]. */
const KEY_ROWS: [number, number, number[]][] = [
  [56, 40, Array<number>(14).fill(1)],
  [106, 66, [...Array<number>(13).fill(1), 1.7]],
  [181, 66, [1.5, ...Array<number>(12).fill(1), 1.2]],
  [256, 66, [1.8, ...Array<number>(11).fill(1), 1.9]],
  [331, 66, [2.3, ...Array<number>(10).fill(1), 2.4]],
  [406, 66, [1, 1, 1, 1.2, 5.4, 1.2, 1, 1, 1, 1]],
];

function keyboardTexture() {
  return canvasTexture(1480, 983, (ctx, w, h) => {
    ctx.fillStyle = "#4a4e5a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#14151a";
    for (const [y, height, keys] of KEY_ROWS) {
      const total = keys.reduce((sum, key) => sum + key, 0);
      const unit = (1240 - (keys.length - 1) * 9) / total;
      let x = 120;
      for (const key of keys) {
        ctx.beginPath();
        ctx.roundRect(x, y, key * unit, height, 9);
        ctx.fill();
        x += key * unit + 9;
      }
    }
    // The enter key ships things.
    ctx.fillStyle = "#ef4e2b";
    ctx.beginPath();
    ctx.roundRect(1212, 256, 148, 66, 9);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `700 26px ${HAND_FONT}`;
    ctx.fillText("ship it", 1244, 298);
    ctx.fillStyle = "#3f434e";
    ctx.beginPath();
    ctx.roundRect(480, 520, 520, 360, 18);
    ctx.fill();
  });
}

function lidTexture(images: StickerImages, centre: "git-push" | "your-logo") {
  return canvasTexture(1500, 996, (ctx, w, h) => {
    const metal = ctx.createLinearGradient(0, 0, w, h);
    metal.addColorStop(0, "#4d515e");
    metal.addColorStop(0.5, "#393c47");
    metal.addColorStop(1, "#2a2c35");
    ctx.fillStyle = metal;
    ctx.fillRect(0, 0, w, h);
    for (const [name, x, y, width, rotation] of LID_STICKERS) {
      drawSticker(ctx, images[name], x, y, width, rotation, "rgba(20,22,40,.34)");
    }

    ctx.translate(745, 480);
    ctx.rotate(-0.03);
    ctx.textAlign = "center";
    if (centre === "your-logo") {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 6;
      ctx.setLineDash([22, 16]);
      ctx.beginPath();
      ctx.roundRect(-255, -150, 510, 300, 34);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = `700 62px ${HAND_FONT}`;
      ctx.fillText("Your logo", 0, -8);
      ctx.fillText("goes here", 0, 62);
      return;
    }
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "rgba(20,22,40,.34)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.roundRect(-262, -140, 524, 280, 40);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#2b46ff";
    ctx.beginPath();
    ctx.roundRect(-242, -120, 484, 240, 26);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `100px ${DISPLAY_FONT}`;
    ctx.fillText("git push", 0, 40);
  });
}

export function createLaptop(images: StickerImages, environment: THREE.Texture) {
  const metal = new THREE.MeshStandardMaterial({
    color: "#5a5e6b",
    metalness: 0.5,
    roughness: 0.42,
    envMap: environment,
    envMapIntensity: 0.8,
  });
  const createShell = (thickness: number) => {
    const geometry = solidPanel(roundedRect(WIDTH, DEPTH, 0.2), thickness, 0.035);
    geometry.rotateX(-Math.PI / 2);
    const shell = new THREE.Mesh(geometry, metal);
    shell.castShadow = shell.receiveShadow = true;
    return shell;
  };

  const group = new THREE.Group();
  group.add(createShell(THICKNESS * 1.25));

  const keyboard = new THREE.Mesh(
    flatPanel(WIDTH - 0.12, DEPTH - 0.12, 0.16),
    new THREE.MeshStandardMaterial({ map: keyboardTexture(), roughness: 0.6, metalness: 0.1 }),
  );
  keyboard.rotation.x = -Math.PI / 2;
  keyboard.position.y = THICKNESS * 0.625 + 0.004;
  keyboard.receiveShadow = true;
  group.add(keyboard);

  // The lid's origin sits on the hinge, so rotating it around x opens the laptop.
  const lid = new THREE.Group();
  lid.position.set(0, THICKNESS * 0.625 + 0.03, -DEPTH / 2 + 0.03);
  group.add(lid);
  const lidShell = createShell(THICKNESS * 0.8);
  lidShell.position.set(0, THICKNESS * 0.4, DEPTH / 2);
  lid.add(lidShell);

  const lidFaces = {
    "git-push": lidTexture(images, "git-push"),
    "your-logo": lidTexture(images, "your-logo"),
  };
  const lidMaterial = new THREE.MeshStandardMaterial({
    map: lidFaces["git-push"],
    roughness: 0.55,
    metalness: 0.08,
  });
  const lidTop = new THREE.Mesh(flatPanel(WIDTH - 0.02, DEPTH - 0.02, 0.19), lidMaterial);
  lidTop.rotation.x = -Math.PI / 2;
  lidTop.position.set(0, THICKNESS * 0.8 + 0.004, DEPTH / 2);
  lidTop.receiveShadow = true;
  lid.add(lidTop);

  const bezel = new THREE.Mesh(
    flatPanel(WIDTH - 0.06, DEPTH - 0.06, 0.17),
    new THREE.MeshStandardMaterial({ color: "#0b0c0f", roughness: 0.4 }),
  );
  bezel.rotation.x = Math.PI / 2;
  bezel.position.set(0, -0.004, DEPTH / 2);
  const screenMaterial = new THREE.MeshBasicMaterial({
    // A 1px stand-in keeps the shader the same once the real pictures arrive.
    map: canvasTexture(1, 1, (ctx) => ctx.fillRect(0, 0, 1, 1)),
    toneMapped: false,
  });
  const screen = new THREE.Mesh(
    flatPanel(WIDTH - 0.36, (WIDTH - 0.36) * 0.625, 0.07),
    screenMaterial,
  );
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, -0.009, DEPTH / 2 + 0.02);
  lid.add(bezel, screen);

  return {
    group,
    setLidOpen(open: number) {
      lid.rotation.x = open * -1.9;
    },
    setLidFace(face: keyof typeof lidFaces) {
      lidMaterial.map = lidFaces[face];
    },
    setScreen(texture: THREE.Texture, brightness: number) {
      screenMaterial.map = texture;
      screenMaterial.color.setScalar(brightness);
    },
    /** Every texture the laptop swaps in later, so they can be uploaded ahead of time. */
    spareTextures: Object.values(lidFaces),
    dispose() {
      Object.values(lidFaces).forEach((texture) => texture.dispose());
    },
  };
}

import * as THREE from "three";
import { bagel, shantell } from "../fonts";
import { stickers, type StickerName } from "../stickers";

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export type StickerImages = Record<StickerName, HTMLImageElement>;

export const DISPLAY_FONT = bagel.style.fontFamily;
export const HAND_FONT = shantell.style.fontFamily;

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export async function loadImages<Key extends string>(
  sources: Record<Key, { src: string }>,
): Promise<Record<Key, HTMLImageElement>> {
  const entries = await Promise.all(
    (Object.keys(sources) as Key[]).map(
      async (key) => [key, await loadImage(sources[key].src)] as const,
    ),
  );
  return Object.fromEntries(entries) as Record<Key, HTMLImageElement>;
}

export const loadStickerImages = (): Promise<StickerImages> => loadImages(stickers);

/** Canvas text falls back silently, so the fonts must be ready before anything is drawn. */
export const loadCanvasFonts = () =>
  Promise.all([
    document.fonts.load(`40px ${DISPLAY_FONT}`),
    document.fonts.load(`700 30px ${HAND_FONT}`),
  ]);

export function toTexture(source: HTMLCanvasElement | HTMLImageElement) {
  const texture = new THREE.Texture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function canvasTexture(width: number, height: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, canvas.width, canvas.height);
  return toTexture(canvas);
}

/** Crops a picture to fill width × height, keeping its top edge. */
export function coverTexture(image: HTMLImageElement, width: number, height: number) {
  const texture = toTexture(image);
  const target = width / height;
  const actual = image.width / image.height;
  if (actual > target) {
    texture.repeat.set(target / actual, 1);
    texture.offset.set((1 - target / actual) / 2, 0);
  } else {
    texture.repeat.set(1, actual / target);
    texture.offset.set(0, 1 - actual / target);
  }
  return texture;
}

export function drawSticker(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  rotation: number,
  shadow: string,
) {
  const height = (width * image.height) / image.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.shadowColor = shadow;
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

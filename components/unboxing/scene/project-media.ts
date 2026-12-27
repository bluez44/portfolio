import * as THREE from "three";
import carrotDesktop from "../assets/carrot-desktop.webp";
import carrotMobile from "../assets/carrot-mobile.webp";
import expatcareDesktop from "../assets/expatcare-desktop.webp";
import expatcareMobile from "../assets/expatcare-mobile.webp";
import handfightArena from "../assets/handfight-arena.webp";
import handfightCover from "../assets/handfight-cover.webp";
import rongCover from "../assets/rong-cover.webp";
import rongHome from "../assets/rong-home.webp";
import rongTrip from "../assets/rong-trip.webp";
import spendlensCamera from "../assets/spendlens-camera.webp";
import spendlensHome from "../assets/spendlens-home.webp";
import tracknestChat from "../assets/tracknest-chat.webp";
import tracknestHome from "../assets/tracknest-home.webp";
import tracknestSos from "../assets/tracknest-sos.webp";
import type { TourProject } from "../content";
import { flatPanel, roundedRect, solidPanel } from "./geometry";
import {
  canvasTexture,
  coverTexture,
  DISPLAY_FONT,
  loadImages,
  toTexture,
  type Draw,
} from "./textures";

const sources = {
  carrotDesktop,
  carrotMobile,
  expatcareDesktop,
  expatcareMobile,
  handfightArena,
  handfightCover,
  rongCover,
  rongHome,
  rongTrip,
  spendlensCamera,
  spendlensHome,
  tracknestChat,
  tracknestHome,
  tracknestSos,
};

export interface ProjectMedia {
  /** What the laptop shows. */
  screen: THREE.Texture;
  /** What steps out beside the laptop: a phone, or the game's cover. */
  companion: THREE.Group;
  isPhone: boolean;
}

const screenCanvas = (draw: Draw) => canvasTexture(1440, 900, draw);

function drawPhone(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  rotation = 0,
) {
  const height = (width * image.height) / image.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#0c0d10";
  ctx.beginPath();
  ctx.roundRect(-width / 2 - 10, -10, width + 20, height + 20, 44);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.roundRect(-width / 2, 0, width, height, 36);
  ctx.clip();
  ctx.drawImage(image, -width / 2, 0, width, height);
  ctx.restore();
}

function createSlab(
  image: HTMLImageElement,
  width: number,
  height: number,
  { radius = 0.15, depth = 0.12, edge = "#15171c", rim = 0.05 } = {},
) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    solidPanel(roundedRect(width + rim * 2, height + rim * 2, radius + rim), depth, 0.03),
    new THREE.MeshStandardMaterial({ color: edge, roughness: 0.45 }),
  );
  const face = new THREE.Mesh(
    flatPanel(width, height, radius),
    new THREE.MeshBasicMaterial({ map: coverTexture(image, width, height), toneMapped: false }),
  );
  face.position.z = depth / 2 + 0.004;
  group.add(body, face);
  return group;
}

export async function loadProjectMedia(): Promise<Record<TourProject["id"], ProjectMedia>> {
  const images = await loadImages(sources);
  const phone = (image: HTMLImageElement, screen: THREE.Texture): ProjectMedia => ({
    screen,
    companion: createSlab(image, 1.16, 2.5),
    isPhone: true,
  });

  return {
    tracknest: phone(
      images.tracknestHome,
      screenCanvas((ctx, w, h) => {
        ctx.fillStyle = "#0b757b";
        ctx.fillRect(0, 0, w, h);
        drawPhone(ctx, images.tracknestChat, 330, 90, 330, -0.05);
        drawPhone(ctx, images.tracknestHome, 735, 50, 360);
        drawPhone(ctx, images.tracknestSos, 1130, 90, 350, 0.05);
      }),
    ),
    handfight: {
      screen: toTexture(images.handfightArena),
      companion: createSlab(images.handfightCover, 1.75, 1.75, {
        radius: 0.06,
        depth: 0.3,
        edge: "#2a1266",
        rim: 0.02,
      }),
      isPhone: false,
    },
    rong: phone(
      images.rongHome,
      screenCanvas((ctx, w, h) => {
        ctx.fillStyle = "#083c29";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(images.rongCover, -20, -40, 980, 980);
        const fade = ctx.createLinearGradient(700, 0, 960, 0);
        fade.addColorStop(0, "rgba(8,60,41,0)");
        fade.addColorStop(1, "#083c29");
        ctx.fillStyle = fade;
        ctx.fillRect(700, 0, 260, h);
        drawPhone(ctx, images.rongTrip, 1170, 60, 370);
      }),
    ),
    spendlens: phone(
      images.spendlensCamera,
      screenCanvas((ctx, w, h) => {
        const glow = ctx.createLinearGradient(0, 0, w, h);
        glow.addColorStop(0, "#ffc08c");
        glow.addColorStop(1, "#ff6b6b");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        drawPhone(ctx, images.spendlensHome, 980, 55, 385, 0.04);
        ctx.fillStyle = "#33100a";
        ctx.font = `92px ${DISPLAY_FONT}`;
        ctx.fillText("Snap it,", 110, 360);
        ctx.fillText("note it,", 110, 465);
        ctx.fillText("see it.", 110, 570);
      }),
    ),
    expatcare: phone(images.expatcareMobile, toTexture(images.expatcareDesktop)),
    carrot: phone(images.carrotMobile, toTexture(images.carrotDesktop)),
  };
}

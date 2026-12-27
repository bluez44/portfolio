import typescript from "./assets/stickers/typescript.webp";
import javascript from "./assets/stickers/javascript.webp";
import java from "./assets/stickers/java.webp";
import react from "./assets/stickers/react.webp";
import nextjs from "./assets/stickers/nextjs.webp";
import vue from "./assets/stickers/vue.webp";
import nuxt from "./assets/stickers/nuxt.webp";
import reactNative from "./assets/stickers/react-native.webp";
import expo from "./assets/stickers/expo.webp";
import nestjs from "./assets/stickers/nestjs.webp";
import nodejs from "./assets/stickers/nodejs.webp";
import springBoot from "./assets/stickers/spring-boot.webp";
import wordpress from "./assets/stickers/wordpress.webp";
import tailwind from "./assets/stickers/tailwind.webp";
import redux from "./assets/stickers/redux.webp";
import pinia from "./assets/stickers/pinia.webp";
import socketio from "./assets/stickers/socketio.webp";
import postgresql from "./assets/stickers/postgresql.webp";
import figma from "./assets/stickers/figma.webp";
import webrtc from "./assets/stickers/webrtc.webp";
import vercel from "./assets/stickers/vercel.webp";
import claude from "./assets/stickers/claude.webp";
import brace from "./assets/stickers/brace.webp";
import semicolon from "./assets/stickers/semicolon.webp";
import bug from "./assets/stickers/bug.webp";
import tag from "./assets/stickers/tag.webp";
import cursor from "./assets/stickers/cursor.webp";
import enterKey from "./assets/stickers/enter-key.webp";
import handfight from "./assets/stickers/handfight.webp";
import rong from "./assets/stickers/rong.webp";
import spendlens from "./assets/stickers/spendlens.webp";
import carrotGlobal from "./assets/stickers/carrot-global.webp";
import talentGetGo from "./assets/stickers/talent-get-go.webp";
import tma from "./assets/stickers/tma.webp";
import hcmut from "./assets/stickers/hcmut.webp";

export const stickers = {
  typescript,
  javascript,
  java,
  react,
  nextjs,
  vue,
  nuxt,
  reactNative,
  expo,
  nestjs,
  nodejs,
  springBoot,
  wordpress,
  tailwind,
  redux,
  pinia,
  socketio,
  postgresql,
  figma,
  webrtc,
  vercel,
  claude,
  brace,
  semicolon,
  bug,
  tag,
  cursor,
  enterKey,
  handfight,
  rong,
  spendlens,
  carrotGlobal,
  talentGetGo,
  tma,
  hcmut,
} as const;

export type StickerName = keyof typeof stickers;

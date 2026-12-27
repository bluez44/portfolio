"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import { stickers, type StickerName } from "./stickers";
import styles from "./unboxing.module.css";

let topLayer = 20;

interface StickerProps {
  name: StickerName;
  className?: string;
  style?: CSSProperties;
}

/** A sticker that can be peeled off and stuck anywhere on the page. */
export function Sticker({ name, className = "", style }: StickerProps) {
  const grab = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLImageElement>) => {
    const el = event.currentTarget;
    grab.current = {
      x: event.clientX - Number(gsap.getProperty(el, "x")),
      y: event.clientY - Number(gsap.getProperty(el, "y")),
    };
    el.setPointerCapture(event.pointerId);
    el.style.zIndex = String(++topLayer);
    gsap.to(el, { scale: 1.14, duration: 0.2 });
  };

  const onPointerMove = (event: PointerEvent<HTMLImageElement>) => {
    if (!grab.current) return;
    gsap.set(event.currentTarget, {
      x: event.clientX - grab.current.x,
      y: event.clientY - grab.current.y,
      rotation: `+=${event.movementX * 0.12}`,
    });
  };

  const release = (event: PointerEvent<HTMLImageElement>) => {
    if (!grab.current) return;
    grab.current = null;
    gsap.to(event.currentTarget, { scale: 1, duration: 0.5, ease: "elastic.out(1.1,.5)" });
  };

  return (
    <Image
      src={stickers[name]}
      alt=""
      sizes="150px"
      draggable={false}
      className={`${styles.sticker} ${className}`}
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    />
  );
}

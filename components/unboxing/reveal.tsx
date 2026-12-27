"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

interface RevealProps {
  className?: string;
  /** Degrees of tilt the element settles from. */
  tilt?: number;
  children: ReactNode;
}

/** Drops its content onto the page the first time it scrolls into view. */
export function Reveal({ className, tilt = 0, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(el, {
        y: 70,
        rotation: tilt,
        opacity: 0,
        duration: 0.9,
        ease: "back.out(1.4)",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
    return () => ctx.revert();
  }, [tilt]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

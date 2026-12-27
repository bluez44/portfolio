"use client";

import { useEffect, useState, type RefObject } from "react";
import gsap from "gsap";
import type { UnboxingScene } from "./scene/create-scene";
import type { TourState } from "./tour-state";

/** Loads three.js after the first paint and renders only while the stage is on screen. */
export function useUnboxingScene(
  host: RefObject<HTMLElement | null>,
  state: RefObject<TourState>,
) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hostEl = host.current;
    if (!hostEl) return;

    const idleMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: UnboxingScene | null = null;
    let cancelled = false;
    let onScreen = true;

    const render = (seconds: number) => {
      if (scene && onScreen) scene.render(seconds);
    };
    const onPointerMove = (event: PointerEvent) =>
      scene?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2,
      );
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    const size = new ResizeObserver(() => scene?.resize());

    import("./scene/create-scene")
      .then(({ createUnboxingScene }) =>
        createUnboxingScene(hostEl, state.current, { idleMotion }),
      )
      .then((created) => {
        if (cancelled) {
          created.dispose();
          return;
        }
        scene = created;
        visibility.observe(hostEl);
        size.observe(hostEl);
        gsap.ticker.add(render);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        setReady(true);
      })
      // Names, captions and links still work without WebGL.
      .catch((error: unknown) => console.warn("The 3D scene could not start", error));

    return () => {
      cancelled = true;
      gsap.ticker.remove(render);
      window.removeEventListener("pointermove", onPointerMove);
      visibility.disconnect();
      size.disconnect();
      scene?.dispose();
      scene = null;
      setReady(false);
    };
  }, [host, state]);

  return ready;
}

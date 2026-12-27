"use client";

import { useCallback, useRef, useState } from "react";
import { useLenis } from "@/components/providers/lenis-context";
import { tourProjects } from "./content";
import { ExternalLink } from "./external-link";
import {
  createTourState,
  projectProgress,
  TOUR_SCREENS,
  type TourCaption,
} from "./tour-state";
import { useTourTimeline } from "./use-tour-timeline";
import { useUnboxingScene } from "./use-unboxing-scene";
import styles from "./unboxing.module.css";

const scrollableScreens = (TOUR_SCREENS - 1) * 100;

export function Tour() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const [initialState] = useState(createTourState);
  const state = useRef(initialState);
  const [caption, setCaption] = useState<TourCaption>("intro");
  const lenis = useLenis();

  const sceneReady = useUnboxingScene(canvasHost, state);
  useTourTimeline({ section, stage, state, onCaption: setCaption });

  // Captions fade by scroll position, so keyboard focus has to bring the page along.
  const showProject = useCallback(
    (index: number) => {
      const el = section.current;
      if (!el || caption === index) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const target = top + (el.offsetHeight - window.innerHeight) * projectProgress(index);
      if (lenis) lenis.scrollTo(target, { immediate: true });
      else window.scrollTo(0, target);
    },
    [caption, lenis],
  );

  return (
    <section
      ref={section}
      aria-label="Projects"
      className={styles.tour}
      style={{ height: `${TOUR_SCREENS * 100}svh` }}
    >
      <span
        id="projects"
        aria-hidden
        className={styles.anchor}
        style={{ top: `calc(${scrollableScreens * projectProgress(0)}svh + 5rem)` }}
      />
      <div ref={stage} className={styles.stage}>
        <h1 data-tour-title className={styles.title}>
          Unboxing Vinh
        </h1>
        {tourProjects.map((project) => (
          <div key={project.id} data-tour-banner aria-hidden className={styles.banner}>
            {project.banner ?? project.title}
          </div>
        ))}

        <div
          ref={canvasHost}
          className={styles.canvas}
          data-ready={sceneReady || undefined}
        />

        <p className={styles.intro} data-active={caption === "intro" || undefined}>
          <mark>
            Frontend developer in Ho Chi Minh City. I build web and mobile products with React,
            Vue and React Native.
          </mark>
        </p>

        {tourProjects.map((project, index) => (
          <article
            key={project.id}
            className={styles.caption}
            data-active={caption === index || undefined}
            onFocus={() => showProject(index)}
          >
            <h2>{project.title}</h2>
            <p>{project.description}</p>
            {project.note && <small>{project.note}</small>}
            <div className={styles.links}>
              {project.links.map((link) => (
                <ExternalLink key={link.href} href={link.href}>
                  {link.label}
                </ExternalLink>
              ))}
            </div>
          </article>
        ))}

        <p className={styles.outro} data-active={caption === "outro" || undefined}>
          There’s room for your logo
        </p>
      </div>
    </section>
  );
}

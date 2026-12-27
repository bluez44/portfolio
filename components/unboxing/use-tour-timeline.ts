"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { tourProjects } from "./content";
import {
  captionAt,
  FIRST_PROJECT_AT,
  OUTRO_AT,
  PROJECT_DURATION,
  TOUR_DURATION,
  type TourCaption,
  type TourState,
} from "./tour-state";

const PAGE_INK = "#1a2570";
/** The fixed header steps aside once the tour ends this close to the top of the window. */
const HEADER_CLEARANCE = 90;

interface TourTimelineOptions {
  section: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLElement | null>;
  state: RefObject<TourState>;
  onCaption: (caption: TourCaption) => void;
}

/** Ties the tour to the scrollbar: DOM names and colours directly, 3D through `state`. */
export function useTourTimeline({ section, stage, state, onCaption }: TourTimelineOptions) {
  useEffect(() => {
    const sectionEl = section.current;
    const stageEl = stage.current;
    const page = sectionEl?.closest<HTMLElement>("[data-unboxing]");
    if (!sectionEl || !stageEl || !page) return;

    gsap.registerPlugin(ScrollTrigger);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tour = state.current;

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: "bottom bottom",
          scrub: reduceMotion ? true : 0.6,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          tour.time = timeline.time();
          onCaption(captionAt(tour.time));
        },
      });

      // Unboxing: flaps open, the laptop rises, the box falls away, the lid opens.
      timeline
        .to(tour, { camera: 1, duration: 1.7, ease: "power1.inOut" }, 0.1)
        .to(tour, { boxOpen: 1, duration: 1.2 }, 0.3)
        .to(tour, { lift: 1, duration: 1.25, ease: "none" }, 1.15)
        .to(
          "[data-tour-title]",
          { y: () => window.innerHeight * -0.4, autoAlpha: 0, duration: 0.8, ease: "power1.in" },
          1.2,
        )
        .to(tour, { boxDrop: 1, duration: 0.8, ease: "power2.in" }, 1.95)
        .to(
          tour,
          {
            rotateX: 0.17,
            rotateY: 0.3,
            rotateZ: 0,
            x: 1.15,
            y: -1.35,
            z: 0,
            scale: 1,
            lidOpen: 1,
            duration: 1.1,
          },
          2.55,
        );

      const banners = gsap.utils.toArray<HTMLElement>("[data-tour-banner]");
      tourProjects.forEach((project, index) => {
        const at = FIRST_PROJECT_AT + index * PROJECT_DURATION;
        const banner = banners[index];
        const companion = tour.companions[index];
        timeline
          .to(
            stageEl,
            { backgroundColor: project.background, color: project.ink, duration: 0.4, ease: "none" },
            at,
          )
          .to(page, { "--header-ink": project.ink, duration: 0.3, ease: "none" }, at)
          .set(banner, { visibility: "visible" }, at)
          .fromTo(
            banner,
            { x: () => window.innerWidth },
            {
              // Names wider than the window travel further, so every letter gets its turn.
              x: () =>
                banner.offsetWidth * (banner.offsetWidth > window.innerWidth ? -0.62 : -0.35) +
                window.innerWidth * 0.12,
              duration: PROJECT_DURATION + 0.35,
              ease: "none",
            },
            at - 0.05,
          )
          .set(banner, { visibility: "hidden" }, at + PROJECT_DURATION + 0.3)
          .to(companion, { step: 1, duration: 0.55, ease: "back.out(1.3)" }, at + 0.35)
          .to(
            companion,
            { step: 2, duration: 0.4, ease: "power2.in" },
            at + PROJECT_DURATION - 0.1,
          );
        if (index > 0) {
          timeline.to(tour, { rotateY: index % 2 ? -0.12 : 0.3, duration: 0.8 }, at);
        }
      });

      // The lid closes again, now with a free spot on it, and the page turns back to paper.
      timeline
        .to(
          stageEl,
          { backgroundColor: "rgba(241,245,253,0)", color: PAGE_INK, duration: 0.5, ease: "none" },
          OUTRO_AT,
        )
        .to(page, { "--header-ink": PAGE_INK, duration: 0.4 }, OUTRO_AT)
        .to(
          tour,
          {
            rotateX: 1.12,
            rotateY: 0.12,
            rotateZ: -0.06,
            x: 0,
            y: () => (window.innerWidth < window.innerHeight ? -0.3 : -1),
            lidOpen: 0,
            duration: 1.2,
          },
          OUTRO_AT,
        )
        .to({}, { duration: 0.6 }, TOUR_DURATION - 0.6);
    }, sectionEl);

    const headerWatch = new IntersectionObserver(
      ([entry]) => page.toggleAttribute("data-past-tour", !entry.isIntersecting),
      { rootMargin: `-${HEADER_CLEARANCE}px 0px 0px` },
    );
    headerWatch.observe(sectionEl);

    return () => {
      headerWatch.disconnect();
      ctx.revert();
      page.removeAttribute("data-past-tour");
    };
  }, [section, stage, state, onCaption]);
}

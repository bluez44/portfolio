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
/** Fading from plain `transparent` would pass through grey. */
const PAPER_CLEAR = "rgba(241,245,253,0)";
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
      gsap.set(stageEl, { backgroundColor: PAPER_CLEAR });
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

      // Unboxing. The long flaps lie on top, so they fold out before the short ones. The
      // laptop rises, the box falls away from under it, and the lid opens on the spot.
      timeline
        .to(tour, { camera: 1, duration: 2, ease: "sine.inOut" }, 0.1)
        .to(tour.flaps, { front: 1, duration: 1.3, ease: "sine.inOut" }, 0.25)
        .to(tour.flaps, { back: 1, duration: 1.3, ease: "sine.inOut" }, 0.4)
        .to(tour.flaps, { right: 1, duration: 1.1, ease: "sine.inOut" }, 0.9)
        .to(tour.flaps, { left: 1, duration: 1.1, ease: "sine.inOut" }, 1)
        .to(
          "[data-tour-title]",
          { y: () => window.innerHeight * -0.4, autoAlpha: 0, duration: 0.9, ease: "power1.in" },
          1.4,
        )
        .to(tour, { lift: 1, duration: 1.5, ease: "sine.inOut" }, 1.45)
        .to(tour, { boxDrop: 1, duration: 1.5, ease: "power2.in" }, 1.75)
        .to(tour, { lidOpen: 1, duration: 1.5, ease: "sine.inOut" }, 2.8)
        .to(tour, { screenOn: 1, duration: 0.5, ease: "power1.out" }, 3.6)
        // Nearly open: move in on the laptop as the first project arrives.
        .to(tour, { approach: 1, duration: 1.2, ease: "sine.inOut" }, 3.85);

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

      // The lid closes with the laptop standing still, then the laptop tips forward to show the free spot on it,
      // while the page turns back to paper.
      timeline
        .to(
          stageEl,
          { backgroundColor: PAPER_CLEAR, color: PAGE_INK, duration: 0.5, ease: "none" },
          OUTRO_AT,
        )
        .to(page, { "--header-ink": PAGE_INK, duration: 0.4 }, OUTRO_AT)
        .to(tour, { screenOn: 0, duration: 0.45, ease: "power1.in" }, OUTRO_AT + 0.6)
        .to(tour, { lidOpen: 0, duration: 1.3, ease: "sine.inOut" }, OUTRO_AT + 0.05)
        .to(
          tour,
          {
            rotateX: 1.12,
            rotateY: 0.12,
            rotateZ: -0.06,
            x: 0,
            y: () => (window.innerWidth < window.innerHeight ? -0.3 : -1),
            duration: 1.5,
            ease: "sine.inOut",
          },
          OUTRO_AT + 1.25,
        )
        .to({}, { duration: 0.4 }, TOUR_DURATION - 0.4);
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

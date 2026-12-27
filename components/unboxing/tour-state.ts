import { tourProjects } from "./content";

/** Seconds on the scroll timeline. The section's height stretches them over the page. */
export const FIRST_PROJECT_AT = 4.4;
export const PROJECT_DURATION = 1.5;
export const OUTRO_AT = FIRST_PROJECT_AT + tourProjects.length * PROJECT_DURATION + 0.1;
export const TOUR_DURATION = OUTRO_AT + 3;
export const TOUR_SCREENS = 13.8;

const CAPTION_DELAY = 0.45;
const OUTRO_CAPTION_DELAY = 1.8;
const SCREEN_DELAY = 0.23;

/** Everything the scroll timeline animates and the 3D scene reads each frame. */
export interface TourState {
  time: number;
  /** The four flaps open one after another. */
  flaps: { front: number; back: number; right: number; left: number };
  camera: number;
  /** How far the laptop has risen straight up out of the box. */
  lift: number;
  /** From above the box (0) to the pose below, in front of the camera (1). */
  approach: number;
  boxDrop: number;
  lidOpen: number;
  /** Screen brightness, 0 to 1. */
  screenOn: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  /** Per project: 0 hidden, 1 beside the laptop, 2 gone again. */
  companions: { step: number }[];
}

export const createTourState = (): TourState => ({
  time: 0,
  flaps: { front: 0, back: 0, right: 0, left: 0 },
  camera: 0,
  lift: 0,
  approach: 0,
  boxDrop: 0,
  lidOpen: 0,
  screenOn: 0,
  // How the laptop stands beside the captions.
  rotateX: 0.17,
  rotateY: 0.3,
  rotateZ: 0,
  x: 1.15,
  y: -1.35,
  z: 0,
  scale: 1,
  companions: tourProjects.map(() => ({ step: 0 })),
});

export type TourCaption = number | "intro" | "outro" | null;

/** Which caption is readable at this moment; a number is an index into tourProjects. */
export function captionAt(time: number): TourCaption {
  if (time < 0.3) return "intro";
  if (time >= OUTRO_AT + OUTRO_CAPTION_DELAY) return "outro";
  const elapsed = time - FIRST_PROJECT_AT;
  const index = Math.floor(elapsed / PROJECT_DURATION);
  if (elapsed < 0 || index >= tourProjects.length) return null;
  return elapsed - index * PROJECT_DURATION >= CAPTION_DELAY ? index : null;
}

/** The project on the laptop's screen. Clamped, so it is ready before the lid opens. */
export function screenAt(time: number) {
  const index = Math.floor((time - FIRST_PROJECT_AT - SCREEN_DELAY) / PROJECT_DURATION);
  return Math.max(0, Math.min(tourProjects.length - 1, index));
}

/** How far through the tour (0 to 1) a project is fully on show. */
export const projectProgress = (index: number) =>
  (FIRST_PROJECT_AT + (index + 0.62) * PROJECT_DURATION) / TOUR_DURATION;

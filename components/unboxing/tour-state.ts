import { tourProjects } from "./content";

/** Seconds on the scroll timeline. The section's height stretches them over the page. */
export const FIRST_PROJECT_AT = 3.05;
export const PROJECT_DURATION = 1.5;
export const OUTRO_AT = FIRST_PROJECT_AT + tourProjects.length * PROJECT_DURATION + 0.1;
export const TOUR_DURATION = OUTRO_AT + 1.8;
export const TOUR_SCREENS = 11.8;

const CAPTION_DELAY = 0.45;
const SCREEN_DELAY = 0.23;

/** Everything the scroll timeline animates and the 3D scene reads each frame. */
export interface TourState {
  time: number;
  boxOpen: number;
  camera: number;
  lift: number;
  boxDrop: number;
  lidOpen: number;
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
  boxOpen: 0,
  camera: 0,
  lift: 0,
  boxDrop: 0,
  lidOpen: 0,
  rotateX: 1.05,
  rotateY: -0.22,
  rotateZ: 0.07,
  x: 0,
  y: -0.15,
  z: 1.6,
  scale: 0.86,
  companions: tourProjects.map(() => ({ step: 0 })),
});

export type TourCaption = number | "intro" | "outro" | null;

/** Which caption is readable at this moment; a number is an index into tourProjects. */
export function captionAt(time: number): TourCaption {
  if (time < 0.3) return "intro";
  if (time >= OUTRO_AT + 0.8) return "outro";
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

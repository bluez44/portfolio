import { describe, expect, it } from "vitest";
import { tourProjects } from "@/components/unboxing/content";
import {
  captionAt,
  FIRST_PROJECT_AT,
  OUTRO_AT,
  PROJECT_DURATION,
  projectProgress,
  screenAt,
  TOUR_DURATION,
} from "@/components/unboxing/tour-state";

describe("captionAt", () => {
  it("opens on the intro and ends on the outro", () => {
    expect(captionAt(0)).toBe("intro");
    expect(captionAt(TOUR_DURATION)).toBe("outro");
  });

  it("shows nothing while the box is opening or a project is arriving", () => {
    expect(captionAt(1.5)).toBeNull();
    expect(captionAt(FIRST_PROJECT_AT + 0.1)).toBeNull();
    expect(captionAt(OUTRO_AT)).toBeNull();
  });

  it("shows each project once it has arrived", () => {
    tourProjects.forEach((_, index) => {
      expect(captionAt(FIRST_PROJECT_AT + index * PROJECT_DURATION + 1)).toBe(index);
    });
  });
});

describe("screenAt", () => {
  it("stays within the project list before and after the tour", () => {
    expect(screenAt(0)).toBe(0);
    expect(screenAt(TOUR_DURATION)).toBe(tourProjects.length - 1);
  });
});

describe("projectProgress", () => {
  it("lands where that project's caption and screen are both showing", () => {
    tourProjects.forEach((_, index) => {
      const time = projectProgress(index) * TOUR_DURATION;
      expect(captionAt(time)).toBe(index);
      expect(screenAt(time)).toBe(index);
    });
  });
});

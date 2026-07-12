import type { Landmark } from "@/types/landmark";

export type LandmarkRoute = {
  start: Landmark;
  destination: Landmark;
  landmarks: Landmark[];
};

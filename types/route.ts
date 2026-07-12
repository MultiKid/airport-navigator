import type { LocationPoint } from "@/types/landmark";

export type LocationRoute = {
  start: LocationPoint;
  destination: LocationPoint;
  points: LocationPoint[];
};

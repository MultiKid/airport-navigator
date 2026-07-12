export type FloorLevel = "upper" | "lower";

export type CoordinateConfidence = "high" | "medium" | "low";

export type LocationPoint = {
  id: string;
  label: string;
  floor: FloorLevel;
  x: number;
  y: number;
  confidence?: CoordinateConfidence;
  notes?: string;
};

export type LocationGroup = {
  id: string;
  name: string;
  category: string;
  points: LocationPoint[];
  selectableAsStart: boolean;
  selectableAsDestination: boolean;
};

export type FloorMapBounds = {
  floor: FloorLevel;
  width: number;
  height: number;
};

export type Airport = {
  id: string;
  name: string;
  floorMapBounds: FloorMapBounds[];
  locationGroups: LocationGroup[];
};

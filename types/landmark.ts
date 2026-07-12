export type LandmarkType =
  | "entrance"
  | "parking"
  | "ticketing"
  | "security"
  | "restaurant"
  | "shop"
  | "gate"
  | "baggage"
  | "transportation"
  | "information"
  | "amenity"
  | "service";

export type Landmark = {
  id: string;
  name: string;
  floor: number;
  x: number;
  y: number;
  type: LandmarkType;
};

export type Airport = {
  id: string;
  name: string;
  landmarks: Landmark[];
};

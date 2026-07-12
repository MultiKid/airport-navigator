import type { Airport, Landmark } from "@/types/landmark";

export const MCGHEE_TYSON_LANDMARKS: Landmark[] = [
  {
    id: "main-entrance",
    name: "Main Entrance",
    floor: 1,
    x: 120,
    y: 760,
    type: "entrance",
  },
  {
    id: "ticketing",
    name: "Ticketing",
    floor: 2,
    x: 170,
    y: 610,
    type: "ticketing",
  },
  {
    id: "security",
    name: "Security",
    floor: 2,
    x: 180,
    y: 420,
    type: "security",
  },
  {
    id: "starbucks",
    name: "Starbucks",
    floor: 2,
    x: 310,
    y: 360,
    type: "restaurant",
  },
  {
    id: "gate-1",
    name: "Gate 1",
    floor: 2,
    x: 90,
    y: 220,
    type: "gate",
  },
  {
    id: "gate-5",
    name: "Gate 5",
    floor: 2,
    x: 260,
    y: 190,
    type: "gate",
  },
  {
    id: "gate-10",
    name: "Gate 10",
    floor: 2,
    x: 470,
    y: 210,
    type: "gate",
  },
  {
    id: "baggage-claim",
    name: "Baggage Claim",
    floor: 1,
    x: 360,
    y: 710,
    type: "baggage",
  },
  {
    id: "rental-cars",
    name: "Rental Cars",
    floor: 1,
    x: 520,
    y: 790,
    type: "transportation",
  },
];

export const MCGHEE_TYSON_AIRPORT: Airport = {
  id: "mcghee-tyson",
  name: "McGhee Tyson Airport",
  landmarks: MCGHEE_TYSON_LANDMARKS,
};

import type {
  Airport,
  FloorMapBounds,
  LocationGroup,
  LocationPoint,
} from "@/types/landmark";

const GATE_COORDINATES = [
  [247, 317],
  [330, 120],
  [94, 259],
  [177, 54],
  [32, 143],
  [49, 95],
  [589, 122],
  [673, 319],
  [741, 54],
  [825, 259],
  [874, 94],
  [893, 143],
] as const;

export const MCGHEE_TYSON_FLOOR_MAP_BOUNDS: FloorMapBounds[] = [
  {
    floor: "upper",
    width: 1000,
    height: 877,
  },
  {
    floor: "lower",
    width: 1000,
    height: 877,
  },
];

export const MCGHEE_TYSON_LOCATION_GROUPS: LocationGroup[] = [
  {
    id: "pick-up-drop-off",
    name: "Pick Up & Drop Off",
    category: "entrance",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "pick-up-drop-off-west-entrance",
        label: "Pick Up & Drop Off - West Entrance",
        floor: "lower",
        x: 173,
        y: 744,
        confidence: "medium",
        notes:
          "Lower overview shows a left-side curb/parking arrow marker; exact pickup/drop-off label is not individually expanded.",
      },
      {
        id: "pick-up-drop-off-south-entrance",
        label: "Pick Up & Drop Off - South Entrance",
        floor: "lower",
        x: 494,
        y: 833,
        confidence: "medium",
        notes:
          "Lower overview shows a main pedestrian/curb marker near the bottom center.",
      },
      {
        id: "pick-up-drop-off-east-entrance",
        label: "Pick Up & Drop Off - East Entrance",
        floor: "lower",
        x: 783,
        y: 757,
        confidence: "medium",
        notes:
          "Lower overview shows a right-side curb/parking arrow marker; exact pickup/drop-off label is not individually expanded.",
      },
    ],
  },
  {
    id: "baggage-claim",
    name: "Baggage Claim",
    category: "baggage",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "baggage-claim-west-carousel",
        label: "Baggage Claim - West Carousel",
        floor: "lower",
        x: 316,
        y: 684,
        confidence: "medium",
        notes:
          "Lower overview shows two baggage icons; this is the left carousel marker.",
      },
      {
        id: "baggage-claim-east-carousel",
        label: "Baggage Claim - East Carousel",
        floor: "lower",
        x: 375,
        y: 684,
        confidence: "medium",
        notes:
          "Lower overview shows two baggage icons; this is the right carousel marker.",
      },
    ],
  },
  {
    id: "information-booth",
    name: "Information Booth",
    category: "information",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "information-booth-lower",
        label: "Information Booth",
        floor: "lower",
        x: 435,
        y: 740,
        confidence: "high",
      },
    ],
  },
  {
    id: "rental-car-counter",
    name: "Rental Car Counter",
    category: "transportation",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "rental-car-counter-lower",
        label: "Rental Car Counter",
        floor: "lower",
        x: 638,
        y: 704,
        confidence: "low",
        notes:
          "The lower screenshot lists Rental Car Counter, but the matching counter marker is not clearly highlighted.",
      },
    ],
  },
  {
    id: "service-animal-relief-area",
    name: "Service Animal Relief Area",
    category: "service",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "service-animal-relief-lower",
        label: "Service Animal Relief Area - Lower Level",
        floor: "lower",
        x: 135,
        y: 675,
        confidence: "medium",
        notes:
          "The lower overview shows a service-area icon on the left side, but no dedicated highlighted screenshot.",
      },
      {
        id: "service-animal-relief-upper",
        label: "Service Animal Relief Area - Upper Level",
        floor: "upper",
        x: 533,
        y: 210,
        confidence: "high",
      },
    ],
  },
  {
    id: "entrance-to-parking-garage",
    name: "Entrance to Parking Garage",
    category: "parking",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "entrance-to-parking-garage-upper",
        label: "Entrance to Parking Garage",
        floor: "upper",
        x: 463,
        y: 837,
        confidence: "high",
      },
    ],
  },
  {
    id: "ticket-counter",
    name: "Ticket Counter",
    category: "ticketing",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "ticket-counter-west",
        label: "Ticket Counter - West",
        floor: "upper",
        x: 316,
        y: 712,
        confidence: "medium",
        notes:
          "Upper overview shows two ticket counter markers; this is the left counter.",
      },
      {
        id: "ticket-counter-east",
        label: "Ticket Counter - East",
        floor: "upper",
        x: 602,
        y: 712,
        confidence: "medium",
        notes:
          "Upper overview shows two ticket counter markers; this is the right counter.",
      },
    ],
  },
  {
    id: "tsa-security-checkpoint",
    name: "TSA Security Checkpoint",
    category: "security",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "tsa-security-checkpoint-upper",
        label: "TSA Security Checkpoint",
        floor: "upper",
        x: 465,
        y: 360,
        confidence: "high",
      },
    ],
  },
  {
    id: "mamava-lactation-pod",
    name: "Mamava: Lactation Pod",
    category: "amenity",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "mamava-lactation-pod-upper",
        label: "Mamava: Lactation Pod",
        floor: "upper",
        x: 590,
        y: 285,
        confidence: "medium",
        notes:
          "The upper overview lists the pod and shows a nearby amenity icon, but no dedicated highlighted screenshot.",
      },
    ],
  },
  {
    id: "restaurants",
    name: "Restaurants",
    category: "restaurant",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "restaurant-ruby-tuesday",
        label: "Restaurant - Ruby Tuesday",
        floor: "upper",
        x: 362,
        y: 289,
        confidence: "high",
      },
      {
        id: "restaurant-food-court",
        label: "Restaurant - Starbucks, Quiznos Subs, Cinnabon, Express by Uno",
        floor: "upper",
        x: 557,
        y: 289,
        confidence: "high",
      },
    ],
  },
  {
    id: "stores",
    name: "Stores",
    category: "shop",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "store-smoky-mountain-travel-mart",
        label: "Store - Smoky Mountain Travel Mart",
        floor: "upper",
        x: 511,
        y: 641,
        confidence: "high",
      },
      {
        id: "store-tennessee-marketplace",
        label: "Store - Tennessee Marketplace",
        floor: "upper",
        x: 388,
        y: 209,
        confidence: "high",
      },
    ],
  },
  {
    id: "restrooms",
    name: "Restrooms",
    category: "amenity",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "restroom-near-gate-1",
        label: "Restroom - Near Gate 1",
        floor: "upper",
        x: 304,
        y: 279,
        confidence: "medium",
        notes:
          "Restroom icon is visible on the upper overview near the left concourse entrance.",
      },
      {
        id: "restroom-near-gate-2",
        label: "Restroom - Near Gate 2",
        floor: "upper",
        x: 341,
        y: 190,
        confidence: "medium",
        notes:
          "Restroom icon is visible on the upper overview near the left upper concourse.",
      },
      {
        id: "restroom-near-gate-7",
        label: "Restroom - Near Gate 7",
        floor: "upper",
        x: 574,
        y: 190,
        confidence: "medium",
        notes:
          "Restroom icon is visible on the upper overview near the right upper concourse.",
      },
      {
        id: "restroom-near-gate-8",
        label: "Restroom - Near Gate 8",
        floor: "upper",
        x: 619,
        y: 279,
        confidence: "medium",
        notes:
          "Restroom icon is visible on the upper overview near the right concourse entrance.",
      },
      {
        id: "restroom-ticketing-lower-edge",
        label: "Restroom - Near Ticketing",
        floor: "upper",
        x: 401,
        y: 641,
        confidence: "medium",
        notes:
          "Restroom icon is visible near the upper-level ticketing connector.",
      },
    ],
  },
  {
    id: "elevators",
    name: "Elevators",
    category: "amenity",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "elevator-upper-ticketing",
        label: "Elevator - Upper Ticketing",
        floor: "upper",
        x: 402,
        y: 673,
        confidence: "medium",
        notes:
          "Upper overview shows an elevator icon near the ticketing connector.",
      },
      {
        id: "elevator-lower-baggage",
        label: "Elevator - Lower Baggage Claim",
        floor: "lower",
        x: 442,
        y: 705,
        confidence: "medium",
        notes:
          "Lower overview shows an elevator icon near baggage claim.",
      },
    ],
  },
  {
    id: "stairs-escalators",
    name: "Stairs & Escalators",
    category: "amenity",
    selectableAsStart: true,
    selectableAsDestination: true,
    points: [
      {
        id: "stairs-escalators-upper-center",
        label: "Stairs & Escalators - Upper Center",
        floor: "upper",
        x: 462,
        y: 706,
        confidence: "medium",
        notes:
          "Upper overview shows a vertical circulation icon near the ticketing center.",
      },
      {
        id: "stairs-escalators-lower-west",
        label: "Stairs & Escalators - Lower West",
        floor: "lower",
        x: 317,
        y: 757,
        confidence: "medium",
        notes:
          "Lower overview shows a stairs/escalator icon on the west side.",
      },
      {
        id: "stairs-escalators-lower-east",
        label: "Stairs & Escalators - Lower East",
        floor: "lower",
        x: 675,
        y: 757,
        confidence: "medium",
        notes:
          "Lower overview shows a stairs/escalator icon on the east side.",
      },
    ],
  },
  ...Array.from({ length: 12 }, (_, index) => {
    const gateNumber = index + 1;
    const coordinates = GATE_COORDINATES[index];
    const point: LocationPoint = {
      id: `gate-${gateNumber}-door`,
      label: `Gate ${gateNumber}`,
      floor: "upper",
      x: coordinates[0],
      y: coordinates[1],
      confidence: "high",
    };

    return {
      id: `gate-${gateNumber}`,
      name: `Gate ${gateNumber}`,
      category: "gate",
      selectableAsStart: true,
      selectableAsDestination: true,
      points: [point],
    };
  }),
];

export const MCGHEE_TYSON_AIRPORT: Airport = {
  id: "mcghee-tyson",
  name: "McGhee Tyson Airport",
  floorMapBounds: MCGHEE_TYSON_FLOOR_MAP_BOUNDS,
  locationGroups: MCGHEE_TYSON_LOCATION_GROUPS,
};

import type { Airport, Landmark } from "@/types/landmark";
import type { LandmarkRoute } from "@/types/route";

export function findLandmarkById(airport: Airport, landmarkId: string) {
  return airport.landmarks.find((landmark) => landmark.id === landmarkId);
}

export function buildTemporaryRoute(
  airport: Airport,
  startId: string,
  destinationId: string,
): LandmarkRoute | null {
  const startIndex = airport.landmarks.findIndex(
    (landmark) => landmark.id === startId,
  );
  const destinationIndex = airport.landmarks.findIndex(
    (landmark) => landmark.id === destinationId,
  );

  if (startIndex === -1 || destinationIndex === -1) {
    return null;
  }

  const step = startIndex <= destinationIndex ? 1 : -1;
  const landmarks: Landmark[] = [];

  for (
    let index = startIndex;
    step > 0 ? index <= destinationIndex : index >= destinationIndex;
    index += step
  ) {
    landmarks.push(airport.landmarks[index]);
  }

  return {
    start: airport.landmarks[startIndex],
    destination: airport.landmarks[destinationIndex],
    landmarks,
  };
}

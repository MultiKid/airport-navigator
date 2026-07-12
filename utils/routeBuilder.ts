import type { Airport, LocationGroup, LocationPoint } from "@/types/landmark";
import type { LocationRoute } from "@/types/route";

export function getAllLocationPoints(airport: Airport) {
  return airport.locationGroups.flatMap((group) => group.points);
}

export function findLocationGroupById(airport: Airport, groupId: string) {
  return airport.locationGroups.find((group) => group.id === groupId);
}

export function findLocationPointById(airport: Airport, pointId: string) {
  return getAllLocationPoints(airport).find((point) => point.id === pointId);
}

export function getSelectableStartGroups(airport: Airport) {
  return airport.locationGroups.filter((group) => group.selectableAsStart);
}

export function getSelectableDestinationGroups(airport: Airport) {
  return airport.locationGroups.filter(
    (group) => group.selectableAsDestination,
  );
}

export function getDefaultPointIdForGroup(group?: LocationGroup) {
  return group?.points.length === 1 ? group.points[0].id : undefined;
}

export function buildTemporaryRoute(
  airport: Airport,
  startPointId: string,
  destinationPointId: string,
): LocationRoute | null {
  const points = getAllLocationPoints(airport);
  const startIndex = points.findIndex((point) => point.id === startPointId);
  const destinationIndex = points.findIndex(
    (point) => point.id === destinationPointId,
  );

  if (startIndex === -1 || destinationIndex === -1) {
    return null;
  }

  const step = startIndex <= destinationIndex ? 1 : -1;
  const routePoints: LocationPoint[] = [];

  for (
    let index = startIndex;
    step > 0 ? index <= destinationIndex : index >= destinationIndex;
    index += step
  ) {
    routePoints.push(points[index]);
  }

  return {
    start: points[startIndex],
    destination: points[destinationIndex],
    points: routePoints,
  };
}

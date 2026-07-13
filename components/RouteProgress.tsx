import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import type { FloorLevel } from "@/types/landmark";

export type RouteProgressItem = {
  id: string;
  label: string;
  floor: FloorLevel;
};

type RouteProgressProps = {
  points: RouteProgressItem[];
  currentIndex: number;
};

function formatFloor(floor: FloorLevel) {
  return floor === "upper" ? "Upper Level" : "Lower Level";
}

export function RouteProgress({ points, currentIndex }: RouteProgressProps) {
  return (
    <View style={styles.container}>
      {points.map((point, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === points.length - 1;

        return (
          <View key={point.id} style={styles.step}>
            <View style={styles.markerColumn}>
              <View
                style={[
                  styles.marker,
                  isCompleted && styles.completedMarker,
                  isCurrent && styles.currentMarker,
                ]}
              >
                {isCompleted ? (
                  <Ionicons name="checkmark" size={15} color="#ffffff" />
                ) : (
                  <Text
                    style={[
                      styles.markerText,
                      isCurrent && styles.currentMarkerText,
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              {!isLast && (
                <View
                  style={[
                    styles.connector,
                    isCompleted && styles.completedConnector,
                  ]}
                />
              )}
            </View>

            <View style={styles.labelColumn}>
              <Text
                style={[
                  styles.landmarkName,
                  isCurrent && styles.currentLandmarkName,
                ]}
              >
                {point.label}
              </Text>
              <Text style={styles.landmarkMeta}>
                {formatFloor(point.floor)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  step: {
    flexDirection: "row",
    minHeight: 62,
  },
  markerColumn: {
    alignItems: "center",
    marginRight: 14,
    width: 32,
  },
  marker: {
    alignItems: "center",
    backgroundColor: "#eef2f7",
    borderColor: "#d8dee8",
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  completedMarker: {
    backgroundColor: "#34c759",
    borderColor: "#34c759",
  },
  currentMarker: {
    backgroundColor: "#007aff",
    borderColor: "#007aff",
    shadowColor: "#007aff",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 2,
  },
  markerText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "800",
  },
  currentMarkerText: {
    color: "#ffffff",
  },
  connector: {
    backgroundColor: "#d8dee8",
    flex: 1,
    marginVertical: 4,
    width: 3,
  },
  completedConnector: {
    backgroundColor: "#34c759",
  },
  labelColumn: {
    flex: 1,
    paddingBottom: 22,
    paddingTop: 3,
  },
  landmarkName: {
    color: "#6b7280",
    fontSize: 17,
    fontWeight: "700",
  },
  currentLandmarkName: {
    color: "#111111",
  },
  landmarkMeta: {
    color: "#9ca3af",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
});

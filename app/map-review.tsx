import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import type {
  CoordinateConfidence,
  FloorLevel,
  FloorMapBounds,
  LocationGroup,
  LocationPoint,
} from "@/types/landmark";

const GRID_STEP = 250;
const MARKER_SIZE = 14;

type ReviewPoint = LocationPoint & {
  category: string;
  groupId: string;
  groupName: string;
};

function formatFloor(floor: FloorLevel) {
  return floor === "upper" ? "Upper Level" : "Lower Level";
}

function getConfidenceStyle(confidence?: CoordinateConfidence) {
  if (confidence === "low") {
    return styles.lowMarker;
  }

  if (confidence === "medium") {
    return styles.mediumMarker;
  }

  return styles.highMarker;
}

function buildTicks(max: number) {
  const ticks: number[] = [];

  for (let tick = 0; tick < max; tick += GRID_STEP) {
    ticks.push(tick);
  }

  if (ticks[ticks.length - 1] !== max) {
    ticks.push(max);
  }

  return ticks;
}

function getBounds(floor: FloorLevel) {
  return (
    MCGHEE_TYSON_AIRPORT.floorMapBounds.find(
      (bounds) => bounds.floor === floor,
    ) ?? MCGHEE_TYSON_AIRPORT.floorMapBounds[0]
  );
}

function getReviewPoints(groups: LocationGroup[]) {
  return groups.flatMap((group) =>
    group.points.map((point) => ({
      ...point,
      category: group.category,
      groupId: group.id,
      groupName: group.name,
    })),
  );
}

function CoordinateCanvas({
  bounds,
  points,
  selectedPointId,
  onSelectPoint,
}: {
  bounds: FloorMapBounds;
  points: ReviewPoint[];
  selectedPointId?: string;
  onSelectPoint: (point: ReviewPoint) => void;
}) {
  const windowDimensions = useWindowDimensions();
  const canvasWidth = Math.min(windowDimensions.width - 48, 720);
  const canvasHeight = Math.round((canvasWidth * bounds.height) / bounds.width);
  const xTicks = buildTicks(bounds.width);
  const yTicks = buildTicks(bounds.height);

  return (
    <View
      style={[
        styles.canvas,
        {
          height: canvasHeight,
          width: canvasWidth,
        },
      ]}
    >
      {xTicks.map((tick) => {
        const left = (tick / bounds.width) * canvasWidth;

        return (
          <View key={`x-${tick}`}>
            <View style={[styles.verticalGridLine, { left }]} />
            <Text style={[styles.xTickLabel, { left }]}>{tick}</Text>
          </View>
        );
      })}

      {yTicks.map((tick) => {
        const top = (tick / bounds.height) * canvasHeight;

        return (
          <View key={`y-${tick}`}>
            <View style={[styles.horizontalGridLine, { top }]} />
            <Text style={[styles.yTickLabel, { top }]}>{tick}</Text>
          </View>
        );
      })}

      {points.map((point) => {
        const left = (point.x / bounds.width) * canvasWidth;
        const top = (point.y / bounds.height) * canvasHeight;
        const isSelected = selectedPointId === point.id;

        return (
          <Pressable
            key={point.id}
            style={[
              styles.markerHitbox,
              {
                left,
                top,
              },
            ]}
            onPress={() => onSelectPoint(point)}
          >
            <View
              style={[
                styles.marker,
                getConfidenceStyle(point.confidence),
                isSelected && styles.selectedMarker,
              ]}
            />
            <Text
              numberOfLines={2}
              style={[styles.markerLabel, isSelected && styles.selectedLabel]}
            >
              {point.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PointDetail({ point }: { point?: ReviewPoint }) {
  if (!point) {
    return (
      <View style={styles.detailCard}>
        <Text style={styles.detailTitle}>Select a point</Text>
        <Text style={styles.detailMuted}>
          Tap any marker on the coordinate canvas to inspect its source data.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.detailCard}>
      <Text style={styles.detailTitle}>{point.label}</Text>
      <Text style={styles.detailLine}>group: {point.groupName}</Text>
      <Text style={styles.detailLine}>x: {point.x}</Text>
      <Text style={styles.detailLine}>y: {point.y}</Text>
      <Text style={styles.detailLine}>floor: {formatFloor(point.floor)}</Text>
      <Text style={styles.detailLine}>category: {point.category}</Text>
      <Text style={styles.detailLine}>
        confidence: {point.confidence ?? "high"}
      </Text>
      <Text style={styles.detailNotes}>
        {point.notes ?? "Marker is clear in the reference map."}
      </Text>
    </View>
  );
}

export default function MapReviewScreen() {
  const router = useRouter();
  const [selectedFloor, setSelectedFloor] = useState<FloorLevel>("upper");
  const [selectedPoint, setSelectedPoint] = useState<ReviewPoint>();
  const [expandedGroupIds, setExpandedGroupIds] = useState<string[]>([
    "pick-up-drop-off",
    "restrooms",
  ]);

  const reviewPoints = useMemo(
    () => getReviewPoints(MCGHEE_TYSON_AIRPORT.locationGroups),
    [],
  );
  const floorPoints = useMemo(
    () => reviewPoints.filter((point) => point.floor === selectedFloor),
    [reviewPoints, selectedFloor],
  );
  const bounds = getBounds(selectedFloor);

  const handleSelectFloor = (floor: FloorLevel) => {
    setSelectedFloor(floor);
    setSelectedPoint(undefined);
  };

  const handleToggleGroup = (groupId: string) => {
    setExpandedGroupIds((current) =>
      current.includes(groupId)
        ? current.filter((id) => id !== groupId)
        : [...current, groupId],
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111111" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Coordinate Review</Text>
        <Text style={styles.subtitle}>
          McGhee Tyson Airport grouped locations and exact points
        </Text>

        <View style={styles.segmentedControl}>
          {(["upper", "lower"] as FloorLevel[]).map((floor) => {
            const isActive = selectedFloor === floor;

            return (
              <Pressable
                key={floor}
                style={[
                  styles.segmentButton,
                  isActive && styles.activeSegmentButton,
                ]}
                onPress={() => handleSelectFloor(floor)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    isActive && styles.activeSegmentText,
                  ]}
                >
                  {formatFloor(floor)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.boundsRow}>
          <Text style={styles.boundsText}>width {bounds.width}</Text>
          <Text style={styles.boundsText}>height {bounds.height}</Text>
          <Text style={styles.boundsText}>{floorPoints.length} points</Text>
        </View>

        <CoordinateCanvas
          bounds={bounds}
          points={floorPoints}
          selectedPointId={selectedPoint?.id}
          onSelectPoint={setSelectedPoint}
        />

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, styles.highMarker]} />
            <Text style={styles.legendText}>High</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, styles.mediumMarker]} />
            <Text style={styles.legendText}>Medium</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, styles.lowMarker]} />
            <Text style={styles.legendText}>Low</Text>
          </View>
        </View>

        <PointDetail point={selectedPoint} />

        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>Grouped Coordinates</Text>
          {MCGHEE_TYSON_AIRPORT.locationGroups.map((group) => {
            const isExpanded = expandedGroupIds.includes(group.id);

            return (
              <View key={group.id} style={styles.groupBlock}>
                <Pressable
                  style={styles.groupRow}
                  onPress={() => handleToggleGroup(group.id)}
                >
                  <Ionicons
                    name={isExpanded ? "chevron-down" : "chevron-forward"}
                    size={18}
                    color="#6b7280"
                  />
                  <View style={styles.groupTextBlock}>
                    <Text style={styles.groupName}>{group.name}</Text>
                    <Text style={styles.groupMeta}>
                      {group.category} - {group.points.length} point
                      {group.points.length === 1 ? "" : "s"}
                    </Text>
                  </View>
                </Pressable>

                {isExpanded &&
                  group.points.map((point) => (
                    <Pressable
                      key={point.id}
                      style={styles.pointRow}
                      onPress={() => {
                        setSelectedFloor(point.floor);
                        setSelectedPoint({
                          ...point,
                          category: group.category,
                          groupId: group.id,
                          groupName: group.name,
                        });
                      }}
                    >
                      <Text style={[styles.tableCell, styles.nameCell]}>
                        {point.label}
                      </Text>
                      <Text style={styles.tableCell}>
                        {formatFloor(point.floor)}
                      </Text>
                      <Text style={styles.tableCell}>{point.x}</Text>
                      <Text style={styles.tableCell}>{point.y}</Text>
                      <Text style={styles.tableCell}>
                        {point.confidence ?? "high"}
                      </Text>
                    </Pressable>
                  ))}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7f8fb",
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  backButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 4,
    minHeight: 44,
  },
  backText: {
    color: "#111111",
    fontSize: 17,
    fontWeight: "700",
  },
  title: {
    color: "#111111",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    marginTop: 12,
  },
  subtitle: {
    color: "#6b7280",
    fontSize: 17,
    fontWeight: "600",
    marginTop: 8,
  },
  segmentedControl: {
    backgroundColor: "#e9edf3",
    borderRadius: 16,
    flexDirection: "row",
    gap: 4,
    marginTop: 24,
    padding: 4,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: 13,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
  },
  activeSegmentButton: {
    backgroundColor: "#ffffff",
  },
  segmentText: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "800",
  },
  activeSegmentText: {
    color: "#111111",
  },
  boundsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
    marginTop: 16,
  },
  boundsText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "800",
  },
  canvas: {
    alignSelf: "center",
    backgroundColor: "#ffffff",
    borderColor: "#d8dee8",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  verticalGridLine: {
    backgroundColor: "#eef2f7",
    bottom: 0,
    position: "absolute",
    top: 0,
    width: 1,
  },
  horizontalGridLine: {
    backgroundColor: "#eef2f7",
    height: 1,
    left: 0,
    position: "absolute",
    right: 0,
  },
  xTickLabel: {
    color: "#9ca3af",
    fontSize: 10,
    fontWeight: "700",
    position: "absolute",
    top: 4,
  },
  yTickLabel: {
    color: "#9ca3af",
    fontSize: 10,
    fontWeight: "700",
    left: 4,
    position: "absolute",
  },
  markerHitbox: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 28,
    minWidth: 120,
    padding: 4,
    position: "absolute",
    transform: [
      {
        translateX: -MARKER_SIZE / 2,
      },
      {
        translateY: -MARKER_SIZE / 2,
      },
    ],
  },
  marker: {
    borderRadius: MARKER_SIZE / 2,
    height: MARKER_SIZE,
    marginRight: 5,
    width: MARKER_SIZE,
  },
  highMarker: {
    backgroundColor: "#007aff",
    borderColor: "#007aff",
    borderWidth: 1,
  },
  mediumMarker: {
    backgroundColor: "#ff9500",
    borderColor: "#ff9500",
    borderWidth: 1,
  },
  lowMarker: {
    backgroundColor: "#ffffff",
    borderColor: "#ff3b30",
    borderWidth: 2,
  },
  selectedMarker: {
    borderColor: "#111111",
    borderWidth: 2,
    height: 18,
    width: 18,
  },
  markerLabel: {
    color: "#374151",
    fontSize: 10,
    fontWeight: "800",
    maxWidth: 105,
  },
  selectedLabel: {
    color: "#111111",
    fontSize: 11,
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    marginTop: 14,
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  legendMarker: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  legendText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "800",
  },
  detailCard: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    padding: 18,
  },
  detailTitle: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 10,
  },
  detailLine: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 23,
  },
  detailMuted: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
  },
  detailNotes: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    marginTop: 10,
  },
  tableCard: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    padding: 18,
  },
  tableTitle: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
  },
  groupBlock: {
    borderBottomColor: "#eef2f7",
    borderBottomWidth: 1,
  },
  groupRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 54,
  },
  groupTextBlock: {
    flex: 1,
  },
  groupName: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "800",
  },
  groupMeta: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3,
  },
  pointRow: {
    alignItems: "center",
    backgroundColor: "#fbfcfe",
    flexDirection: "row",
    minHeight: 42,
    paddingLeft: 26,
  },
  tableCell: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "700",
    paddingHorizontal: 6,
    width: 76,
  },
  nameCell: {
    flex: 1,
    minWidth: 150,
  },
});

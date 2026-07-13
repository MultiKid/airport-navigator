import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { RouteProgress } from "@/components/RouteProgress";
import { RoutingCanvas } from "@/components/RoutingCanvas";
import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { MCGHEE_TYSON_ROUTING_GRAPH } from "@/data/mcgheeTysonRouting";
import type { FloorLevel } from "@/types/landmark";
import { calculateRoute, getRouteFloorSummaries } from "@/utils/routing";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatFloor(floor: FloorLevel) {
  return floor === "upper" ? "Upper Level" : "Lower Level";
}

function getBounds(floor: FloorLevel) {
  return (
    MCGHEE_TYSON_AIRPORT.floorMapBounds.find(
      (bounds) => bounds.floor === floor,
    ) ?? MCGHEE_TYSON_AIRPORT.floorMapBounds[0]
  );
}

export default function NavigationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const startPointId = readParam(params.startPointId);
  const destinationPointId = readParam(params.destinationPointId);
  const [currentLandmarkIndex, setCurrentLandmarkIndex] = useState(0);

  const route =
    startPointId && destinationPointId
      ? calculateRoute(
          MCGHEE_TYSON_AIRPORT,
          MCGHEE_TYSON_ROUTING_GRAPH,
          startPointId,
          destinationPointId,
        )
      : null;

  if (!route) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <Text style={styles.title}>Route unavailable</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/")}
          >
            <Text style={styles.primaryButtonText}>Return Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const nextCheckpoint = route.checkpoints[currentLandmarkIndex + 1];
  const progressText = `${currentLandmarkIndex + 1} of ${
    route.checkpoints.length
  } checkpoints`;
  const floorSummaries = getRouteFloorSummaries(route, currentLandmarkIndex);

  const handleFoundLandmark = () => {
    const nextIndex = currentLandmarkIndex + 1;

    if (nextIndex >= route.checkpoints.length - 1) {
      router.replace({
        pathname: "/arrival",
        params: {
          destinationPointId: route.destinationNode.locationPointId,
        },
      });
      return;
    }

    setCurrentLandmarkIndex(nextIndex);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.warningCard}>
          <Text style={styles.warningTitle}>Prototype routing data</Text>
          <Text style={styles.warningText}>
            Follow this only as a development routing preview.
          </Text>
        </View>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>Navigating to</Text>
          <Text style={styles.title}>{route.destinationNode.name}</Text>
          <Text style={styles.progress}>{progressText}</Text>
        </View>

        {floorSummaries.map((summary) => (
          <View key={summary.floor} style={styles.section}>
            <Text style={styles.sectionTitle}>{formatFloor(summary.floor)}</Text>
            <RoutingCanvas
              bounds={getBounds(summary.floor)}
              nodes={summary.nodes}
              routeSegments={summary.segments}
              showBranchDestinationLabels={false}
            />
          </View>
        ))}

        {route.floorTransitions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Floor Transitions</Text>
            {route.floorTransitions.map((transition) => (
              <Text key={transition.edgeId} style={styles.transitionText}>
                {transition.type}: {formatFloor(transition.fromFloor)} to{" "}
                {formatFloor(transition.toFloor)}
              </Text>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <RouteProgress
            points={route.checkpoints.map((checkpoint) => ({
              id: checkpoint.id,
              label: checkpoint.label,
              floor: checkpoint.floor,
            }))}
            currentIndex={currentLandmarkIndex}
          />
        </View>

        <View style={styles.nextCard}>
          <View style={styles.nextIcon}>
            <Ionicons name="search" size={24} color="#007aff" />
          </View>
          <View style={styles.nextTextGroup}>
            <Text style={styles.nextLabel}>Next landmark</Text>
            <Text style={styles.nextName}>
              {nextCheckpoint?.label ?? route.destinationNode.name}
            </Text>
          </View>
        </View>

        <Pressable style={styles.primaryButton} onPress={handleFoundLandmark}>
          <Text style={styles.primaryButtonText}>I Found It</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7f8fb",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 36,
  },
  warningCard: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
    padding: 16,
  },
  warningTitle: {
    color: "#9a3412",
    fontSize: 15,
    fontWeight: "900",
  },
  warningText: {
    color: "#9a3412",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginTop: 4,
  },
  header: {
    marginBottom: 24,
    marginTop: 6,
  },
  eyebrow: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  title: {
    color: "#111111",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
  },
  progress: {
    color: "#007aff",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 10,
  },
  section: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 20,
    padding: 20,
  },
  sectionTitle: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 18,
  },
  nextCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: "row",
    gap: 16,
    marginBottom: 24,
    padding: 20,
  },
  nextIcon: {
    alignItems: "center",
    backgroundColor: "#f0f6ff",
    borderRadius: 18,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  nextTextGroup: {
    flex: 1,
  },
  nextLabel: {
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 5,
    textTransform: "uppercase",
  },
  nextName: {
    color: "#111111",
    fontSize: 22,
    fontWeight: "800",
  },
  transitionText: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 23,
    marginBottom: 8,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#007aff",
    borderRadius: 18,
    justifyContent: "center",
    minHeight: 60,
    shadowColor: "#007aff",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 3,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
  },
});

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
import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { buildTemporaryRoute } from "@/utils/routeBuilder";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function NavigationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const startPointId = readParam(params.startPointId);
  const destinationPointId = readParam(params.destinationPointId);
  const [currentIndex, setCurrentIndex] = useState(0);

  const route =
    startPointId && destinationPointId
      ? buildTemporaryRoute(
          MCGHEE_TYSON_AIRPORT,
          startPointId,
          destinationPointId,
        )
      : null;

  if (!route) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <Text style={styles.title}>Route unavailable</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.replace("/")}>
            <Text style={styles.primaryButtonText}>Return Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const nextPoint = route.points[currentIndex + 1];
  const progressText = `${currentIndex + 1} of ${route.points.length} landmarks`;

  const handleFoundLandmark = () => {
    const nextIndex = currentIndex + 1;

    if (nextIndex >= route.points.length - 1) {
      router.replace({
        pathname: "/arrival",
        params: {
          destinationPointId: route.destination.id,
        },
      });
      return;
    }

    setCurrentIndex(nextIndex);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Navigating to</Text>
          <Text style={styles.title}>{route.destination.label}</Text>
          <Text style={styles.progress}>{progressText}</Text>
        </View>

        <View style={styles.section}>
          <RouteProgress points={route.points} currentIndex={currentIndex} />
        </View>

        <View style={styles.nextCard}>
          <View style={styles.nextIcon}>
            <Ionicons name="search" size={24} color="#007aff" />
          </View>
          <View style={styles.nextTextGroup}>
            <Text style={styles.nextLabel}>Next landmark</Text>
            <Text style={styles.nextName}>
              {nextPoint?.label ?? route.destination.label}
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
  header: {
    marginBottom: 24,
    marginTop: 18,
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
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 2,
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

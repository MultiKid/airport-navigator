import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import type { LocationGroup } from "@/types/landmark";
import {
  findLocationGroupById,
  getDefaultPointIdForGroup,
  getSelectableDestinationGroups,
  getSelectableStartGroups,
} from "@/utils/routeBuilder";

const HOME_TITLE = "GateGuide";
const STARTING_LOCATION_LABEL = "Starting Location";
const DESTINATION_LABEL = "Destination";
const START_BUTTON_LABEL = "Start Navigation";
const REVIEW_COORDINATES_LABEL = "Review Map Coordinates";
const EDIT_ROUTING_GRAPH_LABEL = "Edit Routing Graph";
const SAME_LOCATION_ERROR =
  "Choose a different destination before starting navigation.";
const DEFAULT_STARTING_GROUP_ID = "ticket-counter";
const DEFAULT_DESTINATION_GROUP_ID = "tsa-security-checkpoint";

type PointSelectionRequest = {
  role: "start" | "destination";
  group: LocationGroup;
  resolvedStartPointId?: string;
};

type DropdownProps = {
  label: string;
  options: LocationGroup[];
  selectedId: string;
  onChange: (id: string) => void;
};

function getGroupName(groups: LocationGroup[], id: string) {
  return groups.find((group) => group.id === id)?.name ?? "";
}

function Dropdown({ label, options, selectedId, onChange }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedName = getGroupName(options, selectedId);

  const handleSelect = (groupId: string) => {
    onChange(groupId);
    setIsOpen(false);
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.select} onPress={() => setIsOpen(true)}>
        <Text style={styles.selectText}>{selectedName}</Text>
        <Ionicons name="chevron-down" size={20} color="#007aff" />
      </Pressable>

      <Modal
        animationType="fade"
        transparent
        visible={isOpen}
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setIsOpen(false)}>
          <View style={styles.menu}>
            <ScrollView>
              {options.map((group) => (
                <Pressable
                  key={group.id}
                  style={styles.menuItem}
                  onPress={() => handleSelect(group.id)}
                >
                  <Text style={styles.menuItemText}>{group.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function Index() {
  const router = useRouter();
  const startGroups = getSelectableStartGroups(MCGHEE_TYSON_AIRPORT);
  const destinationGroups = getSelectableDestinationGroups(MCGHEE_TYSON_AIRPORT);
  const [startingGroupId, setStartingGroupId] = useState(
    DEFAULT_STARTING_GROUP_ID,
  );
  const [destinationGroupId, setDestinationGroupId] = useState(
    DEFAULT_DESTINATION_GROUP_ID,
  );
  const [startingPointId, setStartingPointId] = useState<string | undefined>(
    getDefaultPointIdForGroup(
      findLocationGroupById(MCGHEE_TYSON_AIRPORT, DEFAULT_STARTING_GROUP_ID),
    ),
  );
  const [destinationPointId, setDestinationPointId] = useState<
    string | undefined
  >(
    getDefaultPointIdForGroup(
      findLocationGroupById(MCGHEE_TYSON_AIRPORT, DEFAULT_DESTINATION_GROUP_ID),
    ),
  );
  const [pointSelectionRequest, setPointSelectionRequest] =
    useState<PointSelectionRequest>();
  const [errorMessage, setErrorMessage] = useState("");

  const navigateToPreview = (resolvedStartPointId: string, resolvedDestPointId: string) => {
    if (resolvedStartPointId === resolvedDestPointId) {
      setErrorMessage(SAME_LOCATION_ERROR);
      return;
    }

    setErrorMessage("");
    router.push({
      pathname: "/route-preview",
      params: {
        startPointId: resolvedStartPointId,
        destinationPointId: resolvedDestPointId,
      },
    });
  };

  const handleStartNavigation = () => {
    const startGroup = findLocationGroupById(
      MCGHEE_TYSON_AIRPORT,
      startingGroupId,
    );
    const destinationGroup = findLocationGroupById(
      MCGHEE_TYSON_AIRPORT,
      destinationGroupId,
    );

    if (!startGroup || !destinationGroup) {
      setErrorMessage("Choose a valid starting location and destination.");
      return;
    }

    const resolvedStartPointId =
      startingPointId ?? getDefaultPointIdForGroup(startGroup);

    if (!resolvedStartPointId) {
      setPointSelectionRequest({
        role: "start",
        group: startGroup,
      });
      return;
    }

    const resolvedDestinationPointId =
      destinationPointId ?? getDefaultPointIdForGroup(destinationGroup);

    if (!resolvedDestinationPointId) {
      setPointSelectionRequest({
        role: "destination",
        group: destinationGroup,
        resolvedStartPointId,
      });
      return;
    }

    navigateToPreview(resolvedStartPointId, resolvedDestinationPointId);
  };

  const handlePointSelected = (pointId: string) => {
    if (!pointSelectionRequest) {
      return;
    }

    if (pointSelectionRequest.role === "start") {
      setStartingPointId(pointId);

      const destinationGroup = findLocationGroupById(
        MCGHEE_TYSON_AIRPORT,
        destinationGroupId,
      );
      const resolvedDestinationPointId =
        destinationPointId ?? getDefaultPointIdForGroup(destinationGroup);

      if (!resolvedDestinationPointId && destinationGroup) {
        setPointSelectionRequest({
          role: "destination",
          group: destinationGroup,
          resolvedStartPointId: pointId,
        });
        return;
      }

      if (resolvedDestinationPointId) {
        setPointSelectionRequest(undefined);
        navigateToPreview(pointId, resolvedDestinationPointId);
      }

      return;
    }

    setDestinationPointId(pointId);

    if (pointSelectionRequest.resolvedStartPointId) {
      setPointSelectionRequest(undefined);
      navigateToPreview(pointSelectionRequest.resolvedStartPointId, pointId);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.logo}>
            <Ionicons name="airplane" size={34} color="#007aff" />
          </View>
          <Text style={styles.title}>{HOME_TITLE}</Text>
          <Text style={styles.subtitle}>{MCGHEE_TYSON_AIRPORT.name}</Text>
        </View>

        <View style={styles.form}>
          <Dropdown
            label={STARTING_LOCATION_LABEL}
            options={startGroups}
            selectedId={startingGroupId}
            onChange={(id) => {
              const group = findLocationGroupById(MCGHEE_TYSON_AIRPORT, id);
              setStartingGroupId(id);
              setStartingPointId(getDefaultPointIdForGroup(group));
              setErrorMessage("");
            }}
          />
          <Dropdown
            label={DESTINATION_LABEL}
            options={destinationGroups}
            selectedId={destinationGroupId}
            onChange={(id) => {
              const group = findLocationGroupById(MCGHEE_TYSON_AIRPORT, id);
              setDestinationGroupId(id);
              setDestinationPointId(getDefaultPointIdForGroup(group));
              setErrorMessage("");
            }}
          />
        </View>

        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <Pressable style={styles.button} onPress={handleStartNavigation}>
          <Text style={styles.buttonText}>{START_BUTTON_LABEL}</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/map-review")}
        >
          <Text style={styles.secondaryButtonText}>
            {REVIEW_COORDINATES_LABEL}
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/route-editor")}
        >
          <Text style={styles.secondaryButtonText}>
            {EDIT_ROUTING_GRAPH_LABEL}
          </Text>
        </Pressable>
      </View>

      <Modal
        animationType="fade"
        transparent
        visible={Boolean(pointSelectionRequest)}
        onRequestClose={() => setPointSelectionRequest(undefined)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.pointMenu}>
            <Text style={styles.pointMenuTitle}>
              Which {pointSelectionRequest?.role === "start" ? "starting" : "destination"} point?
            </Text>
            <Text style={styles.pointMenuSubtitle}>
              {pointSelectionRequest?.group.name}
            </Text>
            <ScrollView>
              {pointSelectionRequest?.group.points.map((point) => (
                <Pressable
                  key={point.id}
                  style={styles.pointMenuItem}
                  onPress={() => handlePointSelected(point.id)}
                >
                  <Text style={styles.pointMenuItemText}>{point.label}</Text>
                  <Text style={styles.pointMenuMeta}>
                    {point.floor === "upper" ? "Upper Level" : "Lower Level"}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable
              style={styles.cancelButton}
              onPress={() => setPointSelectionRequest(undefined)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 24,
    paddingTop: 52,
  },
  header: {
    alignItems: "center",
    marginBottom: 38,
  },
  logo: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 24,
    borderWidth: 1,
    height: 76,
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    width: 76,
    elevation: 3,
  },
  title: {
    color: "#111111",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    textAlign: "center",
  },
  subtitle: {
    color: "#6b7280",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    textAlign: "center",
  },
  form: {
    gap: 20,
    marginBottom: 28,
  },
  field: {
    gap: 10,
  },
  label: {
    color: "#2f3744",
    fontSize: 15,
    fontWeight: "700",
  },
  select: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e5e9f0",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 58,
    paddingHorizontal: 18,
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 2,
  },
  selectText: {
    color: "#111111",
    fontSize: 17,
    fontWeight: "600",
  },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(17, 24, 39, 0.32)",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  menu: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    maxHeight: "82%",
    overflow: "hidden",
    width: "100%",
  },
  menuItem: {
    borderBottomColor: "#edf1f7",
    borderBottomWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 17,
  },
  menuItemText: {
    color: "#111111",
    fontSize: 17,
    fontWeight: "600",
  },
  button: {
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
  errorText: {
    color: "#d92d20",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginBottom: 16,
    textAlign: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#d8dee8",
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    marginTop: 14,
    minHeight: 54,
  },
  secondaryButtonText: {
    color: "#007aff",
    fontSize: 16,
    fontWeight: "800",
  },
  pointMenu: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    maxHeight: "82%",
    padding: 20,
    width: "100%",
  },
  pointMenuTitle: {
    color: "#111111",
    fontSize: 22,
    fontWeight: "800",
  },
  pointMenuSubtitle: {
    color: "#6b7280",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 14,
    marginTop: 6,
  },
  pointMenuItem: {
    borderBottomColor: "#edf1f7",
    borderBottomWidth: 1,
    paddingVertical: 14,
  },
  pointMenuItemText: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "800",
  },
  pointMenuMeta: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },
  cancelButton: {
    alignItems: "center",
    minHeight: 48,
    justifyContent: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#007aff",
    fontSize: 16,
    fontWeight: "800",
  },
});

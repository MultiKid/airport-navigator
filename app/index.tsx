import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import type { Landmark } from "@/types/landmark";

const HOME_TITLE = "GateGuide";
const STARTING_LOCATION_LABEL = "Starting Location";
const DESTINATION_LABEL = "Destination";
const START_BUTTON_LABEL = "Start Navigation";
const SAME_LOCATION_ERROR =
  "Choose a different destination before starting navigation.";
const DEFAULT_STARTING_LANDMARK_ID = "ticket-counter";
const DEFAULT_DESTINATION_LANDMARK_ID = "tsa-security-checkpoint";

type DropdownProps = {
  label: string;
  options: Landmark[];
  selectedId: string;
  onChange: (id: string) => void;
};

function getLandmarkName(landmarks: Landmark[], id: string) {
  return landmarks.find((landmark) => landmark.id === id)?.name ?? "";
}

function Dropdown({ label, options, selectedId, onChange }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedName = getLandmarkName(options, selectedId);

  const handleSelect = (landmarkId: string) => {
    onChange(landmarkId);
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
            {options.map((landmark) => (
              <Pressable
                key={landmark.id}
                style={styles.menuItem}
                onPress={() => handleSelect(landmark.id)}
              >
                <Text style={styles.menuItemText}>{landmark.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function Index() {
  const router = useRouter();
  const [startingLocationId, setStartingLocationId] = useState(
    DEFAULT_STARTING_LANDMARK_ID,
  );
  const [destinationId, setDestinationId] = useState(
    DEFAULT_DESTINATION_LANDMARK_ID,
  );
  const [errorMessage, setErrorMessage] = useState("");
  const landmarks = MCGHEE_TYSON_AIRPORT.landmarks;

  const handleStartNavigation = () => {
    if (startingLocationId === destinationId) {
      setErrorMessage(SAME_LOCATION_ERROR);
      return;
    }

    setErrorMessage("");
    router.push({
      pathname: "/route-preview",
      params: {
        startId: startingLocationId,
        destinationId,
      },
    });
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
            options={landmarks}
            selectedId={startingLocationId}
            onChange={(id) => {
              setStartingLocationId(id);
              setErrorMessage("");
            }}
          />
          <Dropdown
            label={DESTINATION_LABEL}
            options={landmarks}
            selectedId={destinationId}
            onChange={(id) => {
              setDestinationId(id);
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
      </View>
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
});

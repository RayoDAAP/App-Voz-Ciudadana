import { Pressable, StyleSheet, Text, View } from "react-native";

type Role = "user" | "admin";

interface Props {
  role: Role;
  setRole: (role: Role) => void;
}

export default function RoleSwitch({ role, setRole }: Props) {
  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.option, role === "user" && styles.active]}
        onPress={() => setRole("user")}
      >
        <Text style={styles.text}>User</Text>
      </Pressable>

      <Pressable
        style={[styles.option, role === "admin" && styles.active]}
        onPress={() => setRole("admin")}
      >
        <Text style={styles.text}>Admin</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#E5E5EA", // iOS gray
    borderRadius: 12,
    marginBottom: 24,
    padding: 4,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  active: {
    backgroundColor: "#FFFFFF",
  },
  text: {
    fontSize: 16,
    fontWeight: "500",
  },
});

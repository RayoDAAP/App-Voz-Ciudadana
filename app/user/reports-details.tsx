import { AuthContext } from "@/src/context/AuthContext";
import { ReportsContext } from "@/src/context/ReportsContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useContext } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UserReportDetails() {
  const { id } = useLocalSearchParams();
  const { reports } = useContext(ReportsContext);
  const { user } = useContext(AuthContext);
  const router = useRouter();

  const report = reports.find((r) => r.id === id && r.userId === user?.id);

  if (!report) {
    return (
      <View style={styles.container}>
        <Text>Reporte no encontrado</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>{report.categoria}</Text>

        <Text style={styles.label}>Descripción:</Text>
        <Text style={styles.text}>{report.descripcion}</Text>

        <Text style={styles.label}>Estado:</Text>
        <Text style={styles.text}>{report.estado}</Text>

        <Text style={styles.label}>Ubicación:</Text>
        <Text style={styles.text}>
          {report.ubicacion.calle} #{report.ubicacion.numero},{" "}
          {report.ubicacion.colonia}, CP {report.ubicacion.codigoPostal}
        </Text>

        {report.fotos?.length > 0 && (
          <>
            <Text style={styles.label}>Imágenes de evidencia (Usuario):</Text>
            {report.fotos.map((uri, index) => (
              <Image key={`user-foto-${index}`} source={{ uri }} style={styles.image} />
            ))}
          </>
        )}

        {report.fotos_completado && report.fotos_completado.length > 0 && (
          <>
            <Text style={styles.label}>Evidencia de finalización:</Text>
            {report.fotos_completado.map((uri, index) => (
              <Image key={`admin-foto-${index}`} source={{ uri }} style={styles.image} />
            ))}
          </>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Volver</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F2F2F7",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 16,
  },
  label: {
    fontWeight: "600",
    marginTop: 12,
  },
  text: {
    marginTop: 4,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginTop: 10,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "600",
  },
});

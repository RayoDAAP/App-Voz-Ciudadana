import { ReportsContext } from "@/src/context/ReportsContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useContext } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ReportDetails() {
  const { id } = useLocalSearchParams();
  const { reports, updateReportStatus } = useContext(ReportsContext);
  const router = useRouter();

  const report = reports.find((r) => r.id === id);

  const handleFinalizeReport = () => {
    Alert.alert(
      "Advertencia",
      "Una vez que marques este reporte como completado ya no podrás modificar su estado. ¿Deseas continuar y subir una foto de evidencia?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Continuar",
          onPress: async () => {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
              Alert.alert("Permiso denegado", "Se requiere acceso a la galería.");
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              quality: 0.7,
            });
            if (!result.canceled && result.assets.length > 0) {
              updateReportStatus(report!.id, "finalizado", [result.assets[0].uri]);
            } else {
              Alert.alert("Aviso", "Se requiere una foto de evidencia para finalizar el reporte.");
            }
          },
        },
      ]
    );
  };

  if (!report) {
    return (
      <View style={styles.container}>
        <Text>Reporte no encontrado</Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right", "bottom"]}
    >
      <ScrollView>
        <Text style={styles.title}>{report.categoria}</Text>

        <Text style={styles.label}>Enviado por:</Text>
        <Text style={styles.text}>{report.userNombre}</Text>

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
            <Text style={styles.label}>Imágenes:</Text>
            {report.fotos.map((uri, index) => (
              <Image key={`foto-${index}`} source={{ uri }} style={styles.image} />
            ))}
          </>
        )}

        {report.fotos_completado && report.fotos_completado.length > 0 && (
          <>
            <Text style={styles.label}>Evidencia de finalización:</Text>
            {report.fotos_completado.map((uri, index) => (
              <Image key={`evidencia-${index}`} source={{ uri }} style={styles.image} />
            ))}
          </>
        )}

        {report.estado !== "finalizado" && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => updateReportStatus(report.id, "en_proceso")}
            >
              <Text style={styles.buttonText}>Marcar en proceso</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                [styles.button, { backgroundColor: "#34C759" }],
                pressed && styles.buttonPressed,
              ]}
              onPress={handleFinalizeReport}
            >
              <Text style={styles.buttonText}>Marcar como resuelto</Text>
            </Pressable>
          </>
        )}

        <Pressable
          style={({ pressed }) => [
            [styles.button, { backgroundColor: "#999" }],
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
    marginTop: 16,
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

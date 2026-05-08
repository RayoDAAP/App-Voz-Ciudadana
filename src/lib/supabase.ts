import { createClient } from "@supabase/supabase-js";
import * as FileSystem from 'expo-file-system';
import { Alert } from 'react-native';

const supabaseUrl = "https://gdiowyibjkfxvwlvetcc.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkaW93eWliamtmeHZ3bHZldGNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNDA3NzYsImV4cCI6MjA4ODkxNjc3Nn0.6balDrtEhpWE2K3o4Bj1S2Y7gQmUPzgpdg5YQl4S2cU";

export const supabase = createClient(supabaseUrl, supabaseKey);

export const uploadImageToSupabase = async (uri: string): Promise<string | null> => {
  try {
    const fileName = `reporte_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`;

    const formData = new FormData();
    formData.append('file', {
      uri: uri,
      name: fileName,
      type: 'image/jpeg',
    } as any);

    const { data, error } = await supabase.storage
      .from('reportes')
      .upload(fileName, formData);

    if (error) {
      console.error('Error uploading to Supabase:', error);
      Alert.alert("Error de Supabase", JSON.stringify(error));
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('reportes')
      .getPublicUrl(fileName);

    return publicUrl;
  } catch (error: any) {
    console.error('Error in uploadImageToSupabase:', error);
    Alert.alert("Error en la subida", error?.message || JSON.stringify(error));
    return null;
  }
};

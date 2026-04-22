import { Ionicons } from '@expo/vector-icons';
import { Camera } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { useEffect, useState } from "react";
import { Alert, Dimensions, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { height: windowHeight } = Dimensions.get('window');

export default function Index() {
  const [image, setImage] = useState<string | null>(null);
  const [savedImages, setSavedImages] = useState<string[]>([]);

  const loadSavedImages = async () => {
    try {
      if (!FileSystem.documentDirectory) return;
      const files = await FileSystem.readDirectoryAsync(FileSystem.documentDirectory);

      const imageFiles = files
        .filter((file) => file.startsWith('IMG_') && file.endsWith('.jpg'))
        .sort((a, b) => b.localeCompare(a))
        .map((file) => FileSystem.documentDirectory + file);

      setSavedImages(imageFiles);
    } catch (e) {
      console.error("Gagal meload gambar:", e);
    }
  };

  useEffect(() => {
    loadSavedImages();
  }, []);

  // OPEN CAMERA
  const openCamera = async () => {
    const permission = await Camera.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Error", "Camera permission is required!");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // OPEN GALLERY
  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Error", "Gallery permission is required!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // SAVE IMAGE 
  const saveImage = async () => {
    if (!image) {
      Alert.alert("Peringatan", "Tidak ada gambar! Silahkan ambil foto atau pilih dari galeri terlebih dahulu.");
      return;
    }

    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Error", "Media library permission is required to save photos!");
        return;
      }

      const newPath = FileSystem.documentDirectory + `IMG_${Date.now()}.jpg`;

      await FileSystem.copyAsync({
        from: image,
        to: newPath,
      });

      await MediaLibrary.saveToLibraryAsync(newPath);

      // Reload timeline grid
      await loadSavedImages();

      Alert.alert("Sukses!", "Gambar berhasil disimpan! Coba scroll ke bawah untuk melihat hasilnya.");
    } catch (error: any) {
      console.error("Save image error: ", error);
      Alert.alert("Error", `Gagal menyimpan gambar: ${error.message || 'Unknown error. Check console.'}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logoText}>
              MEDIA<Text style={{ color: '#c084fc' }}>:GRID</Text>
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconCircle}>
              <Ionicons name="notifications" size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle}>
              <Ionicons name="settings" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.pillContainer}>
          <View style={styles.pillActive}>
            <Text style={styles.pillTextActive}>Alif Argha Putra</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>00000108837</Text>
          </View>
        </View>

        <View style={styles.mainCanvas}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderTitle}>Pick Your Vibe</Text>
              <Ionicons name="image-outline" size={48} color="#333" style={{ marginTop: 10 }} />
            </View>
          )}
        </View>

        {savedImages.length > 0 && (
          <View style={styles.gridSection}>
            <Text style={styles.sectionTitle}>Saved Vibes ✨</Text>
            <View style={styles.gridContainer}>
              {savedImages.map((uri, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.gridItem}
                  activeOpacity={0.8}
                  onPress={() => setImage(uri)}
                >
                  <Image source={{ uri }} style={styles.gridImage} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

      </ScrollView>

      <View style={styles.floatingNav}>
        <TouchableOpacity style={styles.navButton} onPress={openGallery}>
          <Ionicons name="images" size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.centerNavButton} onPress={openCamera}>
          <Ionicons name="camera" size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={saveImage}
        >
          <Ionicons name="download" size={24} color={image ? "#fff" : "#444"} />
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingBottom: 130, // Ruang lega agar bagian bawah grid tidak tertutup floating bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  logoText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  pillActive: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#ffffff',
  },
  pillText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  mainCanvas: {
    height: windowHeight * 0.55, // Set tinggi canvas tetap proposional terhadap layar
    marginHorizontal: 10,
    marginBottom: 40,
    backgroundColor: '#0a0a0a',
    borderRadius: 40,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1a1a1a',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderTitle: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: -1,
  },

  // Styles for Grid Layout
  gridSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%', // Kurang lebih setengah layar
    height: 220,
    backgroundColor: '#1a1a1a',
    borderRadius: 30, // Mengincar lekukan besar membulat referensi
    overflow: 'hidden',
    marginBottom: 16, // Jarak vertikal antar item
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  // Floating Nav
  floatingNav: {
    position: 'absolute',
    bottom: 25,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 26, 26, 0.85)',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 40,
    gap: 40,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  navButton: {
    padding: 5,
  },
  centerNavButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#d946ef',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#d946ef',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  }
});

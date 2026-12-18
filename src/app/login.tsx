import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../lib/AuthContext";

const PESAN_ERROR: Record<string, string> = {
  "auth/popup-closed-by-user": "Jendela login ditutup sebelum selesai. Coba lagi.",
  "auth/popup-blocked": "Popup diblokir browser. Izinkan popup untuk situs ini.",
  "auth/cancelled-popup-request": "Permintaan login dibatalkan. Coba lagi.",
  "auth/unauthorized-domain": "Domain ini belum diizinkan di Firebase Authentication.",
  "auth/network-request-failed": "Koneksi internet bermasalah.",
  "app/web-only": "Login Google hanya tersedia di versi web. Buka aplikasi lewat browser.",
};

export default function Login() {
  const { user, loading, loginWithGoogle } = useAuth();
  const [pesan, setPesan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  if (user) return <Redirect href="/" />;

  const masuk = async () => {
    setSubmitting(true);
    setPesan("");
    try {
      await loginWithGoogle();
    } catch (e: any) {
      console.error(e?.code, e?.message);
      setPesan(PESAN_ERROR[e?.code] || "Login gagal. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  return (
    <View style={s.layar}>
      <View style={s.kartu}>
        <Text style={s.judul}>☕ Katalog Kopi Aceh</Text>
        <Text style={s.sub}>Masuk untuk melanjutkan ke aplikasi.</Text>
        <Pressable style={[s.tombol, submitting && { opacity: 0.6 }]} onPress={masuk} disabled={submitting}>
          <Text style={s.teks}>G  Masuk dengan Google</Text>
        </Pressable>
        {pesan !== "" && <Text style={s.error}>{pesan}</Text>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#f6f1ea", justifyContent: "center", alignItems: "center", padding: 16 },
  kartu: { width: "100%", maxWidth: 380, backgroundColor: "#fff", borderRadius: 16, padding: 24, alignItems: "center" },
  judul: { fontSize: 22, fontWeight: "bold", color: "#4a2c17", marginBottom: 8 },
  sub: { color: "#6b5646", marginBottom: 20 },
  tombol: { borderWidth: 1, borderColor: "#c9b9a6", borderRadius: 8, paddingVertical: 12, paddingHorizontal: 16, width: "100%", alignItems: "center" },
  teks: { fontSize: 16 },
  error: { color: "#b3261e", marginTop: 12, textAlign: "center" },
});
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { adaLaravel, apiGet } from "./api";

type AppUser = { name: string; email: string; avatar: string | null };
type Ctx = {
  user: AppUser | null;
  loading: boolean;
  loginWithGoogle: () => Promise<unknown>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Ctx>(null as unknown as Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fu) => {
      if (!fu) { setUser(null); setLoading(false); return; }
      try {
        if (adaLaravel) {
          const data = await apiGet("/me"); // Laravel memverifikasi token
          setUser({ name: data.name, email: data.email, avatar: data.avatar });
        } else {
          setUser({ name: fu.displayName ?? "Pengguna", email: fu.email ?? "", avatar: fu.photoURL });
        }
      } catch (e) {
        console.error("Gagal sinkron dengan Laravel:", e);
        await signOut(auth);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const loginWithGoogle = () => {
    if (Platform.OS !== "web") {
      return Promise.reject({ code: "app/web-only" });
    }
    return signInWithPopup(auth, googleProvider);
  };
  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
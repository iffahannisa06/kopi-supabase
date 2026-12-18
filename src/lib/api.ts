import { auth } from "./firebase";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
export const adaLaravel = !!API_URL;

export async function apiGet(path: string) {
  const token = await auth.currentUser?.getIdToken();
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("API " + res.status);
  return res.json();
}
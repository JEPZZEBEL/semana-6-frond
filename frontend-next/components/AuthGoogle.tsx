"use client";

import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "../lib/firebaseClient";

export default function AuthGoogle() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function login() {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }

  async function logout() {
    await signOut(auth);
  }

  return (
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      {!user ? (
        <button onClick={login}>Entrar con Google</button>
      ) : (
        <>
          <span>{user.email}</span>
          <button onClick={logout}>Salir</button>
        </>
      )}
    </div>
  );
}

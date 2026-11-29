import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  emailToKey,
  googleProvider,
} from "@/src/firebase";
import { DEFAULT_SITE_CONTENT } from "@/src/data/seedData";
import { ensureBootstrapAdminRecord, fetchSiteContent } from "@/src/lib/firestoreService";
import { AdminUser, SiteContent } from "@/src/types/portal";

interface FirebaseContextType {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminProfile: AdminUser | null;
  adminCheckLoading: boolean;
  siteContent: SiteContent;
  refreshSiteContent: () => Promise<void>;
  refreshAdminStatus: () => Promise<boolean>;
  signInWithGoogle: () => Promise<{ user: User; isAdmin: boolean }>;
  logout: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [adminCheckLoading, setAdminCheckLoading] = useState(true);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const refreshSiteContent = useCallback(async () => {
    try {
      const content = await fetchSiteContent();
      setSiteContent(content);
    } catch (error) {
      console.error("Failed to fetch site content:", error);
    }
  }, []);

  const checkAdminAccess = useCallback(async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser || !currentUser.email || !currentUser.emailVerified) {
      setIsAdmin(false);
      setAdminProfile(null);
      return false;
    }

    const normalizedEmail = currentUser.email.trim().toLowerCase();
    const isBootstrap = normalizedEmail === BOOTSTRAP_ADMIN_EMAIL;

    try {
      if (isBootstrap) {
        await ensureBootstrapAdminRecord().catch(() => {});
      }
      const key = emailToKey(normalizedEmail);
      const snap = await getDoc(doc(db, "admins", key));

      if (snap.exists()) {
        const data = snap.data() as Omit<AdminUser, "id">;
        const activeAdmin = isBootstrap || data.active === true;
        setIsAdmin(activeAdmin);
        setAdminProfile(activeAdmin ? { id: snap.id, ...data } : null);
        return activeAdmin;
      }

      if (isBootstrap) {
        setIsAdmin(true);
        setAdminProfile({
          id: key,
          email: BOOTSTRAP_ADMIN_EMAIL,
          name: currentUser.displayName || "Primary Super Admin",
          role: "super_admin",
          active: true,
          addedBy: BOOTSTRAP_ADMIN_EMAIL,
        });
        return true;
      }

      setIsAdmin(false);
      setAdminProfile(null);
      return false;
    } catch (error) {
      console.error("Admin check failed:", error);
      if (isBootstrap) {
        setIsAdmin(true);
        return true;
      }
      setIsAdmin(false);
      setAdminProfile(null);
      return false;
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAdminCheckLoading(true);
      await checkAdminAccess(currentUser);
      setAdminCheckLoading(false);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [checkAdminAccess, refreshSiteContent]);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    setAdminCheckLoading(true);
    const adminOk = await checkAdminAccess(cred.user);
    setAdminCheckLoading(false);
    return { user: cred.user, isAdmin: adminOk };
  };

  const logout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    setAdminProfile(null);
  };

  const refreshAdminStatus = async () => {
    setAdminCheckLoading(true);
    const ok = await checkAdminAccess(auth.currentUser);
    setAdminCheckLoading(false);
    return ok;
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminProfile,
        adminCheckLoading,
        siteContent,
        refreshSiteContent,
        refreshAdminStatus,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error("useFirebase must be used within FirebaseProvider");
  return ctx;
}

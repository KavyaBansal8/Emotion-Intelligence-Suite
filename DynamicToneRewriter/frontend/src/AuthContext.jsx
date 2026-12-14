import React, { createContext, useState, useContext, useEffect, useMemo } from "react";
import { subscribeToAuthChanges, logOut } from "./Firebase";

const AuthContext = createContext();
const GUEST_FEATURE_KEY = "eis_guest_feature_used";

const getGreetingName = (user) => {
  if (!user) return "User";
  const displayName = user.displayName?.trim();
  if (displayName) return displayName.split(/\s+/)[0];
  const email = user.email?.trim();
  if (email) return email;
  return "User";
};

export const AuthProvider = ({ children }) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guestFeatureUsed, setGuestFeatureUsed] = useState(
    () => localStorage.getItem(GUEST_FEATURE_KEY) === "1"
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const tryUseFeature = () => {
    if (user) return true;
    if (guestFeatureUsed) return false;
    localStorage.setItem(GUEST_FEATURE_KEY, "1");
    setGuestFeatureUsed(true);
    return true;
  };

  const greetingName = useMemo(() => getGreetingName(user), [user]);

  return (
    <AuthContext.Provider
      value={{
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        user,
        authLoading,
        logOut,
        tryUseFeature,
        guestFeatureUsed,
        greetingName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

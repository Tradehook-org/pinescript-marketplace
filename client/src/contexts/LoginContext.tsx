import { createContext, useContext, useState, ReactNode } from "react";

interface LoginContextType {
  showLoginDialog: boolean;
  openLoginDialog: () => void;
  closeLoginDialog: () => void;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export function LoginProvider({ children }: { children: ReactNode }) {
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const openLoginDialog = () => setShowLoginDialog(true);
  const closeLoginDialog = () => setShowLoginDialog(false);

  return (
    <LoginContext.Provider value={{ showLoginDialog, openLoginDialog, closeLoginDialog }}>
      {children}
    </LoginContext.Provider>
  );
}

export function useLoginDialog() {
  const context = useContext(LoginContext);
  if (context === undefined) {
    throw new Error("useLoginDialog must be used within a LoginProvider");
  }
  return context;
}

// Global function to trigger login dialog from anywhere
let globalOpenLoginDialog: (() => void) | null = null;

export function setGlobalLoginDialogOpener(opener: () => void) {
  globalOpenLoginDialog = opener;
}

export function triggerLoginDialog() {
  if (globalOpenLoginDialog) {
    globalOpenLoginDialog();
  }
}

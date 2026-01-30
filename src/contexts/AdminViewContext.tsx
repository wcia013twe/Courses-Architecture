/**
 * AdminViewContext
 *
 * Manages admin view toggle state
 * Allows admins to hide admin UI without losing privileges
 */

import { createContext, useContext, useState, ReactNode } from 'react';

interface AdminViewContextType {
  isAdminViewEnabled: boolean;
  toggleAdminView: () => void;
  enableAdminView: () => void;
  disableAdminView: () => void;
}

const AdminViewContext = createContext<AdminViewContextType | undefined>(undefined);

export function AdminViewProvider({ children }: { children: ReactNode }) {
  const [isAdminViewEnabled, setIsAdminViewEnabled] = useState(true);

  const toggleAdminView = () => {
    setIsAdminViewEnabled((prev) => !prev);
  };

  const enableAdminView = () => {
    setIsAdminViewEnabled(true);
  };

  const disableAdminView = () => {
    setIsAdminViewEnabled(false);
  };

  return (
    <AdminViewContext.Provider
      value={{
        isAdminViewEnabled,
        toggleAdminView,
        enableAdminView,
        disableAdminView,
      }}
    >
      {children}
    </AdminViewContext.Provider>
  );
}

export function useAdminView() {
  const context = useContext(AdminViewContext);
  if (context === undefined) {
    throw new Error('useAdminView must be used within AdminViewProvider');
  }
  return context;
}

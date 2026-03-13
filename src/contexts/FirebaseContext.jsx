import React, { createContext, useContext, useMemo } from 'react';

const FirebaseContext = createContext();

export const FirebaseProvider = ({ children }) => {
  const value = useMemo(() => ({
    isEnabled: true, // always true now – we control per-component
  }), []);

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => useContext(FirebaseContext);
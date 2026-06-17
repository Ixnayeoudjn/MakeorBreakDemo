"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface LobbyContextType {
  displayName: string;
  setDisplayName: (val: string) => void;
  logs: string[];
  addLog: (msg: string) => void;
  showScanlines: boolean;
  setShowScanlines: (val: boolean) => void;
  animateScanlines: boolean;
  setAnimateScanlines: (val: boolean) => void;
}

const LobbyContext = createContext<LobbyContextType | undefined>(undefined);

export function LobbyProvider({ children }: { children: React.ReactNode }) {
  const [displayName, setDisplayNameState] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [showScanlines, setShowScanlines] = useState(true);
  const [animateScanlines, setAnimateScanlines] = useState(true);

  // Load display name and settings on mount
  useEffect(() => {
    const savedName = localStorage.getItem("display_name") || "";
    const savedScanlines = localStorage.getItem("show_scanlines");
    const savedAnimate = localStorage.getItem("animate_scanlines");

    const handle = setTimeout(() => {
      setDisplayNameState(savedName);
      if (savedScanlines !== null) {
        setShowScanlines(savedScanlines === "true");
      }
      if (savedAnimate !== null) {
        setAnimateScanlines(savedAnimate === "true");
      }

      // Initial logs
      const time = new Date().toLocaleTimeString();
      setLogs([
        `[${time}] System: Initialized Make or Break Hub...`,
        `[${time}] Socket: Secure operational channel online`,
        `[${time}] Session: Ready for Operator identification`,
      ]);
    }, 0);

    return () => clearTimeout(handle);
  }, []);

  const setDisplayName = React.useCallback((val: string) => {
    setDisplayNameState(val);
    localStorage.setItem("display_name", val);
  }, []);

  const addLog = React.useCallback((msg: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] ${msg}`]);
  }, []);

  const handleSetShowScanlines = React.useCallback((val: boolean) => {
    setShowScanlines(val);
    localStorage.setItem("show_scanlines", String(val));
  }, []);

  const handleSetAnimateScanlines = React.useCallback((val: boolean) => {
    setAnimateScanlines(val);
    localStorage.setItem("animate_scanlines", String(val));
  }, []);

  return (
    <LobbyContext.Provider
      value={{
        displayName,
        setDisplayName,
        logs,
        addLog,
        showScanlines,
        setShowScanlines: handleSetShowScanlines,
        animateScanlines,
        setAnimateScanlines: handleSetAnimateScanlines,
      }}
    >
      {children}
    </LobbyContext.Provider>
  );
}

export function useLobby() {
  const context = useContext(LobbyContext);
  if (!context) {
    throw new Error("useLobby must be used within a LobbyProvider");
  }
  return context;
}

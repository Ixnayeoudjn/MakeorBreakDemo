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
    setDisplayNameState(savedName);

    const savedScanlines = localStorage.getItem("show_scanlines");
    if (savedScanlines !== null) {
      setShowScanlines(savedScanlines === "true");
    }

    const savedAnimate = localStorage.getItem("animate_scanlines");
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
  }, []);

  const setDisplayName = (val: string) => {
    setDisplayNameState(val);
    localStorage.setItem("display_name", val);
  };

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] ${msg}`]);
  };

  return (
    <LobbyContext.Provider
      value={{
        displayName,
        setDisplayName,
        logs,
        addLog,
        showScanlines,
        setShowScanlines: (val) => {
          setShowScanlines(val);
          localStorage.setItem("show_scanlines", String(val));
        },
        animateScanlines,
        setAnimateScanlines: (val) => {
          setAnimateScanlines(val);
          localStorage.setItem("animate_scanlines", String(val));
        },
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

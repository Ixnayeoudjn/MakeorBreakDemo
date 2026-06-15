import React from "react";

interface BugOverlayProps {
  type: "blur" | "shake" | "lockout" | null;
  isActive: boolean;
  children: React.ReactNode;
}

export const BugOverlay: React.FC<BugOverlayProps> = ({ type, isActive, children }) => {
  if (!isActive || !type) return <>{children}</>;

  const getOverlayStyle = () => {
    switch (type) {
      case "blur":
        return "blur-[4px] transition-all duration-300 pointer-events-none select-none";
      case "shake":
        return "animate-[shake_0.5s_infinite] pointer-events-none select-none";
      case "lockout":
        return "opacity-80 pointer-events-none select-none";
      default:
        return "";
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Glitchy CSS style injector */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shake {
          0%, 100% { transform: translate(0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-2px, -2px); }
          20%, 40%, 60%, 80% { transform: translate(2px, 2px); }
        }
      `}} />
      <div className={getOverlayStyle()}>
        {children}
      </div>
      {isActive && (
        <div className="absolute inset-0 bg-red-500/10 border border-red-500/35 flex items-center justify-center pointer-events-none rounded-xl z-30">
          <div className="bg-workspace/95 px-4 py-2 border border-red-500 rounded font-mono text-xs text-red-500 uppercase tracking-widest animate-pulse">
            Bug Disruption: {type}
          </div>
        </div>
      )}
    </div>
  );
};

import { LobbyProvider } from "./LobbyContext";
import LobbyLayoutContent from "@/components/lobby/LobbyLayoutContent";

export default function LobbyLayout({ children }: { children: React.ReactNode }) {
  return (
    <LobbyProvider>
      <LobbyLayoutContent>{children}</LobbyLayoutContent>
    </LobbyProvider>
  );
}

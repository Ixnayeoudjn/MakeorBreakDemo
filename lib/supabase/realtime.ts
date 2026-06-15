import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./client";

export const subscribeToRoom = (
  roomCode: string,
  onEvent: (payload: Record<string, unknown>) => void
): RealtimeChannel => {
  const channel = supabase.channel(`room:${roomCode}`);
  
  channel
    .on("broadcast", { event: "*" }, (payload) => onEvent(payload as unknown as Record<string, unknown>))
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log(`Subscribed to Realtime room: ${roomCode}`);
      }
    });

  return channel;
};

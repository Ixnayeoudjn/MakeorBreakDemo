import PusherClient from "pusher-js";

let pusherInstance: PusherClient | null = null;

export const getPusherClient = (): PusherClient => {
  if (pusherInstance) return pusherInstance;

  const key = process.env.NEXT_PUBLIC_PUSHER_KEY || "placeholder-key";
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "us2";

  pusherInstance = new PusherClient(key, {
    cluster,
    forceTLS: true,
  });

  return pusherInstance;
};

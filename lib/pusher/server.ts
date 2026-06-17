import Pusher from "pusher";

export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID || "placeholder-app-id",
  key: process.env.NEXT_PUBLIC_PUSHER_KEY || "placeholder-key",
  secret: process.env.PUSHER_SECRET || "placeholder-secret",
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "us2",
  useTLS: true,
});

import GameClient from "@/components/game/GameClient";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function GamePage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const code = (resolvedParams.code as string) || "XXXXXX";
  const classId = (resolvedParams.class as string) || "webdev";

  return <GameClient code={code} classId={classId} />;
}

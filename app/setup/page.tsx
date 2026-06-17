import SetupClient from "@/components/game/SetupClient";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SetupPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const code = (resolvedParams.code as string) || "UNKNOWN";
  const classId = (resolvedParams.class as string) || "webdev";

  return <SetupClient code={code} classId={classId} />;
}

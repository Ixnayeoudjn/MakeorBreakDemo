import CharacterSelection from "@/components/game/CharacterSelection";
import { Suspense } from "react";

export default function SelectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0c0c0e] flex items-center justify-center text-[#f8f8fa]">Loading...</div>}>
      <CharacterSelection />
    </Suspense>
  )
}
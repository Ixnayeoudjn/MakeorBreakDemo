"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useState, Suspense } from "react";
import Registry from "../ui/Registry";

export default function CharacterSelection() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();
    const code = searchParams.get("code") || "UNKNOWN";
    const initialClass = searchParams.get("class") || null;
    const [selectedClass, setSelectedClass] = useState<string | null>(initialClass);

        // update URL `class` param whenever a class is selected from the registry
        const handleSelectClass = (classId: string) => {
            setSelectedClass(classId);
    
            // Update the URL query param without causing a client navigation (no scroll)
            if (typeof window !== "undefined") {
                try {
                    const params = new URLSearchParams(window.location.search);
                    params.set("class", classId);
                    const newUrl = `${pathname}?${params.toString()}`;
                    window.history.replaceState({}, "", newUrl);
                    return;
                } catch {
                    router.replace(`${pathname}?code=${code}&class=${classId}`);
                }
            }
    
            // Last-resort fallback for environments without window
            try {
                const params = new URLSearchParams(Array.from(searchParams.entries()));
                params.set("class", classId);
                router.replace(`${pathname}?${params.toString()}`);
            } catch {
                router.replace(`${pathname}?code=${code}&class=${classId}`);
            }
        };

    const handleStartGame = () => {
        if (!selectedClass) return;
        router.push(`/setup?code=${code}&class=${selectedClass}`);
    };

    return (
        <main className="min-h-screen bg-[#0c0c0e] text-[#f8f8fa] p-8">
            <div className="relative z-20">
                {/* Header Section */}
                <section className="mb-12 border-l-4 border-[#31e19a] pl-8">
                    <div>
                        <h1 className="text-5xl font-bold uppercase tracking-tighter text-[#31e19a] mb-2">
                            Character Selection
                        </h1>
                        <p className="text-[#a0a0a0] max-w-2xl font-mono text-sm">
                            Choose your intern role. Each brings unique skills to survive the sprint.
                            Room: <span className="text-[#31e19a] font-bold">{code}</span>
                        </p>
                    </div>
                </section>

                <Suspense fallback={<div className="min-h-screen bg-[#0c0c0e] flex items-center justify-center text-[#f8f8fa]">Loading...</div>}>
                    <Registry onSelectClass={handleSelectClass} selectedClass={selectedClass} />
                </Suspense>

                {/* Action Button */}
                <div className="flex justify-center pt-12 mt-12 border-t border-[#404040]">
                    <button
                        onClick={handleStartGame}
                        disabled={!selectedClass}
                        className={`px-8 py-3 font-bold uppercase font-mono text-sm tracking-widest transition-all duration-300 ${selectedClass
                            ? "bg-[#31e19a] text-[#0c0c0e] hover:bg-[#2cd080] active:scale-95 shadow-[0_0_20px_rgba(49,225,154,0.3)]"
                            : "bg-[#404040] text-[#707070] cursor-not-allowed opacity-50"
                            }`}
                    >
                        Lock In & Deploy
                    </button>
                </div>
            </div>

            {/* Background Grid */}
            <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(0deg,transparent_24%,rgba(49,225,154,.05)_25%,rgba(49,225,154,.05)_26%,transparent_27%,transparent_74%,rgba(49,225,154,.05)_75%,rgba(49,225,154,.05)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(49,225,154,.05)_25%,rgba(49,225,154,.05)_26%,transparent_27%,transparent_74%,rgba(49,225,154,.05)_75%,rgba(49,225,154,.05)_76%,transparent_77%,transparent)] bg-size-[50px_50px]"></div>
        </main>
    );
}


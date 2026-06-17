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

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleStartGame = async () => {
        if (!selectedClass) return;

        try {
            setLoading(true);
            setError(null);

            // Read session particulars from localStorage
            let displayName = typeof window !== "undefined" ? localStorage.getItem("display_name") : null;
            if (!displayName) {
                displayName = `Intern_${Math.floor(100 + Math.random() * 900)}`;
                if (typeof window !== "undefined") {
                    localStorage.setItem("display_name", displayName);
                }
            }

            let sessionToken = typeof window !== "undefined" ? localStorage.getItem("session_token") : null;
            if (!sessionToken) {
                sessionToken = crypto.randomUUID();
                if (typeof window !== "undefined") {
                    localStorage.setItem("session_token", sessionToken);
                }
            }

            const isHost = searchParams.get("host") === "true";

            const res = await fetch("/api/room/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code,
                    displayName,
                    avatarColor: isHost ? "#5DCAA5" : "#FFB347",
                    classId: selectedClass,
                    sessionToken,
                    isHost,
                }),
            });

            if (!res.ok) {
                throw new Error(await res.text() || "Failed to register player session");
            }

            router.push(`/setup?code=${code}&class=${selectedClass}`);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Error joining lobby");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-bg-darkest text-[#f8f8fa] p-8">
            <div className="relative z-20">
                {/* Header Section */}
                <section className="mb-12 border-l-4 border-brand-neon pl-8">
                    <div>
                        <h1 className="text-5xl font-bold uppercase tracking-tighter text-brand-neon mb-2">
                            Character Selection
                        </h1>
                        <p className="text-zinc-400 max-w-2xl font-mono text-sm">
                            Choose your intern role. Each brings unique skills to survive the sprint.
                            Room: <span className="text-brand-neon font-bold">{code}</span>
                        </p>
                    </div>
                </section>

                {error && (
                  <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs mb-6 max-w-5xl mx-auto">
                    ⚠ {error}
                  </div>
                )}

                <Suspense fallback={<div className="min-h-screen bg-bg-darkest flex items-center justify-center text-[#f8f8fa]">Loading...</div>}>
                    <Registry onSelectClass={handleSelectClass} selectedClass={selectedClass} />
                </Suspense>

                {/* Action Button */}
                <div className="flex justify-center pt-12 mt-12 border-t border-zinc-800">
                    <button
                        onClick={handleStartGame}
                        disabled={!selectedClass || loading}
                        className={`px-8 py-3 font-bold uppercase font-mono text-sm tracking-widest transition-all duration-300 ${selectedClass && !loading
                            ? "bg-brand-neon text-bg-darkest hover:bg-brand-neon/90 active:scale-95 shadow-[0_0_20px_rgba(93,202,165,0.3)] cursor-pointer"
                            : "bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50"
                            }`}
                    >
                        {loading ? "Registering..." : "Lock In & Deploy"}
                    </button>
                </div>
            </div>


            {/* Background Grid */}
            <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(0deg,transparent_24%,rgba(93,202,165,.05)_25%,rgba(93,202,165,.05)_26%,transparent_27%,transparent_74%,rgba(93,202,165,.05)_75%,rgba(93,202,165,.05)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(93,202,165,.05)_25%,rgba(93,202,165,.05)_26%,transparent_27%,transparent_74%,rgba(93,202,165,.05)_75%,rgba(93,202,165,.05)_76%,transparent_77%,transparent)] bg-size-[50px_50px]"></div>
        </main>

    );
}


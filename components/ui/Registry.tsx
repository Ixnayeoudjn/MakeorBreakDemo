import { classes } from "@/lib/game/characters";
import { useState } from "react";
import Image from "next/image";
import AnimatedSprite from "@/components/character/AnimatedSprite";

interface RegistryProps {
    onSelectClass: (className: string) => void;
    selectedClass: string | null;
    takenClasses?: string[];
}

export default function Registry({ onSelectClass, selectedClass, takenClasses = [] }: RegistryProps) {
    const [processingClass, setProcessingClass] = useState<string | null>(null);
    const [hoveredClassId, setHoveredClassId] = useState<string | null>(null);

    const handleSelect = (classId: string, className: string, playable: boolean) => {
        if (!playable) return;

        onSelectClass(classId);
        setProcessingClass(classId);

        setTimeout(() => {
            alert(`[ACCESS_GRANTED] CLASS_${className.toUpperCase()}_DEPLOYED. STANDBY FOR PIPELINE INITIALIZATION.`);
            setProcessingClass(null);
        }, 1000);
    };

    return (
        <>
            {/* Registry Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {classes.map((cls) => {
                    const getAccentColor = (core: string) => {
                        switch (core) {
                            case "Strategists":
                                return { border: "border-[#c68315]/30 hover:border-[#c68315]", text: "text-[#c68315]", shadow: "shadow-[0_0_20px_rgba(198,131,21,0.05)] hover:shadow-[0_0_20px_rgba(198,131,21,0.15)]" };
                            case "Enforcers":
                                return { border: "border-[#d32f2f]/30 hover:border-[#d32f2f]", text: "text-[#d32f2f]", shadow: "shadow-[0_0_20px_rgba(211,47,47,0.05)] hover:shadow-[0_0_20px_rgba(211,47,47,0.15)]" };
                            default:
                                return { border: "border-[#31e19a]/30 hover:border-[#31e19a]", text: "text-[#31e19a]", shadow: "shadow-[0_0_20px_rgba(49,225,154,0.05)] hover:shadow-[0_0_20px_rgba(49,225,154,0.15)]" };
                        }
                    };

                    const accent = getAccentColor(cls.core);
                    const isTaken = takenClasses.includes(cls.id) || cls.taken;
                    return (
                        <div
                            key={cls.id}
                            data-id={cls.id}
                            onMouseEnter={() => setHoveredClassId(cls.id)}
                            onMouseLeave={() => setHoveredClassId(null)}
                            className={`group relative flex flex-col overflow-hidden transition-all duration-300 ${cls.playable && !isTaken ? "" : "cursor-not-allowed"
                                } ${selectedClass === cls.id
                                    ? `border-2 ${accent.text.replace("text-", "border-")} shadow-[0_0_20px_rgba(49,225,154,0.2)]`
                                    : cls.playable && !isTaken
                                        ? `${accent.border} ${accent.shadow}`
                                        : "border border-[#404040] opacity-60 grayscale"
                                } bg-[#16161a]`}
                        >
                            {/* Status Badge */}
                            {cls.playable && !isTaken && (
                                <div className="absolute top-4 right-4 z-10">
                                    <span className={`text-[10px] font-bold px-3 py-1 tracking-widest uppercase ${cls.core === "Strategists"
                                        ? "bg-[#c68315] text-[#0c0c0e]"
                                        : cls.core === "Enforcers"
                                            ? "bg-[#d32f2f] text-[#f8f8fa]"
                                            : "bg-[#31e19a] text-[#0c0c0e]"
                                        }`}>
                                        AVAILABLE
                                    </span>
                                </div>
                            )}

                            {isTaken && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#0c0c0e]/80 backdrop-blur-md">
                                    <div className="bg-[#1e1e24] p-4 border border-[#d32f2f] rounded flex flex-col items-center transform -rotate-2">
                                        <div className="text-3xl mb-2">👤</div>
                                        <span className="text-[#d32f2f] font-mono text-xs font-bold uppercase tracking-widest">Taken by another player</span>
                                        <p className="text-[#a0a0a0] font-mono text-[9px] mt-1">LOCKED IN SECTOR</p>
                                    </div>
                                </div>
                            )}

                            {!cls.playable && !isTaken && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#0c0c0e]/40 backdrop-blur-sm">
                                    <div className="text-5xl mb-3">🔒</div>
                                    <span className="bg-[#1e1e24] text-[#31e19a] px-4 py-2 border border-[#404040] font-mono text-xs font-bold uppercase tracking-widest">
                                        V2 LOCKED
                                    </span>
                                </div>
                            )}

                            {/* Image Area */}
                            <div className="h-48 bg-[#1e1e24] relative overflow-hidden">
                                {["webdev", "pm", "qa"].includes(cls.id) ? (
                                    <AnimatedSprite classId={cls.id} alt={cls.name} isHovered={hoveredClassId === cls.id} />
                                ) : (
                                    <Image
                                        src={cls.image}
                                        alt={cls.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className={`object-cover transition-all duration-500 ${cls.playable ? "group-hover:opacity-100" : "opacity-60"
                                            } ${cls.taken
                                                ? "grayscale blur-sm"
                                                : !cls.playable
                                                    ? "grayscale"
                                                    : "mix-blend-luminosity group-hover:mix-blend-normal"
                                            }`}
                                    />
                                )}
                                <div className="absolute inset-0 bg-linear-to-t from-[#16161a] to-transparent"></div>
                            </div>

                            {/* Card Content */}
                            <div className="p-6 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className={`font-bold text-lg uppercase tracking-wide ${accent.text}`}>
                                            {cls.name}
                                        </h3>
                                        <p className="text-xs text-[#a0a0a0] uppercase tracking-widest font-mono mt-1">
                                            {cls.core} • {cls.element}
                                        </p>
                                    </div>
                                    <div className={`${accent.text}/70 text-2xl`}>
                                        {cls.icon === "code" && "💻"}
                                        {cls.icon === "shield" && "🛡️"}
                                        {cls.icon === "check-square" && "✓"}
                                        {cls.icon === "smartphone" && "📱"}
                                        {cls.icon === "palette" && "🎨"}
                                        {cls.icon === "server" && "🖥️"}
                                        {cls.icon === "trending" && "📈"}
                                        {cls.icon === "crown" && "👑"}
                                        {cls.icon === "gauge" && "⚙️"}
                                    </div>
                                </div>

                                <p className="text-sm text-[#a0a0a0] mb-6 flex-1 font-mono">
                                    {cls.desc}
                                </p>

                                {/* Bottom Section */}
                                <div className="flex items-center justify-between pt-4 border-t border-[#404040]">
                                    <span className="font-mono text-xs text-[#a0a0a0]/70 uppercase tracking-widest">
                                        Element: {cls.element}
                                    </span>
                                    <button
                                        onClick={() => handleSelect(cls.id, cls.name, cls.playable && !isTaken)}
                                        disabled={!cls.playable || isTaken || processingClass === cls.id}
                                        className={`relative px-4 py-2 font-bold uppercase font-mono text-xs tracking-widest transition-all duration-200 glitch-hover ${cls.playable && !isTaken
                                            ? processingClass === cls.id
                                                ? "bg-[#ffffff] text-[#0c0c0e]"
                                                : cls.core === "Strategists"
                                                    ? "bg-[#c68315] text-[#0c0c0e] hover:bg-[#b37510] hover:shadow-[0_0_15px_rgba(198,131,21,0.6)] active:scale-95"
                                                    : cls.core === "Enforcers"
                                                        ? "bg-[#d32f2f] text-[#f8f8fa] hover:bg-[#b71c1c] hover:shadow-[0_0_15px_rgba(211,47,47,0.6)] active:scale-95"
                                                        : "bg-[#31e19a] text-[#0c0c0e] hover:bg-[#2cd080] hover:shadow-[0_0_15px_rgba(49,225,154,0.6)] active:scale-95"
                                            : "bg-[#404040] text-[#707070] cursor-not-allowed"
                                            }`}
                                    >
                                        {processingClass === cls.id ? "PROCESSING..." : selectedClass === cls.id ? "Selected" : "Select"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

        </>
    )
}
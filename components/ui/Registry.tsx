import { classes } from "@/lib/game/characters";
import { useState } from "react";
import Image from "next/image";
import AnimatedSprite from "@/components/character/AnimatedSprite";
import { Zap, Mountain, Snowflake, Lock } from "lucide-react";

interface RegistryProps {
    onSelectClass: (className: string) => void;
    selectedClass: string | null;
    takenClasses?: string[];
    players?: Array<{ sessionToken: string; displayName: string; classId: string }>;
}

export default function Registry({ onSelectClass, selectedClass, takenClasses = [], players = [] }: RegistryProps) {
    const [processingClass, setProcessingClass] = useState<string | null>(null);
    const [hoveredClassId, setHoveredClassId] = useState<string | null>(null);

    const handleSelect = (classId: string, playable: boolean) => {
        if (!playable) return;
        onSelectClass(classId);
        setProcessingClass(classId);
        setTimeout(() => {
            setProcessingClass(null);
        }, 800);
    };

    const coreData = [
        {
            name: "Builders",
            desc: "Architects of reality",
            color: "text-brand-neon",
            borderColor: "border-brand-neon/20",
        },
        {
            name: "Strategists",
            desc: "Masters of the timeline",
            color: "text-warning-amber",
            borderColor: "border-warning-amber/20",
        },
        {
            name: "Enforcers",
            desc: "Guardians of quality, sales, and marketing",
            color: "text-danger-red",
            borderColor: "border-danger-red/20",
        }
    ];

    const getElementEffect = (element: string, isSelected: boolean) => {
        if (!isSelected) return "border-[#404040]/40";
        switch (element.toLowerCase()) {
            case "lightning":
                return "bg-gradient-to-b from-[#16161a] via-[#16161a] to-[#5DCAA5]/10 border-brand-neon shadow-[0_0_30px_rgba(93,202,165,0.4)] scale-[1.02]";
            case "earth":
                return "bg-gradient-to-b from-[#16161a] via-[#16161a] to-[#FFB347]/10 border-warning-amber shadow-[0_0_30px_rgba(255,179,71,0.4)] scale-[1.02]";
            case "ice":
                return "bg-gradient-to-b from-[#16161a] via-[#16161a] to-[#7B9CFF]/15 border-accent-blue shadow-[0_0_30px_rgba(123,156,255,0.4)] scale-[1.02]";
            default:
                return "border-zinc-800 scale-[1.02]";
        }
    };

    const getSquadRole = (classId: string) => {
        switch (classId) {
            case "webdev":
                return "Burst Damage Dealer";
            case "pm":
                return "Team Buffer / Morale Tank";
            case "qa":
                return "Precise DPS / Bug Debuffer";
            default:
                return "";
        }
    };

    // Check if any class is selected in the component
    const hasSelection = selectedClass !== null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {coreData.map((core) => {
                // Filter classes that belong to this core
                const coreClasses = classes.filter(cls => cls.core === core.name);
                const playableClass = coreClasses.find(cls => cls.playable);
                const lockedClasses = coreClasses.filter(cls => !cls.playable);

                // Check if this core's playable class is currently selected
                const isPlayableSelected = playableClass ? selectedClass === playableClass.id : false;
                
                // Determine opacity for the whole column:
                // If a selection exists, dim the column unless it contains the selected class.
                const columnOpacity = hasSelection 
                    ? (isPlayableSelected ? "opacity-100" : "opacity-40 transition-opacity duration-300")
                    : "opacity-100";

                return (
                    <div key={core.name} className={`flex flex-col gap-6 ${columnOpacity} duration-300`}>
                        {/* Core Header */}
                        <div className="border-b border-zinc-850 pb-4 font-mono">
                            <h2 className={`text-2xl font-extrabold uppercase tracking-wide ${core.color}`}>
                                {core.name.toUpperCase()}
                            </h2>
                            <p className="text-zinc-500 text-xs mt-1">
                                {core.desc}
                            </p>
                        </div>

                        {/* Playable Class Card */}
                        {playableClass && (() => {
                            const cls = playableClass;
                            const isTaken = takenClasses.includes(cls.id) || cls.taken;
                            const claimingPlayer = players.find(p => p.classId === cls.id);
                            const claimantName = claimingPlayer ? claimingPlayer.displayName : "Another Player";
                            const isSelected = selectedClass === cls.id;
                            const elementEffect = getElementEffect(cls.element, isSelected);

                            return (
                                <div
                                    key={cls.id}
                                    onMouseEnter={() => !isTaken && setHoveredClassId(cls.id)}
                                    onMouseLeave={() => !isTaken && setHoveredClassId(null)}
                                    onClick={() => !isTaken && handleSelect(cls.id, true)}
                                    className={`group relative flex flex-col overflow-hidden transition-all duration-300 cursor-pointer bg-[#16161a] border rounded-sm h-[370px] ${elementEffect}`}
                                >
                                    {/* Secured Overlay */}
                                    {isTaken && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#0c0c0e]/80 backdrop-blur-md">
                                            <div className="bg-[#1e1e24] p-4 border border-danger-red rounded flex flex-col items-center transform -rotate-2">
                                                <Lock className="text-danger-red mb-2" size={24} />
                                                <span className="text-danger-red font-mono text-xs font-bold uppercase tracking-widest text-center">
                                                    SECURED BY {claimantName.toUpperCase()}
                                                </span>
                                                <p className="text-zinc-550 font-mono text-[9px] mt-1">COMMITTED TO SPRINT</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Sprite / Image Container */}
                                    <div className="h-44 bg-[#1e1e24]/40 relative overflow-hidden shrink-0">
                                        {["webdev", "pm", "qa"].includes(cls.id) ? (
                                            <AnimatedSprite classId={cls.id} alt={cls.name} isHovered={hoveredClassId === cls.id || isSelected} />
                                        ) : (
                                            <Image
                                                src={cls.image}
                                                alt={cls.name}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover opacity-60 mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-500"
                                            />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#16161a] to-transparent"></div>
                                    </div>

                                    {/* Class Info */}
                                    <div className="p-5 flex flex-col flex-grow font-mono justify-between overflow-hidden">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <h3 className={`font-bold text-lg uppercase tracking-wide ${isSelected ? core.color : "text-white"}`}>
                                                        {cls.name}
                                                    </h3>
                                                    <p className={`text-[10px] uppercase tracking-widest mt-0.5 font-bold ${isSelected ? core.color : "text-zinc-550"}`}>
                                                        {getSquadRole(cls.id)}
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="text-xs text-zinc-400 mb-4 leading-relaxed line-clamp-3 h-[54px]">
                                                {cls.desc}
                                            </p>
                                        </div>

                                        <div>
                                            {/* Selection Button State */}
                                            <div className="pt-3 border-t border-zinc-850 flex items-center justify-between">
                                                <span className="text-[10px] text-zinc-550 uppercase tracking-wider flex items-center gap-1.5">
                                                    {cls.element.toLowerCase() === "lightning" && <Zap size={11} className="text-brand-neon" />}
                                                    {cls.element.toLowerCase() === "earth" && <Mountain size={11} className="text-warning-amber" />}
                                                    {cls.element.toLowerCase() === "ice" && <Snowflake size={11} className="text-accent-blue" />}
                                                    Element: {cls.element}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (!isTaken) handleSelect(cls.id, true);
                                                    }}
                                                    disabled={isTaken || processingClass === cls.id}
                                                    className={`px-4 py-2 font-bold uppercase text-[10px] tracking-wider transition-all duration-200 cursor-pointer ${
                                                        isSelected
                                                            ? `${core.color} bg-white hover:bg-zinc-100 shadow-[0_0_15px_rgba(255,255,255,0.15)]`
                                                            : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                                                    }`}
                                                >
                                                    {processingClass === cls.id ? "PROCESSING..." : isSelected ? "SELECTED" : "SELECT"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Locked Teaser Classes list */}
                        {lockedClasses.length > 0 && (
                            <div className="flex flex-col gap-3 mt-2 font-mono">
                                <span className="text-[10px] text-zinc-650 uppercase tracking-wider font-bold">
                                    Locked Prototype Units
                                </span>
                                <div className="flex flex-col gap-2">
                                    {lockedClasses.map((cls) => (
                                        <div
                                            key={cls.id}
                                            className="flex items-center justify-between p-3 border border-zinc-900 bg-[#121215]/50 rounded-sm opacity-35 grayscale"
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">🔒</span>
                                                <div>
                                                    <h4 className="text-xs font-bold text-zinc-450 uppercase">{cls.name}</h4>
                                                    <p className="text-[8px] text-zinc-600 uppercase tracking-widest">{cls.element}</p>
                                                </div>
                                            </div>
                                            <span className="text-[8px] border border-zinc-800 px-1.5 py-0.5 rounded-sm bg-zinc-950/80 text-zinc-550 font-bold uppercase tracking-wider">
                                                V2
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface AnimatedSpriteProps {
    classId: string;
    alt: string;
    size?: number; // width/height in pixels, defaults to 128 (w-32 h-32)
    isHovered?: boolean;
    transparentBg?: boolean;
}

export default function AnimatedSprite({
    classId,
    alt,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    size = 128,
    isHovered,
    transparentBg = false
}: AnimatedSpriteProps) {
    const [frame, setFrame] = useState(1);
    const [localHovered, setLocalHovered] = useState(false);

    const activeHover = isHovered !== undefined ? isHovered : localHovered;

    useEffect(() => {
        if (!activeHover) {
            const handle = setTimeout(() => setFrame(1), 0);
            return () => clearTimeout(handle);
        }

        const interval = setInterval(() => {
            setFrame((f) => (f % 4) + 1);
        }, 200);

        return () => clearInterval(interval);
    }, [activeHover]);

    const getPrefix = (id: string) => {
        if (id === "webdev") return "WebDevFrame";
        if (id === "pm") return "PMFrame";
        if (id === "qa") return "QAFrame";
        if (id === "bizdev") return "BDFrame";
        if (id === "operations") return "OPsFrame";
        return null;
    };

    const prefix = getPrefix(classId);

    if (!prefix) return null;

    return (
        <div
            className={`relative w-full h-full overflow-hidden flex items-center justify-center ${transparentBg ? "bg-transparent" : "bg-[#0d0d11]"}`}
            onMouseEnter={() => setLocalHovered(true)}
            onMouseLeave={() => setLocalHovered(false)}
        >
            {/* Retro grid background decoration for sprites */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
            <div className="relative w-full h-full transform transition-transform duration-300 group-hover:scale-110">
                <Image
                    src={`/sprites/${prefix}${frame}.png`}
                    loading="eager"
                    alt={alt}
                    fill
                    style={{ imageRendering: "pixelated" }}
                    className="object-cover object-top scale-125 origin-top"
                    unoptimized
                />
            </div>
        </div>
    );
}

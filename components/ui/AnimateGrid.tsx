"use client";

import { motion } from "motion/react";

export function AnimatedGrid() {
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Grid */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `linear-gradient(rgba(91,255,181,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(91,255,181,0.035) 1px, transparent 1px)`,
                    backgroundSize: "48px 48px",
                }}
            />
            {/* Moving scanline */}
            <motion.div
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    height: 2,
                    background:
                        "linear-gradient(90deg, transparent 0%, rgba(91,255,181,0.12) 30%, rgba(91,255,181,0.25) 50%, rgba(91,255,181,0.12) 70%, transparent 100%)",
                }}
                animate={{ top: ["-2%", "102%"] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            />
            {/* CRT vignette */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    background:
                        "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)",
                }}
            />
            {/* Scanline texture */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    background:
                        "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)",
                    opacity: 0.6,
                }}
            />
        </div>
    );
}
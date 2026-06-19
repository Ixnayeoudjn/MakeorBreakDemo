// Temporary Data (V1)

export type ClassId = string;

export const classes = [
    {
        id: "webdev",
        name: "Web Dev Intern",
        core: "Builders",
        desc: "High-velocity frontend construction. Specializes in \"CSS_BARRIER\" generation and rapid UI patching during server meltdowns.",
        playable: true,
        element: "Lightning",
        icon: "code",
        taken: false
    },
    {
        id: "mobile",
        name: "Mobile Dev Intern",
        core: "Builders",
        desc: "Optimized for handheld chaos. Deploys \"NATIVE_SHIELD\" and high-performance scrolling mechanics.",
        playable: false,
        element: "Sonic",
        icon: "smartphone",
        taken: false
    },
    {
        id: "devops",
        name: "DevOps Intern",
        core: "Enforcers",
        desc: "Automates the offensive pipeline. Scales resources dynamically during boss encounters.",
        playable: false,
        element: "Infrastructure",
        icon: "server",
        taken: false
    },
    {
        id: "pm",
        name: "PM Intern",
        core: "Strategists",
        desc: "Battlefield orchestration. Buffs team velocity and extends \"SPRINT_TIME\" through expert scope management.",
        playable: true,
        element: "Earth",
        icon: "shield",
        taken: false
    },
    {
        id: "design",
        name: "Design Intern",
        core: "Builders",
        desc: "Visual manipulation expert. Confuses enemies with \"SKEUOMORPH_GLITCHES\" and high-fidelity decoys.",
        playable: false,
        element: "Light",
        icon: "palette",
        taken: false
    },
    {
        id: "bizdev",
        name: "Biz Dev Intern",
        core: "Enforcers",
        desc: "Infiltrates rival systems. Generates \"STAKEHOLDER_BUY_IN\" to bypass security firewalls.",
        playable: true,
        element: "Metal",
        icon: "trending",
        taken: false
    },
    {
        id: "qa",
        name: "QA Intern",
        core: "Enforcers",
        desc: "System destruction testing. Identifies exploits in boss patterns and deploys \"ZERO_DAY\" payloads.",
        playable: true,
        element: "Ice",
        icon: "check-square",
        taken: false
    },
    {
        id: "productowner",
        name: "Product Owner",
        core: "Strategists",
        desc: "Absolute backlog authority. Prioritizes critical hits and commands team focus during chaos.",
        playable: false,
        element: "Priority",
        icon: "crown",
        taken: false
    },
    {
        id: "operations",
        name: "Operations Intern",
        core: "Strategists",
        desc: "Hardware stabilization. Hardens system defenses and prevents \"RUNTIME_EXCEPTIONS\" from wiping the squad.",
        playable: true,
        element: "Stability",
        icon: "gauge",
        taken: false
    },
];

export const CORES = [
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
    },
];

export const CHARACTER_CLASSES = classes.reduce((acc, cls) => {
    acc[cls.id] = cls;
    return acc;
}, {} as Record<string, typeof classes[0]>);
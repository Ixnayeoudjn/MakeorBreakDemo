import AnimatedSprite from "@/components/character/AnimatedSprite";
import { CHARACTER_CLASSES, ClassId } from "@/lib/game/characters";
import { Button } from "@/components/ui/Button";

interface PlayerPanelProps {
  classId: ClassId;
}

export default function PlayerPanel({ classId }: PlayerPanelProps) {
  const characterDef = CHARACTER_CLASSES[classId] || CHARACTER_CLASSES["webdev"];

  return (
    <aside className="w-64 bg-panel-dark flex flex-col p-4 border border-zinc-800 rounded-sm">
      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-bg-darkest border border-zinc-800 mb-4 flex items-center justify-center group overflow-hidden relative rounded-sm">
          <AnimatedSprite classId={classId} alt={characterDef.name} />
          <div className="absolute inset-0 bg-cyan-primary/5 animate-pulse"></div>
        </div>
        <h2 className="font-bold text-lg text-zinc-100 uppercase">Intern 042</h2>
        <p className="font-mono text-[10px] text-zinc-500 uppercase">Role: {characterDef.name}</p>
      </div>

      <div className="space-y-6 flex-grow">
        {/* Stats */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] uppercase font-bold">
            <span className="text-zinc-400">HP Stability</span>
            <span className="text-cyan-primary">85%</span>
          </div>
          <div className="h-2 bg-bg-darkest border border-zinc-800 rounded-sm overflow-hidden">
            <div className="h-full bg-cyan-primary" style={{ width: "85%" }}></div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-[10px] uppercase font-bold">
            <span className="text-zinc-400">AP Stack</span>
            <span className="text-cyan-primary">3 / 3</span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 h-3 bg-cyan-primary bloom-cyan"></div>
            <div className="flex-1 h-3 bg-cyan-primary bloom-cyan"></div>
            <div className="flex-1 h-3 bg-cyan-primary bloom-cyan"></div>
          </div>
        </div>

        {/* Buffs/Debuffs */}
        <div className="pt-4 border-t border-zinc-800">
          <span className="text-[9px] uppercase font-bold block mb-2 text-zinc-500">Active Modules</span>
          <div className="flex flex-wrap gap-1">
            <div className="bg-zinc-800 px-1 py-[2px] border border-zinc-700 font-mono text-[9px] text-zinc-300">Lint Protect</div>
            <div className="bg-zinc-800 px-1 py-[2px] border border-zinc-700 font-mono text-[9px] text-amber-primary">Hot Reload</div>
          </div>
        </div>
      </div>

      <Button variant="primary" className="w-full mt-4 py-2 text-xs uppercase tracking-widest bloom-cyan">
        Deploy Fix
      </Button>
    </aside>
  );
}

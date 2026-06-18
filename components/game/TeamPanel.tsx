import { Sprite } from "@/components/character/Sprite";
import { Zap, Shield } from "lucide-react";

export default function TeamPanel() {
  return (
    <aside className="w-80 bg-panel-dark flex flex-col p-4 gap-6 border border-zinc-800 rounded-sm">
      <h4 className="text-[10px] uppercase font-bold text-zinc-500 border-b border-zinc-800 pb-2">Team Status</h4>
      
      {/* Team Mates */}
      <div className="space-y-4">
        {/* Teammate 1 */}
        <div className="bg-bg-darkest border border-zinc-800 p-4 flex items-center justify-between hover:bg-bg-darkest/45 transition-colors group rounded-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden rounded-sm">
              <Sprite classId="pm" animationState="idle" size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wide">
                  Intern 02
                </span>
                <span className="text-[8px] bg-amber-primary/10 text-amber-primary border border-amber-primary/20 px-1 rounded-sm uppercase tracking-wider font-bold font-mono">
                  PM
                </span>
              </div>
              <p className="text-[8px] text-zinc-500 uppercase mt-0.5 font-mono">
                Status: In Game
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 bg-amber-primary rounded-full animate-pulse"></span>
            <span className="font-bold tracking-wider text-[9px] text-zinc-400 uppercase">1 / 3 AP</span>
          </div>
        </div>

        {/* Teammate 2 */}
        <div className="bg-bg-darkest border border-zinc-800 p-4 flex items-center justify-between hover:bg-bg-darkest/45 transition-colors group rounded-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden rounded-sm">
              <Sprite classId="qa" animationState="idle" size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wide">
                  Intern 03
                </span>
                <span className="text-[8px] bg-cyan-primary/10 text-cyan-primary border border-cyan-primary/20 px-1 rounded-sm uppercase tracking-wider font-bold font-mono">
                  QA
                </span>
              </div>
              <p className="text-[8px] text-zinc-500 uppercase mt-0.5 font-mono">
                Status: In Game
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 bg-cyan-primary rounded-full animate-pulse"></span>
            <span className="font-bold tracking-wider text-[9px] text-zinc-400 uppercase">2 / 3 AP</span>
          </div>
        </div>
      </div>

      {/* Reaction Hand */}
      <div className="mt-auto flex flex-col gap-2">
        <span className="text-[9px] uppercase font-bold text-zinc-500">Reaction Cards</span>
        <div className="flex gap-2 h-32">
          {/* Hotfix Card */}
          <div className="flex-1 bg-bg-darkest border border-cyan-primary flex flex-col p-2 group cursor-pointer hover:-translate-y-2 transition-transform rounded-sm">
            <div className="flex justify-between items-start mb-2">
              <Zap className="w-3 h-3 text-cyan-primary" />
              <span className="font-mono text-[8px] text-cyan-primary">1 AP</span>
            </div>
            <div className="flex-grow flex items-center justify-center">
              <span className="text-[9px] uppercase font-bold text-zinc-100 text-center">Hotfix</span>
            </div>
            <div className="h-1 bg-cyan-primary mt-1"></div>
          </div>

          {/* Shield Card */}
          <div className="flex-1 bg-bg-darkest border border-amber-primary flex flex-col p-2 group cursor-pointer hover:-translate-y-2 transition-transform rounded-sm">
            <div className="flex justify-between items-start mb-2">
              <Shield className="w-3 h-3 text-amber-primary" />
              <span className="font-mono text-[8px] text-amber-primary">2 AP</span>
            </div>
            <div className="flex-grow flex items-center justify-center">
              <span className="text-[9px] uppercase font-bold text-zinc-100 text-center">Shield</span>
            </div>
            <div className="h-1 bg-amber-primary mt-1"></div>
          </div>
        </div>
      </div>
    </aside>
  );
}

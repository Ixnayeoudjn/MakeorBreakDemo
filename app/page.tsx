import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-workspace flex flex-col items-center justify-center p-6 text-foreground font-sans relative overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-primary/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-coral-primary/10 blur-[120px]" />

      <div className="max-w-3xl text-center z-10 flex flex-col items-center space-y-8">
        <div className="space-y-4">
          <span className="text-xs uppercase tracking-widest text-cyan-primary font-bold px-3 py-1 bg-cyan-primary/10 rounded-full border border-cyan-primary/20">
            MAKE Guild Presents
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-primary via-amber-primary to-coral-primary bg-clip-text text-transparent drop-shadow-md">
            MAKE OR BREAK
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 max-w-xl mx-auto font-medium">
            The Intern Trials: A multiplayer cooperative educational survival game. Prove your cross-functional SDLC survival skills.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link
            href="/join"
            className="px-8 py-4 bg-cyan-primary text-workspace hover:bg-cyan-light transition-all duration-300 font-bold rounded-lg shadow-lg shadow-cyan-primary/20 hover:scale-105 active:scale-95 text-center"
          >
            Enter Lobby
          </Link>
          <Link
            href="/registry"
            className="px-8 py-4 bg-terminal text-foreground border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 transition-all duration-300 font-bold rounded-lg text-center"
          >
            Character Registry
          </Link>
        </div>
      </div>
    </main>
  );
}

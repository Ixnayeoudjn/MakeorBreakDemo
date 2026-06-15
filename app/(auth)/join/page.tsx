"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinPage() {
  const router = useRouter();
  const [name, setName] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    // Generate anonymous session token
    const token = crypto.randomUUID();
    localStorage.setItem("session_token", token);
    localStorage.setItem("display_name", name);
    
    router.push("/lobby");
  };

  return (
    <main className="min-h-screen bg-workspace flex items-center justify-center p-6 text-foreground">
      <div className="w-full max-w-md bg-terminal border border-zinc-800 rounded-xl p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-cyan-primary to-coral-primary bg-clip-text text-transparent">
          Join the Trials
        </h2>
        <form onSubmit={handleJoin} className="space-y-6">
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-zinc-400 mb-2">
              Enter Display Name
            </label>
            <input
              id="displayName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-workspace border border-zinc-700 rounded-lg text-foreground focus:outline-none focus:border-cyan-primary transition-colors"
              placeholder="e.g., Intern #42"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-cyan-primary text-workspace font-bold rounded-lg hover:bg-cyan-light transition-all duration-300 shadow-md shadow-cyan-primary/10"
          >
            Create Session
          </button>
        </form>
      </div>
    </main>
  );
}

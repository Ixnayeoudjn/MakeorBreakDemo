import React from "react";

export const QAPuzzle: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-zinc-300">QA Ticket: Crash the Form</h4>
        <p className="text-xs text-zinc-500">Provide boundary edge-case inputs to verify form validation.</p>
      </div>
      <div className="space-y-3">
        <input
          type="text"
          className="w-full px-3 py-2 bg-workspace border border-zinc-700 rounded text-xs text-zinc-300 focus:outline-none"
          placeholder="Enter edge-case input (e.g. empty, symbols, strings)"
        />
        <button className="px-4 py-1.5 bg-cyan-primary text-workspace font-bold rounded text-xs">
          Test Assertions
        </button>
      </div>
    </div>
  );
};

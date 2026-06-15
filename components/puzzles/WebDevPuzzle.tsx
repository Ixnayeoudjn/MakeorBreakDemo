import React from "react";

export const WebDevPuzzle: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-zinc-300">Web Dev Ticket: Fix Code Syntax</h4>
        <p className="text-xs text-zinc-500">Drag/drop or select the fix for the broken line.</p>
      </div>
      <div className="p-4 bg-workspace rounded border border-zinc-800 font-mono text-sm text-zinc-300">
        <code>{"const server = express();\n// Missing route parameters\nserver.get('/api/users/', (req, res) => {\n  ...\n});"}</code>
      </div>
    </div>
  );
};

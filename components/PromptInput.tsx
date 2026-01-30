import React, { useState, KeyboardEvent } from 'react';
import { Send, Sparkles, Box, RefreshCw } from 'lucide-react';

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}

const SUGGESTIONS = [
  "A futuristic cyberpunk city street with neon lights",
  "A cozy wooden cabin in a snowy forest with a snowman",
  "A solar system with a sun and orbiting planets",
  "A medieval castle with towers and walls",
  "A modern living room with a sofa and coffee table"
];

const PromptInput: React.FC<PromptInputProps> = ({ onGenerate, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;
    onGenerate(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto p-4 bg-gray-800 rounded-xl border border-gray-700 shadow-lg">
      <div className="flex items-center gap-2 text-blue-400 mb-1">
        <Box size={20} />
        <h2 className="font-semibold uppercase tracking-wider text-sm">AI Architect Command</h2>
      </div>

      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your 3D scene (e.g., 'A giant robot made of cubes')..."
          className="w-full bg-gray-900 text-white rounded-lg pl-4 pr-12 py-4 border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-gray-500"
          disabled={isLoading}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading || !input.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white rounded-md transition-colors"
        >
          {isLoading ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-gray-400 font-medium">Try these presets:</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => {
                setInput(suggestion);
                // Optional: auto-submit on click
                // onGenerate(suggestion); 
              }}
              disabled={isLoading}
              className="flex items-center gap-1 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1.5 rounded-full transition-colors border border-gray-600"
            >
              <Sparkles size={10} className="text-yellow-400" />
              {suggestion.length > 30 ? suggestion.substring(0, 30) + '...' : suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromptInput;
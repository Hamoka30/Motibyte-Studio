
import React from 'react';

interface PromptEditorProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
}

const PromptEditor: React.FC<PromptEditorProps> = ({ prompt, setPrompt }) => {
  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
       <h2 className="text-xl font-bold text-white">دەستکاری داواکارییەکەت بکە</h2>
       <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={5}
        className="w-full glass-input text-gray-100 rounded-md p-3 text-sm leading-relaxed transition-all"
        placeholder="داواکارییە دروستکراوەکەت لێرە دەردەکەوێت..."
      />
    </div>
  );
};

export default PromptEditor;

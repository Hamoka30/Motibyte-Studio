
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelectItem, onClearHistory }) => {
  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">مێژووی دروستکراوەکان</h2>
        {history.length > 0 && (
            <button
                onClick={onClearHistory}
                className="text-sm text-gray-400 hover:text-red-500 transition-colors"
                aria-label="سڕینەوەی مێژوو"
            >
                سڕینەوەی هەمووی
            </button>
        )}
      </div>
      {history.length > 0 ? (
        <div className="flex-grow overflow-y-auto grid grid-cols-2 gap-3 pr-2 -mr-4">
            {history.map((item) => (
            <div
                key={item.id}
                className="flex-shrink-0 w-full aspect-square rounded-lg overflow-hidden cursor-pointer group relative border-2 border-transparent hover:border-brand-purple transition-all"
                onClick={() => onSelectItem(item)}
                role="button"
                tabIndex={0}
                aria-label={`View generation from ${new Date(item.id).toLocaleString()}`}
            >
                <img
                src={`data:${item.generatedImage.mimeType};base64,${item.generatedImage.base64}`}
                alt={`Generated image from ${new Date(item.id).toLocaleString()}`}
                className="w-full h-full object-cover transition-transform group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <p className="text-white text-xs text-center">دووبارە بەکارهێنانەوە</p>
                </div>
            </div>
            ))}
        </div>
      ) : (
        <div className="flex-grow flex items-center justify-center text-center">
            <p className="text-gray-400">هیچ مێژوویەک نییە.</p>
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
import React from 'react';
import { SceneObject, ShapeType } from '../types';
import { X, Trash2, Copy, Move, Palette } from 'lucide-react';

interface PropertiesPanelProps {
  selectedObject: SceneObject | null;
  onUpdate: (id: string, updates: Partial<SceneObject>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ selectedObject, onUpdate, onDelete, onClose }) => {
  if (!selectedObject) return null;

  const handleChange = (key: keyof SceneObject, value: any) => {
    onUpdate(selectedObject.id, { [key]: value });
  };

  const handleVectorChange = (vectorKey: 'position' | 'rotation' | 'scale', axis: 'x' | 'y' | 'z', value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return;
    
    onUpdate(selectedObject.id, {
      [vectorKey]: {
        ...selectedObject[vectorKey],
        [axis]: numValue
      }
    });
  };

  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-800 flex flex-col shadow-2xl z-20 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900 sticky top-0 z-10">
        <div className="flex items-center gap-2">
           <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-xs font-bold">
              {selectedObject.type.charAt(0).toUpperCase()}
           </div>
           <div>
             <h3 className="text-sm font-semibold text-white leading-none">{selectedObject.name || 'Object'}</h3>
             <p className="text-[10px] text-gray-500 font-mono mt-1">{selectedObject.id.substring(0, 8)}...</p>
           </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white transition-colors">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-6">
        
        {/* Transform Section */}
        <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                <Move size={12} /> Transform
            </h4>
            
            {['position', 'rotation', 'scale'].map((prop) => (
                <div key={prop} className="space-y-1">
                    <label className="text-[10px] text-gray-400 capitalize">{prop}</label>
                    <div className="grid grid-cols-3 gap-2">
                        {(['x', 'y', 'z'] as const).map((axis) => (
                            <div key={`${prop}-${axis}`} className="relative group">
                                <div className="absolute left-2 top-1.5 text-[10px] text-gray-500 font-mono uppercase">{axis}</div>
                                <input
                                    type="number"
                                    step={prop === 'rotation' ? 0.1 : 0.1}
                                    value={selectedObject[prop as 'position' | 'rotation' | 'scale'][axis]}
                                    onChange={(e) => handleVectorChange(prop as any, axis, e.target.value)}
                                    className="w-full bg-gray-800 text-right text-xs text-white rounded py-1.5 px-2 border border-transparent focus:border-blue-500 outline-none transition-all pl-6"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        {/* Material Section */}
        <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                <Palette size={12} /> Material
            </h4>
            
            {/* Color */}
            <div className="space-y-1">
                <label className="text-[10px] text-gray-400">Color</label>
                <div className="flex gap-2">
                    <input
                        type="color"
                        value={selectedObject.color}
                        onChange={(e) => handleChange('color', e.target.value)}
                        className="h-8 w-12 bg-transparent rounded cursor-pointer border-none p-0"
                    />
                    <input
                        type="text"
                        value={selectedObject.color}
                        onChange={(e) => handleChange('color', e.target.value)}
                        className="flex-1 bg-gray-800 text-xs text-white rounded px-2 border border-transparent focus:border-blue-500 outline-none uppercase"
                    />
                </div>
            </div>

            {/* Roughness */}
            <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400">
                    <label>Roughness</label>
                    <span>{selectedObject.roughness?.toFixed(2)}</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={selectedObject.roughness || 0.5}
                    onChange={(e) => handleChange('roughness', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
            </div>

            {/* Metalness */}
            <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400">
                    <label>Metalness</label>
                    <span>{selectedObject.metalness?.toFixed(2)}</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={selectedObject.metalness || 0}
                    onChange={(e) => handleChange('metalness', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
            </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-gray-800">
            <button 
                onClick={() => onDelete(selectedObject.id)}
                className="w-full py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900/50 rounded flex items-center justify-center gap-2 text-xs font-semibold transition-all"
            >
                <Trash2 size={14} /> Delete Object
            </button>
        </div>

      </div>
    </div>
  );
};

export default PropertiesPanel;

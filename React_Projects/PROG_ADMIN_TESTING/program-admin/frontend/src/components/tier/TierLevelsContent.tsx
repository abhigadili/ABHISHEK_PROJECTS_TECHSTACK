import React, { useState } from 'react';
import { Award, AlertCircle, Trophy } from 'lucide-react';
import { TierLevelDrawer } from './TierLevelDrawer';
import type { TierLevel } from '../../components/tier/types';

interface TierLevelsContentProps {
  onSave: (tierLevels: TierLevel[]) => void;
}

export function TierLevelsContent({ onSave }: TierLevelsContentProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [tierLevels, setTierLevels] = useState<TierLevel[]>([]);
  const [editingLevel, setEditingLevel] = useState<TierLevel | null>(null);

  const handleAddLevel = () => {
    setEditingLevel(null);
    setIsDrawerOpen(true);
  };

  const handleSaveLevel = (level: TierLevel) => {
    if (editingLevel) {
      setTierLevels(prev => prev.map(l => l.id === editingLevel.id ? level : l));
    } else {
      setTierLevels(prev => [...prev, { ...level, id: Date.now().toString() }]);
    }
    setIsDrawerOpen(false);
    setEditingLevel(null);
  };

  const handleEditLevel = (level: TierLevel) => {
    setEditingLevel(level);
    setIsDrawerOpen(true);
  };

  const handleDeleteLevel = (levelId: string) => {
    setTierLevels(prev => prev.filter(level => level.id !== levelId));
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Award className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Configure Tier Levels</h2>
          <p className="text-on-surface-variant">Set up tier levels and their requirements</p>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-medium">Tier Level Configuration</p>
          <p className="text-sm mt-1">
            Configure the tier levels including their names, thresholds, and benefits.
            Members will progress through these levels based on their activity and achievements.
          </p>
        </div>
      </div>

      {tierLevels.length === 0 ? (
        <div className="text-center py-12 bg-surface-container-lowest rounded-lg">
          <h3 className="text-lg font-medium text-on-surface mb-2">No Tier Levels Added</h3>
          <p className="text-on-surface-variant mb-6">Add your first tier level to get started</p>
          <button
            onClick={handleAddLevel}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
          >
            <Trophy className="w-5 h-5" />
            <span>Add Tier Level</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            {tierLevels.map((level) => (
              <div
                key={level.id}
                className="p-6 rounded-xl border border-outline-variant hover:border-primary transition-all"
                style={{ backgroundColor: level.color + '10' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: level.color + '20', color: level.color }}
                  >
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-on-surface">{level.name}</h3>
                    <p className="text-sm text-on-surface-variant">Level {level.level}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-on-surface-variant">Threshold</label>
                    <p className="text-sm text-on-surface">{level.threshold} points</p>
                  </div>
                  {level.benefits && level.benefits.length > 0 && (
                    <div>
                      <label className="text-xs text-on-surface-variant">Benefits</label>
                      <ul className="text-sm text-on-surface space-y-1">
                        {level.benefits.map((benefit, index) => (
                          <li key={index}>{benefit}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => handleEditLevel(level)}
                    className="px-3 py-1 rounded-lg text-primary hover:bg-primary/10 transition-colors text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteLevel(level.id)}
                    className="px-3 py-1 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleAddLevel}
              className="flex items-center gap-2 px-6 py-3 rounded-lg border border-primary text-primary hover:bg-primary/5 transition-colors"
            >
              <Trophy className="w-5 h-5" />
              <span>Add Another Level</span>
            </button>
          </div>
        </div>
      )}

      <TierLevelDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSave={handleSaveLevel}
        editingLevel={editingLevel}
      />
    </div>
  );
}
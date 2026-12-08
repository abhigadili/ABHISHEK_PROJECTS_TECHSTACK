import { Check } from 'lucide-react';
import { format } from 'date-fns';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}
interface SelectableListItemProps {
  item: ListItem;
  isSelected: boolean;
  onToggle: (itemId: string) => void;
  onViewItems: (itemId: string) => void;
}

export function SelectableListItem({ item, isSelected, onToggle, onViewItems }: SelectableListItemProps) {
  return (
    <button
      onClick={() => onToggle(item.id)}
      className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-all ${isSelected
          ? 'border-primary bg-primary/5'
          : 'border-outline-variant hover:bg-surface-container-highest'
      }`}
    >
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected
          ? 'border-primary bg-primary text-on-primary'
          : 'border-outline-variant'
      }`}>
        {isSelected && (
          <Check className="w-4 h-4" />
        )}
      </div>
      <div className="flex-1 grid grid-cols-2 gap-4">
        <div className="text-left">
          <h3 className="font-medium text-on-surface">{item.name}</h3>
          <p className="text-sm text-on-surface-variant mt-1">
            Updated {format(new Date(item.lastUpdated), 'MMM d, yyyy')}
          </p>
        </div>
        <div className="text-left">
          <p className="text-sm text-on-surface-variant">{item.description}</p>
        </div>
      </div>
      <div className="text-right">
        <button 
          className="text-primary hover:text-primary/90 text-sm font-medium"
          onClick={(e) => {
            e.stopPropagation();
            onViewItems(item.id);
          }}
        >
          {item.itemCount}
        </button>
      </div>
    </button>
  );
}
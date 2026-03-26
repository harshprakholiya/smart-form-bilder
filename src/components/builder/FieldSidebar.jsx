import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, FIELD_TYPES } from '@/lib/utils';
import {
  Type,
  Mail,
  Lock,
  Hash,
  AlignLeft,
  ChevronDown,
  Circle,
  CheckSquare,
  Calendar,
} from 'lucide-react';

const iconMap = {
  Type,
  Mail,
  Lock,
  Hash,
  AlignLeft,
  ChevronDown,
  Circle,
  CheckSquare,
  Calendar,
};

function DraggableFieldType({ type, label, icon }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `new-${type}`,
    data: {
      type: 'new-field',
      fieldType: type,
    },
  });

  const IconComponent = iconMap[icon] || Type;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg border bg-card cursor-grab transition-all',
        'hover:border-primary/50 hover:shadow-sm active:cursor-grabbing',
        isDragging && 'opacity-50 scale-95'
      )}
      data-testid={`field-type-${type}`}
      role="button"
      aria-label={`Drag to add ${label} field`}
    >
      <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
        <IconComponent className="w-4 h-4 text-primary" strokeWidth={1.5} />
      </div>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export default function FieldSidebar() {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
          Form Elements
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Drag elements to the canvas
        </p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {FIELD_TYPES.map((fieldType) => (
            <DraggableFieldType
              key={fieldType.type}
              type={fieldType.type}
              label={fieldType.label}
              icon={fieldType.icon}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

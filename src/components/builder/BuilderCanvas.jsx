import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { setActiveField, addField } from '@/store/slices/formBuilderSlice';
import BuilderField from './BuilderField';
import { cn } from '@/lib/utils';
import { Plus, MousePointerClick } from 'lucide-react';

export default function BuilderCanvas() {
  const dispatch = useDispatch();
  const { currentForm, activeFieldId, isDragging } = useSelector((state) => state.formBuilder);
  const fields = currentForm.fields || [];

  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas',
  });

  const handleCanvasClick = (e) => {
    if (e.target === e.currentTarget) {
      dispatch(setActiveField(null));
    }
  };

  const handleAddField = () => {
    dispatch(addField({ type: 'text' }));
  };

  return (
    <div
      ref={setNodeRef}
      onClick={handleCanvasClick}
      className={cn(
        'min-h-[calc(100vh-12rem)] p-6 rounded-xl border-2 border-dashed transition-colors',
        isOver ? 'border-primary bg-primary/5' : 'border-transparent',
        fields.length === 0 && 'flex items-center justify-center'
      )}
      role="region"
      aria-label="Form builder canvas"
    >
      {fields.length === 0 ? (
        <div className="text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-muted">
            <MousePointerClick className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-medium mb-2">Start Building Your Form</h3>
          <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">
            Drag elements from the sidebar or click the button below to add your first field
          </p>
          <button
            onClick={handleAddField}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed border-primary/50 text-primary hover:bg-primary/5 transition-colors"
            data-testid="add-first-field-btn"
          >
            <Plus className="w-4 h-4" />
            Add First Field
          </button>
        </div>
      ) : (
        <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3 max-w-2xl mx-auto">
            {fields.map((field) => (
              <BuilderField
                key={field.id}
                field={field}
                isActive={activeFieldId === field.id}
              />
            ))}
            
            {/* Add Field Button */}
            <button
              onClick={handleAddField}
              className={cn(
                'w-full flex items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed',
                'text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors',
                isDragging && 'border-primary/50 bg-primary/5'
              )}
              data-testid="add-field-btn"
            >
              <Plus className="w-4 h-4" />
              Add Field
            </button>
          </div>
        </SortableContext>
      )}
    </div>
  );
}

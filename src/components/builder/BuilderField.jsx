import React, { memo } from 'react';
import { useDispatch } from 'react-redux';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  setActiveField,
  removeField,
  duplicateField,
} from '@/store/slices/formBuilderSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { cn, getFieldIcon } from '@/lib/utils';
import {
  GripVertical,
  Trash2,
  Copy,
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

function BuilderField({ field, isActive }) {
  const dispatch = useDispatch();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleClick = (e) => {
    e.stopPropagation();
    dispatch(setActiveField(field.id));
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    dispatch(removeField(field.id));
  };

  const handleDuplicate = (e) => {
    e.stopPropagation();
    dispatch(duplicateField(field.id));
  };

  const IconComponent = iconMap[getFieldIcon(field.type)] || Type;

  const renderFieldPreview = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
      case 'number':
        return (
          <Input
            type={field.type}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            disabled
            className="pointer-events-none"
          />
        );

      case 'textarea':
        return (
          <Textarea
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            disabled
            className="pointer-events-none"
            rows={3}
          />
        );

      case 'select':
        return (
          <Select disabled>
            <SelectTrigger className="pointer-events-none">
              <SelectValue placeholder={field.placeholder || 'Select an option'} />
            </SelectTrigger>
          </Select>
        );

      case 'radio':
        return (
          <RadioGroup disabled className="pointer-events-none">
            {field.options?.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.value} id={`preview-${option.id}`} />
                <Label htmlFor={`preview-${option.id}`} className="text-sm">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case 'checkbox':
        if (field.options && field.options.length > 1) {
          return (
            <div className="space-y-2 pointer-events-none">
              {field.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <Checkbox id={`preview-${option.id}`} disabled />
                  <Label htmlFor={`preview-${option.id}`} className="text-sm">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          );
        }
        return (
          <div className="flex items-center space-x-2 pointer-events-none">
            <Checkbox id={`preview-${field.id}`} disabled />
            <Label htmlFor={`preview-${field.id}`} className="text-sm">
              {field.label}
            </Label>
          </div>
        );

      case 'date':
        return (
          <Input
            type="date"
            disabled
            className="pointer-events-none"
          />
        );

      default:
        return (
          <Input
            placeholder={field.placeholder || 'Field preview'}
            disabled
            className="pointer-events-none"
          />
        );
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={handleClick}
      className={cn(
        'group relative bg-card rounded-lg border p-4 transition-all cursor-pointer',
        isActive && 'ring-2 ring-primary border-primary',
        isDragging && 'opacity-50 shadow-2xl z-50',
        !isActive && 'hover:border-primary/50'
      )}
      data-testid={`builder-field-${field.id}`}
      role="button"
      aria-label={`Edit ${field.label} field`}
      aria-pressed={isActive}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className={cn(
          'absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded cursor-grab',
          'opacity-0 group-hover:opacity-100 transition-opacity',
          'hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring'
        )}
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </div>

      {/* Actions */}
      <div className={cn(
        'absolute right-2 top-2 flex items-center gap-1',
        'opacity-0 group-hover:opacity-100 transition-opacity'
      )}>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={handleDuplicate}
          aria-label="Duplicate field"
          data-testid={`duplicate-field-${field.id}`}
        >
          <Copy className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={handleDelete}
          aria-label="Delete field"
          data-testid={`delete-field-${field.id}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Field Content */}
      <div className="pl-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/10">
            <IconComponent className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
          </div>
          <span className="font-medium text-sm">{field.label}</span>
          {field.required && (
            <span className="text-destructive text-xs">*</span>
          )}
        </div>
        {renderFieldPreview()}
        {field.helpText && (
          <p className="mt-2 text-xs text-muted-foreground">{field.helpText}</p>
        )}
      </div>
    </div>
  );
}

export default memo(BuilderField);

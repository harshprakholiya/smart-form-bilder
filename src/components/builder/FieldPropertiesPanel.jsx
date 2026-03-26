import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateField,
  addFieldOption,
  updateFieldOption,
  removeFieldOption,
} from '@/store/slices/formBuilderSlice';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Plus, Trash2, GripVertical } from 'lucide-react';

export default function FieldPropertiesPanel({ field }) {
  const dispatch = useDispatch();

  const handleUpdate = (updates) => {
    dispatch(updateField({ id: field.id, updates }));
  };

  const handleValidationUpdate = (validationUpdates) => {
    dispatch(updateField({
      id: field.id,
      updates: {
        validation: { ...field.validation, ...validationUpdates },
      },
    }));
  };

  const handleAddOption = () => {
    dispatch(addFieldOption({ fieldId: field.id }));
  };

  const handleUpdateOption = (optionId, updates) => {
    dispatch(updateFieldOption({ fieldId: field.id, optionId, updates }));
  };

  const handleRemoveOption = (optionId) => {
    dispatch(removeFieldOption({ fieldId: field.id, optionId }));
  };

  const hasOptions = ['select', 'radio', 'checkbox'].includes(field.type);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-4">Field Properties</h3>
        <div className="space-y-4">
          {/* Label */}
          <div className="space-y-2">
            <Label htmlFor="field-label">Label</Label>
            <Input
              id="field-label"
              value={field.label}
              onChange={(e) => handleUpdate({ label: e.target.value })}
              placeholder="Field label"
              data-testid="field-label-input"
            />
          </div>

          {/* Placeholder */}
          {!['checkbox', 'radio'].includes(field.type) && (
            <div className="space-y-2">
              <Label htmlFor="field-placeholder">Placeholder</Label>
              <Input
                id="field-placeholder"
                value={field.placeholder || ''}
                onChange={(e) => handleUpdate({ placeholder: e.target.value })}
                placeholder="Enter placeholder text"
                data-testid="field-placeholder-input"
              />
            </div>
          )}

          {/* Help Text */}
          <div className="space-y-2">
            <Label htmlFor="field-help">Help Text</Label>
            <Textarea
              id="field-help"
              value={field.helpText || ''}
              onChange={(e) => handleUpdate({ helpText: e.target.value })}
              placeholder="Additional instructions for users"
              rows={2}
              data-testid="field-help-input"
            />
          </div>

          {/* Required Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="field-required">Required</Label>
            <Switch
              id="field-required"
              checked={field.required}
              onCheckedChange={(checked) => handleUpdate({ required: checked })}
              data-testid="field-required-toggle"
            />
          </div>

          {/* Disabled Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="field-disabled">Disabled</Label>
            <Switch
              id="field-disabled"
              checked={field.disabled}
              onCheckedChange={(checked) => handleUpdate({ disabled: checked })}
              data-testid="field-disabled-toggle"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Options Section (for select, radio, checkbox) */}
      {hasOptions && (
        <>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Options</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddOption}
                data-testid="add-option-btn"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            <div className="space-y-2">
              {field.options?.map((option, index) => (
                <div
                  key={option.id}
                  className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30"
                >
                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                  <Input
                    value={option.label}
                    onChange={(e) => handleUpdateOption(option.id, { label: e.target.value })}
                    placeholder="Option label"
                    className="flex-1 h-8"
                    data-testid={`option-label-${index}`}
                  />
                  <Input
                    value={option.value}
                    onChange={(e) => handleUpdateOption(option.id, { value: e.target.value })}
                    placeholder="Value"
                    className="w-24 h-8"
                    data-testid={`option-value-${index}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleRemoveOption(option.id)}
                    disabled={field.options.length <= 1}
                    data-testid={`remove-option-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Validation Section */}
      <Accordion type="single" collapsible defaultValue="validation">
        <AccordionItem value="validation" className="border-none">
          <AccordionTrigger className="py-0 hover:no-underline">
            <h3 className="font-semibold">Validation Rules</h3>
          </AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="space-y-4">
              {/* Text/Textarea validation */}
              {['text', 'textarea', 'password'].includes(field.type) && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="min-length">Min Length</Label>
                      <Input
                        id="min-length"
                        type="number"
                        min={0}
                        value={field.validation?.minLength || ''}
                        onChange={(e) => handleValidationUpdate({
                          minLength: e.target.value ? parseInt(e.target.value) : null,
                        })}
                        placeholder="0"
                        data-testid="min-length-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max-length">Max Length</Label>
                      <Input
                        id="max-length"
                        type="number"
                        min={0}
                        value={field.validation?.maxLength || ''}
                        onChange={(e) => handleValidationUpdate({
                          maxLength: e.target.value ? parseInt(e.target.value) : null,
                        })}
                        placeholder="None"
                        data-testid="max-length-input"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pattern">Pattern (Regex)</Label>
                    <Input
                      id="pattern"
                      value={field.validation?.pattern || ''}
                      onChange={(e) => handleValidationUpdate({ pattern: e.target.value })}
                      placeholder="^[A-Za-z]+$"
                      data-testid="pattern-input"
                    />
                  </div>
                </>
              )}

              {/* Number validation */}
              {field.type === 'number' && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="min-value">Min Value</Label>
                    <Input
                      id="min-value"
                      type="number"
                      value={field.validation?.min ?? ''}
                      onChange={(e) => handleValidationUpdate({
                        min: e.target.value !== '' ? parseFloat(e.target.value) : null,
                      })}
                      placeholder="None"
                      data-testid="min-value-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="max-value">Max Value</Label>
                    <Input
                      id="max-value"
                      type="number"
                      value={field.validation?.max ?? ''}
                      onChange={(e) => handleValidationUpdate({
                        max: e.target.value !== '' ? parseFloat(e.target.value) : null,
                      })}
                      placeholder="None"
                      data-testid="max-value-input"
                    />
                  </div>
                </div>
              )}

              {/* Custom error message */}
              <div className="space-y-2">
                <Label htmlFor="custom-message">Custom Error Message</Label>
                <Input
                  id="custom-message"
                  value={field.validation?.customMessage || ''}
                  onChange={(e) => handleValidationUpdate({ customMessage: e.target.value })}
                  placeholder="Custom validation message"
                  data-testid="custom-message-input"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Separator />

      {/* Accessibility Section */}
      <Accordion type="single" collapsible>
        <AccordionItem value="accessibility" className="border-none">
          <AccordionTrigger className="py-0 hover:no-underline">
            <h3 className="font-semibold">Accessibility</h3>
          </AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="aria-label">ARIA Label (Override)</Label>
                <Input
                  id="aria-label"
                  value={field.ariaLabel || ''}
                  onChange={(e) => handleUpdate({ ariaLabel: e.target.value })}
                  placeholder="Screen reader label"
                  data-testid="aria-label-input"
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to use the field label
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="aria-described">ARIA Described By</Label>
                <Input
                  id="aria-described"
                  value={field.ariaDescribedBy || ''}
                  onChange={(e) => handleUpdate({ ariaDescribedBy: e.target.value })}
                  placeholder="ID of description element"
                  data-testid="aria-described-input"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

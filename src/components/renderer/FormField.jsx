import React, { memo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

function FormField({ field, value, error, touched, onChange, onFocus, onBlur }) {
  const [calendarOpen, setCalendarOpen] = useState(false);

  const fieldId = `field-${field.id}`;
  const errorId = `${fieldId}-error`;
  const helpId = `${fieldId}-help`;
  
  const ariaDescribedBy = [
    field.helpText ? helpId : null,
    error && touched ? errorId : null,
    field.ariaDescribedBy,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  const commonProps = {
    id: fieldId,
    'aria-label': field.ariaLabel || undefined,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': error && touched ? true : undefined,
    'aria-required': field.required || undefined,
    disabled: field.disabled,
    onFocus: () => onFocus(field.id),
    onBlur: () => onBlur(field.id),
  };

  const renderField = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
        return (
          <Input
            {...commonProps}
            type={field.type}
            value={value || ''}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={cn(error && touched && 'border-destructive focus-visible:ring-destructive')}
            data-testid={`input-${field.id}`}
          />
        );

      case 'number':
        return (
          <Input
            {...commonProps}
            type="number"
            value={value || ''}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            min={field.validation?.min}
            max={field.validation?.max}
            className={cn(error && touched && 'border-destructive focus-visible:ring-destructive')}
            data-testid={`input-${field.id}`}
          />
        );

      case 'textarea':
        return (
          <Textarea
            {...commonProps}
            value={value || ''}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className={cn(error && touched && 'border-destructive focus-visible:ring-destructive')}
            data-testid={`textarea-${field.id}`}
          />
        );

      case 'select':
        return (
          <Select
            value={value || ''}
            onValueChange={(val) => onChange(field.id, val)}
            disabled={field.disabled}
          >
            <SelectTrigger
              {...commonProps}
              className={cn(error && touched && 'border-destructive focus-visible:ring-destructive')}
              data-testid={`select-${field.id}`}
            >
              <SelectValue placeholder={field.placeholder || 'Select an option'} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option.id} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'radio':
        return (
          <RadioGroup
            value={value || ''}
            onValueChange={(val) => onChange(field.id, val)}
            disabled={field.disabled}
            aria-label={field.ariaLabel || field.label}
            aria-describedby={ariaDescribedBy}
            data-testid={`radio-group-${field.id}`}
          >
            {field.options?.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={option.value}
                  id={`${fieldId}-${option.id}`}
                  onFocus={() => onFocus(field.id)}
                  onBlur={() => onBlur(field.id)}
                />
                <Label
                  htmlFor={`${fieldId}-${option.id}`}
                  className="font-normal cursor-pointer"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case 'checkbox':
        if (field.options && field.options.length > 1) {
          return (
            <div
              role="group"
              aria-label={field.ariaLabel || field.label}
              aria-describedby={ariaDescribedBy}
              className="space-y-2"
              data-testid={`checkbox-group-${field.id}`}
            >
              {field.options.map((option) => {
                const isChecked = Array.isArray(value) && value.includes(option.value);
                return (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${fieldId}-${option.id}`}
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        const currentValues = Array.isArray(value) ? value : [];
                        const newValues = checked
                          ? [...currentValues, option.value]
                          : currentValues.filter((v) => v !== option.value);
                        onChange(field.id, newValues);
                      }}
                      disabled={field.disabled}
                      onFocus={() => onFocus(field.id)}
                      onBlur={() => onBlur(field.id)}
                    />
                    <Label
                      htmlFor={`${fieldId}-${option.id}`}
                      className="font-normal cursor-pointer"
                    >
                      {option.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          );
        }
        return (
          <div className="flex items-center space-x-2" data-testid={`checkbox-${field.id}`}>
            <Checkbox
              {...commonProps}
              checked={value || false}
              onCheckedChange={(checked) => onChange(field.id, checked)}
            />
            <Label
              htmlFor={fieldId}
              className="font-normal cursor-pointer"
            >
              {field.options?.[0]?.label || field.label}
            </Label>
          </div>
        );

      case 'date':
        const dateValue = value ? new Date(value) : undefined;
        return (
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                {...commonProps}
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !value && 'text-muted-foreground',
                  error && touched && 'border-destructive focus-visible:ring-destructive'
                )}
                data-testid={`date-${field.id}`}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(new Date(value), 'PPP') : field.placeholder || 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateValue}
                onSelect={(date) => {
                  onChange(field.id, date ? date.toISOString() : '');
                  setCalendarOpen(false);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      default:
        return (
          <Input
            {...commonProps}
            value={value || ''}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            data-testid={`input-${field.id}`}
          />
        );
    }
  };

  return (
    <div className="space-y-2" data-testid={`form-field-${field.id}`}>
      {field.type !== 'checkbox' && (
        <Label
          htmlFor={fieldId}
          className={cn(
            'text-sm font-medium',
            error && touched && 'text-destructive'
          )}
        >
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}

      {renderField()}

      {field.helpText && (
        <p
          id={helpId}
          className="text-sm text-muted-foreground"
        >
          {field.helpText}
        </p>
      )}

      {error && touched && (
        <p
          id={errorId}
          className="text-sm text-destructive animate-slideDown"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default memo(FormField);

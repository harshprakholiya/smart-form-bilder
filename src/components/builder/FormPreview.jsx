import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import FormField from '@/components/renderer/FormField';
import { Send, CheckCircle2 } from 'lucide-react';
import { validateForm, getDefaultValues } from '@/lib/validation';
import { getVisibleFields } from '@/lib/conditionalLogic';
import { toast } from 'sonner';

export default function FormPreview() {
  const { currentForm } = useSelector((state) => state.formBuilder);
  const [formValues, setFormValues] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (currentForm?.fields) {
      setFormValues(getDefaultValues(currentForm.fields));
      setErrors({});
      setTouched({});
      setSubmitted(false);
    }
  }, [currentForm]);

  const visibleFields = getVisibleFields(
    currentForm.fields || [],
    currentForm.conditionalLogic || [],
    formValues
  );

  const completedFields = visibleFields.filter(
    (field) =>
      formValues[field.id] !== undefined &&
      formValues[field.id] !== '' &&
      (Array.isArray(formValues[field.id]) ? formValues[field.id].length > 0 : true)
  ).length;

  const progress = visibleFields.length > 0 ? (completedFields / visibleFields.length) * 100 : 0;

  const handleFieldChange = (fieldId, value) => {
    setFormValues((prev) => ({ ...prev, [fieldId]: value }));

    if (touched[fieldId]) {
      const field = currentForm.fields.find((f) => f.id === fieldId);
      if (field) {
        const { errors: validationErrors } = validateForm([field], { [fieldId]: value });
        setErrors((prev) => ({ ...prev, [fieldId]: validationErrors[fieldId] }));
      }
    }
  };

  const handleFieldFocus = (fieldId) => {
    // Preview doesn't track analytics
  };

  const handleFieldBlur = (fieldId) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));

    const field = currentForm.fields.find((f) => f.id === fieldId);
    if (field) {
      const { errors: validationErrors } = validateForm([field], { [fieldId]: formValues[fieldId] });
      setErrors((prev) => ({ ...prev, [fieldId]: validationErrors[fieldId] }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { isValid, errors: validationErrors } = validateForm(visibleFields, formValues);
    setErrors(validationErrors);
    setTouched(visibleFields.reduce((acc, f) => ({ ...acc, [f.id]: true }), {}));

    if (!isValid) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setSubmitted(true);
    toast.success('Form preview submitted successfully!');
  };

  const handleReset = () => {
    setFormValues(getDefaultValues(currentForm.fields));
    setErrors({});
    setTouched({});
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Thank You!</h2>
          <p className="text-muted-foreground text-center mb-6">
            {currentForm.settings?.successMessage || 'Your response has been recorded.'}
          </p>
          <Button onClick={handleReset} data-testid="reset-preview-btn">
            Submit Another Response
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{currentForm.name || 'Untitled Form'}</CardTitle>
        {currentForm.description && (
          <CardDescription>{currentForm.description}</CardDescription>
        )}
        {currentForm.settings?.showProgressBar !== false && visibleFields.length > 0 && (
          <div className="pt-4">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-6" role="group" aria-label="Form fields">
            {visibleFields.map((field) => (
              <FormField
                key={field.id}
                field={field}
                value={formValues[field.id]}
                error={errors[field.id]}
                touched={touched[field.id]}
                onChange={handleFieldChange}
                onFocus={handleFieldFocus}
                onBlur={handleFieldBlur}
              />
            ))}
          </div>

          {visibleFields.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              This form has no fields yet. Add fields from the sidebar to preview them here.
            </p>
          )}

          {visibleFields.length > 0 && (
            <div className="mt-8">
              <Button
                type="submit"
                className="w-full"
                data-testid="preview-submit-btn"
              >
                <Send className="w-4 h-4 mr-2" />
                {currentForm.settings?.submitButtonText || 'Submit'}
              </Button>
            </div>
          )}
        </form>

        {/* Live region for screen reader announcements */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {Object.entries(errors)
            .filter(([, error]) => error)
            .map(([fieldId, error]) => {
              const field = currentForm.fields.find((f) => f.id === fieldId);
              return <span key={fieldId}>{field?.label}: {error}. </span>;
            })}
        </div>
      </CardContent>
    </Card>
  );
}

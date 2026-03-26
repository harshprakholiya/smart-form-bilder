import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFormById, submitFormResponse, resetSubmitStatus } from '@/store/slices/formsSlice';
import {
  recordFieldFocus,
  recordFieldBlur,
  recordValidationError,
  recordFormStart,
  recordFormComplete,
  trackAnalyticsEvent,
  clearSessionEvents,
} from '@/store/slices/analyticsSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import FormField from '@/components/renderer/FormField';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { validateForm, getDefaultValues } from '@/lib/validation';
import { getVisibleFields } from '@/lib/conditionalLogic';
import { loadFromLocalStorage } from '@/lib/utils';

export default function FormRenderer() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentForm, loading, submitting, submitSuccess, error } = useSelector((state) => state.forms);
  const { sessionEvents } = useSelector((state) => state.analytics);
  
  const [formValues, setFormValues] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formStarted, setFormStarted] = useState(false);

  useEffect(() => {
    if (formId) {
      const localForms = loadFromLocalStorage('formcraft_forms') || [];
      const localForm = localForms.find(f => f.id === formId);
      
      if (localForm) {
        dispatch({ type: 'forms/setCurrentForm', payload: localForm });
      } else {
        dispatch(fetchFormById(formId));
      }
    }

    return () => {
      dispatch(resetSubmitStatus());
      dispatch(clearSessionEvents());
    };
  }, [formId, dispatch]);

  useEffect(() => {
    if (currentForm?.fields) {
      setFormValues(getDefaultValues(currentForm.fields));
    }
  }, [currentForm]);

  const visibleFields = currentForm
    ? getVisibleFields(currentForm.fields || [], currentForm.conditionalLogic || [], formValues)
    : [];

  const completedFields = visibleFields.filter(
    (field) => formValues[field.id] !== undefined && formValues[field.id] !== '' && 
    (Array.isArray(formValues[field.id]) ? formValues[field.id].length > 0 : true)
  ).length;

  const progress = visibleFields.length > 0 ? (completedFields / visibleFields.length) * 100 : 0;

  const handleFieldChange = (fieldId, value) => {
    if (!formStarted) {
      setFormStarted(true);
      dispatch(recordFormStart({ formId }));
    }

    setFormValues((prev) => ({ ...prev, [fieldId]: value }));

    if (touched[fieldId]) {
      const field = currentForm.fields.find((f) => f.id === fieldId);
      if (field) {
        const { errors: validationErrors } = validateForm([field], { [fieldId]: value });
        setErrors((prev) => ({ ...prev, [fieldId]: validationErrors[fieldId] }));
        
        if (validationErrors[fieldId]) {
          dispatch(recordValidationError({
            fieldId,
            fieldLabel: field.label,
            errorMessage: validationErrors[fieldId],
          }));
        }
      }
    }
  };

  const handleFieldFocus = (fieldId) => {
    const field = currentForm.fields.find((f) => f.id === fieldId);
    if (field) {
      dispatch(recordFieldFocus({ fieldId, fieldLabel: field.label }));
    }
  };

  const handleFieldBlur = (fieldId) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));

    const field = currentForm.fields.find((f) => f.id === fieldId);
    if (field) {
      dispatch(recordFieldBlur({ fieldId, fieldLabel: field.label }));
      
      const { errors: validationErrors } = validateForm([field], { [fieldId]: formValues[fieldId] });
      setErrors((prev) => ({ ...prev, [fieldId]: validationErrors[fieldId] }));
      
      if (validationErrors[fieldId]) {
        dispatch(recordValidationError({
          fieldId,
          fieldLabel: field.label,
          errorMessage: validationErrors[fieldId],
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { isValid, errors: validationErrors } = validateForm(visibleFields, formValues);
    setErrors(validationErrors);
    setTouched(visibleFields.reduce((acc, f) => ({ ...acc, [f.id]: true }), {}));

    if (!isValid) {
      toast.error('Please fix the errors before submitting');
      const firstErrorField = visibleFields.find((f) => validationErrors[f.id]);
      if (firstErrorField) {
        document.getElementById(`field-${firstErrorField.id}`)?.focus();
      }
      return;
    }

    try {
      await dispatch(submitFormResponse({ formId, data: formValues })).unwrap();
      dispatch(recordFormComplete({ formId }));
      
      if (sessionEvents.length > 0) {
        dispatch(trackAnalyticsEvent({ 
          formId, 
          event: { events: sessionEvents, submittedAt: new Date().toISOString() }
        }));
      }
      
      toast.success(currentForm.settings?.successMessage || 'Form submitted successfully!');
    } catch (err) {
      toast.error('Failed to submit form. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentForm) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <h2 className="text-xl font-semibold mb-2">Form Not Found</h2>
            <p className="text-muted-foreground mb-4">The form you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/')} data-testid="back-to-dashboard-btn">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Thank You!</h2>
            <p className="text-muted-foreground text-center mb-6">
              {currentForm.settings?.successMessage || 'Your response has been recorded.'}
            </p>
            <Button onClick={() => navigate('/')} data-testid="back-after-submit-btn">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/')}
        className="mb-4"
        data-testid="back-btn"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl" data-testid="form-title">{currentForm.name}</CardTitle>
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
                This form has no fields yet.
              </p>
            )}

            {visibleFields.length > 0 && (
              <div className="mt-8">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting}
                  data-testid="submit-form-btn"
                >
                  {submitting ? (
                    'Submitting...'
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      {currentForm.settings?.submitButtonText || 'Submit'}
                    </>
                  )}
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
    </div>
  );
}

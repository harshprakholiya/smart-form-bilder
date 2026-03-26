import { z } from 'zod';

export const createValidationSchema = (fields) => {
  const schemaShape = {};

  fields.forEach((field) => {
    let fieldSchema;

    switch (field.type) {
      case 'text':
      case 'textarea':
        fieldSchema = z.string();
        if (field.required) {
          fieldSchema = fieldSchema.min(1, `${field.label} is required`);
        }
        if (field.validation?.minLength) {
          fieldSchema = fieldSchema.min(
            field.validation.minLength,
            `${field.label} must be at least ${field.validation.minLength} characters`
          );
        }
        if (field.validation?.maxLength) {
          fieldSchema = fieldSchema.max(
            field.validation.maxLength,
            `${field.label} must be at most ${field.validation.maxLength} characters`
          );
        }
        if (field.validation?.pattern) {
          try {
            fieldSchema = fieldSchema.regex(
              new RegExp(field.validation.pattern),
              field.validation.customMessage || `${field.label} format is invalid`
            );
          } catch (e) {
            console.error('Invalid regex pattern:', field.validation.pattern);
          }
        }
        break;

      case 'email':
        fieldSchema = z.string();
        if (field.required) {
          fieldSchema = fieldSchema.min(1, `${field.label} is required`).email(`${field.label} must be a valid email`);
        } else {
          fieldSchema = fieldSchema.email(`${field.label} must be a valid email`).or(z.literal(''));
        }
        break;

      case 'password':
        fieldSchema = z.string();
        if (field.required) {
          fieldSchema = fieldSchema.min(1, `${field.label} is required`);
        }
        if (field.validation?.minLength) {
          fieldSchema = fieldSchema.min(
            field.validation.minLength,
            `${field.label} must be at least ${field.validation.minLength} characters`
          );
        }
        break;

      case 'number':
        fieldSchema = z.coerce.number();
        if (field.required) {
          fieldSchema = fieldSchema.refine((val) => !isNaN(val), `${field.label} is required`);
        }
        if (field.validation?.min !== null && field.validation?.min !== undefined) {
          fieldSchema = fieldSchema.min(field.validation.min, `${field.label} must be at least ${field.validation.min}`);
        }
        if (field.validation?.max !== null && field.validation?.max !== undefined) {
          fieldSchema = fieldSchema.max(field.validation.max, `${field.label} must be at most ${field.validation.max}`);
        }
        break;

      case 'select':
      case 'radio':
        fieldSchema = z.string();
        if (field.required) {
          fieldSchema = fieldSchema.min(1, `${field.label} is required`);
        }
        break;

      case 'checkbox':
        if (field.options && field.options.length > 1) {
          fieldSchema = z.array(z.string());
          if (field.required) {
            fieldSchema = fieldSchema.min(1, `${field.label} requires at least one selection`);
          }
        } else {
          fieldSchema = z.boolean();
          if (field.required) {
            fieldSchema = fieldSchema.refine((val) => val === true, `${field.label} is required`);
          }
        }
        break;

      case 'date':
        fieldSchema = z.string();
        if (field.required) {
          fieldSchema = fieldSchema.min(1, `${field.label} is required`);
        }
        break;

      default:
        fieldSchema = z.any();
    }

    if (!field.required && field.type !== 'checkbox') {
      fieldSchema = fieldSchema.optional().or(z.literal(''));
    }

    schemaShape[field.id] = fieldSchema;
  });

  return z.object(schemaShape);
};

export const validateField = (field, value) => {
  try {
    const schema = createValidationSchema([field]);
    schema.parse({ [field.id]: value });
    return { isValid: true, error: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldError = error.errors.find((e) => e.path[0] === field.id);
      return { isValid: false, error: fieldError?.message || 'Invalid value' };
    }
    return { isValid: false, error: 'Validation error' };
  }
};

export const validateForm = (fields, values) => {
  try {
    const schema = createValidationSchema(fields);
    schema.parse(values);
    return { isValid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = {};
      error.errors.forEach((e) => {
        const fieldId = e.path[0];
        errors[fieldId] = e.message;
      });
      return { isValid: false, errors };
    }
    return { isValid: false, errors: { _form: 'Validation error' } };
  }
};

export const getDefaultValues = (fields) => {
  const defaults = {};
  fields.forEach((field) => {
    switch (field.type) {
      case 'checkbox':
        defaults[field.id] = field.options && field.options.length > 1 ? [] : false;
        break;
      case 'date':
        defaults[field.id] = field.defaultValue || '';
        break;
      default:
        defaults[field.id] = field.defaultValue || '';
    }
  });
  return defaults;
};

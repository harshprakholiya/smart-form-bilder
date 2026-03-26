export const evaluateCondition = (condition, formValues) => {
  const { fieldId, operator, value } = condition;
  const fieldValue = formValues[fieldId];

  if (fieldValue === undefined || fieldValue === null) {
    return false;
  }

  switch (operator) {
    case 'equals':
      if (Array.isArray(fieldValue)) {
        return fieldValue.includes(value);
      }
      return String(fieldValue) === String(value);

    case 'not_equals':
      if (Array.isArray(fieldValue)) {
        return !fieldValue.includes(value);
      }
      return String(fieldValue) !== String(value);

    case 'contains':
      if (Array.isArray(fieldValue)) {
        return fieldValue.some((v) => String(v).toLowerCase().includes(String(value).toLowerCase()));
      }
      return String(fieldValue).toLowerCase().includes(String(value).toLowerCase());

    case 'not_contains':
      if (Array.isArray(fieldValue)) {
        return !fieldValue.some((v) => String(v).toLowerCase().includes(String(value).toLowerCase()));
      }
      return !String(fieldValue).toLowerCase().includes(String(value).toLowerCase());

    case 'starts_with':
      return String(fieldValue).toLowerCase().startsWith(String(value).toLowerCase());

    case 'ends_with':
      return String(fieldValue).toLowerCase().endsWith(String(value).toLowerCase());

    case 'is_empty':
      if (Array.isArray(fieldValue)) {
        return fieldValue.length === 0;
      }
      return fieldValue === '' || fieldValue === null || fieldValue === undefined;

    case 'is_not_empty':
      if (Array.isArray(fieldValue)) {
        return fieldValue.length > 0;
      }
      return fieldValue !== '' && fieldValue !== null && fieldValue !== undefined;

    case 'greater_than':
      return Number(fieldValue) > Number(value);

    case 'less_than':
      return Number(fieldValue) < Number(value);

    case 'greater_than_or_equal':
      return Number(fieldValue) >= Number(value);

    case 'less_than_or_equal':
      return Number(fieldValue) <= Number(value);

    default:
      return false;
  }
};

export const evaluateRule = (rule, formValues) => {
  const { conditions, logicType } = rule;

  if (!conditions || conditions.length === 0) {
    return true;
  }

  const results = conditions.map((condition) => {
    if (!condition.fieldId) {
      return true;
    }
    return evaluateCondition(condition, formValues);
  });

  if (logicType === 'OR') {
    return results.some((result) => result === true);
  }

  return results.every((result) => result === true);
};

export const getVisibleFields = (fields, conditionalLogic, formValues) => {
  const hiddenFieldIds = new Set();

  conditionalLogic.forEach((rule) => {
    const { targetFieldId, action } = rule;
    const ruleResult = evaluateRule(rule, formValues);

    if (action === 'show') {
      if (!ruleResult) {
        hiddenFieldIds.add(targetFieldId);
      }
    } else if (action === 'hide') {
      if (ruleResult) {
        hiddenFieldIds.add(targetFieldId);
      }
    }
  });

  return fields.filter((field) => !hiddenFieldIds.has(field.id));
};

export const isFieldVisible = (fieldId, conditionalLogic, formValues) => {
  const rulesForField = conditionalLogic.filter((rule) => rule.targetFieldId === fieldId);

  if (rulesForField.length === 0) {
    return true;
  }

  for (const rule of rulesForField) {
    const ruleResult = evaluateRule(rule, formValues);
    if (rule.action === 'show' && !ruleResult) {
      return false;
    }
    if (rule.action === 'hide' && ruleResult) {
      return false;
    }
  }

  return true;
};

export const OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Does not equal' },
  { value: 'contains', label: 'Contains' },
  { value: 'not_contains', label: 'Does not contain' },
  { value: 'starts_with', label: 'Starts with' },
  { value: 'ends_with', label: 'Ends with' },
  { value: 'is_empty', label: 'Is empty' },
  { value: 'is_not_empty', label: 'Is not empty' },
  { value: 'greater_than', label: 'Greater than' },
  { value: 'less_than', label: 'Less than' },
  { value: 'greater_than_or_equal', label: 'Greater than or equal' },
  { value: 'less_than_or_equal', label: 'Less than or equal' },
];

export const ACTIONS = [
  { value: 'show', label: 'Show' },
  { value: 'hide', label: 'Hide' },
];

export const LOGIC_TYPES = [
  { value: 'AND', label: 'All conditions (AND)' },
  { value: 'OR', label: 'Any condition (OR)' },
];

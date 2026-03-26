import { createSlice } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';

const initialState = {
  currentForm: {
    id: null,
    name: 'Untitled Form',
    description: '',
    fields: [],
    conditionalLogic: [],
    settings: {
      submitButtonText: 'Submit',
      successMessage: 'Thank you for your submission!',
      showProgressBar: false,
    },
  },
  activeFieldId: null,
  isDragging: false,
  history: [],
  historyIndex: -1,
};

const createField = (type, order) => {
  const baseField = {
    id: uuidv4(),
    type,
    order,
    label: `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
    placeholder: '',
    helpText: '',
    required: false,
    disabled: false,
    ariaLabel: '',
    ariaDescribedBy: '',
    validation: {
      rules: [],
      customMessage: '',
    },
    conditionalVisibility: null,
  };

  switch (type) {
    case 'text':
    case 'email':
    case 'password':
    case 'textarea':
      return {
        ...baseField,
        defaultValue: '',
        validation: {
          ...baseField.validation,
          minLength: null,
          maxLength: null,
          pattern: null,
        },
      };
    case 'number':
      return {
        ...baseField,
        defaultValue: '',
        validation: {
          ...baseField.validation,
          min: null,
          max: null,
        },
      };
    case 'select':
    case 'radio':
    case 'checkbox':
      return {
        ...baseField,
        options: [
          { id: uuidv4(), label: 'Option 1', value: 'option1' },
          { id: uuidv4(), label: 'Option 2', value: 'option2' },
        ],
        defaultValue: type === 'checkbox' ? [] : '',
      };
    case 'date':
      return {
        ...baseField,
        defaultValue: null,
        validation: {
          ...baseField.validation,
          minDate: null,
          maxDate: null,
        },
      };
    default:
      return baseField;
  }
};

const formBuilderSlice = createSlice({
  name: 'formBuilder',
  initialState,
  reducers: {
    setCurrentForm: (state, action) => {
      const defaultSettings = {
        submitButtonText: 'Submit',
        successMessage: 'Thank you for your submission!',
        showProgressBar: false,
      };
      state.currentForm = {
        ...action.payload,
        settings: { ...defaultSettings, ...(action.payload?.settings || {}) },
        fields: action.payload?.fields || [],
        conditionalLogic: action.payload?.conditionalLogic || [],
      };
      state.activeFieldId = null;
    },
    updateFormMeta: (state, action) => {
      state.currentForm = { ...state.currentForm, ...action.payload };
    },
    addField: (state, action) => {
      const { type, index } = action.payload;
      const order = index !== undefined ? index : state.currentForm.fields.length;
      const newField = createField(type, order);
      
      if (index !== undefined) {
        state.currentForm.fields.splice(index, 0, newField);
        state.currentForm.fields.forEach((field, idx) => {
          field.order = idx;
        });
      } else {
        state.currentForm.fields.push(newField);
      }
      
      state.activeFieldId = newField.id;
    },
    updateField: (state, action) => {
      const { id, updates } = action.payload;
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === id);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex] = {
          ...state.currentForm.fields[fieldIndex],
          ...updates,
        };
      }
    },
    removeField: (state, action) => {
      const id = action.payload;
      state.currentForm.fields = state.currentForm.fields.filter(f => f.id !== id);
      state.currentForm.fields.forEach((field, idx) => {
        field.order = idx;
      });
      if (state.activeFieldId === id) {
        state.activeFieldId = null;
      }
      state.currentForm.conditionalLogic = state.currentForm.conditionalLogic.filter(
        rule => rule.targetFieldId !== id && rule.conditions.every(c => c.fieldId !== id)
      );
    },
    duplicateField: (state, action) => {
      const id = action.payload;
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === id);
      if (fieldIndex !== -1) {
        const originalField = state.currentForm.fields[fieldIndex];
        const newField = {
          ...JSON.parse(JSON.stringify(originalField)),
          id: uuidv4(),
          label: `${originalField.label} (Copy)`,
          order: fieldIndex + 1,
        };
        state.currentForm.fields.splice(fieldIndex + 1, 0, newField);
        state.currentForm.fields.forEach((field, idx) => {
          field.order = idx;
        });
        state.activeFieldId = newField.id;
      }
    },
    reorderFields: (state, action) => {
      const { activeId, overId } = action.payload;
      const oldIndex = state.currentForm.fields.findIndex(f => f.id === activeId);
      const newIndex = state.currentForm.fields.findIndex(f => f.id === overId);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const [removed] = state.currentForm.fields.splice(oldIndex, 1);
        state.currentForm.fields.splice(newIndex, 0, removed);
        state.currentForm.fields.forEach((field, idx) => {
          field.order = idx;
        });
      }
    },
    setActiveField: (state, action) => {
      state.activeFieldId = action.payload;
    },
    setIsDragging: (state, action) => {
      state.isDragging = action.payload;
    },
    addFieldOption: (state, action) => {
      const { fieldId, option } = action.payload;
      const field = state.currentForm.fields.find(f => f.id === fieldId);
      if (field && field.options) {
        field.options.push({
          id: uuidv4(),
          label: option?.label || `Option ${field.options.length + 1}`,
          value: option?.value || `option${field.options.length + 1}`,
        });
      }
    },
    updateFieldOption: (state, action) => {
      const { fieldId, optionId, updates } = action.payload;
      const field = state.currentForm.fields.find(f => f.id === fieldId);
      if (field && field.options) {
        const option = field.options.find(o => o.id === optionId);
        if (option) {
          Object.assign(option, updates);
        }
      }
    },
    removeFieldOption: (state, action) => {
      const { fieldId, optionId } = action.payload;
      const field = state.currentForm.fields.find(f => f.id === fieldId);
      if (field && field.options) {
        field.options = field.options.filter(o => o.id !== optionId);
      }
    },
    addConditionalRule: (state, action) => {
      const rule = {
        id: uuidv4(),
        targetFieldId: action.payload.targetFieldId,
        action: 'show',
        logicType: 'AND',
        conditions: [
          {
            id: uuidv4(),
            fieldId: '',
            operator: 'equals',
            value: '',
          },
        ],
      };
      state.currentForm.conditionalLogic.push(rule);
    },
    updateConditionalRule: (state, action) => {
      const { ruleId, updates } = action.payload;
      const ruleIndex = state.currentForm.conditionalLogic.findIndex(r => r.id === ruleId);
      if (ruleIndex !== -1) {
        state.currentForm.conditionalLogic[ruleIndex] = {
          ...state.currentForm.conditionalLogic[ruleIndex],
          ...updates,
        };
      }
    },
    removeConditionalRule: (state, action) => {
      state.currentForm.conditionalLogic = state.currentForm.conditionalLogic.filter(
        r => r.id !== action.payload
      );
    },
    addConditionToRule: (state, action) => {
      const { ruleId } = action.payload;
      const rule = state.currentForm.conditionalLogic.find(r => r.id === ruleId);
      if (rule) {
        rule.conditions.push({
          id: uuidv4(),
          fieldId: '',
          operator: 'equals',
          value: '',
        });
      }
    },
    updateCondition: (state, action) => {
      const { ruleId, conditionId, updates } = action.payload;
      const rule = state.currentForm.conditionalLogic.find(r => r.id === ruleId);
      if (rule) {
        const condition = rule.conditions.find(c => c.id === conditionId);
        if (condition) {
          Object.assign(condition, updates);
        }
      }
    },
    removeCondition: (state, action) => {
      const { ruleId, conditionId } = action.payload;
      const rule = state.currentForm.conditionalLogic.find(r => r.id === ruleId);
      if (rule) {
        rule.conditions = rule.conditions.filter(c => c.id !== conditionId);
      }
    },
    resetForm: (state) => {
      state.currentForm = {
        ...initialState.currentForm,
        id: null,
      };
      state.activeFieldId = null;
    },
    importForm: (state, action) => {
      const defaultSettings = {
        submitButtonText: 'Submit',
        successMessage: 'Thank you for your submission!',
        showProgressBar: false,
      };
      state.currentForm = {
        ...action.payload,
        settings: { ...defaultSettings, ...(action.payload?.settings || {}) },
        fields: action.payload?.fields || [],
        conditionalLogic: action.payload?.conditionalLogic || [],
      };
      state.activeFieldId = null;
    },
  },
});

export const {
  setCurrentForm,
  updateFormMeta,
  addField,
  updateField,
  removeField,
  duplicateField,
  reorderFields,
  setActiveField,
  setIsDragging,
  addFieldOption,
  updateFieldOption,
  removeFieldOption,
  addConditionalRule,
  updateConditionalRule,
  removeConditionalRule,
  addConditionToRule,
  updateCondition,
  removeCondition,
  resetForm,
  importForm,
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer;

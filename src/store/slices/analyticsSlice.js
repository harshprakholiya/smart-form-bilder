import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const fetchFormAnalytics = createAsyncThunk(
  'analytics/fetchFormAnalytics',
  async (formId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/forms/${formId}/analytics`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch analytics');
    }
  }
);

export const fetchAllAnalytics = createAsyncThunk(
  'analytics/fetchAllAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/analytics`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch analytics');
    }
  }
);

export const trackAnalyticsEvent = createAsyncThunk(
  'analytics/trackEvent',
  async ({ formId, event }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/forms/${formId}/analytics`, event);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to track event');
    }
  }
);

const initialState = {
  currentFormAnalytics: null,
  allAnalytics: null,
  sessionEvents: [],
  loading: false,
  error: null,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    addSessionEvent: (state, action) => {
      state.sessionEvents.push({
        ...action.payload,
        timestamp: new Date().toISOString(),
      });
    },
    clearSessionEvents: (state) => {
      state.sessionEvents = [];
    },
    recordFieldFocus: (state, action) => {
      state.sessionEvents.push({
        type: 'field_focus',
        fieldId: action.payload.fieldId,
        fieldLabel: action.payload.fieldLabel,
        timestamp: new Date().toISOString(),
      });
    },
    recordFieldBlur: (state, action) => {
      state.sessionEvents.push({
        type: 'field_blur',
        fieldId: action.payload.fieldId,
        fieldLabel: action.payload.fieldLabel,
        timestamp: new Date().toISOString(),
      });
    },
    recordValidationError: (state, action) => {
      state.sessionEvents.push({
        type: 'validation_error',
        fieldId: action.payload.fieldId,
        fieldLabel: action.payload.fieldLabel,
        errorMessage: action.payload.errorMessage,
        timestamp: new Date().toISOString(),
      });
    },
    recordFormStart: (state, action) => {
      state.sessionEvents.push({
        type: 'form_start',
        formId: action.payload.formId,
        timestamp: new Date().toISOString(),
      });
    },
    recordFormComplete: (state, action) => {
      state.sessionEvents.push({
        type: 'form_complete',
        formId: action.payload.formId,
        timestamp: new Date().toISOString(),
      });
    },
    recordFormAbandon: (state, action) => {
      state.sessionEvents.push({
        type: 'form_abandon',
        formId: action.payload.formId,
        lastFieldId: action.payload.lastFieldId,
        timestamp: new Date().toISOString(),
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFormAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFormAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.currentFormAnalytics = action.payload;
      })
      .addCase(fetchFormAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.allAnalytics = action.payload;
      })
      .addCase(fetchAllAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(trackAnalyticsEvent.pending, (state) => {
        state.loading = true;
      })
      .addCase(trackAnalyticsEvent.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(trackAnalyticsEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  addSessionEvent,
  clearSessionEvents,
  recordFieldFocus,
  recordFieldBlur,
  recordValidationError,
  recordFormStart,
  recordFormComplete,
  recordFormAbandon,
} = analyticsSlice.actions;

export default analyticsSlice.reducer;

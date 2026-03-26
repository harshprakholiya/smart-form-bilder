import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const fetchForms = createAsyncThunk('forms/fetchForms', async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/forms`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch forms');
  }
});

export const fetchFormById = createAsyncThunk('forms/fetchFormById', async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/forms/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch form');
  }
});

export const createForm = createAsyncThunk('forms/createForm', async (formData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${API_URL}/forms`, formData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to create form');
  }
});

export const updateForm = createAsyncThunk('forms/updateForm', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/forms/${id}`, formData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to update form');
  }
});

export const deleteForm = createAsyncThunk('forms/deleteForm', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${API_URL}/forms/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to delete form');
  }
});

export const submitFormResponse = createAsyncThunk(
  'forms/submitFormResponse',
  async ({ formId, data }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/forms/${formId}/submit`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to submit form');
    }
  }
);

const initialState = {
  forms: [],
  currentForm: null,
  loading: false,
  error: null,
  submitting: false,
  submitSuccess: false,
};

const formsSlice = createSlice({
  name: 'forms',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetSubmitStatus: (state) => {
      state.submitSuccess = false;
    },
    setCurrentForm: (state, action) => {
      state.currentForm = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchForms.fulfilled, (state, action) => {
        state.loading = false;
        state.forms = action.payload;
      })
      .addCase(fetchForms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFormById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFormById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentForm = action.payload;
      })
      .addCase(fetchFormById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createForm.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createForm.fulfilled, (state, action) => {
        state.loading = false;
        state.forms.push(action.payload);
      })
      .addCase(createForm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateForm.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateForm.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.forms.findIndex((f) => f.id === action.payload.id);
        if (index !== -1) {
          state.forms[index] = action.payload;
        }
        if (state.currentForm?.id === action.payload.id) {
          state.currentForm = action.payload;
        }
      })
      .addCase(updateForm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteForm.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteForm.fulfilled, (state, action) => {
        state.loading = false;
        state.forms = state.forms.filter((f) => f.id !== action.payload);
      })
      .addCase(deleteForm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(submitFormResponse.pending, (state) => {
        state.submitting = true;
        state.submitSuccess = false;
        state.error = null;
      })
      .addCase(submitFormResponse.fulfilled, (state) => {
        state.submitting = false;
        state.submitSuccess = true;
      })
      .addCase(submitFormResponse.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetSubmitStatus, setCurrentForm } = formsSlice.actions;
export default formsSlice.reducer;

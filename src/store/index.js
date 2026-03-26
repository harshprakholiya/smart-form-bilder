import { configureStore } from '@reduxjs/toolkit';
import formBuilderReducer from './slices/formBuilderSlice';
import formsReducer from './slices/formsSlice';
import analyticsReducer from './slices/analyticsSlice';
import themeReducer from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    formBuilder: formBuilderReducer,
    forms: formsReducer,
    analytics: analyticsReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['formBuilder/setActiveField'],
        ignoredPaths: ['formBuilder.activeField'],
      },
    }),
});

export default store;

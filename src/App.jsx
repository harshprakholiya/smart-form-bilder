import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import store from '@/store';
import { setTheme } from '@/store/slices/themeSlice';
import { Toaster } from '@/components/ui/sonner';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import FormBuilder from '@/pages/FormBuilder';
import FormRenderer from '@/pages/FormRenderer';
import Analytics from '@/pages/Analytics';
import '@/App.css';

function ThemeInitializer() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    store.dispatch(setTheme(theme));
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);
  
  return null;
}

function App() {
  return (
    <Provider store={store}>
      <ThemeInitializer />
      <BrowserRouter>
        <a href="#main-content" className="skip-link focus-ring">
          Skip to main content
        </a>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="builder" element={<FormBuilder />} />
            <Route path="builder/:formId" element={<FormBuilder />} />
            <Route path="form/:formId" element={<FormRenderer />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="analytics/:formId" element={<Analytics />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </Provider>
  );
}

export default App;

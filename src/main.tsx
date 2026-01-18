import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
// 1. Import the provider
import { GoogleOAuthProvider } from '@react-oauth/google';

// 2. Define your Client ID (Replace this string with your real Google Client ID)
const GOOGLE_CLIENT_ID = "1099510140046-nstd4i7jm3h2ltdr0gtim53a5rfeinrd.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        {/* 3. Wrap the App component */}
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <App />
        </GoogleOAuthProvider>
    </React.StrictMode>,
);
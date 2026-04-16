// Einstiegspunkt: bindet alle Provider (Auth, Cart, Router, Toast) ein
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <App />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#231810',
                color: '#FFF8F5',
                border: '1px solid rgba(255,248,245,0.08)',
                borderRadius: '12px',
                fontFamily: '"Inter", sans-serif',
                fontSize: '0.875rem',
              },
              success: { iconTheme: { primary: '#FF5722', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
)

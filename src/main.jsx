console.log('Main.jsx: User script started');
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.jsx'

console.log('Main.jsx: Imports complete. Finding root...');
const rootElement = document.getElementById('root');
console.log('Main.jsx: Root element:', rootElement);

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
  console.log('Main.jsx: Render called');
} else {
  console.error('Main.jsx: FAILED TO FIND ROOT ELEMENT');
}

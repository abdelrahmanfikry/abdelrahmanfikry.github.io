import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// The HTML is prerendered at build time, so the page reads fully without JavaScript.
// Here React only attaches behaviour to the markup that is already there.
const root = document.getElementById('root');
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);

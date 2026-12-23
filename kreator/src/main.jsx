import { render } from 'preact';
import 'leaflet/dist/leaflet.css';
import './ui/style.css';
import { App } from './ui/App.jsx';
render(<App />, document.getElementById('root'));
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch((e) => console.warn(e));

import {createRoot} from 'react-dom/client';
import {LanguageProvider} from './i18n/LanguageProvider.tsx';
import App from './App.tsx';
import {CURTAIN_ASSETS} from './components/stage3d/curtainAsset.ts';
import './index.css';

if (document.documentElement.dataset.stageLoading === 'true') {
  const curtain = matchMedia('(min-aspect-ratio: 115/100)').matches ? CURTAIN_ASSETS.desktop : CURTAIN_ASSETS.compact;
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'fetch';
  preload.crossOrigin = 'anonymous';
  preload.href = curtain.url;
  document.head.appendChild(preload);
}

createRoot(document.getElementById('root')!).render(<LanguageProvider><App /></LanguageProvider>);

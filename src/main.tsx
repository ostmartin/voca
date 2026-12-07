// biome-ignore lint/correctness/noUnresolvedImports: Biome 2.6.9 misidentifies the React StrictMode export.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app';

const ROOT = document.getElementById('root');
if (!ROOT) throw new Error('Voca could not find the application root.');

createRoot(ROOT).render(
	<StrictMode>
		<App />
	</StrictMode>,
);

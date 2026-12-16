import { RouterProvider } from '@tanstack/react-router';
import { SessionProvider, ThemeProvider } from '@/providers';
import { ROUTER } from './routes/router';
import './styles.css';

export function App() {
	return (
		<ThemeProvider>
			<SessionProvider>
				<RouterProvider router={ROUTER} />
			</SessionProvider>
		</ThemeProvider>
	);
}

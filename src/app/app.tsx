import { RouterProvider } from '@tanstack/react-router';
import { SessionProvider } from '@/providers';
import { ROUTER } from './routes/router';
import './styles.css';

export function App() {
	return (
		<SessionProvider>
			<RouterProvider router={ROUTER} />
		</SessionProvider>
	);
}

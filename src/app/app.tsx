import { RouterProvider } from '@tanstack/react-router';
import { ROUTER } from './routes/router';
import './styles.css';

export function App() {
	return <RouterProvider router={ROUTER} />;
}

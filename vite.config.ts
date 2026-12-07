import { env } from 'node:process';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const HOST = env.TAURI_DEV_HOST;

export default defineConfig({
	plugins: [react(), tailwind()],
	resolve: { tsconfigPaths: true },
	clearScreen: false,
	server: {
		port: 1420,
		strictPort: true,
		host: HOST || false,
		hmr: HOST ? { protocol: 'ws', host: HOST, port: 1421 } : undefined,
		watch: { ignored: ['**/src-tauri/**'] },
	},
});

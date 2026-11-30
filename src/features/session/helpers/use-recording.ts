import { useEffect, useRef } from 'react';
import { RECORDING_LIMIT_MS } from '../constants';
import { startRecording, stopRecording } from './voice-services';

export function useRecording() {
	const mounted = useRef(false);
	const timer = useRef<number | null>(null);

	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			if (timer.current === null) return;
			window.clearTimeout(timer.current);
			timer.current = null;
			void stopRecording().catch(() => {});
		};
	}, []);

	async function start(onTimeout: () => void): Promise<boolean> {
		await startRecording();
		if (!mounted.current) {
			// Permission may be granted after the session panel has unmounted.
			await stopRecording().catch(() => {});
			return false;
		}
		timer.current = window.setTimeout(onTimeout, RECORDING_LIMIT_MS);
		return true;
	}

	function stop(): Promise<string> | null {
		if (timer.current === null) return null;
		window.clearTimeout(timer.current);
		timer.current = null;
		return stopRecording();
	}

	return { start, stop };
}

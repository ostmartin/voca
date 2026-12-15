import { useEffect, useRef } from 'react';
import { RECORDING_LIMIT_MS } from '../constants';
import { startRecording, stopRecording } from '../services/voice-services';

export function useRecording() {
	const MOUNTED = useRef(false);
	const TIMER = useRef<number | null>(null);

	useEffect(() => {
		MOUNTED.current = true;
		return () => {
			MOUNTED.current = false;
			if (TIMER.current === null) return;
			window.clearTimeout(TIMER.current);
			TIMER.current = null;
			// The session UI is unmounting, so there is nowhere to show a stop error.
			void stopRecording().catch(() => {});
		};
	}, []);

	async function start(onTimeout: () => void): Promise<boolean> {
		await startRecording();
		if (!MOUNTED.current) {
			// Permission can arrive after unmount, when there is no session UI to show a stop error.
			await stopRecording().catch(() => {});
			return false;
		}
		TIMER.current = window.setTimeout(onTimeout, RECORDING_LIMIT_MS);
		return true;
	}

	function stop(): Promise<string> | null {
		if (TIMER.current === null) return null;
		window.clearTimeout(TIMER.current);
		TIMER.current = null;
		return stopRecording();
	}

	return { start, stop };
}

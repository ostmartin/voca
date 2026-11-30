import { invoke } from '@tauri-apps/api/core';

export function startRecording(): Promise<void> {
	return invoke('start_recording');
}

export function stopRecording(): Promise<string> {
	return invoke('stop_recording');
}

export function speak(text: string): Promise<number> {
	return invoke('speak', { text });
}

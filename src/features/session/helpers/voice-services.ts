import { commands as playbackCommands } from '@/ipc/playback';
import { commands as recordingCommands } from '@/ipc/recording';

export async function startRecording(): Promise<void> {
	await recordingCommands.startRecording();
}

export function stopRecording(): Promise<string> {
	return recordingCommands.stopRecording();
}

export function speak(text: string): Promise<number> {
	return playbackCommands.speak(text);
}

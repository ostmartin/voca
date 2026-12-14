import { speak } from '../services/voice-services';

export function createStreamPlayback(enabled: boolean, onSpeaking: () => void) {
	let buffer = '';
	let received = '';
	let startedAt: number | null = null;
	let failed = false;
	let discarded = false;
	let queue = Promise.resolve();

	function enqueue(text: string) {
		if (!enabled || !text.trim()) return;
		queue = queue.then(async () => {
			if (failed || discarded) return;
			onSpeaking();
			try {
				const TIMESTAMP = await speak(text.trim());
				startedAt ??= TIMESTAMP;
			} catch {
				failed = true;
			}
		});
	}

	function append(delta: string) {
		received += delta;
		buffer += delta;
		// Keep the trailing sentence buffered until we see whitespace or the stream ends.
		const SENTENCES = buffer.match(/^.*?[.!?]["”’]?(?=\s)/s);
		let sentence = SENTENCES?.[0];
		while (sentence) {
			enqueue(sentence);
			buffer = buffer.slice(sentence.length).trimStart();
			sentence = buffer.match(/^.*?[.!?]["”’]?(?=\s)/s)?.[0];
		}
	}

	async function complete(text: string) {
		if (text.startsWith(received)) append(text.slice(received.length));
		enqueue(buffer);
		await queue;
		return { failed, startedAt };
	}

	async function discard() {
		// Let the current sentence finish while dropping any queued sentences.
		discarded = true;
		await queue;
	}

	return { append, complete, discard };
}

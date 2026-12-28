import { type FormEvent, useId, useState } from 'react';

export type SessionSetup = {
	onStart: (topic: string) => void;
};

export function useSessionSetup({ onStart }: SessionSetup) {
	const topicId = useId();
	const [topic, setTopic] = useState('');

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		onStart(topic);
	}

	return {
		topicId: topicId,
		topic: topic,
		setTopic: setTopic,
		submit,
		canStart: Boolean(topic.trim()),
	};
}

import { type FormEvent, useId, useState } from 'react';
import { SESSION_MODE } from '../constants';

export type SessionSetup = {
	desktop: boolean;
	model: string | null;
	onStart: (topic: string, mode: SESSION_MODE) => void;
};

export function useSessionSetup({ desktop, model, onStart }: SessionSetup) {
	const TOPIC_ID = useId();
	const [TOPIC, SET_TOPIC] = useState('');
	const [MODE, SET_MODE] = useState(desktop ? SESSION_MODE.gemini : SESSION_MODE.demo);

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		onStart(TOPIC, MODE);
	}

	return {
		topicId: TOPIC_ID,
		topic: TOPIC,
		setTopic: SET_TOPIC,
		mode: MODE,
		setMode: SET_MODE,
		submit,
		canStart: Boolean(TOPIC.trim()) && (MODE !== SESSION_MODE.gemini || model !== null),
	};
}

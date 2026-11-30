const SECONDS_PER_MINUTE = 60;

export function formatClock(seconds: number): string {
	return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')}`;
}

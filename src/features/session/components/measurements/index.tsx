import {
	MILLISECONDS_PER_SECOND,
	STANDARD_TEXT_MODEL,
	STANDARD_TEXT_RATES,
	TOKENS_PER_MILLION,
	TURN_INPUT,
} from '../../constants';
import type { Session } from '../../types';

const LATENCY_TARGET_SECONDS = 5;
const LATENCY_DECIMAL_PLACES = 2;
const COST_DECIMAL_PLACES = 5;

export function Measurements({ session }: { session: Session }) {
	const { replyLatencies, usage, callsWithoutUsage, model } = session;
	const recorded = replyLatencies.length;
	const unmeasured = session.turns.filter(({ input }) => input === TURN_INPUT.VOICE).length - recorded;
	const withinTarget = replyLatencies.filter(
		(milliseconds) => milliseconds <= LATENCY_TARGET_SECONDS * MILLISECONDS_PER_SECOND,
	).length;
	const input = usage.reduce((total, call) => total + call.promptTokenCount, 0);
	const output = usage.reduce((total, call) => total + call.candidatesTokenCount + call.thoughtsTokenCount, 0);
	const cached = usage.reduce((total, call) => total + call.cachedContentTokenCount, 0);
	const cost =
		((input - cached) * STANDARD_TEXT_RATES.input +
			cached * STANDARD_TEXT_RATES.cached +
			output * STANDARD_TEXT_RATES.output) /
		TOKENS_PER_MILLION;

	return (
		<details className="rounded-lg border border-line px-4 py-3 text-sm text-muted">
			<summary className="cursor-pointer font-semibold text-ink">Session measurements</summary>
			<dl className="mt-3 space-y-2">
				<div>
					<dt className="font-semibold text-ink">Voice response latency</dt>
					<dd>
						{recorded
							? `${withinTarget} of ${recorded} measured turns within ${LATENCY_TARGET_SECONDS} seconds`
							: 'No recorded voice turns yet.'}
					</dd>
					{unmeasured > 0 && <dd>{unmeasured} transcribed voice turns without a latency sample</dd>}
					{recorded > 0 && (
						<dd>
							{replyLatencies
								.map((time) => `${(time / MILLISECONDS_PER_SECOND).toFixed(LATENCY_DECIMAL_PLACES)}s`)
								.join(' · ')}
						</dd>
					)}
				</div>
				{model && (
					<div>
						<dt className="font-semibold text-ink">{model} usage</dt>
						<dd>
							{usage.length} metered calls · {input} input tokens ({cached} cached) · {output} output and thinking
							tokens
						</dd>
						{model === STANDARD_TEXT_MODEL && usage.length > 0 && (
							<dd>Estimated paid-tier cost for metered calls: ${cost.toFixed(COST_DECIMAL_PLACES)} USD</dd>
						)}
						{callsWithoutUsage > 0 && <dd>{callsWithoutUsage} attempts without usage data</dd>}
					</div>
				)}
			</dl>
		</details>
	);
}

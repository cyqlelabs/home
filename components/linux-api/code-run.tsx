'use client';

// The page's thesis as one moment: the sample runs, and the machine it starts
// appears, prints its output and is gone, leaving only what it cost.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import {
  N8N_NODES,
  N8N_WORKFLOW,
  SAMPLES,
  sampleText,
  type Step,
} from '@/components/linux-api/samples';

export interface CodeRunLabels {
  tabs: string;
  copy: string;
  copied: string;
  copyWorkflow: string;
  n8nHint: string;
  replay: string;
  start: string;
  run: string;
  delete: string;
  starting: string;
  running: string;
  deleted: string;
  billed: string;
}

const STEPS: Step[] = ['start', 'run', 'delete'];
const STEP_MS: Record<Step, number> = { start: 1700, run: 2200, delete: 0 };
const N8N = 'n8n';

export default function CodeRun({ labels, cost }: { labels: CodeRunLabels; cost: string }) {
  const [tab, setTab] = useState(SAMPLES[0].id);
  // The static page shows the finished run; the animation is an extra.
  const [step, setStep] = useState<Step>('delete');
  const [copied, setCopied] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    clearTimers();
    let at = 0;
    STEPS.forEach((next) => {
      timers.current.push(setTimeout(() => setStep(next), at));
      at += STEP_MS[next];
    });
  }, [clearTimers]);

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    return clearTimers;
  }, [play, clearTimers]);

  const sample = SAMPLES.find((s) => s.id === tab);

  const copy = () => {
    const text = sample ? sampleText(sample) : N8N_WORKFLOW;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        trackEvent('copy_sample', { event_category: 'Linux API', event_label: tab });
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => setCopied(false));
  };

  const lit = (lineStep?: Step) => (lineStep === step ? 'bg-[#2bd2be]/20' : '');

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border-[3px] border-[#07172b] bg-[#07172b] shadow-[8px_8px_0_rgba(7,23,43,0.35)]">
        <div className="flex items-center justify-between gap-2 border-b border-white/15 px-2 py-2 sm:px-3">
          <div role="tablist" aria-label={labels.tabs} className="flex min-w-0 overflow-x-auto">
            {[...SAMPLES.map(({ id, name }) => ({ id, name })), { id: N8N, name: 'n8n' }].map(
              ({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`sample-tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls="sample-panel"
                  onClick={() => setTab(id)}
                  className={`min-h-11 shrink-0 rounded-lg px-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2bd2be] ${
                    tab === id ? 'bg-[#2bd2be] text-[#07172b]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {name}
                </button>
              ),
            )}
          </div>
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-bold text-white/85 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2bd2be]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#2bd2be]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline" aria-live="polite">
              {copied ? labels.copied : sample ? labels.copy : labels.copyWorkflow}
            </span>
            <span className="sr-only sm:hidden">
              {copied ? labels.copied : sample ? labels.copy : labels.copyWorkflow}
            </span>
          </button>
        </div>

        <div
          role="tabpanel"
          id="sample-panel"
          aria-labelledby={`sample-tab-${tab}`}
          className="h-[25.5rem] overflow-auto py-4"
        >
          {sample ? (
            <pre className="w-max min-w-full font-mono text-[0.78rem] leading-[1.65] text-[#e6edf2] sm:text-[0.82rem]">
              <code>
                {sample.lines.map((line, index) => (
                  <span
                    key={index}
                    className={`block px-4 transition-colors duration-300 motion-reduce:transition-none ${lit(line.step)}`}
                  >
                    {line.text || ' '}
                  </span>
                ))}
              </code>
            </pre>
          ) : (
            <div className="px-4">
              <p className="mb-4 max-w-md text-[0.95rem] leading-relaxed text-white/85">
                {labels.n8nHint}
              </p>
              <ol className="max-w-sm">
                {N8N_NODES.map((node, index) => (
                  <li key={node.name}>
                    {index > 0 && (
                      <span aria-hidden="true" className="ml-6 block h-3 w-0.5 bg-white/30" />
                    )}
                    <span
                      className={`block rounded-lg border-2 px-4 py-1.5 font-mono text-sm text-white transition-colors duration-300 motion-reduce:transition-none ${
                        node.step === step ? 'border-[#2bd2be] bg-[#2bd2be]/20' : 'border-white/25'
                      }`}
                    >
                      {node.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      <Machine step={step} labels={labels} cost={cost} onReplay={play} />
    </div>
  );
}

function Machine({
  step,
  labels,
  cost,
  onReplay,
}: {
  step: Step;
  labels: CodeRunLabels;
  cost: string;
  onReplay: () => void;
}) {
  const gone = step === 'delete';
  const status = { start: labels.starting, run: labels.running, delete: labels.deleted }[step];

  return (
    <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div>
        <ol className="mb-3 flex gap-2">
          {STEPS.map((s) => (
            <li
              key={s}
              className={`rounded-md border-2 border-[#07172b] px-2.5 py-0.5 text-sm font-extrabold transition-colors duration-200 motion-reduce:transition-none ${
                STEPS.indexOf(s) <= STEPS.indexOf(step)
                  ? 'bg-[#07172b] text-white'
                  : 'text-[#07172b]'
              }`}
            >
              {labels[s]}
            </li>
          ))}
        </ol>
        <div className="relative h-[4.75rem]">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-xl border-[3px] border-dashed border-[#07172b]/55"
          />
          <div
            className={`absolute inset-0 flex flex-col justify-center rounded-xl border-[3px] border-[#07172b] bg-white px-4 font-mono text-sm text-[#07172b] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
              gone ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
            }`}
            aria-hidden={gone}
          >
            <span className="truncate text-[#07172b]/70">$ python3 --version</span>
            <span className="truncate font-bold">{step === 'start' ? '…' : 'Python 3.11.2'}</span>
          </div>
          <p
            className={`absolute inset-0 flex items-center px-4 font-bold leading-snug text-[#07172b] transition-opacity duration-300 motion-reduce:transition-none ${
              gone ? 'opacity-100 delay-150' : 'opacity-0'
            }`}
            aria-hidden={!gone}
          >
            {labels.billed.replace('{cost}', cost)}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onReplay}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#07172b] underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#07172b]"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>{labels.replay}</span>
        <span className="sr-only">{status}</span>
      </button>
    </div>
  );
}

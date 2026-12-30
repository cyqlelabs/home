// Three places an agent can run, judged on the same two moments: when it makes
// a mistake and when it gets stuck. Only the last one passes both.
import { type ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Check, X } from 'lucide-react';
import CursorIcon from '@/components/about/cursor-icon';
import { type SandboxLabels } from '@/components/agents/sandbox-demo';

const AGENT = '#2dd4bf';
const HUMAN = '#FF7600';

const FILES = ['.ssh', 'budget.xlsx', 'IMG_2041.jpg', '.env', 'taxes.pdf', 'clients.csv'];
const HIT_FILE = 'taxes.pdf';

function Cursor({ color, label, className }: { color: string; label: string; className: string }) {
  return (
    <div className={`absolute ${className}`}>
      <CursorIcon color={color} className="h-5 w-4" />
      <span
        className="ml-3 mt-0.5 inline-block whitespace-nowrap rounded px-1.5 py-px font-mono text-[0.6rem] font-semibold text-gray-950"
        style={{ backgroundColor: color }}
      >
        {label}
      </span>
    </div>
  );
}

function LaptopScene({ labels }: { labels: SandboxLabels }) {
  return (
    <>
      <ul className="grid grid-cols-3 gap-2 p-4">
        {FILES.map((file) => (
          <li
            key={file}
            className={`truncate rounded-md border px-2 py-3 text-center font-mono text-[0.65rem] ${
              file === HIT_FILE
                ? 'border-red-400/60 bg-red-400/10 text-red-300 line-through'
                : 'border-gray-800 bg-gray-900/70 text-gray-400'
            }`}
          >
            {file}
          </li>
        ))}
      </ul>
      <Cursor color={AGENT} label={labels.agent} className="left-[54%] top-[56%]" />
    </>
  );
}

function ServerScene({ labels }: { labels: SandboxLabels }) {
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 bg-black/60 p-4 font-mono text-[0.7rem] leading-snug text-gray-500">
      <p>→ {labels.logOpen}</p>
      <p>→ {labels.logSignIn}</p>
      <p className="text-gray-300">‖ {labels.logWait}</p>
    </div>
  );
}

function CyqleScene({ labels }: { labels: SandboxLabels }) {
  return (
    <>
      <div className="mx-auto mt-5 w-3/5 rounded-lg border border-gray-700 bg-gray-950/80 p-3">
        <p className="mb-2 truncate text-[0.7rem] text-gray-300">{labels.fieldCode}</p>
        <div className="flex gap-1.5">
          {['4', '1', '7', '', '', ''].map((digit, index) => (
            <span
              key={index}
              className={`flex h-7 flex-1 items-center justify-center rounded border font-mono text-xs text-gray-100 ${
                digit ? 'border-[#FF7600]/60' : 'border-gray-700'
              }`}
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
      <Cursor color={HUMAN} label={labels.human} className="left-[54%] top-[50%]" />
      <Cursor color={AGENT} label={labels.agent} className="left-[12%] top-[66%]" />
    </>
  );
}

const PLACES: Array<{
  key: 'laptop' | 'server' | 'cyqle';
  mistakeOk: boolean;
  stuckOk: boolean;
  Scene: (props: { labels: SandboxLabels }) => ReactNode;
}> = [
  { key: 'laptop', mistakeOk: false, stuckOk: true, Scene: LaptopScene },
  { key: 'server', mistakeOk: true, stuckOk: false, Scene: ServerScene },
  { key: 'cyqle', mistakeOk: true, stuckOk: true, Scene: CyqleScene },
];

function Outcome({ ok, children }: { ok: boolean; children: ReactNode }) {
  const Icon = ok ? Check : X;
  return (
    <li className="flex gap-3">
      <Icon
        className={`mt-1 h-4 w-4 shrink-0 ${ok ? 'text-teal-300' : 'text-red-400'}`}
        aria-hidden="true"
      />
      <span className={`text-pretty ${ok ? 'text-gray-300' : 'text-white'}`}>{children}</span>
    </li>
  );
}

export default async function ComparePanels({ labels }: { labels: SandboxLabels }) {
  const t = await getTranslations('agentsPage.compare.places');

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {PLACES.map(({ key, mistakeOk, stuckOk, Scene }) => {
        const cyqle = key === 'cyqle';
        return (
          <li
            key={key}
            className={`overflow-hidden rounded-xl border ${
              cyqle
                ? 'border-dashed border-teal-400/60 bg-teal-400/[0.06]'
                : 'border-gray-800 bg-gray-900/40'
            }`}
          >
            <div
              aria-hidden="true"
              className="relative h-40 select-none overflow-hidden border-b border-gray-800 bg-[#08182b]"
            >
              <Scene labels={labels} />
            </div>
            <div className="p-6">
              <h3
                className={`mb-4 text-xl font-semibold ${cyqle ? 'text-teal-200' : 'text-white'}`}
              >
                {t(`${key}.name`)}
              </h3>
              <ul className="space-y-3">
                <Outcome ok={mistakeOk}>{t(`${key}.mistake`)}</Outcome>
                <Outcome ok={stuckOk}>{t(`${key}.stuck`)}</Outcome>
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

'use client';

// One shared desktop, three cursors moving at once: the agent works the form,
// a teammate runs the terminal, and you point at what matters.
import { motion, useReducedMotion } from 'framer-motion';
import { Copy } from 'lucide-react';
import CursorIcon from '@/components/about/cursor-icon';

const AGENT = '#2dd4bf';
const HUMAN = '#FF7600';
const TEAMMATE = '#a78bfa';

export type CollabLabels = {
  you: string;
  teammate: string;
  agent: string;
  copyLink: string;
  peopleHere: string;
};

type Path = { left: string[]; top: string[] };

const PATHS: Record<'agent' | 'teammate' | 'you', Path> = {
  agent: {
    left: ['12%', '30%', '30%', '14%', '12%'],
    top: ['34%', '34%', '52%', '70%', '34%'],
  },
  teammate: {
    left: ['62%', '80%', '70%', '84%', '62%'],
    top: ['40%', '48%', '66%', '74%', '40%'],
  },
  you: {
    left: ['44%', '36%', '58%', '50%', '44%'],
    top: ['82%', '56%', '30%', '62%', '82%'],
  },
};

const DURATION = { agent: 9, teammate: 11, you: 13 };

function MovingCursor({
  who,
  color,
  label,
  still,
}: {
  who: keyof typeof PATHS;
  color: string;
  label: string;
  still: boolean;
}) {
  const path = PATHS[who];
  return (
    <motion.div
      className="absolute z-20"
      style={{ left: path.left[0], top: path.top[0] }}
      animate={still ? undefined : { left: path.left, top: path.top }}
      transition={{ duration: DURATION[who], repeat: Infinity, ease: 'easeInOut' }}
    >
      <CursorIcon color={color} className="h-4 w-3 sm:h-5 sm:w-4" />
      <span
        className="ml-2 mt-0.5 inline-block whitespace-nowrap rounded px-1.5 py-px font-mono text-[0.55rem] font-semibold text-gray-950 sm:ml-3 sm:text-[0.6rem]"
        style={{ backgroundColor: color }}
      >
        {label}
      </span>
    </motion.div>
  );
}

export default function CollabDemo({ labels }: { labels: CollabLabels }) {
  const still = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-gray-800 bg-gray-950/80 shadow-2xl shadow-black/40"
    >
      <div className="flex items-center gap-3 border-b border-gray-800 px-4 py-3">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-gray-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-gray-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-gray-700" />
        </div>
        <div className="min-w-0 flex-1 truncate rounded-md border border-gray-800 bg-gray-900/70 px-3 py-1 font-mono text-[0.65rem] text-gray-400 sm:text-xs">
          app.cyqle.in/go/quiet-harbor-lights
        </div>
        <span className="hidden items-center gap-1.5 rounded-md border border-[#FF7600]/40 bg-[#FF7600]/10 px-2.5 py-1 text-xs font-semibold text-[#FF9A47] sm:inline-flex">
          <Copy className="h-3.5 w-3.5" />
          {labels.copyLink}
        </span>
      </div>

      <div className="relative grid h-64 grid-cols-2 gap-3 p-4 sm:h-72">
        <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-4">
          <div className="mb-4 h-2 w-1/2 rounded bg-gray-700" />
          <div className="mb-3 h-7 rounded-md border border-teal-400/40 bg-teal-400/5" />
          <div className="mb-3 h-7 rounded-md border border-gray-700 bg-gray-900" />
          <div className="mb-4 h-7 rounded-md border border-gray-700 bg-gray-900" />
          <div className="h-7 w-1/3 rounded-md bg-teal-400/60" />
        </div>
        <div className="rounded-lg border border-gray-800 bg-black/60 p-4 font-mono text-[0.6rem] leading-5 text-gray-500 sm:text-[0.7rem]">
          <p>
            <span className="text-[#c4b5fd]">$</span> ./run-report.sh
          </p>
          <p>fetching 1,284 rows</p>
          <p>writing report.csv</p>
          <p className="text-teal-300">✓ done in 4.2s</p>
          <p>
            <span className="text-[#c4b5fd]">$</span>
            <span className="ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-[#c4b5fd]" />
          </p>
        </div>

        <MovingCursor who="agent" color={AGENT} label={labels.agent} still={still} />
        <MovingCursor who="teammate" color={TEAMMATE} label={labels.teammate} still={still} />
        <MovingCursor who="you" color={HUMAN} label={labels.you} still={still} />
      </div>

      <div className="flex items-center gap-3 border-t border-gray-800 px-4 py-3">
        <div className="flex -space-x-1.5">
          {[HUMAN, TEAMMATE, AGENT].map((color) => (
            <span
              key={color}
              className="h-5 w-5 rounded-full border-2 border-gray-950"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span className="text-xs text-gray-400">{labels.peopleHere}</span>
      </div>
    </div>
  );
}

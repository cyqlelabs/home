import { type ReactNode } from 'react';

// For t.rich: `<em>` in a message marks the words the sentence turns on. Weight
// and color instead of italics, which Chinese and Japanese type doesn't have.
export const emphasis = {
  em: (chunks: ReactNode) => <em className="font-semibold not-italic text-white">{chunks}</em>,
};

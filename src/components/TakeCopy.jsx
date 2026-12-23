import { lazy, Suspense, useState } from 'react';
import { RESUME_DEFAULTS, normalizeResume } from '../lib/resumePrint';
import { getAssetPath } from '../utils/paths';
import ResumeDialog from './ResumeDialog';
import { PrintSheet } from './ResumeSheet';

const DeckDialog = lazy(() => import('./DeckDialog'));

const STORE = 'portfolio-resume';
const savedOptions = () => {
  let options = RESUME_DEFAULTS;
  try { options = normalizeResume(JSON.parse(localStorage.getItem(STORE))); } catch { /* use the defaults */ }
  return new URLSearchParams(window.location.search).get('print') === 'full' ? { ...options, length: 'full' } : options;
};

// The resume and portfolio PDF dialogs, with whatever they put on paper.
// `open` is 'resume', 'deck' or null.
export default function TakeCopy({ data, open, onClose }) {
  // How the styled resume looks, on screen in the dialog and on paper
  const [options, setOptions] = useState(savedOptions);
  const [fit, setFit] = useState(100);
  const change = (patch) => {
    const next = { ...options, ...patch };
    setOptions(next);
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* storage is off */ }
  };
  // Only one of the two can be on the paper
  if (open === 'deck') return <Suspense fallback={null}><DeckDialog data={data} onClose={onClose} /></Suspense>;
  return (
    <>
      <PrintSheet data={data} options={options} fit={fit} onFit={setFit} />
      {open === 'resume' && <ResumeDialog data={data} pdf={getAssetPath(data.resume?.pdfUrl || '/Resume.pdf')} options={options} onChange={change} fit={fit} onClose={onClose} />}
    </>
  );
}

// Logos and concept icons for skill chips. Brands: Simple Icons (CC0) plus extraLogos; concepts: IconPark.
import { useSyncExternalStore } from 'react';
import { Api, ApiApp, ApplicationOne, Audit, BookOpen, Brain, BranchOne, Broadcast, Bug, BuildingOne, Certificate, ChartHistogram, ChartLine, ChartPie, CheckCorrect, Chip, Cloudy, Code, Components, Connection, ConnectionPoint, Cycle, CycleArrow, Dashboard, DataLock, DataScreen, DataSwitching, DatabaseSearch, Earth, Edit, EveryUser, Exchange, FileSearch, HospitalFour, IdCard, Key, Layers, Lightning, LinkCloud, ListCheckbox, Local, LockOne, Mail, Monitor, NetworkTree, Passport, Peoples, Permissions, Pie, Planet, Protect, Puzzle, Robot, Rocket, RouterOne, Scale, Seal, ShieldAdd, SpeedOne, Sync, TestTube, Ticket, Tool, Transfer, TreeDiagram, UserPositioning, Video, Wallet, Warehousing, Water, Write } from '@icon-park/react';

const CONCEPTS = { Api, ApiApp, ApplicationOne, Audit, BookOpen, Brain, BranchOne, Broadcast, Bug, BuildingOne, Certificate, ChartHistogram, ChartLine, ChartPie, CheckCorrect, Chip, Cloudy, Code, Components, Connection, ConnectionPoint, Cycle, CycleArrow, Dashboard, DataLock, DataScreen, DataSwitching, DatabaseSearch, Earth, Edit, EveryUser, Exchange, FileSearch, HospitalFour, IdCard, Key, Layers, Lightning, LinkCloud, ListCheckbox, Local, LockOne, Mail, Monitor, NetworkTree, Passport, Peoples, Permissions, Pie, Planet, Protect, Puzzle, Robot, Rocket, RouterOne, Scale, Seal, ShieldAdd, SpeedOne, Sync, TestTube, Ticket, Tool, Transfer, TreeDiagram, UserPositioning, Video, Wallet, Warehousing, Water, Write };

// Brand marks draw in the current text colour so they follow the ink style in every theme
export function SkillLogo({ slug, size = 14, className = '' }) {
  if (!slug) return null;
  if (slug.startsWith('ip:')) {
    const Icon = CONCEPTS[slug.slice(3)];
    return Icon ? <Icon theme="outline" size={size} strokeWidth={4} fill="currentColor" className={`inline-flex ${className}`} aria-hidden="true" /> : null;
  }
  return <Brand slug={slug} size={size} className={className} />;
}

// Brand paths arrive in their own chunk, fetched as soon as this module loads.
// Until then each logo keeps its box so nothing shifts when they appear.
let paths = null;
const listeners = new Set();
const ready = import('./brandPaths').then((m) => {
  paths = m;
  listeners.forEach((fn) => fn());
});
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const snapshot = () => paths;
export const brandsReady = () => ready;

function Brand({ slug, size, className }) {
  const m = useSyncExternalStore(subscribe, snapshot);
  if (!m) return <span aria-hidden="true" className={`inline-block ${className}`} style={{ width: size, height: size }} />;
  const extra = m.EXTRA_LOGOS[slug];
  if (extra) {
    // Bodies are static markup generated from open icon sets, never user input
    return <svg aria-hidden="true" viewBox={extra.viewBox} width={size} height={size} className={className} fill="currentColor" dangerouslySetInnerHTML={{ __html: extra.body }} />;
  }
  const d = m.BRANDS[slug];
  if (!d) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor">
      <path d={d} />
    </svg>
  );
}

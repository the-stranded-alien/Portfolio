// IconPark wrapper (Promptuary: components never import @icon-park/react
// directly; stable generic names; aria-hidden — the control carries the label).
import {
  ArrowRight as IpArrowRight,
  ArrowUp as IpArrowUp,
  BookOpen as IpBook,
  Briefcase as IpBriefcase,
  Brain as IpBrain,
  Calendar as IpCalendar,
  Certificate as IpCertificate,
  CheckOne as IpCheck,
  Close as IpClose,
  Code as IpCode,
  Cpu as IpCpu,
  Cube as IpCube,
  DarkMode as IpMoon,
  DatabaseNetwork as IpDatabase,
  DegreeHat as IpDegree,
  Download as IpDownload,
  Earth as IpGlobe,
  FilePdf as IpPdf,
  FontSize as IpFont,
  FullScreen as IpFullScreen,
  Github as IpGithub,
  GoldMedal as IpMedal,
  HamburgerButton as IpMenu,
  Home as IpHome,
  Hourglass as IpHourglass,
  Keyboard as IpKeyboard,
  Left as IpLeft,
  Lightning as IpBolt,
  LinkCloud as IpCloud,
  LinkOne as IpLink,
  Leaf as IpLeaf,
  ListView as IpList,
  LocalPin as IpPin,
  Magic as IpSparkles,
  Mail as IpMail,
  Me as IpUser,
  OffScreen as IpExitFullScreen,
  Phone as IpPhone,
  PreviewOpen as IpEye,
  Right as IpRight,
  Robot as IpRobot,
  Rocket as IpRocket,
  Server as IpServer,
  SettingConfig as IpSliders,
  SettingTwo as IpSettings,
  Star as IpStar,
  SunOne as IpSun,
  Sunny as IpSunDim,
  Tag as IpTag,
  Terminal as IpTerminal,
  Time as IpTime,
  ChartHistogram as IpChart,
  Write as IpPen,
  Peoples as IpTeam,
  Plug as IpPlug,
  Down as IpDown,
  Protect as IpShield,
  Refresh as IpRefresh,
  Search as IpSearch,
  Copy as IpCopy,
  Command as IpCommand,
  Printer as IpPrinter,
  Layers as IpLayers,
  Platte as IpPalette,
  ListCheckbox as IpChecklist,
  Timer as IpTimer,
  SafeRetrieval as IpVault,
  Notebook as IpNotebook,
  School as IpSchool,
  Connection as IpConnection,
  CodeBrackets as IpCodeBrackets,
  Contrast as IpContrast,
  Moon as IpCrescent,
  Pencil as IpPencil,
  Snowflake as IpSnowflake,
  Sunrise as IpSunrise,
  Tea as IpTea,
  Sailboat as IpSailboat,
  WritingFluently as IpInkPen,
} from '@icon-park/react';

const wrap = (Cmp, defaults = {}) => {
  const Icon = ({ size = 20, strokeWidth = 3.5, className = '', theme = 'outline', fill, ...rest }) => (
    <Cmp
      theme={theme}
      size={size}
      strokeWidth={strokeWidth}
      fill={fill ?? 'currentColor'}
      className={`inline-flex leading-none ${className}`}
      aria-hidden="true"
      {...defaults}
      {...rest}
    />
  );
  return Icon;
};

export const ArrowRight = wrap(IpArrowRight);
export const ArrowUp = wrap(IpArrowUp);
export const Book = wrap(IpBook);
export const Briefcase = wrap(IpBriefcase);
export const Brain = wrap(IpBrain);
export const Calendar = wrap(IpCalendar);
export const Certificate = wrap(IpCertificate);
export const Check = wrap(IpCheck);
export const Close = wrap(IpClose);
export const Code = wrap(IpCode);
export const Cpu = wrap(IpCpu);
export const Cube = wrap(IpCube);
export const Moon = wrap(IpMoon);
export const Database = wrap(IpDatabase);
export const Degree = wrap(IpDegree);
export const Download = wrap(IpDownload);
export const Globe = wrap(IpGlobe);
export const Pdf = wrap(IpPdf);
export const Font = wrap(IpFont);
export const FullScreen = wrap(IpFullScreen);
export const ExitFullScreen = wrap(IpExitFullScreen);
export const Github = wrap(IpGithub);
export const Medal = wrap(IpMedal);
export const Menu = wrap(IpMenu);
export const Home = wrap(IpHome);
export const Hourglass = wrap(IpHourglass);
export const Keyboard = wrap(IpKeyboard);
export const ChevronLeft = wrap(IpLeft);
export const ChevronRight = wrap(IpRight);
export const ChevronDown = wrap(IpDown);
export const Bolt = wrap(IpBolt);
export const Cloud = wrap(IpCloud);
export const Link = wrap(IpLink);
export const Leaf = wrap(IpLeaf);
export const List = wrap(IpList);
export const Pin = wrap(IpPin);
export const Sparkles = wrap(IpSparkles);
export const Mail = wrap(IpMail);
export const User = wrap(IpUser);
export const Phone = wrap(IpPhone);
export const Eye = wrap(IpEye);
export const Robot = wrap(IpRobot);
export const Rocket = wrap(IpRocket);
export const Server = wrap(IpServer);
export const Settings = wrap(IpSettings);
export const Sliders = wrap(IpSliders);
export const Star = wrap(IpStar);
export const Sun = wrap(IpSun);
export const SunDim = wrap(IpSunDim);
export const Tag = wrap(IpTag);
export const Terminal = wrap(IpTerminal);
export const Time = wrap(IpTime);
export const Chart = wrap(IpChart);
export const Shield = wrap(IpShield);
export const Refresh = wrap(IpRefresh);
export const Search = wrap(IpSearch);
export const Copy = wrap(IpCopy);
export const Command = wrap(IpCommand);
export const Printer = wrap(IpPrinter);
export const Pen = wrap(IpPen);
export const Team = wrap(IpTeam);
export const Plug = wrap(IpPlug);
export const Palette = wrap(IpPalette);
export const Layers = wrap(IpLayers);
export const Checklist = wrap(IpChecklist);
export const Timer = wrap(IpTimer);
export const Vault = wrap(IpVault);
export const Notebook = wrap(IpNotebook);
export const School = wrap(IpSchool);
export const Connection = wrap(IpConnection);

// One icon per theme id (src/lib/themes.js)
export const THEME_ICONS = {
  light: Sun,
  ink: wrap(IpInkPen),
  graphite: wrap(IpPencil),
  ocean: wrap(IpSailboat),
  forest: Leaf,
  sunset: wrap(IpSunrise),
  dark: wrap(IpCrescent),
  aurora: wrap(IpSnowflake),
  neon: Bolt,
  monokai: wrap(IpCodeBrackets),
  espresso: wrap(IpTea),
  'pitch-black': wrap(IpContrast),
};

// Brand marks IconPark doesn't carry (logos, not a second icon set).
export const LinkedIn = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);

export const LeetCode = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.2l-2.87 3.07a5.3 5.3 0 0 0-1.2 2.11 5.4 5.4 0 0 0 .12 3.12 5.1 5.1 0 0 0 1.18 1.95l4.36 4.37a5.34 5.34 0 0 0 7.58-.02l2.6-2.6a1.37 1.37 0 0 0-1.94-1.94l-2.6 2.6a2.6 2.6 0 0 1-3.7.01l-4.35-4.36a2.4 2.4 0 0 1-.03-3.36l3.86-4.12L14.48 2.3A1.37 1.37 0 0 0 13.48 0zm-2.86 13.4a1.37 1.37 0 1 0 0 2.74h9.98a1.37 1.37 0 1 0 0-2.74z" />
  </svg>
);

export const profileIcon = (key) => ({ github: Github, leetcode: LeetCode, linkedin: LinkedIn, website: Globe }[key] || Link);

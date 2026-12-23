import { useTheme } from '../contexts/ThemeContext';

// Scenery behind the page that belongs to an interface style (ui-styles.css)
export default function StyleScene() {
  const { uiStyle } = useTheme();
  if (uiStyle === 'retro') {
    return (
      <div className="scene-retro">
        <div className="scene-sun" />
        <div className="scene-floor"><i /></div>
      </div>
    );
  }
  if (uiStyle === 'film') {
    return (
      <div className="scene-film">
        <div className="scene-leak" />
        <div className="scene-vignette" />
        <div className="scene-grain" />
        <i className="scene-scratch" />
        <div className="scene-strip" />
        <div className="scene-strip scene-strip-right" />
      </div>
    );
  }
  if (uiStyle === 'chaos') {
    return (
      <div className="scene-chaos">
        <div className="scene-burst" />
        <div className="scene-checks" />
        <div className="scene-checks scene-checks-low" />
        {/* Oversized stickers peeking in from the edges */}
        <svg className="scene-smiley" viewBox="0 0 100 100">
          <path d="M50 3l11 12 15-6 4 16 16 4-5 15 9 11-13 10 2 16-16 3-6 15-15-5-13 9-9-13-16 2-1-16L-1 68l7-14-8-13 14-8 1-16 16 1z" transform="translate(3 -1) scale(.95)" fill="var(--amber)" stroke="var(--line)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M36 36v10M60 36v10M28 56c6 18 34 18 42 0" fill="none" stroke="#120d2b" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <svg className="scene-squiggle" viewBox="0 0 200 60"><path d="M6 40C20 4 36 4 50 30s30 26 44 0 30-26 44 0 34 26 54-10" fill="none" stroke="var(--magenta)" strokeWidth="11" strokeLinecap="round" /></svg>
      </div>
    );
  }
  if (uiStyle === 'cyber') {
    return (
      <div className="scene-cyber">
        <div className="scene-rain" />
        <div className="scene-city scene-city-far" />
        <div className="scene-city" />
      </div>
    );
  }
  return null;
}

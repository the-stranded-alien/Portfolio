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
  return null;
}

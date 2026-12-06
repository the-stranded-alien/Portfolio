// Modular ECharts (Promptuary: Apache ECharts with the brand theme, lazy-loaded,
// SVG renderer for small data, aria on). Theme colours are read from the live
// CSS tokens so light / paper / dark all match.
import * as echarts from 'echarts/core';
import { RadarChart } from 'echarts/charts';
import { TooltipComponent, AriaComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

echarts.use([RadarChart, TooltipComponent, AriaComponent, SVGRenderer]);

export function tokens() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    text1: v('--text-1'), text2: v('--text-2'), text3: v('--text-3'),
    surface: v('--surface'), line: v('--line'),
    violet: v('--violet'), magenta: v('--magenta'), amber: v('--amber'), teal: v('--teal'),
    font: v('--font-sans'), mono: v('--font-mono'),
  };
}

export default echarts;

/** New scientific episode tokens; not a replacement for legacy branding. */
export const scientific = {
  color: {
    background: '#071728', panel: '#102632', border: '#597284',
    grid: '#31556A', text: '#F5FAFF', muted: '#A5B7C7',
    accent: '#68DCE5', amber: '#FFC979',
  },
  font: {
    family: 'Inter, DejaVu Sans, Arial, sans-serif',
    math: 'Cambria Math, DejaVu Sans, serif',
    title: 54, body: 36, label: 30, formula: 50, note: 30,
  },
  space: {xs: 8, sm: 16, md: 24, lg: 40, xl: 64},
  radius: 12,
  stroke: {data: 5, axis: 2, leader: 2},
  canvas: {width: 1920, height: 1080, fps: 30, safeX: 77, safeTop: 44, safeBottom: 173},
} as const;

export const signalStyles = {
  target: {color: scientific.color.text, dash: '16 12', marker: 'none'},
  open: {color: scientific.color.amber, dash: undefined, marker: 'circle'},
  closed: {color: scientific.color.accent, dash: undefined, marker: 'square'},
  proportional: {color: scientific.color.text, dash: '18 7 3 7', marker: 'diamond'},
  gainLow: {color: scientific.color.muted, dash: '12 10', marker: 'circle'},
  gainMedium: {color: scientific.color.text, dash: '18 7 3 7', marker: 'diamond'},
  gainHigh: {color: scientific.color.accent, dash: undefined, marker: 'square'},
  duty: {color: scientific.color.accent, dash: undefined, marker: 'square'},
  demand: {color: scientific.color.amber, dash: '3 9', marker: 'diamond'},
  disturbance: {color: scientific.color.muted, dash: '9 7', marker: 'triangle'},
  reference: {color: scientific.color.muted, dash: '8 8', marker: 'none'},
} as const;
export type SignalRole = keyof typeof signalStyles;
export type ScientificLocale = 'de' | 'en' | 'fr' | 'es';

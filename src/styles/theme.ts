export const theme = {
  bg: {
    main: '#0D1117',
    card: '#161B22',
    cardHover: '#1C2333',
    barTrack: '#21262D',
    overlay: 'rgba(0,0,0,0.7)',
  },
  border: {
    default: '#30363D',
    accent: '#58A6FF',
  },
  text: {
    primary: '#E6EDF3',
    secondary: '#8B949E',
    muted: '#484F58',
  },
  accent: {
    blue: '#58A6FF',
    green: '#3FB950',
    red: '#F85149',
    amber: '#D29922',
    purple: '#BC8CFF',
  },
  font: {
    sans: "'Space Grotesk', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
} as const;

export type Theme = typeof theme;

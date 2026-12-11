/** Ten curated accent × background combinations. Each has a light and a dark background; accents are adjusted per mode for contrast. */
export interface Preset { id: string; name: string; accent: string; bgLight: string; bgDark: string }
export const PRESETS: Preset[] = [
  { id: 'ocean', name: 'Ocean Breeze', accent: '#1E6FD9', bgLight: '#F3F8FF', bgDark: '#0B1626' },
  { id: 'emerald', name: 'Emerald Garden', accent: '#12935F', bgLight: '#F2FBF6', bgDark: '#0A1A12' },
  { id: 'sunset', name: 'Sunset Orange', accent: '#E8590C', bgLight: '#FFF8F1', bgDark: '#1C120B' },
  { id: 'purple', name: 'Royal Purple', accent: '#6D3FD6', bgLight: '#F7F4FF', bgDark: '#140E26' },
  { id: 'rose', name: 'Rose Quartz', accent: '#D6336C', bgLight: '#FFF5F8', bgDark: '#1F0E16' },
  { id: 'teal', name: 'Teal Lagoon', accent: '#0C8B94', bgLight: '#F0FBFC', bgDark: '#08191B' },
  { id: 'crimson', name: 'Crimson Slate', accent: '#C92A2A', bgLight: '#F5F6F8', bgDark: '#15171B' },
  { id: 'gold', name: 'Golden Sand', accent: '#B7791F', bgLight: '#FBF7EE', bgDark: '#1A150C' },
  { id: 'indigo', name: 'Indigo Night', accent: '#4C4FD6', bgLight: '#F5F6FF', bgDark: '#0E1020' },
  { id: 'graphite', name: 'Mono Graphite', accent: '#3B4252', bgLight: '#F6F6F6', bgDark: '#0C0C0D' },
];
export const DEFAULT_PRESET = 'ocean';

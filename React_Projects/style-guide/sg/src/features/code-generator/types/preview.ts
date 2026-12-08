export type PreviewMode = 'live' | 'code' | 'split';

export interface PreviewState {
  mode: PreviewMode;
  code: string;
  error: string | null;
  isRendering: boolean;
}

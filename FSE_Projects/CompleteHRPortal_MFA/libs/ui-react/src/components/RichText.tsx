import { useMemo, useRef } from 'react';
import JoditEditor from 'jodit-react';
import DOMPurify from 'dompurify';
import { useThemeMode } from '../host';

/** Jodit rich-text editor; output is sanitised with DOMPurify before it leaves the component. */
export default function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const mode = useThemeMode();
  const ref = useRef(null);
  const config = useMemo(
    () => ({
      readonly: false,
      minHeight: 180,
      toolbarAdaptive: true,
      showCharsCounter: false,
      showWordsCounter: false,
      showXPathInStatusbar: false,
      theme: mode === 'dark' ? 'dark' : 'default',
      buttons: [
        'bold',
        'italic',
        'underline',
        '|',
        'ul',
        'ol',
        '|',
        'link',
        'table',
        '|',
        'undo',
        'redo',
        '|',
        'eraser',
      ],
      uploader: { insertImageAsBase64URI: false },
    }),
    [mode]
  );
  return <JoditEditor ref={ref} value={value} config={config} onBlur={(html) => onChange(DOMPurify.sanitize(html))} />;
}

export const SafeHtml = ({ html }: { html?: string }) => (
  <div className="hrp-richtext" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html || '') }} />
);

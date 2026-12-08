import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import DOMPurify from 'dompurify';
import { Host } from './host';

/** Jodit rich-text editor (loaded lazily); HTML leaving the component is sanitised with DOMPurify. */
@Component({
  selector: 'hrp-rich-text',
  standalone: true,
  templateUrl: './rich-text.component.html',
})
export class RichTextComponent implements OnChanges, OnDestroy {
  @Input() value = '';
  @Output() valueChange = new EventEmitter<string>();
  @ViewChild('ta', { static: true }) ta!: ElementRef<HTMLTextAreaElement>;
  private editor: any;
  private host = inject(Host);
  private zone = inject(NgZone);
  constructor() {
    afterNextRender(async () => {
      const { Jodit } = await import('jodit');
      this.editor = Jodit.make(this.ta.nativeElement, {
        minHeight: 180,
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false,
        toolbarAdaptive: true,
        theme: this.host.theme() === 'dark' ? 'dark' : 'default',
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
      });
      this.editor.value = this.value ?? '';
      this.editor.events.on('blur', () =>
        this.zone.run(() => this.valueChange.emit(DOMPurify.sanitize(this.editor.value)))
      );
    });
  }
  ngOnChanges(c: SimpleChanges) {
    if (c['value'] && this.editor && this.editor.value !== this.value) this.editor.value = this.value ?? '';
  }
  ngOnDestroy() {
    try {
      this.editor?.destruct();
    } catch {
      /* ignore */
    }
  }
}

export const sanitizeHtml = (html: string | null | undefined) => DOMPurify.sanitize(html || '');

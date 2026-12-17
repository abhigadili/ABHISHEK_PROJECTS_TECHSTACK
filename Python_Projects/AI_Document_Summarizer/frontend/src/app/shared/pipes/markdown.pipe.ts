import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Markdown -> HTML string. Use with [innerHTML]: Angular's built-in sanitizer strips scripts/handlers from the result. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return value ? (marked.parse(value, { async: false, gfm: true, breaks: false }) as string) : '';
  }
}

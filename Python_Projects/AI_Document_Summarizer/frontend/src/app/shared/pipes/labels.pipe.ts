import { Pipe, PipeTransform } from '@angular/core';

/** 'section_wise' -> 'Section wise' (fallback label for enum values not found in the backend catalog). */
@Pipe({ name: 'humanize' })
export class HumanizePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    const text = value.replace(/_/g, ' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}

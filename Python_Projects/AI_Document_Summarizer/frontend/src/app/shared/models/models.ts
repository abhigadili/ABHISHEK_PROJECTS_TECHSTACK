/** TypeScript mirrors of the FastAPI response schemas (backend/app/schemas). */

export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload extends LoginPayload { username: string; }

export type FileType = 'pdf' | 'docx';

export interface DocumentItem {
  id: number;
  original_filename: string;
  file_type: FileType;
  file_size: number;
  total_pages: number | null;
  total_words: number | null;
  total_characters: number | null;
  extraction_status: 'pending' | 'extracted' | 'failed';
  extraction_error: string | null;
  created_at: string;
  summary_count: number;
}

export interface Page<T> { items: T[]; total: number; skip: number; limit: number; }

export interface DocumentFilters {
  q?: string;
  file_type?: FileType | '';
  created_from?: string;
  created_to?: string;
  skip?: number;
  limit?: number;
}

export interface ExtractedSection { number: number; label: string; text: string; characters: number; words: number; }

export interface Preview {
  document_id: number;
  filename: string;
  document_type: FileType;
  total_pages: number | null;
  total_words: number;
  total_characters: number;
  warnings: string[];
  section_count: number;
  page: number;
  page_size: number;
  sections: ExtractedSection[];
}

export interface ExtractionResult {
  document_id: number;
  filename: string;
  document_type: FileType;
  total_pages: number | null;
  extracted_pages: number | null;
  empty_pages: number[];
  total_words: number;
  total_characters: number;
  warnings: string[];
  content: string;
}

export type SummaryType = 'short' | 'detailed' | 'executive' | 'bullets' | 'technical' | 'section_wise' | 'key_takeaways' | 'findings';
export type SummaryLength = 'brief' | 'medium' | 'detailed' | 'custom';
export type SummaryStyle = 'simple_english' | 'professional' | 'technical' | 'beginner';
export type IncludeOption = 'keywords' | 'main_topics' | 'action_items' | 'dates_figures';
export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface SummaryOptions {
  summary_type: SummaryType;
  summary_length: SummaryLength;
  custom_word_count?: number | null;
  style: SummaryStyle;
  include: IncludeOption[];
  model?: string | null;
}

export interface GenerateRequest extends SummaryOptions { document_id: number; }

export interface Summary {
  id: number;
  document_id: number;
  document_filename: string | null;
  document_type: FileType | null;
  document_pages: number | null;
  document_words: number | null;
  document_characters: number | null;
  summary_type: SummaryType;
  summary_length: SummaryLength;
  custom_word_count: number | null;
  style: SummaryStyle;
  include_options: IncludeOption[];
  model_name: string;
  title: string | null;
  summary_content: string | null;
  keywords: string[];
  key_takeaways: string[];
  main_topics: string[];
  action_items: string[];
  important_dates_and_figures: string[];
  summary_words: number | null;
  token_usage: number | null;
  chunk_count: number | null;
  progress_done: number;
  progress_total: number;
  processing_status: ProcessingStatus;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface OptionChoice { value: string; label: string; words?: number | null; }

export interface OptionCatalog {
  summary_types: OptionChoice[];
  summary_lengths: OptionChoice[];
  styles: OptionChoice[];
  include_options: OptionChoice[];
  models: string[];
  default_model: string;
  max_custom_summary_words: number;
  max_upload_size_mb: number;
  allowed_extensions: string[];
  openai_configured: boolean;
}

export interface Dashboard {
  total_documents: number;
  total_summaries: number;
  completed_summaries: number;
  recent_documents: DocumentItem[];
  recent_summaries: Summary[];
}

/** Emitted by DocumentService.upload(): progress ticks, then one final event with the created document. */
export type UploadEvent =
  | { kind: 'progress'; percent: number }
  | { kind: 'done'; document: DocumentItem };

export type DownloadFormat = 'txt' | 'pdf' | 'docx';

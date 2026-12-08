import { addSearchItem } from '../config/search';

interface PageMetadata {
  id: string;
  title: string;
  path: string;
  description?: string;
  category: string;
  type: 'page' | 'section' | 'component';
  content?: string;
  sectionTitle?: string;
}

export const registerPage = (metadata: PageMetadata) => {
  addSearchItem({
    ...metadata,
    icon: undefined, // Default icon will be set based on type
    iconColor: undefined
  });
}; 
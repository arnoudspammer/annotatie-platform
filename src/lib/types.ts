// Annotation category definitions
export interface Category {
  id: string;
  label: string;
  color: string;       // Tailwind color class for highlights
  borderColor: string;  // border color
  bgLight: string;      // light background
  icon: string;
  description: string;
}

export interface Annotation {
  id: string;
  categoryId: string;
  text: string;         // the selected text snippet
  startOffset: number;
  endOffset: number;
  paragraphIndex: number;
  comment: string;
  author: string;
  createdAt: string;
  sourceUrl?: string;
}

export interface TextParagraph {
  index: number;
  text: string;
  annotations: Annotation[];
}

export interface DocumentState {
  title: string;
  paragraphs: TextParagraph[];
  annotations: Annotation[];
  activeCategories: string[];  // IDs of visible categories
}

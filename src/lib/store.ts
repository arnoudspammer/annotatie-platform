import type { Annotation, DocumentState } from "./types";
import { CATEGORIES } from "./categories";

let idCounter = 0;
function uid(): string {
  return `ann_${++idCounter}_${Date.now()}`;
}

// In-memory store (will be localStorage-persisted on client)
let state: DocumentState = {
  title: "",
  paragraphs: [],
  annotations: [],
  activeCategories: CATEGORIES.map((c) => c.id),
};

export function getState(): DocumentState {
  return state;
}

export function setDocument(title: string, paragraphs: string[]) {
  state = {
    title,
    paragraphs: paragraphs.map((text, index) => ({
      index,
      text,
      annotations: [],
    })),
    annotations: [],
    activeCategories: CATEGORIES.map((c) => c.id),
  };
}

export function addAnnotation(
  paragraphIndex: number,
  startOffset: number,
  endOffset: number,
  text: string,
  categoryId: string,
  comment: string,
  author: string = "Anoniem",
  sourceUrl?: string
): Annotation {
  const ann: Annotation = {
    id: uid(),
    categoryId,
    text,
    startOffset,
    endOffset,
    paragraphIndex,
    comment,
    author,
    createdAt: new Date().toISOString(),
    sourceUrl,
  };
  state.annotations.push(ann);
  state.paragraphs[paragraphIndex]?.annotations.push(ann);
  return ann;
}

export function updateAnnotation(
  id: string,
  updates: {
    categoryId: string;
    comment: string;
    author: string;
    sourceUrl?: string;
  }
) {
  const ann = state.annotations.find((a) => a.id === id);
  if (!ann) return;
  ann.categoryId = updates.categoryId;
  ann.comment = updates.comment;
  ann.author = updates.author;
  ann.sourceUrl = updates.sourceUrl;

  // Also update in paragraph
  const para = state.paragraphs[ann.paragraphIndex];
  if (para) {
    const pAnn = para.annotations.find((a) => a.id === id);
    if (pAnn) {
      pAnn.categoryId = updates.categoryId;
      pAnn.comment = updates.comment;
      pAnn.author = updates.author;
      pAnn.sourceUrl = updates.sourceUrl;
    }
  }
}

export function removeAnnotation(id: string) {
  const ann = state.annotations.find((a) => a.id === id);
  if (!ann) return;
  state.annotations = state.annotations.filter((a) => a.id !== id);
  const para = state.paragraphs[ann.paragraphIndex];
  if (para) {
    para.annotations = para.annotations.filter((a) => a.id !== id);
  }
}

export function toggleCategory(id: string) {
  const idx = state.activeCategories.indexOf(id);
  if (idx >= 0) {
    state.activeCategories.splice(idx, 1);
  } else {
    state.activeCategories.push(id);
  }
}

export function isCategoryActive(id: string): boolean {
  return state.activeCategories.includes(id);
}

export function getAnnotationsForParagraph(index: number): Annotation[] {
  return state.paragraphs[index]?.annotations || [];
}

export function getVisibleAnnotations(): Annotation[] {
  return state.annotations.filter((a) =>
    state.activeCategories.includes(a.categoryId)
  );
}

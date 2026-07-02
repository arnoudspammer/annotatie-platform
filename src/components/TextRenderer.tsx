"use client";

import { CATEGORIES, getCategory } from "@/lib/categories";
import { getAnnotationsForParagraph, removeAnnotation } from "@/lib/store";
import { useState, useCallback } from "react";
import type { Annotation } from "@/lib/types";

interface Props {
  paragraphIndex: number;
  paragraphText: string;
  onAnnotationClick?: (ann: Annotation) => void;
}

function getAnnotationStyle(ann: Annotation): React.CSSProperties {
  const cat = getCategory(ann.categoryId);
  return {
    backgroundColor: cat.color + "20",
    borderBottom: `2px solid ${cat.color}`,
    cursor: "pointer",
    borderRadius: "2px",
    padding: "0 1px",
  };
}

export default function TextRenderer({
  paragraphIndex,
  paragraphText,
  onAnnotationClick,
}: Props) {
  const [selectedAnn, setSelectedAnn] = useState<Annotation | null>(null);
  const annotations = getAnnotationsForParagraph(paragraphIndex);

  // Render text with annotation highlights
  // We need to splice annotations into the text at their offsets
  function renderHighlightedText() {
    if (annotations.length === 0) {
      return <span>{paragraphText}</span>;
    }

    // Sort annotations by startOffset
    const sorted = [...annotations].sort(
      (a, b) => a.startOffset - b.startOffset
    );

    const segments: React.ReactNode[] = [];
    let lastEnd = 0;

    sorted.forEach((ann, i) => {
      // Text before this annotation
      if (ann.startOffset > lastEnd) {
        segments.push(
          <span key={`txt-${i}`}>
            {paragraphText.slice(lastEnd, ann.startOffset)}
          </span>
        );
      }
      // The annotated segment
      segments.push(
        <span
          key={`ann-${ann.id}`}
          style={getAnnotationStyle(ann)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAnn(selectedAnn?.id === ann.id ? null : ann);
            onAnnotationClick?.(ann);
          }}
          className="hover:opacity-80 transition"
          title={ann.comment}
        >
          {paragraphText.slice(ann.startOffset, ann.endOffset)}
        </span>
      );
      lastEnd = Math.max(lastEnd, ann.endOffset);
    });

    // Remaining text
    if (lastEnd < paragraphText.length) {
      segments.push(
        <span key="txt-end">{paragraphText.slice(lastEnd)}</span>
      );
    }

    return segments;
  }

  function handleDelete(id: string) {
    removeAnnotation(id);
    setSelectedAnn(null);
  }

  return (
    <div className="relative">
      <p className="leading-relaxed text-[15px] text-gray-800">
        {renderHighlightedText()}
      </p>

      {/* Inline annotation popover */}
      {selectedAnn && (
        <div className="mt-2 ml-4 p-3 rounded-lg border bg-white shadow-sm text-sm">
          <div className="flex items-center gap-2 mb-1">
            <span>{getCategory(selectedAnn.categoryId).icon}</span>
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full text-white"
              style={{
                backgroundColor: getCategory(selectedAnn.categoryId).color,
              }}
            >
              {getCategory(selectedAnn.categoryId).label}
            </span>
          </div>
          <p className="text-gray-700 mt-1">{selectedAnn.comment}</p>
          {selectedAnn.sourceUrl && (
            <a
              href={selectedAnn.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 text-xs hover:underline block mt-1"
            >
              🔗 {selectedAnn.sourceUrl}
            </a>
          )}
          <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
            <span>
              — {selectedAnn.author},{" "}
              {new Date(selectedAnn.createdAt).toLocaleDateString("nl-NL")}
            </span>
            <button
              onClick={() => handleDelete(selectedAnn.id)}
              className="text-red-400 hover:text-red-600"
            >
              Verwijder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { getCategory } from "@/lib/categories";
import { getAnnotationsForParagraph, removeAnnotation } from "@/lib/store";
import { useState } from "react";
import type { Annotation } from "@/lib/types";

interface Props {
  paragraphIndex: number;
  paragraphText: string;
  onAnnotationClick?: (ann: Annotation) => void;
  onEditAnnotation?: (ann: Annotation) => void;
  highlightOpacity: number;
}

function getAnnotationStyle(
  ann: Annotation,
  opacity: number
): React.CSSProperties {
  const cat = getCategory(ann.categoryId);
  return {
    backgroundColor: cat.color + Math.round(opacity * 255)
      .toString(16)
      .padStart(2, "0"),
    borderBottom: `2px solid ${cat.color}`,
    cursor: "pointer",
    borderRadius: "3px",
    padding: "0 2px",
  };
}

export default function TextRenderer({
  paragraphIndex,
  paragraphText,
  onAnnotationClick,
  onEditAnnotation,
  highlightOpacity,
}: Props) {
  const [selectedAnn, setSelectedAnn] = useState<Annotation | null>(null);
  const annotations = getAnnotationsForParagraph(paragraphIndex);

  function renderHighlightedText() {
    if (annotations.length === 0) {
      return <span>{paragraphText}</span>;
    }

    const sorted = [...annotations].sort(
      (a, b) => a.startOffset - b.startOffset
    );

    const segments: React.ReactNode[] = [];
    let lastEnd = 0;

    sorted.forEach((ann, i) => {
      if (ann.startOffset > lastEnd) {
        segments.push(
          <span key={`txt-${i}`}>
            {paragraphText.slice(lastEnd, ann.startOffset)}
          </span>
        );
      }
      segments.push(
        <span
          key={`ann-${ann.id}`}
          style={getAnnotationStyle(ann, highlightOpacity)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAnn(selectedAnn?.id === ann.id ? null : ann);
            onAnnotationClick?.(ann);
          }}
          className="hover:brightness-90 transition"
          title={ann.comment}
        >
          {paragraphText.slice(ann.startOffset, ann.endOffset)}
        </span>
      );
      lastEnd = Math.max(lastEnd, ann.endOffset);
    });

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

  const selectedCat = selectedAnn ? getCategory(selectedAnn.categoryId) : null;

  return (
    <div className="relative group/para">
      <p className="leading-relaxed text-[15px] text-gray-800">
        {renderHighlightedText()}
      </p>

      {/* Inline annotation popover — prettier card */}
      {selectedAnn && selectedCat && (
        <div
          className="mt-3 ml-2 rounded-xl border border-gray-100 bg-white shadow-lg text-sm overflow-hidden animate-in"
          style={{ borderLeftWidth: "3px", borderLeftColor: selectedCat.color }}
        >
          {/* Header */}
          <div
            className="px-4 py-2.5 flex items-center gap-2"
            style={{ backgroundColor: selectedCat.color + "0D" }}
          >
            <span className="text-base">{selectedCat.icon}</span>
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full text-white tracking-wide"
              style={{ backgroundColor: selectedCat.color }}
            >
              {selectedCat.label}
            </span>
            <span className="ml-auto text-[10px] text-gray-400">
              {new Date(selectedAnn.createdAt).toLocaleDateString("nl-NL", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          {/* Body */}
          <div className="px-4 py-3">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {selectedAnn.comment}
            </p>
            {selectedAnn.sourceUrl && (
              <a
                href={selectedAnn.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 mt-2 font-medium transition"
              >
                🔗 {selectedAnn.sourceUrl.length > 40
                  ? selectedAnn.sourceUrl.slice(0, 40) + "…"
                  : selectedAnn.sourceUrl}
              </a>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 border-t border-gray-50 flex items-center gap-3 text-[11px]">
            <span className="text-gray-400">
              door <strong className="text-gray-500">{selectedAnn.author}</strong>
            </span>
            <div className="ml-auto flex gap-1">
              <button
                onClick={() => onEditAnnotation?.(selectedAnn)}
                className="px-2.5 py-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition font-medium"
              >
                ✏️ Bewerken
              </button>
              <button
                onClick={() => handleDelete(selectedAnn.id)}
                className="px-2.5 py-1 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition font-medium"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

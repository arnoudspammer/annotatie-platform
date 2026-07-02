"use client";

import { getState, getVisibleAnnotations } from "@/lib/store";
import { getCategory, CATEGORIES } from "@/lib/categories";
import type { Annotation } from "@/lib/types";

interface Props {
  onScrollToAnnotation?: (ann: Annotation) => void;
  selectedAnnotationId?: string;
}

export default function AnnotationSidebar({
  onScrollToAnnotation,
  selectedAnnotationId,
}: Props) {
  const state = getState();
  const visible = getVisibleAnnotations();

  // Group by category
  const grouped: Record<string, Annotation[]> = {};
  for (const ann of visible) {
    if (!grouped[ann.categoryId]) grouped[ann.categoryId] = [];
    grouped[ann.categoryId].push(ann);
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-3 border-b">
        <h2 className="text-sm font-semibold text-gray-800">
          📋 Annotaties
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {visible.length} zichtbaar / {state.annotations.length} totaal
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <div className="p-4 text-center text-sm text-gray-400">
            <p>Nog geen annotaties.</p>
            <p className="text-xs mt-1">
              Selecteer tekst om te beginnen annoteren.
            </p>
          </div>
        ) : (
          CATEGORIES.map((cat) => {
            const anns = grouped[cat.id];
            if (!anns || anns.length === 0) return null;
            return (
              <div key={cat.id} className="border-b last:border-b-0">
                <div
                  className="px-3 py-1.5 text-xs font-medium flex items-center gap-1.5"
                  style={{ backgroundColor: cat.color + "15" }}
                >
                  <span>{cat.icon}</span>
                  <span style={{ color: cat.color }}>{cat.label}</span>
                  <span className="text-gray-400 ml-auto">{anns.length}</span>
                </div>
                {anns.map((ann) => (
                  <button
                    key={ann.id}
                    onClick={() => onScrollToAnnotation?.(ann)}
                    className={`w-full text-left px-3 py-2 hover:bg-gray-50 transition border-l-2 ${
                      selectedAnnotationId === ann.id
                        ? "bg-blue-50 border-blue-400"
                        : "border-transparent"
                    }`}
                    style={{ borderLeftColor: ann.id === selectedAnnotationId ? undefined : getCategory(ann.categoryId).color }}
                  >
                    <div className="text-xs font-medium text-gray-500 truncate">
                      &ldquo;{ann.text.slice(0, 60)}{ann.text.length > 60 ? "…" : ""}&rdquo;
                    </div>
                    <div className="text-xs text-gray-700 mt-0.5 line-clamp-2">
                      {ann.comment}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1">
                      {ann.author}
                    </div>
                  </button>
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

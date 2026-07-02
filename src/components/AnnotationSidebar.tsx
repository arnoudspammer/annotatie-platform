"use client";

import { getState, getVisibleAnnotations, removeAnnotation } from "@/lib/store";
import { getCategory, CATEGORIES } from "@/lib/categories";
import type { Annotation } from "@/lib/types";

interface Props {
  onScrollToAnnotation?: (ann: Annotation) => void;
  onEditAnnotation?: (ann: Annotation) => void;
  selectedAnnotationId?: string;
}

export default function AnnotationSidebar({
  onScrollToAnnotation,
  onEditAnnotation,
  selectedAnnotationId,
}: Props) {
  const state = getState();
  const visible = getVisibleAnnotations();

  // Group by category, newest first within each
  const grouped: Record<string, Annotation[]> = {};
  for (const ann of [...visible].reverse()) {
    if (!grouped[ann.categoryId]) grouped[ann.categoryId] = [];
    grouped[ann.categoryId].push(ann);
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-800">📋 Annotaties</h2>
          <span className="text-[11px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
            {visible.length}/{state.annotations.length}
          </span>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-3xl mb-3 opacity-30">💬</div>
            <p className="text-sm text-gray-400 font-medium">
              Nog geen annotaties
            </p>
            <p className="text-xs text-gray-300 mt-1">
              Selecteer tekst om te beginnen
            </p>
          </div>
        ) : (
          CATEGORIES.map((cat) => {
            const anns = grouped[cat.id];
            if (!anns || anns.length === 0) return null;
            return (
              <div key={cat.id}>
                {/* Category header */}
                <div
                  className="px-4 py-2 text-[11px] font-semibold flex items-center gap-2 sticky top-0 z-10"
                  style={{ backgroundColor: cat.color + "0F" }}
                >
                  <span>{cat.icon}</span>
                  <span style={{ color: cat.color }}>{cat.label}</span>
                  <span className="ml-auto text-gray-400 font-normal">
                    {anns.length}
                  </span>
                </div>

                {/* Annotation cards */}
                {anns.map((ann) => {
                  const isSelected = selectedAnnotationId === ann.id;
                  const cat = getCategory(ann.categoryId);
                  return (
                    <div
                      key={ann.id}
                      onClick={() => onScrollToAnnotation?.(ann)}
                      className={`group/sidebar px-4 py-3 border-b border-gray-50 cursor-pointer transition ${
                        isSelected ? "bg-blue-50/70" : "hover:bg-gray-50/70"
                      }`}
                      style={{
                        borderLeft: `3px solid ${
                          isSelected ? "#3b82f6" : cat.color
                        }`,
                      }}
                    >
                      {/* Text snippet */}
                      <p className="text-xs text-gray-400 font-medium mb-1.5 line-clamp-1">
                        &ldquo;{ann.text}&rdquo;
                      </p>

                      {/* Comment */}
                      <p className="text-xs text-gray-700 leading-relaxed line-clamp-3 mb-2">
                        {ann.comment}
                      </p>

                      {/* Meta + actions */}
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                        <span>{ann.author}</span>
                        <span>·</span>
                        <span>
                          {new Date(ann.createdAt).toLocaleDateString("nl-NL", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        {ann.sourceUrl && (
                          <>
                            <span>·</span>
                            <span>🔗</span>
                          </>
                        )}

                        <div className="ml-auto flex opacity-0 group-hover/sidebar:opacity-100 transition gap-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditAnnotation?.(ann);
                            }}
                            className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600 transition"
                            title="Bewerken"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Deze annotatie verwijderen?")) {
                                removeAnnotation(ann.id);
                              }
                            }}
                            className="p-1 hover:bg-red-100 rounded text-gray-400 hover:text-red-500 transition"
                            title="Verwijderen"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

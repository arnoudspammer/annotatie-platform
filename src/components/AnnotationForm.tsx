"use client";

import { useState } from "react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { addAnnotation, updateAnnotation } from "@/lib/store";
import type { Annotation, Category } from "@/lib/types";

interface Props {
  paragraphIndex: number;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  onClose: () => void;
  onSaved: () => void;
  editingAnnotation?: Annotation | null;
}

export default function AnnotationForm({
  paragraphIndex,
  startOffset,
  endOffset,
  selectedText,
  onClose,
  onSaved,
  editingAnnotation,
}: Props) {
  const [categoryId, setCategoryId] = useState(
    editingAnnotation?.categoryId || CATEGORIES[0].id
  );
  const [comment, setComment] = useState(editingAnnotation?.comment || "");
  const [author, setAuthor] = useState(editingAnnotation?.author || "");
  const [sourceUrl, setSourceUrl] = useState(editingAnnotation?.sourceUrl || "");

  const selectedCat = getCategory(categoryId);
  const isEditing = !!editingAnnotation;

  function handleSave() {
    if (!comment.trim()) return;

    if (isEditing && editingAnnotation) {
      updateAnnotation(editingAnnotation.id, {
        categoryId,
        comment: comment.trim(),
        author: author.trim() || "Anoniem",
        sourceUrl: sourceUrl.trim() || undefined,
      });
    } else {
      addAnnotation(
        paragraphIndex,
        startOffset,
        endOffset,
        selectedText,
        categoryId,
        comment.trim(),
        author.trim() || "Anoniem",
        sourceUrl.trim() || undefined
      );
    }
    onSaved();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">
            {isEditing ? "✏️ Annotatie bewerken" : "➕ Nieuwe annotatie"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        {/* Selected text */}
        <div
          className="p-4 rounded-xl mb-5 text-sm border-l-4 bg-gradient-to-r"
          style={{
            borderLeftColor: selectedCat.color,
            background: `linear-gradient(to right, ${selectedCat.color}10, ${selectedCat.color}05)`,
          }}
        >
          <p className="italic text-gray-600 leading-relaxed">
            &ldquo;{selectedText}&rdquo;
          </p>
        </div>

        {/* Category selector — visual pills */}
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
          Categorie
        </label>
        <div className="grid grid-cols-2 gap-1.5 mb-4">
          {CATEGORIES.map((cat: Category) => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id)}
              className={`text-left px-3 py-2 rounded-lg text-xs transition flex items-center gap-2 ${
                categoryId === cat.id
                  ? "ring-2 ring-offset-1 font-medium"
                  : "hover:bg-gray-50"
              }`}
              style={{
                backgroundColor:
                  categoryId === cat.id ? cat.color + "18" : "transparent",
                borderColor:
                  categoryId === cat.id ? cat.color : "transparent",
                borderWidth: "1px",
              }}
            >
              <span>{cat.icon}</span>
              <span className="truncate">{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Comment */}
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
          Opmerking
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent mb-4 resize-none placeholder:text-gray-300"
          placeholder="Wat wil je zeggen over deze passage?"
          autoFocus
        />

        {/* Source URL */}
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
          Bron-URL
        </label>
        <input
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent mb-4 placeholder:text-gray-300"
          placeholder="https://..."
        />

        {/* Author */}
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
          Naam
        </label>
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent mb-5 placeholder:text-gray-300"
          placeholder="Anoniem"
        />

        {/* Buttons */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm text-gray-500 hover:text-gray-700 font-medium transition"
          >
            Annuleren
          </button>
          <button
            onClick={handleSave}
            disabled={!comment.trim()}
            className="px-6 py-2.5 text-sm bg-gray-900 text-white rounded-xl hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition font-medium shadow-sm"
          >
            {isEditing ? "Bewaren" : "Opslaan"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { addAnnotation } from "@/lib/store";
import type { Category } from "@/lib/types";

interface Props {
  paragraphIndex: number;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function AnnotationForm({
  paragraphIndex,
  startOffset,
  endOffset,
  selectedText,
  onClose,
  onSaved,
}: Props) {
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [comment, setComment] = useState("");
  const [author, setAuthor] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");

  const selectedCat = getCategory(categoryId);

  function handleSave() {
    if (!comment.trim()) return;
    addAnnotation(
      paragraphIndex,
      startOffset,
      endOffset,
      selectedText,
      categoryId,
      comment,
      author.trim() || "Anoniem",
      sourceUrl.trim() || undefined
    );
    onSaved();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">Nieuwe annotatie</h2>

        {/* Selected text */}
        <div
          className="p-3 rounded-lg mb-4 text-sm border-l-4 italic"
          style={{
            borderLeftColor: selectedCat.color,
            backgroundColor: selectedCat.color + "10",
          }}
        >
          &ldquo;{selectedText}&rdquo;
        </div>

        {/* Category selector */}
        <label className="block text-sm font-medium mb-1 text-gray-700">
          Categorie
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full border rounded-lg p-2 mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          {CATEGORIES.map((cat: Category) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 -mt-1 mb-3">
          {selectedCat.description}
        </p>

        {/* Comment */}
        <label className="block text-sm font-medium mb-1 text-gray-700">
          Opmerking
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 mb-3 resize-none"
          placeholder="Je annotatie..."
          autoFocus
        />

        {/* Source URL */}
        <label className="block text-sm font-medium mb-1 text-gray-700">
          Bron-URL (optioneel)
        </label>
        <input
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 mb-3"
          placeholder="https://..."
        />

        {/* Author */}
        <label className="block text-sm font-medium mb-1 text-gray-700">
          Naam (optioneel)
        </label>
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 mb-4"
          placeholder="Anoniem"
        />

        {/* Buttons */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Annuleren
          </button>
          <button
            onClick={handleSave}
            disabled={!comment.trim()}
            className="px-5 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}

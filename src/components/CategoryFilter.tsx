"use client";

import { CATEGORIES, getCategory } from "@/lib/categories";
import { isCategoryActive, toggleCategory } from "@/lib/store";

export default function CategoryFilter() {
  const activeCount = CATEGORIES.filter((c) => isCategoryActive(c.id)).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Categorieën ({activeCount}/{CATEGORIES.length})
        </h3>
      </div>
      <div className="space-y-1">
        {CATEGORIES.map((cat) => {
          const active = isCategoryActive(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => toggleCategory(cat.id)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition ${
                active
                  ? "opacity-100"
                  : "opacity-40 hover:opacity-60"
              }`}
              style={{
                borderLeft: `3px solid ${active ? cat.color : "transparent"}`,
              }}
            >
              <span>{cat.icon}</span>
              <span className="font-medium truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

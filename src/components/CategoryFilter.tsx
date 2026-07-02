"use client";

import { CATEGORIES } from "@/lib/categories";
import { isCategoryActive, toggleCategory } from "@/lib/store";

export default function CategoryFilter() {
  const activeCount = CATEGORIES.filter((c) => isCategoryActive(c.id)).length;
  const allActive = activeCount === CATEGORIES.length;

  function toggleAll() {
    CATEGORIES.forEach((cat) => {
      if (allActive) {
        if (isCategoryActive(cat.id)) toggleCategory(cat.id);
      } else {
        if (!isCategoryActive(cat.id)) toggleCategory(cat.id);
      }
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
          Lagen
        </h3>
        <button
          onClick={toggleAll}
          className="text-[11px] text-gray-400 hover:text-gray-600 transition font-medium"
        >
          {allActive ? "Alles uit" : "Alles aan"}
        </button>
      </div>

      {/* Opacity indicator */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] text-gray-400">Filters actief:</span>
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gray-400 rounded-full transition-all"
            style={{
              width: `${(activeCount / CATEGORIES.length) * 100}%`,
            }}
          />
        </div>
        <span className="text-[10px] text-gray-400 font-medium tabular-nums">
          {activeCount}/{CATEGORIES.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = isCategoryActive(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => toggleCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition border ${
                active
                  ? "opacity-100 shadow-sm"
                  : "opacity-40 hover:opacity-60 grayscale border-gray-200"
              }`}
              style={{
                backgroundColor: active ? cat.color + "18" : "transparent",
                borderColor: active ? cat.color + "40" : "transparent",
                color: active ? cat.color : "#9ca3af",
              }}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

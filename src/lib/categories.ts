import type { Category } from "./types";

export const CATEGORIES: Category[] = [
  {
    id: "textual-criticism",
    label: "Tekstuele kritiek",
    color: "#e53e3e",
    borderColor: "border-red-500",
    bgLight: "bg-red-50",
    icon: "📝",
    description:
      "Kritiek op de tekst zelf: formulering, consistentie, tegenstrijdigheden",
  },
  {
    id: "source-reference",
    label: "Bronverwijzing",
    color: "#3182ce",
    borderColor: "border-blue-500",
    bgLight: "bg-blue-50",
    icon: "🔗",
    description:
      "Verwijzing naar een bron die ontbreekt of aanvullend bewijs levert",
  },
  {
    id: "cognitive-bias",
    label: "Denkfout",
    color: "#d69e2e",
    borderColor: "border-yellow-500",
    bgLight: "bg-yellow-50",
    icon: "⚠️",
    description:
      "Cognitieve bias of denkfout (Kahneman: anchoring, framing, confirmation bias, etc.)",
  },
  {
    id: "methodology",
    label: "Methodologie",
    color: "#805ad5",
    borderColor: "border-purple-500",
    bgLight: "bg-purple-50",
    icon: "🔬",
    description:
      "Validiteit van onderzoeksmethoden, steekproefgrootte, causaliteit vs correlatie",
  },
  {
    id: "spelling-grammar",
    label: "Spelling & Grammatica",
    color: "#38a169",
    borderColor: "border-green-500",
    bgLight: "bg-green-50",
    icon: "✏️",
    description: "Spelfouten, grammaticafouten, interpunctie",
  },
  {
    id: "definition",
    label: "Definitie / Synoniem",
    color: "#00b5d8",
    borderColor: "border-cyan-500",
    bgLight: "bg-cyan-50",
    icon: "📖",
    description:
      "Definities van termen, synoniemen, etymologie, of conceptuele verheldering",
  },
  {
    id: "interpretation",
    label: "Interpretatie",
    color: "#dd6b20",
    borderColor: "border-orange-500",
    bgLight: "bg-orange-50",
    icon: "💭",
    description:
      "Interpretatiekritiek — wat betekent dit in context? Alternatieve lezingen",
  },
  {
    id: "other",
    label: "Overig",
    color: "#718096",
    borderColor: "border-gray-500",
    bgLight: "bg-gray-50",
    icon: "💬",
    description: "Overige opmerkingen en annotaties",
  },
];

export function getCategory(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

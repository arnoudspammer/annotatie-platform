"use client";

import { useState, useRef } from "react";
import TextRenderer from "./TextRenderer";
import AnnotationForm from "./AnnotationForm";
import AnnotationSidebar from "./AnnotationSidebar";
import CategoryFilter from "./CategoryFilter";
import { getState, setDocument } from "@/lib/store";
import type { Annotation, TextParagraph } from "@/lib/types";

const SAMPLE_TEXTS: Record<string, { title: string; author: string; type: string; paragraphs: string[] }> = {
  kahneman: {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    type: "Fragment",
    paragraphs: [
      "Een opvallende ontdekking van cognitief psychologen van de afgelopen decennia is dat mensen moeite hebben met statistisch redeneren. Zelfs ervaren onderzoekers maken regelmatig denkfouten bij het interpreteren van data.",
      "Neem bijvoorbeeld anchoring: wanneer mensen een willekeurig getal zien voordat ze een schatting maken, wordt hun schatting beïnvloed door dat getal. In een klassiek experiment lieten Tversky en Kahneman (1974) proefpersonen aan een rad draaien dat altijd op 10 of 65 uitkwam. Daarna vroegen ze hoeveel procent van de Afrikaanse landen lid is van de VN. Degenen die 10 zagen schatten gemiddeld 25%, degenen die 65 zagen schatten 45%.",
      "Een ander fenomeen is de availability bias: mensen overschatten de kans op gebeurtenissen die makkelijk voor de geest te halen zijn. Na een vliegtuigramp daalt het aantal vliegreizigers tijdelijk, terwijl autorijden statistisch gevaarlijker is. Mensen reageren op wat beschikbaar is in hun geheugen, niet op wat waarschijnlijk is volgens de data.",
      "De confirmation bias zorgt ervoor dat we actief zoeken naar informatie die onze bestaande overtuigingen bevestigt, en informatie die deze tegenspreekt negeren of onderwaarderen. Dit is een van de hardnekkigste cognitieve biases die wetenschappelijk onderzoek ondermijnt als er geen strikte methodologie wordt toegepast zoals dubbelblind onderzoek en replicatiestudies.",
      "Kahneman introduceert ook het concept van prospect theory: verliezen wegen zwaarder dan winsten. Mensen nemen meer risico om een verlies te vermijden dan om een equivalente winst te behalen. Dit verklaart waarom beleggers te lang vasthouden aan verliezende aandelen en te snel winst nemen op stijgende aandelen — een fenomeen dat bekend staat als het disposition effect. De assymetrie in risicoperceptie heeft ingrijpende gevolgen voor economische modellen die traditioneel uitgingen van rationele actoren.",
    ],
  },
  research: {
    title: "De effectiviteit van onderwijsinterventies",
    author: "Jansen et al. (2024)",
    type: "Onderzoeksabstract",
    paragraphs: [
      "Deze meta-analyse onderzoekt de effectiviteit van onderwijsinterventies bij 5000 leerlingen op 40 scholen in Nederland. De interventiegroep kreeg een nieuw digitaal leermiddel, de controlegroep werkte met traditionele lesmethoden.",
      "Na een interventieperiode van 3 maanden scoorde de interventiegroep gemiddeld 0.45 standaarddeviaties hoger op gestandaardiseerde toetsen. De onderzoekers concluderen dat het digitale leermiddel significant effectiever is dan traditionele methoden.",
      "Kanttekening bij de methodologie: de scholen waren niet gerandomiseerd toegewezen aan de condities. Scholen met meer technologische infrastructuur kozen vaker voor de interventiegroep. Dit introduceert selectiebias: het gemeten effect kan deels of geheel toe te schrijven zijn aan verschillen in schoolmiddelen, docentvaardigheid en leerlingpopulatie tussen de groepen.",
      "Daarnaast was de steekproefgrootte van 5000 leerlingen ruim voldoende voor statistische power, maar de uitval in de interventiegroep was 22% tegenover 8% in de controlegroep. Selectieve uitval kan de resultaten vertekenen wanneer deelnemers die afhaken systematisch verschillen van degenen die blijven.",
    ],
  },
};

export default function TextAnnotator() {
  const [selectedText, setSelectedText] = useState<string>("");
  const [selectionRange, setSelectionRange] = useState<{
    paragraphIndex: number;
    startOffset: number;
    endOffset: number;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [highlightedAnnId, setHighlightedAnnId] = useState<string | null>(null);
  const [editingAnnotation, setEditingAnnotation] = useState<Annotation | null>(null);
  const [highlightOpacity, setHighlightOpacity] = useState(0.25);
  const textRef = useRef<HTMLDivElement>(null);

  const state = getState();
  const currentDoc = selectedDoc ? SAMPLE_TEXTS[selectedDoc] : null;

  function loadDocument(key: string) {
    const doc = SAMPLE_TEXTS[key];
    setDocument(doc.title, doc.paragraphs);
    setSelectedDoc(key);
    setSelectionRange(null);
    setSelectedText("");
    setEditingAnnotation(null);
    setHighlightedAnnId(null);
  }

  function handleTextSelect() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const selectedStr = selection.toString().trim();

    if (!selectedStr || selectedStr.length < 2) return;

    const paragraphs = textRef.current?.querySelectorAll("[data-para]");
    if (!paragraphs) return;

    let paraIndex = -1;
    let paraEl: Element | null = null;

    paragraphs.forEach((el) => {
      if (el.contains(range.commonAncestorContainer)) {
        paraIndex = Number(el.getAttribute("data-para"));
        paraEl = el;
      }
    });

    if (paraIndex < 0 || !paraEl) return;

    function getTextOffset(
      container: Node,
      offset: number,
      root: Element
    ): number {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let currentOffset = 0;
      let node: Text | null;
      while ((node = walker.nextNode() as Text | null)) {
        if (node === container) {
          return currentOffset + offset;
        }
        currentOffset += node.textContent?.length || 0;
      }
      return 0;
    }

    const startOffset = getTextOffset(
      range.startContainer,
      range.startOffset,
      paraEl
    );
    const endOffset = getTextOffset(
      range.endContainer,
      range.endOffset,
      paraEl
    );

    setSelectedText(selectedStr);
    setSelectionRange({
      paragraphIndex: paraIndex,
      startOffset,
      endOffset,
    });

    selection.removeAllRanges();
  }

  function handleEditAnnotation(ann: Annotation) {
    setEditingAnnotation(ann);
    setSelectedText(ann.text);
    setSelectionRange({
      paragraphIndex: ann.paragraphIndex,
      startOffset: ann.startOffset,
      endOffset: ann.endOffset,
    });
  }

  function handleFormClose() {
    setSelectionRange(null);
    setSelectedText("");
    setEditingAnnotation(null);
  }

  function handleFormSaved() {
    setSelectionRange(null);
    setSelectedText("");
    setEditingAnnotation(null);
  }

  // Landing page
  if (!selectedDoc) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6"
        style={{
          background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #faf5ff 100%)",
        }}
      >
        <div className="text-center max-w-2xl">
          {/* Logo area */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white shadow-lg shadow-gray-200/50 mb-5">
              <span className="text-4xl">📝</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
              Annotatieplatform
            </h1>
            <p className="text-gray-500 mt-3 text-lg leading-relaxed max-w-md mx-auto">
              Gelaagde tekstkritiek — annoteren met kleurgecodeerde categorieën,
              van denkfouten tot bronverwijzingen.
            </p>
          </div>

          {/* Document cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10">
            {Object.entries(SAMPLE_TEXTS).map(([key, doc]) => (
              <button
                key={key}
                onClick={() => loadDocument(key)}
                className="group p-6 bg-white rounded-2xl border border-gray-100 hover:border-gray-300 hover:shadow-xl hover:-translate-y-0.5 transition-all text-left"
              >
                <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">
                  {doc.type}
                </div>
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-gray-900 transition mb-1">
                  {doc.title}
                </h3>
                <p className="text-sm text-gray-400">{doc.author}</p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-400">
                  <span>📄 {doc.paragraphs.length} alinea&apos;s</span>
                </div>
              </button>
            ))}
          </div>

          {/* Upload area (placeholder) */}
          <div className="mt-8 p-8 border-2 border-dashed border-gray-200 rounded-2xl text-center hover:border-gray-300 transition cursor-not-allowed">
            <div className="text-3xl mb-2 opacity-40">📂</div>
            <p className="text-sm text-gray-400 font-medium">
              Upload PDF, DOCX of Markdown
            </p>
            <p className="text-xs text-gray-300 mt-1">
              Binnenkort beschikbaar
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-10">
            {[
              "🎨 Kleurgecodeerde lagen",
              "🔍 Filter op categorie",
              "💬 Inline annotaties",
              "🔗 Bronverwijzingen",
              "🧠 Cognitieve biases",
              "🔬 Methodologie-check",
            ].map((feat) => (
              <span
                key={feat}
                className="px-3 py-1.5 bg-white rounded-full text-xs text-gray-500 border border-gray-100 shadow-sm"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Document view
  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 px-4 py-3 flex items-center gap-3 shrink-0 bg-white">
        <button
          onClick={() => setSelectedDoc(null)}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition font-medium"
        >
          ← <span className="hidden sm:inline">Bibliotheek</span>
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold text-gray-800 truncate">
            {currentDoc?.title}
          </h1>
          {currentDoc?.author && (
            <p className="text-[11px] text-gray-400 truncate">
              {currentDoc.author}
            </p>
          )}
        </div>

        {/* Opacity slider */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full">
          <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">
            Transparantie
          </span>
          <input
            type="range"
            min="5"
            max="50"
            value={Math.round(highlightOpacity * 100)}
            onChange={(e) => setHighlightOpacity(Number(e.target.value) / 100)}
            className="w-20 h-1 accent-gray-500"
          />
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`text-sm px-3 py-1.5 rounded-full transition font-medium ${
            sidebarOpen
              ? "bg-gray-100 text-gray-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {sidebarOpen ? "◨" : "◧"}
          <span className="hidden sm:inline ml-1.5 text-xs">
            {sidebarOpen ? "Verberg" : "Toon"}
          </span>
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main text area */}
        <div className="flex-1 overflow-y-auto" ref={textRef} onMouseUp={handleTextSelect}>
          <div className="max-w-2xl mx-auto px-6 py-8 md:px-10 md:py-12">
            {/* Category filter */}
            <div className="mb-8 p-4 bg-gray-50/80 rounded-2xl border border-gray-100/80">
              <CategoryFilter />

              {/* Mobile opacity slider */}
              <div className="sm:hidden flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <span className="text-[10px] text-gray-400 font-medium">
                  Highlight transparantie
                </span>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={Math.round(highlightOpacity * 100)}
                  onChange={(e) => setHighlightOpacity(Number(e.target.value) / 100)}
                  className="flex-1 h-1 accent-gray-400"
                />
              </div>
            </div>

            {/* Paragraphs */}
            <div className="space-y-6">
              {state.paragraphs.map((para: TextParagraph) => (
                <div key={para.index} data-para={para.index}>
                  <TextRenderer
                    paragraphIndex={para.index}
                    paragraphText={para.text}
                    onAnnotationClick={(ann) => setHighlightedAnnId(ann.id)}
                    onEditAnnotation={handleEditAnnotation}
                    highlightOpacity={highlightOpacity}
                  />
                </div>
              ))}
            </div>

            {/* Bottom padding */}
            <div className="h-32" />
          </div>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-80 border-l border-gray-100 overflow-hidden flex flex-col shrink-0">
            <AnnotationSidebar
              onScrollToAnnotation={(ann) => setHighlightedAnnId(ann.id)}
              onEditAnnotation={handleEditAnnotation}
              selectedAnnotationId={highlightedAnnId || undefined}
            />
          </div>
        )}
      </div>

      {/* Annotation form modal (new + edit) */}
      {selectionRange && selectedText && (
        <AnnotationForm
          paragraphIndex={selectionRange.paragraphIndex}
          startOffset={selectionRange.startOffset}
          endOffset={selectionRange.endOffset}
          selectedText={selectedText}
          editingAnnotation={editingAnnotation}
          onClose={handleFormClose}
          onSaved={handleFormSaved}
        />
      )}
    </div>
  );
}

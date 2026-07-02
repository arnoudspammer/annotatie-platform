"use client";

import { useState, useRef, useCallback } from "react";
import TextRenderer from "./TextRenderer";
import AnnotationForm from "./AnnotationForm";
import AnnotationSidebar from "./AnnotationSidebar";
import CategoryFilter from "./CategoryFilter";
import {
  getState,
  setDocument,
  getVisibleAnnotations,
  isCategoryActive,
} from "@/lib/store";
import type { Annotation, TextParagraph } from "@/lib/types";

// Sample document texts
const SAMPLE_TEXTS: Record<string, { title: string; paragraphs: string[] }> = {
  kahneman: {
    title: "Thinking, Fast and Slow — Fragment",
    paragraphs: [
      "Een opvallende ontdekking van cognitief psychologen van de afgelopen decennia is dat mensen moeite hebben met statistisch redeneren. Zelfs ervaren onderzoekers maken regelmatig denkfouten bij het interpreteren van data.",
      "Neem bijvoorbeeld anchoring: wanneer mensen een willekeurig getal zien voordat ze een schatting maken, wordt hun schatting beïnvloed door dat getal. In een klassiek experiment lieten Tversky en Kahneman (1974) proefpersonen aan een rad draaien dat altijd op 10 of 65 uitkwam. Daarna vroegen ze hoeveel procent van de Afrikaanse landen lid is van de VN. Degenen die 10 zagen schatten gemiddeld 25%, degenen die 65 zagen schatten 45%.",
      "Een ander fenomeen is de availability bias: mensen overschatten de kans op gebeurtenissen die makkelijk voor de geest te halen zijn. Na een vliegtuigramp daalt het aantal vliegreizigers tijdelijk, terwijl autorijden statistisch gevaarlijker is. Mensen reageren op wat beschikbaar is in hun geheugen, niet op wat waarschijnlijk is volgens de data.",
      "De confirmation bias zorgt ervoor dat we actief zoeken naar informatie die onze bestaande overtuigingen bevestigt, en informatie die deze tegenspreekt negeren of onderwaarderen. Dit is een van de hardnekkigste cognitieve biases die wetenschappelijk onderzoek ondermijnt als er geen strikte methodologie wordt toegepast zoals dubbelblind onderzoek en replicatiestudies.",
      "Kahneman introduceert ook het concept van prospect theory: verliezen wegen zwaarder dan winsten. Mensen nemen meer risico om een verlies te vermijden dan om een equivalente winst te behalen. Dit verklaart waarom beleggers te lang vasthouden aan verliezende aandelen en te snel winst nemen op stijgende aandelen — een fenomeen dat bekend staat als het disposition effect. De assymetrie in risicoperceptie heeft ingrijpende gevolgen voor economische modellen die traditioneel uitgingen van rationele actoren.",
    ],
  },
  research: {
    title: "De effectiviteit van onderwijsinterventies — Abstract",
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
  const textRef = useRef<HTMLDivElement>(null);

  const state = getState();

  function loadDocument(key: string) {
    const doc = SAMPLE_TEXTS[key];
    setDocument(doc.title, doc.paragraphs);
    setSelectedDoc(key);
    setSelectionRange(null);
    setSelectedText("");
  }

  function handleTextSelect() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const selectedStr = selection.toString().trim();

    if (!selectedStr || selectedStr.length < 2) return;

    // Find which paragraph this selection belongs to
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

    // Calculate offset within this paragraph's text content
    const paraFullText = state.paragraphs[paraIndex]?.text || "";
    const textNode = range.startContainer;

    // Walk text nodes before the start to count offset
    function getTextOffset(container: Node, offset: number, root: Element): number {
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

    const startOffset = getTextOffset(range.startContainer, range.startOffset, paraEl);
    const endOffset = getTextOffset(range.endContainer, range.endOffset, paraEl);

    setSelectedText(selectedStr);
    setSelectionRange({
      paragraphIndex: paraIndex,
      startOffset,
      endOffset,
    });

    selection.removeAllRanges();
  }

  function handleSaveAnnotation() {
    setSelectionRange(null);
    setSelectedText("");
  }

  function handleScrollToAnnotation(ann: Annotation) {
    setHighlightedAnnId(ann.id);
    // Scroll to the annotation in the text
  }

  if (!selectedDoc) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-lg">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            📝 Annotatieplatform
          </h1>
          <p className="text-gray-500 mb-8">
            Laad een tekst, selecteer passages, en voeg gelaagde annotaties toe.
          </p>
          <div className="space-y-3">
            {Object.entries(SAMPLE_TEXTS).map(([key, doc]) => (
              <button
                key={key}
                onClick={() => loadDocument(key)}
                className="w-full p-4 bg-white rounded-xl border hover:border-gray-400 hover:shadow transition text-left"
              >
                <div className="font-semibold text-gray-800">{doc.title}</div>
                <div className="text-sm text-gray-500 mt-0.5">
                  {doc.paragraphs.length} alinea&apos;s
                </div>
              </button>
            ))}
          </div>

          {/* Upload area for future expansion */}
          <div className="mt-6 p-6 border-2 border-dashed border-gray-300 rounded-xl text-center">
            <p className="text-sm text-gray-400">
              📄 PDF, DOCX, of Markdown upload — binnenkort beschikbaar
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b px-4 py-2.5 flex items-center gap-4 shrink-0">
        <button
          onClick={() => setSelectedDoc(null)}
          className="text-gray-400 hover:text-gray-600 transition text-sm"
        >
          ← Terug
        </button>
        <h1 className="text-sm font-semibold text-gray-800 truncate">
          {state.title}
        </h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="ml-auto text-sm text-gray-500 hover:text-gray-700"
        >
          {sidebarOpen ? "◧ Verberg" : "◨ Toon"} annotaties
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main text area */}
        <div
          className="flex-1 overflow-y-auto p-6 md:p-10"
          ref={textRef}
          onMouseUp={handleTextSelect}
        >
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {state.title}
            </h2>

            {/* Category filter bar */}
            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
              <CategoryFilter />
            </div>

            {/* Text paragraphs */}
            <div className="space-y-4">
              {state.paragraphs.map((para: TextParagraph) => (
                <div key={para.index} data-para={para.index}>
                  <TextRenderer
                    paragraphIndex={para.index}
                    paragraphText={para.text}
                    onAnnotationClick={(ann) =>
                      setHighlightedAnnId(ann.id)
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-80 border-l bg-gray-50/50 overflow-hidden flex flex-col shrink-0">
            <AnnotationSidebar
              onScrollToAnnotation={handleScrollToAnnotation}
              selectedAnnotationId={highlightedAnnId || undefined}
            />
          </div>
        )}
      </div>

      {/* Annotation form modal */}
      {selectionRange && selectedText && (
        <AnnotationForm
          paragraphIndex={selectionRange.paragraphIndex}
          startOffset={selectionRange.startOffset}
          endOffset={selectionRange.endOffset}
          selectedText={selectedText}
          onClose={() => {
            setSelectionRange(null);
            setSelectedText("");
          }}
          onSaved={handleSaveAnnotation}
        />
      )}
    </div>
  );
}

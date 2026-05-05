"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import UploadPDF from "../components/UploadPDF"
import ChatBox from "../components/ChatBox"
import PDFViewer from "../components/PDFViewer"
import { ThemeToggle } from "../components/ThemeToggle"
import { BookOpenText, GripVertical, Upload } from "lucide-react"

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Upload popover
  const [uploadOpen, setUploadOpen] = useState(false);
  const uploadPopoverRef = useRef<HTMLDivElement>(null);
  const uploadBtnRef = useRef<HTMLButtonElement>(null);

  // Split percentage for the left (PDF) panel. Default: 40%
  const [splitPct, setSplitPct] = useState(40);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPdfUrl(url);
    } else {
      setPdfUrl(null);
    }
  };

  // Close upload popover when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        uploadOpen &&
        uploadPopoverRef.current &&
        !uploadPopoverRef.current.contains(e.target as Node) &&
        uploadBtnRef.current &&
        !uploadBtnRef.current.contains(e.target as Node)
      ) {
        setUploadOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [uploadOpen]);

  // ── Drag handlers ──────────────────────────────────────────────
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let pct = ((e.clientX - rect.left) / rect.width) * 100;
    // Clamp between 15% and 85%
    pct = Math.min(85, Math.max(15, pct));
    setSplitPct(pct);
  }, [isDragging]);

  const onMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch support
  const onTouchMove = useCallback((e: TouchEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let pct = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
    pct = Math.min(85, Math.max(15, pct));
    setSplitPct(pct);
  }, [isDragging]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onMouseUp);
    };
  }, [isDragging, onMouseMove, onMouseUp, onTouchMove]);

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground transition-colors overflow-hidden font-sans">

      {/* Header */}
      <header className="flex-none h-16 border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 backdrop-blur-md flex items-center justify-between px-6 z-10 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20 text-white">
            <BookOpenText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Nexus<span className="text-teal-600 dark:text-teal-400 font-light">Document</span>
            </h1>
            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">AI Analysis Studio</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Upload PDF button + popover */}
          <div className="relative">
            <button
              ref={uploadBtnRef}
              onClick={() => setUploadOpen(o => !o)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm
                ${
                  uploadOpen
                    ? "bg-teal-700 text-white"
                    : "bg-teal-600 hover:bg-teal-700 text-white"
                }`}
            >
              <Upload className="w-4 h-4" />
              Upload PDF
            </button>

            {/* Floating popover */}
            {uploadOpen && (
              <div
                ref={uploadPopoverRef}
                className="absolute right-0 top-[calc(100%+10px)] z-50 w-80
                           bg-white dark:bg-gray-900
                           border border-gray-200 dark:border-gray-700
                           rounded-xl shadow-2xl shadow-black/10 dark:shadow-black/40
                           animate-in fade-in slide-in-from-top-2 duration-150"
              >
                {/* Arrow */}
                <div className="absolute -top-2 right-5 w-4 h-4 rotate-45
                                bg-white dark:bg-gray-900
                                border-l border-t border-gray-200 dark:border-gray-700" />

                <div className="relative p-4">
                  <UploadPDF
                    onFileChange={handleFileChange}
                    onClose={() => setUploadOpen(false)}
                  />
                </div>
              </div>
            )}
          </div>

          <ThemeToggle />
        </div>
      </header>

      {/* Main Content Workspace */}
      <main
        ref={containerRef}
        className="flex-1 flex flex-col md:flex-row overflow-hidden bg-gray-50 dark:bg-[#0f1115]"
        // Prevent text selection while dragging
        style={{ userSelect: isDragging ? "none" : "auto", cursor: isDragging ? "col-resize" : "auto" }}
      >
        {/* Left Panel: PDF Viewer */}
        <section
          className="flex flex-col min-h-0 p-4 md:pb-4 md:pl-4 md:pr-0"
          style={{ width: `${splitPct}%`, flexShrink: 0 }}
        >
          <PDFViewer pdfUrl={pdfUrl} />
        </section>

        {/* ── Draggable Divider ── */}
        <div
          onMouseDown={onMouseDown}
          onTouchStart={() => setIsDragging(true)}
          title="Drag to resize panels"
          className={`
            hidden md:flex
            flex-none w-3 items-center justify-center
            cursor-col-resize z-20 group
            transition-colors duration-150
            ${isDragging
              ? "bg-teal-500/20"
              : "hover:bg-teal-500/10"
            }
          `}
        >
          {/* Visual grip handle */}
          <div className={`
            flex flex-col items-center justify-center gap-[3px]
            rounded-full w-5 py-2 transition-all duration-150
            ${isDragging
              ? "opacity-100 scale-110"
              : "opacity-40 group-hover:opacity-100 group-hover:scale-110"
            }
          `}>
            <GripVertical
              className={`w-4 h-4 transition-colors ${isDragging ? "text-teal-500" : "text-gray-400 group-hover:text-teal-500"}`}
            />
          </div>
        </div>

        {/* Right Panel: Upload + Chat */}
        <section
          className="flex-1 flex flex-col gap-3 min-h-0 p-4 md:pb-4 md:pr-4 md:pl-2"
          style={{ minWidth: 0 }}
        >
          <div className="flex-1 w-full overflow-hidden flex flex-col">
            <ChatBox hasPdf={!!pdfUrl} />
          </div>
        </section>
      </main>

    </div>
  );
}
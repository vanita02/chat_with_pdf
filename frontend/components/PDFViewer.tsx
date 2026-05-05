"use client";

import React, { useState, useCallback } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface PDFViewerProps {
  pdfUrl: string | null;
}

const MIN_ZOOM = 50;
const MAX_ZOOM = 300;
const STEP = 10;

export default function PDFViewer({ pdfUrl }: PDFViewerProps) {
  const [zoom, setZoom] = useState(100);

  const zoomIn  = useCallback(() => setZoom(z => Math.min(MAX_ZOOM, z + STEP)), []);
  const zoomOut = useCallback(() => setZoom(z => Math.max(MIN_ZOOM, z - STEP)), []);
  const reset   = useCallback(() => setZoom(100), []);

  // Scroll-wheel zoom (Ctrl + scroll)
  const onWheel = useCallback((e: React.WheelEvent) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom(z => {
      const next = e.deltaY < 0 ? z + STEP : z - STEP;
      return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    });
  }, []);

  return (
    <div className="flex-1 w-full h-full bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col">
      
      {/* Header */}
      <div className="bg-gray-100 dark:bg-gray-950 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">Document Viewer</h2>

        {/* Zoom controls — only shown when a PDF is loaded */}
        {pdfUrl && (
          <div className="flex items-center gap-1">
            {/* Zoom out */}
            <button
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              title="Zoom out (Ctrl + scroll)"
              className="p-1.5 rounded-md transition-colors disabled:opacity-30
                         text-gray-500 hover:text-gray-800 hover:bg-gray-200
                         dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Percentage display / click to reset */}
            <button
              onClick={reset}
              title="Reset zoom to 100%"
              className="min-w-[52px] text-center text-xs font-semibold px-2 py-1 rounded-md
                         text-gray-700 dark:text-gray-300
                         hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              {zoom}%
            </button>

            {/* Zoom in */}
            <button
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              title="Zoom in (Ctrl + scroll)"
              className="p-1.5 rounded-md transition-colors disabled:opacity-30
                         text-gray-500 hover:text-gray-800 hover:bg-gray-200
                         dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            {/* Divider */}
            <div className="w-px h-4 bg-gray-300 dark:bg-gray-700 mx-1" />

            {/* Viewing badge */}
            <span className="text-xs font-medium px-2 py-1 bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 rounded-full">
              Viewing
            </span>
          </div>
        )}

        {/* Badge only (no PDF yet) */}
        {!pdfUrl && (
          <span className="text-xs font-medium px-2 py-1 bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 rounded-full">
            Viewing
          </span>
        )}
      </div>

      {/* PDF area */}
      <div
        className="flex-1 overflow-auto bg-gray-50 dark:bg-[#1a1c21] relative"
        onWheel={onWheel}
      >
        {pdfUrl ? (
          /* Outer div grows to fit scaled content so scrollbars appear correctly */
          <div
            style={{
              width:  `${zoom}%`,
              height: `${zoom}%`,
              minWidth: "100%",
              minHeight: "100%",
              transformOrigin: "top left",
            }}
          >
            <iframe
              src={pdfUrl}
              className="w-full h-full border-none"
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top left",
                width:  `${(100 / zoom) * 100}%`,
                height: `${(100 / zoom) * 100}%`,
              }}
              title="PDF Document"
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600">
            <svg
              className="w-16 h-16 mb-4 opacity-50"
              fill="none"
              height="24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <p className="text-sm font-medium">No document selected</p>
            <p className="text-xs mt-1">Upload a PDF to view it here</p>
          </div>
        )}
      </div>
    </div>
  );
}

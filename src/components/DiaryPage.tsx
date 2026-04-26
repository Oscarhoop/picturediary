import React, { useRef, useEffect, useState } from "react";
import "./DiaryPage.css";

interface DiaryPageProps {
  image_url?: string;
  caption: string;
  pageNumber: number;
  onCaptionChange: (pageNumber: number, value: string) => void;
  onImageUpload: (pageNumber: number, file: File) => void;
  onImageRemove: (pageNumber: number) => void;
}

const DiaryPage = React.forwardRef<HTMLDivElement, DiaryPageProps>(
  ({ image_url, caption, pageNumber, onCaptionChange, onImageUpload, onImageRemove }, ref) => {
    const isEven = pageNumber % 2 === 0;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    // Wrapper around ALL interactive elements
    const interactiveRef = useRef<HTMLDivElement>(null);

    // ── Local caption state ────────────────────────────────────────────────
    // Keeping state LOCAL means typing only re-renders THIS component,
    // not the whole App tree — so the textarea never loses focus mid-word.
    const [localCaption, setLocalCaption] = useState(caption);

    // Sync if the parent loads a saved caption after mount (e.g. from localStorage)
    const captionInitialised = useRef(false);
    useEffect(() => {
      if (!captionInitialised.current && caption) {
        setLocalCaption(caption);
        captionInitialised.current = true;
      }
    }, [caption]);

    // ── Native event interception ──────────────────────────────────────────
    // React's synthetic stopPropagation doesn't stop native DOM listeners
    // (react-pageflip uses native addEventListener on the book container).
    // We attach native listeners in the bubble phase so the event is killed
    // BEFORE it reaches the flipbook container.
    useEffect(() => {
      const el = interactiveRef.current;
      if (!el) return;

      const stop = (e: Event) => {
        e.stopPropagation();
      };

      el.addEventListener("mousedown", stop);
      el.addEventListener("pointerdown", stop);
      el.addEventListener("touchstart", stop, { passive: false });

      return () => {
        el.removeEventListener("mousedown", stop);
        el.removeEventListener("pointerdown", stop);
        el.removeEventListener("touchstart", stop);
      };
    }, []);

    // ── Auto-resize textarea ───────────────────────────────────────────────
    useEffect(() => {
      const el = textareaRef.current;
      if (el) {
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
      }
    }, [localCaption]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onImageUpload(pageNumber, file);
      e.target.value = "";
    };

    return (
      <div
        className={`diary-page ${isEven ? "diary-page--right" : "diary-page--left"}`}
        ref={ref}
      >
        {/* Ruled lines */}
        <div className="page-lines" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} className="page-line" />
          ))}
        </div>

        {/* Corner accents */}
        <span className="page-heart page-heart--tl" aria-hidden="true">🌸</span>
        <span className="page-heart page-heart--tr" aria-hidden="true">💕</span>

        {/* Page header */}
        <div className="page-header">
          <span className="page-label">✦ Memory #{pageNumber}</span>
          <span className="page-date-line" />
        </div>

        {/* ── ALL interactive content wrapped in one native-intercepted div ── */}
        <div ref={interactiveRef} className="interactive-area">

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="file-input-hidden"
            onChange={handleFileChange}
          />

          {/* Photo area */}
          <div
            className={`photo-placeholder ${image_url ? "photo-placeholder--filled" : ""}`}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label={image_url ? "Click to replace photo" : "Click to add a photo"}
            onKeyDown={(e) => { if (e.key === "Enter") fileInputRef.current?.click(); }}
          >
            {image_url ? (
              <>
                <img src={image_url} alt={`Memory ${pageNumber}`} className="photo-img" />
                <div className="photo-overlay">
                  <button
                    className="overlay-btn overlay-btn--replace"
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    aria-label="Replace photo"
                  >🔄 replace</button>
                  <button
                    className="overlay-btn overlay-btn--remove"
                    onClick={(e) => { e.stopPropagation(); onImageRemove(pageNumber); }}
                    aria-label="Remove photo"
                  >🗑️ remove</button>
                </div>
              </>
            ) : (
              <div className="placeholder-inner">
                <span className="placeholder-icon">🌷</span>
                <span className="placeholder-text">tap to add a photo~</span>
              </div>
            )}
            <div className="tape tape--tl" />
            <div className="tape tape--tr" />
            <div className="tape tape--bl" />
            <div className="tape tape--br" />
          </div>

          {/* Editable caption */}
          <div className="caption-area">
            <span className="caption-pencil" aria-hidden="true">✏️</span>
            <textarea
              ref={textareaRef}
              className="caption-input"
              placeholder="write a caption…"
              value={localCaption}
              rows={1}
              onChange={(e) => setLocalCaption(e.target.value)}
              onBlur={() => onCaptionChange(pageNumber, localCaption)}
              aria-label={`Caption for memory ${pageNumber}`}
            />
          </div>

        </div>{/* /interactive-area */}

        {/* Page number */}
        <span className={`page-number ${isEven ? "page-number--right" : "page-number--left"}`}>
          {pageNumber}
        </span>
      </div>
    );
  }
);

DiaryPage.displayName = "DiaryPage";
export default DiaryPage;

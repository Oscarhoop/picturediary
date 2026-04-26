import { useRef, useState, useCallback, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import DiaryCover from "./components/DiaryCover";
import DiaryPage from "./components/DiaryPage";
import { mockPhotos } from "./data/mockPhotos";
import "./App.css";

const TOTAL_PAGES = mockPhotos.length;
const STORAGE_KEY = "picture-diary-captions";

function loadCaptions(): Record<number, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function App() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookRef = useRef<any>(null);
  const navRef = useRef<HTMLElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [captions, setCaptions] = useState<Record<number, string>>(loadCaptions);
  const [images, setImages] = useState<Record<number, string>>({});

  // ── Mobile detection ──────────────────────────────────────────────────────
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Reset page counter when layout mode changes
      setCurrentPage(0);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);



  // Landing state — starts closed
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Re-run nav touch guard whenever diary opens (nav only mounts when isOpen=true)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const stopTouch = (e: TouchEvent) => e.stopPropagation();
    nav.addEventListener("touchstart", stopTouch, { passive: true });
    return () => nav.removeEventListener("touchstart", stopTouch);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const openDiary = () => {
    setIsOpening(true);
    setTimeout(() => setIsOpen(true), 700);
  };

  const closeDiary = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsOpening(false);
      setIsClosing(false);
      setCurrentPage(0);
    }, 450);
  };

  const handleFlip = (e: { data: number }) => setCurrentPage(e.data);

  // Reliable flip helpers — use rAF so the touch/pointer event fully
  // resolves before react-pageflip processes the flip command.
  const flipNext = () => requestAnimationFrame(() => bookRef.current?.pageFlip().flipNext());
  const flipPrev = () => requestAnimationFrame(() => bookRef.current?.pageFlip().flipPrev());

  const handleCaptionChange = useCallback((pageNumber: number, value: string) => {
    setCaptions((prev) => {
      const updated = { ...prev, [pageNumber]: value };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleImageUpload = useCallback((pageNumber: number, file: File) => {
    setImages((prev) => {
      if (prev[pageNumber]) URL.revokeObjectURL(prev[pageNumber]);
      return { ...prev, [pageNumber]: URL.createObjectURL(file) };
    });
  }, []);

  const handleImageRemove = useCallback((pageNumber: number) => {
    setImages((prev) => {
      if (prev[pageNumber]) URL.revokeObjectURL(prev[pageNumber]);
      const updated = { ...prev };
      delete updated[pageNumber];
      return updated;
    });
  }, []);

  const pageLabel =
    currentPage === 0
      ? "Cover"
      : currentPage > TOTAL_PAGES
      ? "The End"
      : `Page ${currentPage} of ${TOTAL_PAGES}`;

  return (
    <main className="app-shell">
      {/* Floating background decorations */}
      <div className="deco-floats" aria-hidden="true">
        {["🌸","⭐","💕","✨","🌷","💫","🌸","⭐"].map((e, i) => (
          <span key={i} className="deco-float" style={{
            left: `${8 + i * 12}%`,
            animationDelay: `${i * 0.8}s`,
            animationDuration: `${5 + (i % 3)}s`,
            fontSize: i % 2 === 0 ? "16px" : "12px",
          }}>{e}</span>
        ))}
      </div>

      <header className="app-header">
        <p className="header-eyebrow">🌼 memories we made 🌼</p>
        <h1 className="header-title">Our Picture Diary</h1>
      </header>

      {/* ── CLOSED: landing / cover-only view ── */}
      {!isOpen && (
        <div
          className={`diary-landing${isOpening ? " diary-landing--opening" : ""}`}
          onClick={openDiary}
          role="button"
          tabIndex={0}
          aria-label="Open the diary"
          onKeyDown={(e) => e.key === "Enter" && openDiary()}
        >
          <div className="closed-book">
            {/* Spine */}
            <div className="closed-book__spine" />

            {/* Cover face */}
            <div className="closed-book__face">
              <div className="closed-cover-inner">
                <span className="closed-ornament closed-ornament--tl">🌸</span>
                <span className="closed-ornament closed-ornament--tr">⭐</span>
                <span className="closed-ornament closed-ornament--bl">💫</span>
                <span className="closed-ornament closed-ornament--br">🌸</span>
                <div className="closed-cover-content">
                  <div className="closed-cover-icon">📒</div>
                  <h2 className="closed-cover-title">Our Picture Diary</h2>
                  <div className="closed-cover-divider" />
                  <p className="closed-cover-subtitle">a journey in photos ✨</p>
                </div>
              </div>
            </div>

            {/* Pages edge (stacked paper effect) */}
            <div className="closed-book__pages" />
          </div>

          <p className="open-hint">✨ click to open ✨</p>
        </div>
      )}

      {/* ── OPEN: full flipbook ── */}
      {isOpen && (
        <>
          <div className={`book-wrapper book-wrapper--entering${isClosing ? " book-wrapper--closing" : ""}`}>
            {/* @ts-expect-error — react-pageflip types lag behind React 19 */}
            <HTMLFlipBook
              ref={bookRef}
              width={isMobile ? 340 : 400}
              height={isMobile ? 480 : 470}
              size="fixed"
              minWidth={isMobile ? 280 : 280}
              maxWidth={isMobile ? 420 : 480}
              minHeight={isMobile ? 380 : 340}
              maxHeight={isMobile ? 600 : 580}
              drawShadow={!isMobile}
              flippingTime={isMobile ? 350 : 700}
              usePortrait={isMobile}
              startZIndex={20}
              autoSize
              clickEventForward
              useMouseEvents
              swipeDistance={20}
              showPageCorners={!isMobile}
              startPage={0}
              disableFlipByClick={true}
              className="flip-book"
              onFlip={handleFlip}
            >

              {mockPhotos.map((photo, index) => (
                <DiaryPage
                  key={photo.id}
                  image_url={images[index + 1] ?? ""}
                  caption={captions[index + 1] ?? ""}
                  pageNumber={index + 1}
                  onCaptionChange={handleCaptionChange}
                  onImageUpload={handleImageUpload}
                  onImageRemove={handleImageRemove}
                />
              ))}

              <DiaryCover title="To be continued…" subtitle="More memories to come" isBack />
            </HTMLFlipBook>
          </div>

          <nav ref={navRef} className="controls" aria-label="Diary navigation">
            {currentPage === 0 ? (
              <button id="btn-cover" className="ctrl-btn ctrl-btn--cover"
                onPointerUp={(e) => { e.preventDefault(); closeDiary(); }}
                onClick={closeDiary}
                aria-label="Back to cover">
                📖 Cover
              </button>
            ) : (
              <button id="btn-prev" className="ctrl-btn"
                onPointerUp={(e) => { e.preventDefault(); e.stopPropagation(); flipPrev(); }}
                onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); flipPrev(); }}
                aria-label="Previous page">‹ Prev</button>
            )}
            <span className="page-indicator">{pageLabel}</span>
            <button id="btn-next" className="ctrl-btn"
              onPointerUp={(e) => { e.preventDefault(); e.stopPropagation(); flipNext(); }}
              onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); flipNext(); }}
              aria-label="Next page">Next ›</button>
          </nav>
        </>
      )}
      <footer className="app-footer">
        <p className="trademark">™ made by Oscar, with love 🩷</p>
      </footer>
    </main>
  );
}

export default App;

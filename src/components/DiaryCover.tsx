import React from "react";
import "./DiaryCover.css";

interface DiaryCoverProps {
  title?: string;
  subtitle?: string;
  isBack?: boolean;
}

const DiaryCover = React.forwardRef<HTMLDivElement, DiaryCoverProps>(
  (
    {
      title = "Our Picture Diary",
      subtitle = "a journey in photos ✨",
      isBack = false,
    },
    ref
  ) => {
    const year = new Date().getFullYear();

    return (
      <div className={`diary-cover${isBack ? " diary-cover--back" : ""}`} ref={ref}>
        <div className="cover-inner">
          {/* Animated corner ornaments */}
          <span className="ornament ornament--tl">🌸</span>
          <span className="ornament ornament--tr">⭐</span>
          <span className="ornament ornament--bl">💫</span>
          <span className="ornament ornament--br">🌸</span>

          <div className="cover-content">
            {!isBack && <div className="cover-icon">📒</div>}

            <h1 className="cover-title">{title}</h1>
            <div className="cover-divider" />
            <p className="cover-subtitle">{subtitle}</p>
            <p className="cover-year">{year}</p>

            {!isBack && <p className="cover-hint">flip to begin ›</p>}
          </div>
        </div>
      </div>
    );
  }
);

DiaryCover.displayName = "DiaryCover";
export default DiaryCover;

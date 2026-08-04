import React, { useRef, useState } from 'react';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [visible, setVisible] = useState(false);

  const handleMouseEnter = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    const spaceToRight = viewportWidth - rect.right;
    const spaceToLeft = rect.left;

    let transform = 'translateX(-50%)';
    let left = '50%';
    let right = 'auto';

    // If within 80px of the right viewport edge, align right edges
    if (spaceToRight < 80) {
      left = 'auto';
      right = '0px';
      transform = 'none';
    } 
    // If within 80px of the left viewport edge, align left edges
    else if (spaceToLeft < 80) {
      left = '0px';
      right = 'auto';
      transform = 'none';
    }

    setStyle({
      left,
      right,
      transform,
    });
    setVisible(true);
  };

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          style={style}
          className="absolute bottom-full mb-1.5 px-2 py-1 text-[9px] font-bold text-white bg-neutral-900 dark:bg-neutral-800 rounded-md shadow-md z-[60] whitespace-nowrap animate-fadeIn"
        >
          {content}
        </span>
      )}
    </div>
  );
}

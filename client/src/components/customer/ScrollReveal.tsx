import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({ children }) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(
    () =>
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
  );
  const [revealDelay, setRevealDelay] = useState(0);

  useEffect(() => {
    const element = elementRef.current;
    if (
      !element ||
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const siblingsInRow = element.parentElement
            ? Array.from(element.parentElement.children).filter(
                (sibling): sibling is HTMLElement =>
                  sibling instanceof HTMLElement &&
                  Math.abs(sibling.offsetTop - element.offsetTop) <= 1
              )
            : [];
          setRevealDelay(Math.max(siblingsInRow.indexOf(element), 0) * 65);
        }
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`scroll-reveal${isVisible ? " is-visible" : ""}`}
      style={{ "--reveal-delay": `${revealDelay}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
};

import { useEffect, useRef, useState } from "react";

const ADVANCE_DELAY_MS = 600;

export default function useCategoryScroll({
  enabled, categories, items, selectedCategory,
  sectionRefs, scrollLockUntilRef, onAdvance,
}) {
  const [seen, setSeen] = useState("all");
  const advanceRef = useRef(onAdvance);
  advanceRef.current = onAdvance;

  useEffect(() => {
    setSeen("all");
    if (!enabled) return;

    // Category order comes from menu-data.json; empty categories are skipped
    const order = categories.filter((c) => items.some((i) => i.category === c));
    const next = order[order.indexOf(selectedCategory) + 1];
    let timer = null;
    let lastY = window.scrollY;
    let startY = 0;
    let startedAtBottom = false;
    let userScrolled = false;

    const atBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 8;
    const locked = () => Date.now() < scrollLockUntilRef.current;
    const inDialog = (e) => e.target.closest?.('[role="dialog"]');
    const cancel = () => {
      window.clearTimeout(timer);
      timer = null;
    };
    const schedule = () => {
      if (selectedCategory === "all" || !next || timer || locked()) return;
      timer = window.setTimeout(() => advanceRef.current(next), ADVANCE_DELAY_MS);
    };

    const onScroll = () => {
      const goingDown = window.scrollY > lastY;
      lastY = window.scrollY;

      if (selectedCategory === "all") {
        if (locked()) return;
        let current = "all";
        for (const name of order) {
          const el = sectionRefs.current[name];
          if (el && el.getBoundingClientRect().top <= 185) current = name;
        }
        setSeen(current);
      } else if (userScrolled && goingDown && atBottom()) {
        schedule();
      } else if (!atBottom()) {
        cancel();
      }
    };

    // Touching the screen cancels a pending jump, so the last item can still be added
    const onTouchStart = (e) => {
      cancel();
      startY = e.touches[0].clientY;
      startedAtBottom = atBottom();
    };
    const onTouchMove = (e) => {
      if (!inDialog(e) && startY - e.touches[0].clientY > 10) userScrolled = true;
    };
    // Covers short categories that are already at the bottom
    const onTouchEnd = (e) => {
      const swipedUp = startY - e.changedTouches[0].clientY > 50;
      if (!inDialog(e) && startedAtBottom && swipedUp) schedule();
    };
    const onWheel = (e) => {
      if (inDialog(e) || e.deltaY <= 0) return;
      userScrolled = true;
      if (atBottom()) schedule();
    };

    const listeners = {
      scroll: onScroll, touchstart: onTouchStart, touchmove: onTouchMove,
      touchend: onTouchEnd, wheel: onWheel,
    };
    Object.entries(listeners).forEach(([type, fn]) =>
      window.addEventListener(type, fn, { passive: true })
    );
    return () => {
      cancel();
      Object.entries(listeners).forEach(([type, fn]) =>
        window.removeEventListener(type, fn)
      );
    };
  }, [enabled, categories, items, selectedCategory, sectionRefs, scrollLockUntilRef]);

  return selectedCategory === "all" ? seen : selectedCategory;
}

import { motion } from 'framer-motion';

const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * Wraps route pages with a subtle fade and slide-up entrance.
 */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Immediate subtle entrance reveal for page headers and content sections.
 * Uses animate-on-mount rather than IntersectionObserver hiding so tall containers never stall invisible.
 */
export function FadeUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Grid layout container for cards.
 * Intentionally keeps container opacity at 1 (no initial="hidden" whileInView trap)
 * so dynamically appended cards from "Load More" always render visibly.
 */
export function StaggerGrid({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

/**
 * Self-contained card entrance animation inside StaggerGrid.
 * Animates independently on mount so newly appended Load More cards always fade cleanly to opacity 1.
 */
export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Lightweight animated skeleton loader grid for filter/search/load-more transitions.
 */
export function SchemeSkeletonGrid({ count = 3 }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      aria-busy="true"
      aria-label="Loading more items"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-soft animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <div className="h-5 w-24 rounded-full bg-slate-200" />
              <div className="h-5 w-16 rounded-full bg-blue-100" />
            </div>
            <div className="h-8 w-8 rounded-full bg-slate-200" />
          </div>
          <div className="space-y-2">
            <div className="h-5 w-3/4 rounded bg-slate-200" />
            <div className="h-3.5 w-1/2 rounded bg-slate-100" />
          </div>
          <div className="h-14 w-full rounded-xl bg-blue-50" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between gap-2">
            <div className="h-9 flex-1 rounded-xl bg-slate-100" />
            <div className="h-9 flex-1 rounded-xl bg-blue-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

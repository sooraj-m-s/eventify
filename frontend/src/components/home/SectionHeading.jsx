import { ArrowRight } from "lucide-react"

// Shared heading for the home page sections: eyebrow, title, optional "View all".
// actionSlot: optional element shown in place of the "View all" button (e.g. a loading placeholder).
const SectionHeading = ({ eyebrow, title, subtitle, actionLabel, onAction, actionSlot }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">{eyebrow}</p>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white">{title}</h2>
      {subtitle && <p className="mt-1.5 text-sm text-gray-500 sm:text-base dark:text-gray-400">{subtitle}</p>}
    </div>
    {actionLabel && (
      <button
        onClick={onAction}
        className="group inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-sm font-semibold text-sky-600 transition-colors hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300"
      >
        {actionLabel}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    )}
    {!actionLabel && actionSlot}
  </div>
)

export default SectionHeading

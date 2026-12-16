import { Box } from "lucide-react"

// Eventify brand mark: sky badge with a cube + wordmark.
const BrandLogo = ({ label = "Eventify", tag, compact = false, className = "", labelClassName = "text-xl tracking-tight" }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-[0_0_16px_rgba(14,165,233,0.45)]">
      <Box className="h-5 w-5" strokeWidth={2.2} />
    </span>
    {!compact && (
      <span className={`font-bold text-gray-900 dark:text-white ${labelClassName}`}>{label}</span>
    )}
    {tag && (
      <span className="hidden min-[400px]:inline rounded-md border border-gray-200 bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
        {tag}
      </span>
    )}
  </span>
)

export default BrandLogo

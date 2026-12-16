// Two-tone ring spinner (25% track + solid arc, both in the current text colour) for loading buttons.
const SIZES = { xs: "h-3.5 w-3.5", sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6", xl: "h-8 w-8" }

const Spinner = ({ size = "sm", className = "", trackClassName = "", arcClassName = "" }) => (
  <svg
    className={`animate-spin shrink-0 ${SIZES[size] || size} ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="3" className={`opacity-25 ${trackClassName}`} />
    <path
      d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className={arcClassName}
    />
  </svg>
)

export default Spinner

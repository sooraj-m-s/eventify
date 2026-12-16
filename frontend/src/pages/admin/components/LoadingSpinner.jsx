import PageLoader from "@/components/ui/PageLoader"

// Admin content loader: the branded Eventify loader card.
const LoadingSpinner = ({ title, subtitle, compact = false }) => (
  <PageLoader title={title} subtitle={subtitle} compact={compact} />
)

export default LoadingSpinner

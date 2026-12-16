import { CalendarDays, MapPin, Ticket, Users } from "lucide-react"

export const FALLBACK_EVENT_IMAGE =
  "https://res.cloudinary.com/dogt3mael/image/upload/v1754464574/digital-transformation-technology-strategy-digitization-and-digitalization-of-business-processes-and-data-optimize-and-automate-operations-customer-service-management-internet-and-cloud-computing-free-photo_fhn8cc.jpg"

const formatDate = (value) => {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

// Event card used by the home carousel and the events listing.
const EventCard = ({ event, onClick, fallbackImage = FALLBACK_EVENT_IMAGE, className = "" }) => {
  const date = formatDate(event.date)
  const rawTickets = event.tickets_available
  const tickets = rawTickets === undefined || rawTickets === null || rawTickets === "" || Number.isNaN(Number(rawTickets)) ? null : Number(rawTickets)
  const lowStock = typeof tickets === "number" && tickets > 0 && tickets <= 20

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" ? onClick?.() : null)}
      className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-white/10 dark:bg-[#141416] dark:hover:border-sky-500/40 dark:hover:shadow-[0_12px_40px_rgba(14,165,233,0.12)] ${className}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-[#1c1c1f]">
        <img
          src={event.posterImage || fallbackImage}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null
            e.target.src = fallbackImage
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {event.category_name && (
          <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-sky-500 px-2.5 py-1 text-xs font-medium text-white shadow">
            {event.category_name}
          </span>
        )}
        {date && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <CalendarDays className="h-3.5 w-3.5" />
            {date}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-3 line-clamp-2 text-base font-semibold leading-snug text-gray-900 sm:text-lg dark:text-white">
          {event.title}
        </h3>

        <div className="mb-1.5 flex items-center text-sm text-gray-500 dark:text-gray-400">
          <MapPin className="mr-1.5 h-4 w-4 shrink-0" />
          <span className="truncate">{event.location || "Online"}</span>
        </div>
        {event.organizer_name && (
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <Users className="mr-1.5 h-4 w-4 shrink-0" />
            <span className="truncate">{event.organizer_name}</span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          {event.pricePerTicket !== undefined && event.pricePerTicket !== null ? (
            <span className="text-lg font-bold text-sky-600 dark:text-sky-400">₹{event.pricePerTicket}</span>
          ) : <span />}
          {typeof tickets === "number" && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                tickets === 0
                  ? "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                  : lowStock
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                    : "bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400"
              }`}
            >
              <Ticket className="h-3.5 w-3.5" />
              {tickets === 0 ? "Sold out" : `${tickets} tickets left`}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventCard

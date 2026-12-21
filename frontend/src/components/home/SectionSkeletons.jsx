import { ArrowLeft, ArrowRight } from "lucide-react"
import SectionHeading from "./SectionHeading"

// Loading placeholders for the home page sections. They mirror the real cards and
// carousel widths so nothing jumps when the data arrives.

export const SkeletonBar = ({ className = "" }) => <div aria-hidden="true" className={`skeleton ${className}`} />

// Static, non-clickable versions of the carousel arrows.
const Arrows = () => (
  <>
    {[["left-2", ArrowLeft], ["right-2", ArrowRight]].map(([pos, Icon]) => (
      <span
        key={pos}
        aria-hidden="true"
        className={`absolute top-1/2 ${pos} z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-400 shadow-md dark:border-white/15 dark:bg-[#141416]/85 dark:text-gray-500`}
      >
        <Icon className="h-4 w-4" />
      </span>
    ))}
  </>
)

const SkeletonSection = ({ eyebrow, title, subtitle, label, count, itemClass, className = "my-12", children }) => (
  <div className={className} role="status" aria-label={label}>
    <SectionHeading
      eyebrow={eyebrow}
      title={title}
      subtitle={subtitle}
      actionSlot={<SkeletonBar className="h-8 w-24 rounded-full" />}
    />
    <div className="relative">
      <div className="-ml-4 flex overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`min-w-0 shrink-0 grow-0 pl-4 ${itemClass}`}>
            {children}
          </div>
        ))}
      </div>
      <Arrows />
    </div>
    <span className="sr-only">{label}</span>
  </div>
)

// Same layout as <EventCard />: image, title, location/organizer lines, price + tickets.
// padded: carousel spacing (home page); pass false inside a plain grid.
export const EventCardSkeleton = ({ padded = true }) => (
  <div className={padded ? "h-full p-1 pb-3" : "h-full"}>
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#141416]">
      <SkeletonBar className="aspect-[16/10] w-full rounded-xl" />
      <div className="flex flex-1 flex-col px-1 pt-4">
        <SkeletonBar className="mb-3 h-5 w-24 rounded-full" />
        <SkeletonBar className="mb-2.5 h-4 w-4/5 rounded-full" />
        <SkeletonBar className="h-3.5 w-1/2 rounded-full" />
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-white/10">
          <SkeletonBar className="h-5 w-16 rounded-full" />
          <SkeletonBar className="h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  </div>
)

// Organizer / category tiles: a tall card with the name bar at the bottom.
const TileSkeleton = ({ height }) => (
  <div className="p-1">
    <div className={`skeleton relative ${height} rounded-2xl border border-gray-200 dark:border-white/10`}>
      <div className="absolute inset-x-3 bottom-3 h-4 w-1/2 rounded-full bg-gray-300/80 dark:bg-white/10" />
    </div>
  </div>
)

export const EventsSkeleton = () => (
  <SkeletonSection
    eyebrow="Upcoming"
    title="You might like"
    subtitle="Handpicked events happening soon"
    label="Loading events"
    count={4}
    itemClass="basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
  >
    <EventCardSkeleton />
  </SkeletonSection>
)

export const OrganizersSkeleton = () => (
  <SkeletonSection
    eyebrow="Community"
    title="Our Organizers"
    subtitle="The people behind the best events"
    label="Loading organizers"
    count={5}
    className="my-16"
    itemClass="basis-[70%] sm:basis-1/2 md:basis-1/3 lg:basis-1/5"
  >
    <TileSkeleton height="h-64" />
  </SkeletonSection>
)

export const CategoriesSkeleton = () => (
  <SkeletonSection
    eyebrow="Explore"
    title="Browse By Category"
    subtitle="Find events that match what you love"
    label="Loading categories"
    count={5}
    itemClass="basis-[70%] sm:basis-1/2 md:basis-1/3 lg:basis-1/5"
  >
    <TileSkeleton height="h-44" />
  </SkeletonSection>
)

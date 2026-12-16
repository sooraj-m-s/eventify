import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react"


const HeroSection = () => {
  const navigate = useNavigate()
  const userRole = useSelector((state) => state.auth?.userRole)

  const handleExploreEvents = () => {
    navigate("/events")
  }

  // Organizers go straight to their events; everyone else applies to host.
  const handleHostEvent = () => {
    navigate(userRole === "organizer" ? "/organizer/events" : "/become_organizer")
  }

  return (
    <section className="relative min-h-[560px] h-[calc(100svh-4rem)] max-h-[860px] overflow-hidden bg-[#0a0a0b]">
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="https://res.cloudinary.com/dogt3mael/video/upload/v1794821475/event-hero-background_ttghie.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />

      {/* Overlays: darken for legibility, fade into the page at the bottom */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#f8fafc] to-transparent dark:from-[#0a0a0b]" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl hero-fade-up">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-200 backdrop-blur-sm sm:text-sm">
            <Sparkles className="h-4 w-4 text-sky-400" />
            Concerts · Conferences · Workshops
          </span>

          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Discover &amp; Book{" "}
            <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
              Unforgettable
            </span>{" "}
            Events
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg">
            Find the experiences you love, grab your tickets in seconds, or host your own event
            and reach thousands of attendees.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleExploreEvents}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-7 py-3.5 text-base font-semibold text-white shadow-[0_0_30px_rgba(14,165,233,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-sky-400"
            >
              Explore Events
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={handleHostEvent}
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/5 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/10"
            >
              Host an Event
            </button>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center sm:flex">
        <ChevronDown className="h-6 w-6 animate-bounce text-white/70" />
      </div>

      <style>{`
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hero-fade-up { animation: heroFadeUp 0.9s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .hero-fade-up { animation: none; } }
      `}</style>
    </section>
  )
}

export default HeroSection

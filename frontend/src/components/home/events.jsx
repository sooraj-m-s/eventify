import { useState, useEffect } from "react"
import axiosInstance from "../../utils/axiosInstance"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { useNavigate } from "react-router-dom"
import defaultEvent from "../../assets/images/default-event.avif"
import EventCard from "@/components/EventCard"
import SectionHeading from "./SectionHeading"


const Events = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        const response = await axiosInstance.get("/events/")
        let eventsData = []

        if (response.data) {
          if (Array.isArray(response.data)) {
            eventsData = response.data
          } else if (response.data.events && Array.isArray(response.data.events)) {
            eventsData = response.data.events
          } else {
            console.log("Unexpected API response structure:", response.data)
          }
        }

        setEvents(eventsData)
        setError(null)
      } catch (err) {
        console.error("Error fetching events:", err)
        setError("Failed to load events. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const handleEventClick = (eventId) => {
    navigate(`/event_detail/${eventId}`)
  }

  if (loading) {
    return (
      <div className="my-12">
        <SectionHeading eyebrow="Upcoming" title="You might like" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="my-12">
        <SectionHeading eyebrow="Upcoming" title="You might like" />
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>
      </div>
    )
  }
  const displayEvents = Array.isArray(events) && events.length > 0 ? events : []

  const handleViewAllClick = () => {
    navigate("/events")
  }

  return (
    <div className="my-12">
      <SectionHeading
        eyebrow="Upcoming"
        title="You might like"
        subtitle="Handpicked events happening soon"
        actionLabel={`View all (${displayEvents.length >= 5 ? "5+" : displayEvents.length})`}
        onAction={handleViewAllClick}
      />

      <Carousel
        opts={{
          align: "center",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {displayEvents.map((event) => (
            <CarouselItem key={event.eventId} className="basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
              <div className="h-full p-1 pb-3">
                <EventCard event={event} fallbackImage={defaultEvent} onClick={() => handleEventClick(event.eventId)} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2" />
        <CarouselNext className="right-2" />
      </Carousel>
    </div>
  )
}

export default Events
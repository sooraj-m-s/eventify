import { useState, useEffect } from "react"
import axiosInstance from "../../utils/axiosInstance"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import defaultUser from "../../assets/images/default-user.png"
import { useNavigate } from "react-router-dom"
import SectionHeading from "./SectionHeading"


const Organizers = () => {
  const [organizers, setOrganizers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchOrganizers = async () => {
      try {
        setLoading(true)
        const response = await axiosInstance.get("/users/organizers/")
        setOrganizers(response.data || [])
        setError(null)
      } catch (err) {
        console.error("Error fetching organizers:", err)
        setError("Failed to load organizers. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchOrganizers()
  }, [])

  if (loading) {
    return (
      <div className="my-16">
        <SectionHeading eyebrow="Community" title="Our Organizers" />
        <div className="flex gap-4 overflow-hidden px-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="min-w-[200px] h-64 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="my-16">
        <SectionHeading eyebrow="Community" title="Our Organizers" />
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>
      </div>
    )
  }

  return (
    <div className="my-16 relative">
      <SectionHeading
        eyebrow="Community"
        title="Our Organizers"
        subtitle="The people behind the best events"
        actionLabel="View all"
        onAction={() => navigate("/organizers")}
      />

      <Carousel
        opts={{
          align: "center",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {organizers.length > 0 ? (
            organizers.map((organizer) => (
              <CarouselItem key={organizer.id} className="basis-[70%] sm:basis-1/2 md:basis-1/3 lg:basis-1/5">
                <div className="p-1 cursor-pointer group" onClick={() => navigate("/organizers")}>
                  <div className="relative overflow-hidden rounded-2xl h-64 border border-gray-200 dark:border-white/10">
                    <img
                      src={organizer.user.profile_image || defaultUser}
                      alt={organizer.user.full_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = defaultUser;
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <h3 className="absolute inset-x-0 bottom-0 truncate p-3 text-base font-semibold text-white">{organizer.user.full_name}</h3>
                  </div>
                </div>
              </CarouselItem>
            ))
          ) : (
            <CarouselItem>
              <div className="p-1 text-center text-gray-500">Nothing to show</div>
            </CarouselItem>
          )}
        </CarouselContent>
        <CarouselPrevious className="left-2" />
        <CarouselNext className="right-2" />
      </Carousel>
    </div>
  )
}

export default Organizers
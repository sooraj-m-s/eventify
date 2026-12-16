import { useState, useEffect } from "react"
import axiosInstance from "../../utils/axiosInstance"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { useNavigate } from "react-router-dom"
import defaultEvent from "../../assets/images/default-event.avif"
import SectionHeading from "./SectionHeading"


const Categories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const response = await axiosInstance.get("/categories/")

        setCategories(response.data.categories || [])
        setError(null)
      } catch (err) {
        console.error("Error fetching categories:", err)
        setError("Failed to load categories. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="my-12">
        <SectionHeading eyebrow="Explore" title="Browse By Category" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="my-12">
        <SectionHeading eyebrow="Explore" title="Browse By Category" />
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>
      </div>
    )
  }

  const handleViewAllClick = () => {
    navigate("/events")
  }

  return (
    <div className="my-12">
      <SectionHeading
        eyebrow="Explore"
        title="Browse By Category"
        subtitle="Find events that match what you love"
        actionLabel={`View all (${categories.length >= 5 ? "5+" : categories.length})`}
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
          {categories.map((category) => (
            <CarouselItem key={category.categoryId} className="basis-[70%] sm:basis-1/2 md:basis-1/3 lg:basis-1/5">
              <div className="relative group cursor-pointer p-1" onClick={handleViewAllClick}>
                <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10">
                  <img
                    src={category.image || defaultEvent}
                    alt={category.categoryName}
                    className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = defaultEvent;
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <h3 className="absolute inset-x-0 bottom-0 truncate p-3 text-base font-semibold text-white">{category.categoryName}</h3>
                </div>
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

export default Categories
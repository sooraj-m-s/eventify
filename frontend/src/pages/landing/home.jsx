import VideoSection from "@/components/home/VideoSection"
import HeroSection from "../../components/home/HeroSection"
import Categories from "../../components/home/categories"
import Events from "../../components/home/events"
import Organizers from "../../components/home/organizers"


const Home = () => {

  return (
    <div className="min-h-screen">
      <HeroSection />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Events />
        <Categories />
      </div>

      <VideoSection />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Organizers />
        <Categories />

        <div className="my-16 text-center">
          <div className="flex items-center gap-4">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-300 dark:to-white/15" />
            <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">Your Events, Their Stories of Success</h2>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-300 dark:to-white/15" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
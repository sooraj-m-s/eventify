import { CalendarCheck, ShieldCheck, Ticket } from "lucide-react"
import BrandLogo from "./BrandLogo"

const perks = [
  { Icon: Ticket, text: "Book tickets in seconds" },
  { Icon: CalendarCheck, text: "Never miss an event you love" },
  { Icon: ShieldCheck, text: "Secure payments & instant refunds to wallet" },
]

// Split auth screen: image + brand panel on the left (md+), form on the right.
const AuthLayout = ({ image, title, subtitle, children }) => (
  <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
    <aside className="relative hidden overflow-hidden md:block md:w-1/2 lg:w-[55%]">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
      <div className="relative z-10 flex h-full flex-col justify-between p-10 lg:p-14">
        <BrandLogo labelClassName="text-xl tracking-tight !text-white" />
        <div className="max-w-md">
          <h2 className="text-3xl font-bold leading-tight text-white lg:text-4xl">
            Your next unforgettable <span className="text-sky-400">experience</span> starts here.
          </h2>
          <ul className="mt-6 space-y-3">
            {perks.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-gray-200">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>

    <main className="flex w-full flex-1 items-center justify-center px-4 py-10 sm:px-8 md:w-1/2 lg:w-[45%]">
      <div className="w-full max-w-md">
        {/* Mobile banner */}
        <div className="relative mb-8 h-36 overflow-hidden rounded-2xl md:hidden">
          <img src={image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
          <div className="absolute bottom-4 left-4">
            <BrandLogo labelClassName="text-lg tracking-tight !text-white" />
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-gray-500 dark:text-gray-400">{subtitle}</p>}
        </div>
        {children}
      </div>
    </main>
  </div>
)

export default AuthLayout

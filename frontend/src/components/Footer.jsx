import { Facebook, Twitter, Linkedin, Instagram, MessageCircle } from "lucide-react"
import LogoSvg from "../assets/logo/logo-svg.svg"
import { EVA_OPEN_EVENT } from "./chatbot/ChatbotWidget"


const columns = [
  {
    title: "Venues",
    links: [
      { label: "India", href: "/" },
      { label: "USA", href: "/" },
      { label: "Canada", href: "/" },
      { label: "Dubai", href: "/" },
      { label: "UK", href: "/" },
      { label: "Germany", href: "/" },
    ],
  },
  {
    title: "Suppliers",
    links: [
      { label: "Photographers", href: "/" },
      { label: "Decorators", href: "/" },
      { label: "Venues Planner", href: "/" },
      { label: "Choreographers", href: "/" },
      { label: "Designers", href: "/" },
      { label: "Makeup Artists", href: "/" },
    ],
  },
  {
    title: "Quick Links",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/" },
      { label: "Contact Us", href: "/contact" },
      { label: "Privacy Policy", href: "/" },
      { label: "Terms & Conditions", href: "/" },
    ],
  },
]

const socials = [
  { label: "Facebook", Icon: Facebook },
  { label: "Twitter", Icon: Twitter },
  { label: "LinkedIn", Icon: Linkedin },
  { label: "Instagram", Icon: Instagram },
]

// The footer is dark in both themes; dark: classes keep the generated
// dark-theme overrides from touching it.
const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-[#0a0a0b] text-gray-300 dark:bg-[#0a0a0b] dark:text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {/* Brand + socials */}
          <div className="col-span-2 space-y-5 sm:col-span-3 lg:col-span-1">
            <img
              src={LogoSvg || "/placeholder.svg"}
              alt="Eventify Logo"
              width={120}
              height={120}
              className="object-contain"
            />
            <p className="text-sm leading-relaxed text-gray-400 dark:text-gray-400">
              Discover, host and book unforgettable events.
            </p>
            <div className="flex gap-3">
              {socials.map(({ label, Icon }) => (
                <a
                  key={label}
                  href="/"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-gray-400 transition-colors hover:border-sky-500 hover:text-sky-400 dark:border-white/10 dark:text-gray-400 dark:hover:text-sky-400"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white dark:text-white">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-sm text-gray-400 transition-colors hover:text-sky-400 dark:text-gray-400 dark:hover:text-sky-400">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-1">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white dark:text-white">Newsletter</h3>
            <p className="text-sm text-gray-400 dark:text-gray-400">Subscribe To Get Latest Media Updates</p>
            <button
              type="button"
              data-eva-open=""
              onClick={() => window.dispatchEvent(new Event(EVA_OPEN_EVENT))}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(14,165,233,0.35)] transition-colors hover:bg-sky-400">
              <MessageCircle className="h-4 w-4" />
              Live Chat
            </button>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-gray-500 dark:border-white/10 dark:text-gray-500">
          © {new Date().getFullYear()} Eventify. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer

import { useState } from "react"
import { Mail, Globe, Github, Linkedin, ArrowUpRight, Copy, Check, Code2 } from "lucide-react"
import { toast } from "sonner"


const EMAIL = "soorajms4@gmail.com"

const CONTACT_LINKS = [
  {
    label: "Email",
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    icon: Mail,
    note: "Best for questions & collaborations",
  },
  {
    label: "Portfolio",
    value: "sooraj.info",
    href: "https://sooraj.info",
    icon: Globe,
    note: "Projects, work & more about me",
  },
  {
    label: "GitHub",
    value: "github.com/sooraj-m-s",
    href: "https://github.com/sooraj-m-s",
    icon: Github,
    note: "Source code & open-source work",
  },
  {
    label: "LinkedIn",
    value: "in/sooraj-m-s",
    href: "https://www.linkedin.com/in/sooraj-m-s/",
    icon: Linkedin,
    note: "Let's connect professionally",
  },
]


const Contact = () => {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      toast.success("Email copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Couldn't copy, please copy it manually")
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-black text-white overflow-hidden">
        {/* subtle grid pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <p className="uppercase tracking-[0.3em] text-xs sm:text-sm text-gray-400 mb-4">Contact</p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6">
            Let&apos;s talk.
          </h1>
          <p className="text-base sm:text-xl text-gray-400 max-w-2xl mx-auto">
            Have a question about Eventify, a project idea, or just want to say hi?
            I&apos;m always open to a good conversation.
          </p>
        </div>
      </section>

      {/* Profile + links */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Profile card */}
          <div className="lg:col-span-2 bg-white border-2 border-black rounded-2xl p-6 sm:p-8 shadow-[8px_8px_0_0_#000] flex flex-col">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-black text-white flex items-center justify-center text-2xl sm:text-3xl font-bold mb-6">
              SM
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-black">Sooraj M S</h2>
            <p className="text-gray-600 mt-1">Full Stack Developer</p>

            <p className="text-gray-700 leading-relaxed mt-6">
              I designed and built Eventify end to end, from the Django backend and real-time
              WebSockets to the React frontend. I enjoy turning ideas into clean, useful products.
            </p>

            <div className="mt-auto pt-8 flex flex-col sm:flex-row gap-3">
              <a
                href={`mailto:${EMAIL}`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-black text-white px-5 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                <Mail className="h-4 w-4" />
                Send an email
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center justify-center gap-2 border-2 border-black text-black px-5 py-3 rounded-lg font-medium hover:bg-black hover:text-white transition-colors"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          </div>

          {/* Contact link cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {CONTACT_LINKS.map(({ label, value, href, icon: Icon, note }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group relative bg-white border-2 border-black rounded-2xl p-6 transition-all duration-300 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#9ca3af]"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-12 h-12 rounded-xl border-2 border-black group-hover:border-white flex items-center justify-center transition-colors">
                    <Icon className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500 group-hover:text-gray-400 mb-1">
                  {label}
                </p>
                <p className="text-lg font-semibold break-all">{value}</p>
                <p className="text-sm text-gray-600 group-hover:text-gray-300 mt-2">{note}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Project source */}
        <div className="mt-6 bg-black text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center shrink-0">
              <Code2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Explore the Eventify source</h3>
              <p className="text-gray-400 mt-1">
                Browse the code, report an issue, or suggest an improvement on GitHub.
              </p>
            </div>
          </div>
          <a
            href="https://github.com/sooraj-m-s/eventify"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors whitespace-nowrap"
          >
            <Github className="h-4 w-4" />
            View Repository
          </a>
        </div>
      </section>
    </div>
  )
}

export default Contact

import { useState } from "react"
import { Mail, Globe, Github, Linkedin, ArrowUpRight, Copy, Check, Code2 } from "lucide-react"
import { toast } from "@/utils/toast"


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
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-[#0a0a0b] text-white overflow-hidden dark:bg-[#0a0a0b]">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] max-w-full -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />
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
          <p className="uppercase tracking-[0.3em] text-xs sm:text-sm text-sky-400 mb-4 dark:text-sky-400">Contact</p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6">
            Let&apos;s talk.
          </h1>
          <p className="text-base sm:text-xl text-gray-400 max-w-2xl mx-auto dark:text-gray-400">
            Have a question about Eventify, a project idea, or just want to say hi?
            I&apos;m always open to a good conversation.
          </p>
        </div>
      </section>

      {/* Profile + links */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Profile card */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col dark:bg-[#141416] dark:border-white/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white flex items-center justify-center text-2xl sm:text-3xl font-bold mb-6 shadow-[0_0_30px_rgba(14,165,233,0.4)]">
              SM
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Sooraj M S</h2>
            <p className="text-gray-600 mt-1">Full Stack Developer</p>

            <p className="text-gray-700 leading-relaxed mt-6">
              I designed and built Eventify end to end, from the Django backend and real-time
              WebSockets to the React frontend. I enjoy turning ideas into clean, useful products.
            </p>

            <div className="mt-auto pt-8 flex flex-col sm:flex-row gap-3">
              <a
                href={`mailto:${EMAIL}`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-sky-500 text-white px-5 py-3 rounded-lg font-medium hover:bg-sky-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                Send an email
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-800 px-5 py-3 rounded-lg font-medium hover:border-sky-500 hover:text-sky-600 transition-colors dark:border-white/15 dark:text-gray-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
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
                className="group relative bg-white border border-gray-200 rounded-2xl p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-400 hover:shadow-lg dark:bg-[#141416] dark:border-white/10 dark:hover:border-sky-500/50 dark:hover:shadow-[0_12px_40px_rgba(14,165,233,0.12)]"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center transition-colors group-hover:bg-sky-500 group-hover:text-white dark:bg-sky-500/15 dark:text-sky-400 dark:group-hover:bg-sky-500 dark:group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-sky-500 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mb-1 dark:text-gray-500">
                  {label}
                </p>
                <p className="text-lg font-semibold break-all text-gray-900 dark:text-white">{value}</p>
                <p className="text-sm text-gray-600 mt-2 dark:text-gray-400">{note}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Project source */}
        <div className="mt-6 bg-[#0a0a0b] text-white rounded-2xl border border-white/10 p-6 sm:p-8 dark:bg-[#141416] dark:border-white/10 dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0 dark:bg-sky-500/15 dark:text-sky-400">
              <Code2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Explore the Eventify source</h3>
              <p className="text-gray-400 mt-1 dark:text-gray-400">
                Browse the code, report an issue, or suggest an improvement on GitHub.
              </p>
            </div>
          </div>
          <a
            href="https://github.com/sooraj-m-s/eventify"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-400 shadow-[0_0_24px_rgba(14,165,233,0.35)] transition-colors whitespace-nowrap"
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

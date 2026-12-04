import { Nav } from "@/components/landing/nav"
import { Hero } from "@/components/landing/hero"
import { Screenshot } from "@/components/landing/screenshot"
import { HowItWorks } from "@/components/landing/how-it-works"
import { Features } from "@/components/landing/features"
import { Faq } from "@/components/landing/faq"
import { Waitlist } from "@/components/landing/waitlist"
import { jsonLdString } from "@/lib/jsonld"
import { Toaster } from "@/components/ui/sonner"

export default function Home() {
  return (
    <div className="bg-[radial-gradient(1200px_600px_at_70%_-10%,oklch(0.3_0.08_160),transparent_60%)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString() }} />
      <header>
        <Nav />
      </header>
      <main>
        <Hero />
        <Screenshot />
        <HowItWorks />
        <Features />
        <Waitlist />
        <Faq />
      </main>
      <footer className="mx-auto max-w-5xl border-t px-6 py-8 text-sm text-muted-foreground">
        © Veneer. Early access: nothing is for sale yet.
      </footer>
      <Toaster />
    </div>
  )
}

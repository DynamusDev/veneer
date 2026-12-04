import { Logo } from "./logo"
import { buttonVariants } from "@/components/ui/button"

export function Nav() {
  return (
    <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
      <div className="flex items-center gap-2 font-semibold tracking-wide">
        <Logo className="size-6 text-primary" /> Veneer
      </div>
      <a href="#waitlist" className={buttonVariants({ size: "lg" })}>Join the waitlist</a>
    </nav>
  )
}

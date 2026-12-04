import Image from "next/image"
import type { Dict } from "@/lib/dictionaries"

export function Screenshot({ t }: { t: Dict }) {
  return (
    <section className="reveal mx-auto max-w-5xl px-6 pb-8">
      <figure>
        <div className="overflow-hidden rounded-2xl border shadow-2xl shadow-black/40">
          <Image src="/product-list.jpg" alt={t.screenshot.alt} width={1067} height={610} priority />
        </div>
        <figcaption className="mt-3 text-sm text-muted-foreground">{t.screenshot.caption}</figcaption>
      </figure>
    </section>
  )
}

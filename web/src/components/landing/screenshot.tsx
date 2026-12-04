import Image from "next/image"
import type { Dict } from "@/lib/dictionaries"

export function Screenshot({ t }: { t: Dict }) {
  const s = t.screenshot
  const shots = [
    { src: "/product-list.jpg", alt: s.alt, caption: s.caption, priority: true },
    { src: "/product-branded.jpg", alt: s.brandedAlt, caption: s.brandedCaption, priority: false },
  ]
  return (
    <section className="reveal mx-auto max-w-5xl px-6 pb-8">
      <div className="grid gap-6 md:grid-cols-2">
        {shots.map((x) => (
          <figure key={x.src}>
            <div className="overflow-hidden rounded-2xl border shadow-2xl shadow-black/40">
              <Image src={x.src} alt={x.alt} width={1280} height={732} priority={x.priority} />
            </div>
            <figcaption className="mt-3 text-sm text-muted-foreground">{x.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

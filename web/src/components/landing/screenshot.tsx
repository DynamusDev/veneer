import Image from "next/image"

export function Screenshot() {
  return (
    <section className="mx-auto max-w-5xl px-6 pb-8">
      <figure>
        <div className="overflow-hidden rounded-2xl border shadow-2xl shadow-black/40">
          <Image src="/product-list.jpg" alt="Generated list screen for an items resource: search box, sortable columns, edit and delete actions" width={1067} height={610} priority />
        </div>
        <figcaption className="mt-3 text-sm text-muted-foreground">
          Real screenshot of the generated UI for a small demo FastAPI app (9 items). Nothing was written by hand for this screen.
        </figcaption>
      </figure>
    </section>
  )
}

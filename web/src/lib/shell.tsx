import { Geist, Geist_Mono } from "next/font/google"
import "@/app/globals.css"
import { HTML_LANG, type Locale } from "./i18n"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

/** Root <html>/<body>. Each language has its own root layout so <html lang> is correct and static. */
export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={HTML_LANG[locale]} className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}

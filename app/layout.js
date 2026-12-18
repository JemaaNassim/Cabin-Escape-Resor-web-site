import { Inter, Josefin_Sans } from "next/font/google";

import "@/app/_styles/globals.css";
import Header from "./_components/Header";
import SiteFooter from "./_components/SiteFooter";
import ChatWidget from "./_components/chat/ChatWidget";
import { ReservationProvider } from "./_components/ReservationContext";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const josefin = Josefin_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-josefin",
});

export const metadata = {
  title: {
    template: "%s · Cabin Escape Resort",
    default: "Cabin Escape Resort · Cabanes de luxe en Tunisie",
  },
  description:
    "Un refuge familial au cœur de la Tunisie : cabanes de luxe, nature préservée, services sur mesure et réservation en ligne. Où la sérénité rencontre l'aventure.",
  keywords: [
    "cabin escape resort",
    "cabanes Tunisie",
    "séjour nature",
    "hôtel cabane",
    "réservation cabane",
  ],
  openGraph: {
    title: "Cabin Escape Resort",
    description:
      "Des cabanes de luxe entre montagnes et littoral, en Tunisie.",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${inter.variable} ${josefin.variable}`}>
      <body
        className={`${inter.className} relative min-h-screen bg-primary-950 text-primary-100 antialiased`}
      >
        <Header />

        <div className="relative z-0 flex-1 px-4 pb-8 pt-10 sm:px-6 lg:px-8">
          <main className="mx-auto w-full max-w-7xl">
            <ReservationProvider>{children}</ReservationProvider>
          </main>
        </div>

        <SiteFooter />
        <ChatWidget />
      </body>
    </html>
  );
}

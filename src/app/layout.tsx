import type { Metadata } from "next";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { PrivacyModal } from "@/components/ui/privacy-modal";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Т3 Автоматизация — Инжиниринговый центр АСУТП, отечественные ПТК и платформы для объектов генподряда",
  description:
    "Промышленная автоматизация, РСУ и ПАЗ, цифровое производство шкафов управления, диспетчеризация КАСКАД Цифра и внедрение отечественных ПТК для объектов генподряда и КИИ.",
  keywords: [
    "Т3 Автоматизация",
    "АСУТП",
    "Инжиниринговый центр АСУТП",
    "промышленная автоматизация",
    "РСУ и ПАЗ",
    "импортозамещение АСУТП",
    "КАСКАД Цифра",
    "ПТК БАЗИС",
    "ПТК СУРА",
    "шкафы управления",
    "КИИ",
    "ФСТЭК 239",
    "системный интегратор",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning className="h-full antialiased">
      <body suppressHydrationWarning className="folio">
        {children}
        <CookieConsent />
        <PrivacyModal />
      </body>
    </html>
  );
}


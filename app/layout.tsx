import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
export const metadata: Metadata = {
  title: "ShanYe Sport — снаряжение для активного отдыха",
  description: "Каталог спортивного снаряжения и товаров для природы под заказ из Китая.",
  icons: { icon: "/favicon.svg" }
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="ru"><body>{children}</body></html>;
}

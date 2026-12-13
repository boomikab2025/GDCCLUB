import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { EventTransitionProvider } from "@/components/events/EventTransitionProvider";

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    notFound();
  }

  return (
    <MotionProvider>
      <EventTransitionProvider lang={lang}>
        <div className="flex min-h-screen flex-col bg-canvas">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </EventTransitionProvider>
    </MotionProvider>
  );
}
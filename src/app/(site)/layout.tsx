import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeedbackButton from "@/components/FeedbackButton";
import { ChevronRight } from "lucide-react";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <SessionProvider session={session}>
      <Navbar />
      {children}
      {/* Bottom Left Widget */}
      {/* <div className="fixed bottom-8 left-8 z-40">
        <button className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold flex items-center shadow-lg hover:bg-slate-800 transition-colors">
          <ChevronRight className="h-5 w-5 mr-2 rotate-180" />
          Request a call back
          <ChevronRight className="h-5 w-5 ml-2" />
        </button>
      </div> */}
      <Footer />
      <FeedbackButton />
    </SessionProvider>
  );
}

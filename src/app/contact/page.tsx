import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactHero from "@/components/ContactHero";
import ContactForm from "@/components/ContactForm";
import OtherWaysToContact from "@/components/OtherWaysToContact";
import FeedbackInfo from "@/components/FeedbackInfo";

export default function Contact() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <ContactHero />
      <ContactForm />
      <OtherWaysToContact />
      <FeedbackInfo />
      <Footer />
    </main>
  );
}

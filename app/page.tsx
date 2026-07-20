import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import Features from "@/components/home/Features";
import AIPlanner from "@/components/home/AIPlanner";
import Testimonials from "@/components/home/Testimonials";
import Stats from "@/components/home/Stats";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <AIPlanner />
      <Testimonials />
      <Stats />
    </>
  );
}

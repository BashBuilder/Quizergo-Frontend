import Hero from "@/components/Homepage/Hero";
import LandingSubjects from "@/components/Homepage/LandingSubjects";
import Features from "@/components/Homepage/features";
import FAQ from "@/components/Homepage/FAQ";
import CTA from "@/components/Homepage/CTA";

export default function HomePage() {
  return (
    <div className="bg-paper">
      <Hero />
      <LandingSubjects />
      <Features />
      <FAQ />
      <CTA />
    </div>
  );
}

import Container from "@/components/layout/Container";
import Hero from "@/components/home/Hero";
import MetricStrip from "@/components/home/MetricStrip";
import WDSpotlight from "@/components/home/WDSpotlight";
import PhysicsToML from "@/components/home/PhysicsToML";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import Timeline from "@/components/home/Timeline";
import Education from "@/components/home/Education";
import TechStack from "@/components/home/TechStack";
import PublicationHighlight from "@/components/home/PublicationHighlight";
import AIShare from "@/components/ui/AIShare";
import ContactBand from "@/components/home/ContactBand";

export default function Home() {
  return (
    <Container>
      <Hero />
      <MetricStrip />
      <Timeline />
      <Education />
      <WDSpotlight />
      <PhysicsToML />
      <FeaturedProjects />
      <PublicationHighlight />
      <TechStack />
      <div className="py-6">
        <AIShare />
      </div>
      <ContactBand />
    </Container>
  );
}

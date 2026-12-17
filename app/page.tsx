import Container from "@/components/layout/Container";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Hero from "@/components/home/Hero";
import MetricStrip from "@/components/home/MetricStrip";
import WDSpotlight from "@/components/home/WDSpotlight";
import PhysicsToML from "@/components/home/PhysicsToML";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import Timeline from "@/components/home/Timeline";
import Education from "@/components/home/Education";
import TechStack from "@/components/home/TechStack";
import PublicationHighlight from "@/components/home/PublicationHighlight";
import ContactBand from "@/components/home/ContactBand";
import LiveActivity from "@/components/home/LiveActivity";

export default function Home() {
  return (
    <Container>
      <PageJsonLd type="ProfilePage" name={"Hariprashad Ravikumar"} description={"Computational physicist with a Physics PhD from New Mexico State University. GPU-accelerated machine learning and simulation software, lattice QCD on HPC, and physics-based models for engineers."} path={"/"} />
      <Hero />
      <MetricStrip />
      <Timeline />
      <Education />
      <WDSpotlight />
      <PhysicsToML />
      <FeaturedProjects />
      <PublicationHighlight />
      <LiveActivity />
      <TechStack />
      <ContactBand />
    </Container>
  );
}

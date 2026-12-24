import Container from "@/components/layout/Container";
import LabHeading from "@/components/lab/LabHeading";
import LabGallery from "@/components/lab/LabGallery";

/** The parts page: each React Bits background and effect on its own. */
export default function LabPage() {
  return (
    <Container>
      <div className="py-10 md:py-14">
        <LabHeading text="Parts" className="text-h1 text-[var(--ink-900)]" />
        <p className="text-body prose-measure mt-3 text-[var(--ink-500)]">
          Each React Bits background and effect used on the site, on its own. Compare the backgrounds and try the
          cursor styles in the strip above.
        </p>
        <div className="mt-10">
          <LabGallery />
        </div>
      </div>
    </Container>
  );
}

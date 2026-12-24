import Container from "@/components/layout/Container";
import LabHeading from "@/components/lab/LabHeading";
import LabGallery from "@/components/lab/LabGallery";

/** The parts page: each React Bits background and effect on its own. */
export default function LabPage() {
  return (
    <Container>
      <div className="py-10 md:py-14">
        <LabHeading text="Design preview" className="text-h1 text-[var(--ink-900)]" />
        <p className="text-body prose-measure mt-3 text-[var(--ink-500)]">
          The new look with React Bits, before it goes live. Compare the backgrounds, try the cursor in the strip above,
          and open the Home, Projects and Research previews to see it in place.
        </p>
        <div className="mt-10">
          <LabGallery />
        </div>
      </div>
    </Container>
  );
}

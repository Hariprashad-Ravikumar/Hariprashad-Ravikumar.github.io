import Tag from "@/components/ui/Tag";

/** A case study's tech stack as tags, matching the project cards. */
export default function StackTags({ items }: { items: string[] }) {
  return (
    <ul aria-label="Tech stack" className="not-prose mt-3 flex list-none flex-wrap gap-2 p-0">
      {items.map((item) => (
        <li key={item} className="m-0 p-0">
          <Tag>{item}</Tag>
        </li>
      ))}
    </ul>
  );
}

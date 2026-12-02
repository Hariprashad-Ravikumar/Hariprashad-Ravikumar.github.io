import QRCode from "qrcode";

/** Build-time QR of a public URL, so a desktop visitor can open it on their phone. No client JS. */
export default async function ProfileQR({ url, label, className = "" }: { url: string; label: string; className?: string }) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#14171c", light: "#ffffff" },
  });
  return (
    <figure className={`hidden items-center gap-4 md:flex ${className}`}>
      {/* Always dark-on-white: QR scanners need the contrast in both themes. */}
      <div
        role="img"
        aria-label={`QR code for ${label}`}
        className="h-28 w-28 shrink-0 rounded-[var(--r-md)] border border-[var(--line)] bg-white p-3 [&>svg]:h-full [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="text-small max-w-[22ch] text-[var(--ink-500)]">Scan with your phone to open {label}.</figcaption>
    </figure>
  );
}

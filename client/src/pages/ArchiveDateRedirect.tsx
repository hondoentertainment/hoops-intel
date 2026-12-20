import { useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import NotFound from "./NotFound";
import { isEditionDate } from "../lib/editionPermalinks";

export default function ArchiveDateRedirect() {
  const [, params] = useRoute("/archive/:date");
  const [, setLocation] = useLocation();
  const date = params?.date ?? "";
  const valid = isEditionDate(date);

  useEffect(() => {
    if (valid) setLocation(`/edition/${date}`);
  }, [date, setLocation, valid]);

  if (!valid) return <NotFound />;
  return (
    <ToolPageLayout
      subtitle="EDITION"
      sectionLabel="Archive"
      title="Opening edition"
      description={`Redirecting to the ${date} Hoops Intel edition permalink.`}
      showRelated={false}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Archive", href: "/archive" },
        { label: date },
      ]}
    >
      <p className="text-sm min-h-11" role="status" style={{ color: "var(--hi-muted, #686359)" }}>
        Opening the {date} edition…
      </p>
      <a
        href={`/edition/${date}`}
        className="inline-flex items-center min-h-11 text-sm font-semibold"
        style={{ color: "var(--hi-accent-text, #1D4E89)" }}
      >
        Continue to the edition
      </a>
    </ToolPageLayout>
  );
}

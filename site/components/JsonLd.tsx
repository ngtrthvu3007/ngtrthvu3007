export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data });
  // A "</script>" inside a text would end the script here
  const safeJson = json.replaceAll("<", "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson }} />;
}

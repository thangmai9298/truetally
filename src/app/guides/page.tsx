import { SILOS } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { SiloHubPage } from "@/components/article/SiloHubPage";

export const metadata = buildMetadata({
  title: SILOS.guides.title,
  description: SILOS.guides.description,
  path: SILOS.guides.path,
});

export default function GuidesIndexPage() {
  return <SiloHubPage silo="guides" />;
}

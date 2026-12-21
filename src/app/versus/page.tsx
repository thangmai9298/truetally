import { SILOS } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { SiloHubPage } from "@/components/article/SiloHubPage";

export const metadata = buildMetadata({
  title: SILOS.versus.title,
  description: SILOS.versus.description,
  path: SILOS.versus.path,
});

export default function VersusIndexPage() {
  return <SiloHubPage silo="versus" />;
}

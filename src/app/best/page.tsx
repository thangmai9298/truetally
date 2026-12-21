import { SILOS } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { SiloHubPage } from "@/components/article/SiloHubPage";

export const metadata = buildMetadata({
  title: SILOS.best.title,
  description: SILOS.best.description,
  path: SILOS.best.path,
});

export default function BestIndexPage() {
  return <SiloHubPage silo="best" />;
}

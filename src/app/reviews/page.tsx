import { SILOS } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { SiloHubPage } from "@/components/article/SiloHubPage";

export const metadata = buildMetadata({
  title: SILOS.reviews.title,
  description: SILOS.reviews.description,
  path: SILOS.reviews.path,
});

export default function ReviewsIndexPage() {
  return <SiloHubPage silo="reviews" />;
}

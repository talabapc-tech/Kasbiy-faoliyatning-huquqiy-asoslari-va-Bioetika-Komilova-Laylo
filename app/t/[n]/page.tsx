import TopicClient from "./TopicClient";
import { MAX_TOPICS } from "@/lib/project";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MAX_TOPICS }, (_, i) => ({ n: String(i + 1) }));
}

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  return <TopicClient n={Number(n)} />;
}

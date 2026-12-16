import { products } from "@/lib/data";
import Detail from "./Detail";

export const generateStaticParams = () => products.map((p) => ({ id: p.id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Detail id={id} />;
}

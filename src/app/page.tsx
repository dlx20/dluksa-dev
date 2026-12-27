import HexHero from "@/components/hero/HexHero";
import PageSection from "@/components/PageSection";

export default function Home() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <HexHero />
      <PageSection title="First section"><p className="min-h-96">Scroll slowly and watch the header.</p></PageSection>
      <PageSection alt title="Second section"><p className="min-h-screen">It takes the color of each section.</p></PageSection>
    </main>
  );
}
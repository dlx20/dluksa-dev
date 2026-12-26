import Logo from "@/components/Logo";
import PageSection from "@/components/PageSection";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function Home() {
  return (
    <main className="wrap grid gap-8 py-10 md:grid-cols-2">


      <PageSection title="hero">
        <ThemeSwitcher />
      </PageSection>
    </main>
  );
}

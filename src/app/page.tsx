import PageSection from "@/components/PageSection";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function Home() {
  return (
    <main>
      <PageSection title="Hello hexagons" text="Every color here is a token.">
        <div className="tiles md:grid-cols-2">
          <div className="tile flex flex-wrap items-center gap-4 p-6">
            <button className="btn-solid">A button</button>
            <button className="btn-outline">Another one</button>
            <span className="status-dot" />
          </div>
          <div className="tile p-6">
            <ThemeSwitcher />
          </div>
        </div>
      </PageSection>
    </main>
  );
}
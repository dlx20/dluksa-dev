import Logo from "@/components/Logo";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function Home() {
  return (
    <main className="wrap grid gap-8 py-10 md:grid-cols-2">
      <div className="tile p-6">
        <h1 className="text-6xl">Hello pixels</h1>
        <p className="mt-3 text-fg-muted">Every color here is a token.</p>
        <button className="btn-solid mt-6">A button</button>
      </div>
      <ThemeSwitcher />
      <ThemeSwitcher />
      <ThemeSwitcher />
      <Logo />
    </main>
  );
}
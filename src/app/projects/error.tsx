"use client";

export default function ProjectsError({
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-20 text-center">
      <h1 className="text-3xl leading-tight sm:text-4xl">
        GitHub isn&apos;t responding
      </h1>
      <p className="text-fg-muted">
        The project list comes live from its API. Try again after few minutes.
      </p>
      <button type="button" onClick={() => retry()} className="btn-solid">
        Try again
      </button>
    </main>
  );
}

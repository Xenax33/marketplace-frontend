export function PagePlaceholder({ title }: { title: string }) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">This page isn&apos;t built yet.</p>
    </section>
  );
}

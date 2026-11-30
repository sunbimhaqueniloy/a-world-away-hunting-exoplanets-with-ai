export function Placeholder({ title, note }: { title: string; note: string }) {
  return (
    <>
      <h1>{title}</h1>
      <section className="panel"><p>{note}</p><p><small>Not built yet.</small></p></section>
    </>
  );
}

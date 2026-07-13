import PathfindingGrid from "@/components/PathfindingGrid";

export default function PathfindingPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Grafos: BFS, Dijkstra y A*</h1>
      <p className="mt-3 max-w-2xl text-slate-400">
        Los tres exploran el mismo grafo. Lo que cambia es{" "}
        <strong className="text-slate-200">el orden</strong> en que lo hacen — y ese orden
        es todo el algoritmo.
      </p>

      <section className="mt-8">
        <PathfindingGrid />
      </section>
    </main>
  );
}

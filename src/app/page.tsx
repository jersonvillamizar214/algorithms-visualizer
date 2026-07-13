import SortVisualizer from "@/components/SortVisualizer";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header>
        <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          Proyecto de portafolio · Fundamentos de CS
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
          Algoritmos y estructuras, <span className="text-amber-400">medidos</span>
        </h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Implementaciones propias, probadas con 54 tests. La complejidad no se cita: se
          cuenta operación por operación mientras el algoritmo corre.
        </p>
      </header>

      <section className="mt-10">
        <SortVisualizer />
      </section>

      <section className="mt-10 rounded-2xl border border-white/10 bg-slate-900/50 p-6">
        <h2 className="font-semibold">Una sola implementación, dos usos</h2>
        <p className="mt-2 text-sm text-slate-400">
          Cada algoritmo es un{" "}
          <code className="font-mono text-amber-400">generator</code> que emite sus
          operaciones (<em>comparar</em>, <em>intercambiar</em>, <em>escribir</em>) en vez
          de devolver el arreglo ya ordenado. Esa decisión permite que el visualizador
          anime paso a paso y que el banco de pruebas cuente operaciones —{" "}
          <strong className="text-slate-200">
            usando exactamente el mismo código
          </strong>
          . El algoritmo que ves es, literalmente, el que se mide.
        </p>
      </section>
    </main>
  );
}

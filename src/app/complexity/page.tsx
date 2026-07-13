import ComplexityChart from "@/components/ComplexityChart";

export default function ComplexityPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Big O, medido</h1>
      <p className="mt-3 max-w-2xl text-slate-400">
        Cada punto de este gráfico es una ejecución real: se corre el algoritmo y se
        cuentan sus operaciones. Las líneas punteadas son las curvas teóricas{" "}
        <code className="font-mono text-slate-300">n²</code> y{" "}
        <code className="font-mono text-slate-300">n log n</code>, escaladas para comparar
        la <em>forma</em> — que es lo único que Big O describe.
      </p>

      <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
        <ComplexityChart />
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-6">
          <h2 className="font-semibold">Lo que salta a la vista</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
            <li>
              Bubble, insertion y selection se despegan hacia arriba: al multiplicar n por
              4, sus operaciones se multiplican por ~16. Eso es{" "}
              <code className="font-mono text-amber-400">n²</code>.
            </li>
            <li>
              Merge y quick apenas se levantan del eje: el mismo salto de n las multiplica
              por ~5. Eso es <code className="font-mono text-amber-400">n log n</code>.
            </li>
            <li>
              Cambia la entrada a <strong className="text-slate-200">Ya ordenada</strong>:
              bubble e insertion se desploman a{" "}
              <code className="font-mono text-amber-400">O(n)</code>, pero selection no se
              mueve — no tiene salida anticipada.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-6">
          <h2 className="font-semibold">Por qué importa en una entrevista</h2>
          <p className="mt-3 text-sm text-slate-400">
            Decir “bubble sort es O(n²)” es repetir un dato. Poder mostrar que al
            cuadruplicar la entrada las operaciones se multiplican por 16, y que ese factor
            no depende del lenguaje ni de la máquina, es{" "}
            <strong className="text-slate-200">entender</strong> qué mide Big O: la forma
            en que crece el trabajo, no cuánto tarda.
          </p>
          <p className="mt-3 text-sm text-slate-400">
            Los tests del repositorio verifican justamente eso — si una implementación
            dejara de cumplir su clase de complejidad, el pipeline fallaría.
          </p>
        </div>
      </section>
    </main>
  );
}

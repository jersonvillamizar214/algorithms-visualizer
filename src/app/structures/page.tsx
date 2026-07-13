const STRUCTURES = [
  {
    name: "Stack (LIFO)",
    ops: [
      ["push", "O(1)"],
      ["pop", "O(1)"],
      ["peek", "O(1)"],
    ],
    use: "Deshacer, historial del navegador, evaluación de expresiones, la pila de llamadas.",
    gotcha: "No hay acceso al medio: si necesitas mirar dentro, esta no es la estructura.",
  },
  {
    name: "Queue (FIFO)",
    ops: [
      ["enqueue", "O(1)"],
      ["dequeue", "O(1)"],
    ],
    use: "BFS, colas de tareas, buffers, cualquier cosa que se atienda por orden de llegada.",
    gotcha:
      "Implementarla con Array.shift() la arruina: shift() reindexa todo el arreglo — O(n) por dequeue, y tu BFS pasa a ser O(n²). Aquí se usa un puntero de cabeza.",
  },
  {
    name: "Linked List",
    ops: [
      ["prepend", "O(1)"],
      ["append", "O(n)"],
      ["buscar", "O(n)"],
      ["invertir", "O(n)"],
    ],
    use: "Cuando insertas y borras mucho en los extremos y nunca accedes por índice.",
    gotcha:
      "Sin acceso aleatorio y con mala localidad de caché: en la práctica, un array suele ganarle aunque la teoría diga lo contrario.",
  },
  {
    name: "Binary Search Tree",
    ops: [
      ["insertar", "O(log n)*"],
      ["buscar", "O(log n)*"],
      ["recorrido in-order", "O(n)"],
    ],
    use: "Mantener datos ordenados con inserciones frecuentes; el recorrido in-order los devuelve ordenados.",
    gotcha:
      "*Solo si está balanceado. Inserta 1,2,3,4,5 en orden y el árbol degenera en una lista: altura n y búsqueda O(n). Por eso existen AVL y red-black.",
  },
  {
    name: "Min-Heap",
    ops: [
      ["push", "O(log n)"],
      ["pop mínimo", "O(log n)"],
      ["ver mínimo", "O(1)"],
    ],
    use: "Colas de prioridad: Dijkstra, A*, planificadores, top-K.",
    gotcha:
      "Está ordenado solo parcialmente: el mínimo está en la raíz, pero recorrerlo NO te da los elementos ordenados.",
  },
  {
    name: "Hash Map",
    ops: [
      ["set", "O(1)†"],
      ["get", "O(1)†"],
      ["delete", "O(1)†"],
    ],
    use: "Búsqueda por clave, índices, memoización, conteos.",
    gotcha:
      "†En promedio. Si el factor de carga sube o el hash agrupa las claves en un bucket, las cadenas crecen y degrada a O(n). Por eso esta implementación redimensiona al pasar de 0.75.",
  },
];

export default function StructuresPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Estructuras de datos</h1>
      <p className="mt-3 max-w-2xl text-slate-400">
        Seis estructuras implementadas desde cero en{" "}
        <code className="font-mono text-slate-300">src/lib/structures.ts</code>, cada una
        con sus tests. Lo interesante no es la complejidad que prometen, sino{" "}
        <strong className="text-slate-200">cuándo dejan de cumplirla</strong>.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {STRUCTURES.map((s) => (
          <section
            key={s.name}
            className="rounded-2xl border border-white/10 bg-slate-900 p-6"
          >
            <h2 className="font-semibold text-white">{s.name}</h2>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              {s.ops.map(([op, complexity]) => (
                <span key={op} className="flex items-baseline gap-1.5 text-xs">
                  <span className="text-slate-500">{op}</span>
                  <code className="font-mono text-amber-400">{complexity}</code>
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-400">{s.use}</p>

            <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-200/80">
              <strong className="text-rose-300">La trampa: </strong>
              {s.gotcha}
            </p>
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/50 p-6">
        <h2 className="font-semibold">Probado, no prometido</h2>
        <p className="mt-2 text-sm text-slate-400">
          Los tests no solo comprueban que las estructuras funcionan: comprueban las
          trampas. Que el BST se degrada a altura n con entrada ordenada, que el hash map
          mantiene las cadenas cortas al redimensionar, y que la cola aguanta 10.000
          operaciones intercaladas sin degradarse.
        </p>
      </section>
    </main>
  );
}

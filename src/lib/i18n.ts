export type Lang = "en" | "es";

export interface StructureT {
  name: string;
  ops: [string, string][];
  use: string;
  gotcha: string;
}

export interface Dict {
  nav: { sorting: string; bigO: string; graphs: string; structures: string };
  // Home
  badge: string;
  h1pre: string;
  h1accent: string;
  lead: string;
  oneImplTitle: string;
  oneImplBody: string;
  // SortVisualizer
  algorithm: string;
  input: string;
  random: string;
  sortedIn: string;
  reversed: string;
  size: string;
  speed: string;
  slow: string;
  normal: string;
  fast: string;
  sort: string;
  pause: string;
  reset: string;
  comparisons: string;
  writes: string;
  total: string;
  comparing: string;
  sortedLegend: string;
  pending: string;
  best: string;
  average: string;
  worst: string;
  memory: string;
  stable: string;
  yes: string;
  no: string;
  algoNotes: Record<string, string>;
  // ComplexityChart + page
  opsCounted: string;
  bigOTitle: string;
  bigOLead: string;
  standsOutTitle: string;
  standsOut: string[];
  interviewTitle: string;
  interview: string[];
  // Pathfinding
  graphsTitle: string;
  graphsLead: string;
  searching: string;
  findRoute: string;
  legStart: string;
  legGoal: string;
  legWall: string;
  legExpensive: string;
  legExplored: string;
  legPath: string;
  wall: string;
  cost: string;
  thAlgorithm: string;
  thComplexity: string;
  thCells: string;
  thPathLen: string;
  thCost: string;
  pathNotes: Record<string, string>;
  pathExplain: string;
  // Structures page
  structuresTitle: string;
  structuresLead: string;
  theTrap: string;
  testedTitle: string;
  testedBody: string;
  structures: StructureT[];
  locale: string;
}

export const T: Record<Lang, Dict> = {
  en: {
    nav: { sorting: "Sorting", bigO: "Big O", graphs: "Graphs", structures: "Structures" },
    badge: "Portfolio project · CS fundamentals",
    h1pre: "Algorithms and data structures, ",
    h1accent: "measured",
    lead: "Own implementations, backed by 54 tests. Complexity isn't quoted — it's counted operation by operation while the algorithm runs.",
    oneImplTitle: "One implementation, two uses",
    oneImplBody:
      "Each algorithm is a generator that yields its operations (compare, swap, write) instead of returning the sorted array. That decision lets the visualizer animate step by step and the benchmark count operations — using exactly the same code. The algorithm you watch is literally the one being measured.",
    algorithm: "Algorithm",
    input: "Input",
    random: "Random",
    sortedIn: "Already sorted",
    reversed: "Reversed",
    size: "Size",
    speed: "Speed",
    slow: "Slow",
    normal: "Normal",
    fast: "Fast",
    sort: "Sort",
    pause: "Pause",
    reset: "Reset",
    comparisons: "Comparisons",
    writes: "Writes",
    total: "Total",
    comparing: "comparing",
    sortedLegend: "sorted",
    pending: "pending",
    best: "Best",
    average: "Average",
    worst: "Worst",
    memory: "Memory",
    stable: "Stable",
    yes: "yes",
    no: "no",
    algoNotes: {
      bubble: "Exits early if the array is already sorted — that's why its best case is linear.",
      insertion: "Great on nearly-sorted arrays; it's what hybrids use internally for small runs.",
      selection: "Always makes the same comparisons, sorted or not. In exchange, it does at most n swaps.",
      merge: "Guarantees n log n even in the worst case, but needs extra memory.",
      quick: "The fastest in practice, but a bad pivot degrades it to O(n²).",
    },
    opsCounted: "Real operations counted · n from 50 to 1,000",
    bigOTitle: "Big O, measured",
    bigOLead:
      "Every point on this chart is a real run: the algorithm executes and its operations are counted. The dashed lines are the theoretical n² and n log n curves, scaled to compare the shape — which is all Big O describes.",
    standsOutTitle: "What stands out",
    standsOut: [
      "Bubble, insertion and selection climb sharply: multiply n by 4 and their operations multiply by ~16. That's n².",
      "Merge and quick barely lift off the axis: the same jump in n multiplies them by ~5. That's n log n.",
      "Switch the input to Already sorted: bubble and insertion collapse to O(n), but selection doesn't move — it has no early exit.",
    ],
    interviewTitle: "Why it matters in an interview",
    interview: [
      "Saying “bubble sort is O(n²)” repeats a fact. Being able to show that quadrupling the input multiplies operations by 16, and that this factor is independent of language or machine, is understanding what Big O measures: how the work grows, not how long it takes.",
      "The repo's tests verify exactly that — if an implementation stopped meeting its complexity class, the pipeline would fail.",
    ],
    graphsTitle: "Graphs: BFS, Dijkstra and A*",
    graphsLead:
      "All three explore the same graph. What changes is the order in which they do it — and that order is the whole algorithm.",
    searching: "Searching…",
    findRoute: "Find route",
    legStart: "start",
    legGoal: "goal",
    legWall: "wall",
    legExpensive: "expensive terrain (cost 6)",
    legExplored: "explored",
    legPath: "path",
    wall: "wall",
    cost: "cost",
    thAlgorithm: "Algorithm",
    thComplexity: "Complexity",
    thCells: "Cells explored",
    thPathLen: "Path length",
    thCost: "Total cost",
    pathNotes: {
      bfs: "Explores in rings. Finds the route with the fewest cells, but ignores terrain cost.",
      dijkstra: "Always expands the cheapest so far. Optimal route, but explores in every direction.",
      astar: "Dijkstra with a hint: it steers toward the goal. Same optimal route, far fewer cells visited.",
    },
    pathExplain:
      "Look at the table: BFS finds the shortest route in number of cells, but crosses the expensive terrain and ends up paying more. Dijkstra and A* reach the same minimum cost — but A* does it exploring far fewer cells, because the heuristic pushes it toward the goal.",
    structuresTitle: "Data structures",
    structuresLead:
      "Six structures implemented from scratch in src/lib/structures.ts, each with its tests. The interesting part isn't the complexity they promise, but when they stop meeting it.",
    theTrap: "The trap: ",
    testedTitle: "Tested, not promised",
    testedBody:
      "The tests don't just check that the structures work: they check the traps. That the BST degrades to height n on sorted input, that the hash map keeps chains short by resizing, and that the queue survives 10,000 interleaved operations without degrading.",
    structures: [
      { name: "Stack (LIFO)", ops: [["push", "O(1)"], ["pop", "O(1)"], ["peek", "O(1)"]],
        use: "Undo, browser history, expression evaluation, the call stack.",
        gotcha: "No access to the middle: if you need to look inside, this isn't the structure." },
      { name: "Queue (FIFO)", ops: [["enqueue", "O(1)"], ["dequeue", "O(1)"]],
        use: "BFS, task queues, buffers, anything served in arrival order.",
        gotcha: "Implementing it with Array.shift() ruins it: shift() re-indexes the whole array — O(n) per dequeue, and your BFS becomes O(n²). This uses a head pointer." },
      { name: "Linked List", ops: [["prepend", "O(1)"], ["append", "O(n)"], ["search", "O(n)"], ["reverse", "O(n)"]],
        use: "When you insert and delete a lot at the ends and never access by index.",
        gotcha: "No random access and poor cache locality: in practice an array often beats it, whatever the theory says." },
      { name: "Binary Search Tree", ops: [["insert", "O(log n)*"], ["search", "O(log n)*"], ["in-order traversal", "O(n)"]],
        use: "Keeping data sorted with frequent inserts; the in-order traversal returns it sorted.",
        gotcha: "*Only if balanced. Insert 1,2,3,4,5 in order and the tree degenerates into a list: height n and O(n) search. That's why AVL and red-black exist." },
      { name: "Min-Heap", ops: [["push", "O(log n)"], ["pop min", "O(log n)"], ["peek min", "O(1)"]],
        use: "Priority queues: Dijkstra, A*, schedulers, top-K.",
        gotcha: "Only partially ordered: the minimum is at the root, but iterating it does NOT give you the elements sorted." },
      { name: "Hash Map", ops: [["set", "O(1)†"], ["get", "O(1)†"], ["delete", "O(1)†"]],
        use: "Key lookup, indexes, memoization, counts.",
        gotcha: "†On average. If the load factor rises or the hash clusters keys into one bucket, chains grow and it degrades to O(n). That's why this implementation resizes past 0.75." },
    ],
    locale: "en-US",
  },
  es: {
    nav: { sorting: "Ordenamiento", bigO: "Big O", graphs: "Grafos", structures: "Estructuras" },
    badge: "Proyecto de portafolio · Fundamentos de CS",
    h1pre: "Algoritmos y estructuras, ",
    h1accent: "medidos",
    lead: "Implementaciones propias, probadas con 54 tests. La complejidad no se cita: se cuenta operación por operación mientras el algoritmo corre.",
    oneImplTitle: "Una sola implementación, dos usos",
    oneImplBody:
      "Cada algoritmo es un generator que emite sus operaciones (comparar, intercambiar, escribir) en vez de devolver el arreglo ya ordenado. Esa decisión permite que el visualizador anime paso a paso y que el banco de pruebas cuente operaciones — usando exactamente el mismo código. El algoritmo que ves es, literalmente, el que se mide.",
    algorithm: "Algoritmo",
    input: "Entrada",
    random: "Aleatoria",
    sortedIn: "Ya ordenada",
    reversed: "Invertida",
    size: "Tamaño",
    speed: "Velocidad",
    slow: "Lento",
    normal: "Normal",
    fast: "Rápido",
    sort: "Ordenar",
    pause: "Pausar",
    reset: "Reiniciar",
    comparisons: "Comparaciones",
    writes: "Escrituras",
    total: "Total",
    comparing: "comparando",
    sortedLegend: "ordenado",
    pending: "pendiente",
    best: "Mejor",
    average: "Promedio",
    worst: "Peor",
    memory: "Memoria",
    stable: "Estable",
    yes: "sí",
    no: "no",
    algoNotes: {
      bubble: "Sale antes si el arreglo ya está ordenado: por eso su mejor caso es lineal.",
      insertion: "Excelente en arreglos casi ordenados; es el que usan por dentro los híbridos para tramos pequeños.",
      selection: "Siempre hace las mismas comparaciones, ordenado o no. A cambio, hace como mucho n intercambios.",
      merge: "Garantiza n log n incluso en el peor caso, pero necesita memoria extra.",
      quick: "El más rápido en la práctica, pero con un pivote malo degenera a O(n²).",
    },
    opsCounted: "Operaciones reales contadas · n de 50 a 1.000",
    bigOTitle: "Big O, medido",
    bigOLead:
      "Cada punto de este gráfico es una ejecución real: se corre el algoritmo y se cuentan sus operaciones. Las líneas punteadas son las curvas teóricas n² y n log n, escaladas para comparar la forma — que es lo único que Big O describe.",
    standsOutTitle: "Lo que salta a la vista",
    standsOut: [
      "Bubble, insertion y selection se despegan hacia arriba: al multiplicar n por 4, sus operaciones se multiplican por ~16. Eso es n².",
      "Merge y quick apenas se levantan del eje: el mismo salto de n las multiplica por ~5. Eso es n log n.",
      "Cambia la entrada a Ya ordenada: bubble e insertion se desploman a O(n), pero selection no se mueve — no tiene salida anticipada.",
    ],
    interviewTitle: "Por qué importa en una entrevista",
    interview: [
      "Decir “bubble sort es O(n²)” es repetir un dato. Poder mostrar que al cuadruplicar la entrada las operaciones se multiplican por 16, y que ese factor no depende del lenguaje ni de la máquina, es entender qué mide Big O: la forma en que crece el trabajo, no cuánto tarda.",
      "Los tests del repositorio verifican justamente eso — si una implementación dejara de cumplir su clase de complejidad, el pipeline fallaría.",
    ],
    graphsTitle: "Grafos: BFS, Dijkstra y A*",
    graphsLead:
      "Los tres exploran el mismo grafo. Lo que cambia es el orden en que lo hacen — y ese orden es todo el algoritmo.",
    searching: "Buscando…",
    findRoute: "Buscar ruta",
    legStart: "inicio",
    legGoal: "meta",
    legWall: "muro",
    legExpensive: "terreno caro (costo 6)",
    legExplored: "explorado",
    legPath: "ruta",
    wall: "muro",
    cost: "costo",
    thAlgorithm: "Algoritmo",
    thComplexity: "Complejidad",
    thCells: "Celdas exploradas",
    thPathLen: "Longitud ruta",
    thCost: "Costo total",
    pathNotes: {
      bfs: "Explora en anillos. Encuentra la ruta con menos celdas, pero ignora el costo del terreno.",
      dijkstra: "Siempre expande lo más barato hasta ahora. Ruta óptima, pero explora en todas las direcciones.",
      astar: "Dijkstra con una pista: se guía hacia la meta. Misma ruta óptima, muchas menos celdas visitadas.",
    },
    pathExplain:
      "Fíjate en la tabla: BFS encuentra la ruta más corta en número de celdas, pero la atraviesa por el terreno caro y acaba pagando más. Dijkstra y A* llegan al mismo costo mínimo — pero A* lo consigue explorando bastantes menos celdas, porque la heurística lo empuja hacia la meta.",
    structuresTitle: "Estructuras de datos",
    structuresLead:
      "Seis estructuras implementadas desde cero en src/lib/structures.ts, cada una con sus tests. Lo interesante no es la complejidad que prometen, sino cuándo dejan de cumplirla.",
    theTrap: "La trampa: ",
    testedTitle: "Probado, no prometido",
    testedBody:
      "Los tests no solo comprueban que las estructuras funcionan: comprueban las trampas. Que el BST se degrada a altura n con entrada ordenada, que el hash map mantiene las cadenas cortas al redimensionar, y que la cola aguanta 10.000 operaciones intercaladas sin degradarse.",
    structures: [
      { name: "Stack (LIFO)", ops: [["push", "O(1)"], ["pop", "O(1)"], ["peek", "O(1)"]],
        use: "Deshacer, historial del navegador, evaluación de expresiones, la pila de llamadas.",
        gotcha: "No hay acceso al medio: si necesitas mirar dentro, esta no es la estructura." },
      { name: "Queue (FIFO)", ops: [["enqueue", "O(1)"], ["dequeue", "O(1)"]],
        use: "BFS, colas de tareas, buffers, cualquier cosa que se atienda por orden de llegada.",
        gotcha: "Implementarla con Array.shift() la arruina: shift() reindexa todo el arreglo — O(n) por dequeue, y tu BFS pasa a ser O(n²). Aquí se usa un puntero de cabeza." },
      { name: "Linked List", ops: [["prepend", "O(1)"], ["append", "O(n)"], ["buscar", "O(n)"], ["invertir", "O(n)"]],
        use: "Cuando insertas y borras mucho en los extremos y nunca accedes por índice.",
        gotcha: "Sin acceso aleatorio y con mala localidad de caché: en la práctica, un array suele ganarle aunque la teoría diga lo contrario." },
      { name: "Binary Search Tree", ops: [["insertar", "O(log n)*"], ["buscar", "O(log n)*"], ["recorrido in-order", "O(n)"]],
        use: "Mantener datos ordenados con inserciones frecuentes; el recorrido in-order los devuelve ordenados.",
        gotcha: "*Solo si está balanceado. Inserta 1,2,3,4,5 en orden y el árbol degenera en una lista: altura n y búsqueda O(n). Por eso existen AVL y red-black." },
      { name: "Min-Heap", ops: [["push", "O(log n)"], ["pop mínimo", "O(log n)"], ["ver mínimo", "O(1)"]],
        use: "Colas de prioridad: Dijkstra, A*, planificadores, top-K.",
        gotcha: "Está ordenado solo parcialmente: el mínimo está en la raíz, pero recorrerlo NO te da los elementos ordenados." },
      { name: "Hash Map", ops: [["set", "O(1)†"], ["get", "O(1)†"], ["delete", "O(1)†"]],
        use: "Búsqueda por clave, índices, memoización, conteos.",
        gotcha: "†En promedio. Si el factor de carga sube o el hash agrupa las claves en un bucket, las cadenas crecen y degrada a O(n). Por eso esta implementación redimensiona al pasar de 0.75." },
    ],
    locale: "es-CO",
  },
};

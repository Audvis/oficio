/* Módulos 01–03 · Fundamentos */

addModule({
  id: 'fundamentos',
  n: '01',
  cat: 'Fundamentos',
  title: 'Fundamentos de programación',
  tagline: 'Pensar como programador: descomponer problemas, modelar datos y expresar soluciones correctas y legibles.',
  level: 'Base',
  time: '4–6 semanas',
  intro: 'Programar no es memorizar sintaxis: es <strong>resolver problemas de forma precisa</strong>. Los lenguajes cambian cada década; la capacidad de descomponer un problema, elegir la representación adecuada para los datos y razonar sobre lo que hace tu código no caduca nunca. Y hoy es lo que te permite juzgar si el código que genera una IA es correcto.',
  sections: [
    {
      id: 'pensar',
      title: 'Pensar como programador',
      html: `
        <p>El pensamiento computacional se apoya en cuatro habilidades que usarás a diario, con o sin IA:</p>
        ${cards([
          ['01', 'Descomposición', 'Partir un problema grande en subproblemas pequeños que puedas resolver y probar por separado.'],
          ['02', 'Abstracción', 'Ignorar los detalles irrelevantes y quedarte con la esencia: qué entra, qué sale y qué reglas lo gobiernan.'],
          ['03', 'Patrones', 'Reconocer que un problema nuevo se parece a uno ya resuelto: «esto es un recorrido de grafo», «esto es agrupar por clave».'],
          ['04', 'Algoritmos', 'Expresar la solución como una secuencia de pasos precisos, sin ambigüedad, que una máquina pueda ejecutar.'],
        ])}
        <h3>Un método para cualquier problema</h3>
        <ol>
          <li><strong>Entiende el problema.</strong> Reescríbelo con tus palabras. ¿Cuáles son las entradas, las salidas y las restricciones?</li>
          <li><strong>Trabaja ejemplos a mano.</strong> Incluye casos límite: lista vacía, un solo elemento, valores negativos, duplicados, entradas enormes.</li>
          <li><strong>Diseña antes de teclear.</strong> Pseudocódigo o un diagrama. Si no puedes explicarlo en voz alta, no está listo.</li>
          <li><strong>Implementa en pasos pequeños</strong> y ejecuta a menudo. Cada paso debe dejar el programa funcionando.</li>
          <li><strong>Verifica y mejora.</strong> Prueba los ejemplos, luego simplifica y renombra hasta que el código se explique solo.</li>
        </ol>
        ${callout('tip', 'El paso que todos se saltan', 'El 2. Escribir ejemplos concretos antes de programar descubre la mitad de los malentendidos. Además, esos ejemplos se convierten directamente en tus tests.')}
      `,
    },
    {
      id: 'tipos',
      title: 'Valores, tipos y variables',
      html: `
        <p>Un <strong>tipo</strong> define qué valores son posibles y qué operaciones tienen sentido sobre ellos. Elegir bien los tipos es la forma más barata de evitar errores: un estado imposible de representar es un bug imposible de cometer.</p>
        ${table(['Eje', 'Opción A', 'Opción B'], [
          ['¿Cuándo se comprueban los tipos?', '<strong>Estático</strong> (compilación): TypeScript, Java, Go, Rust', '<strong>Dinámico</strong> (ejecución): Python, JavaScript, Ruby'],
          ['¿Se convierten solos?', '<strong>Fuerte</strong>: <code>"1" + 1</code> es un error (Python)', '<strong>Débil</strong>: <code>"1" + 1 === "11"</code> (JavaScript)'],
          ['¿Puede cambiar el valor?', '<strong>Mutable</strong>: listas, objetos, diccionarios', '<strong>Inmutable</strong>: números, strings, tuplas, records'],
        ])}
        <h3>Valor vs. referencia</h3>
        <p>Los primitivos se copian; los objetos se comparten por referencia. Este detalle provoca una enorme cantidad de bugs sutiles.</p>
        ${code('js', `
          const a = { saldo: 100 };
          const b = a;          // b apunta al MISMO objeto
          b.saldo = 0;
          console.log(a.saldo); // 0  ← sorpresa

          const c = { ...a };   // copia superficial: objeto nuevo
          c.saldo = 50;
          console.log(a.saldo); // 0  (a no cambia)
        `, 'referencias.js')}
        <h3>Modela el dominio con tipos</h3>
        <p>En lenguajes con tipos ricos, haz que los estados inválidos no se puedan construir:</p>
        ${code('ts', `
          // ✗ Permite combinaciones absurdas (cargando y con error a la vez)
          type Estado = { cargando: boolean; datos?: Usuario; error?: string };

          // ✓ Unión discriminada: cada estado es exclusivo
          type Estado =
            | { tipo: 'cargando' }
            | { tipo: 'ok'; datos: Usuario }
            | { tipo: 'error'; mensaje: string };
        `, 'estado.ts')}
      `,
    },
    {
      id: 'control',
      title: 'Control de flujo, funciones y ámbito',
      html: `
        <p>Toda lógica se construye con tres piezas: <strong>secuencia</strong>, <strong>decisión</strong> (if/switch/match) y <strong>repetición</strong> (bucles o recursión). Las funciones te permiten nombrar y reutilizar esas piezas.</p>
        <h3>Funciones puras y efectos secundarios</h3>
        <p>Una función <strong>pura</strong> devuelve siempre lo mismo para la misma entrada y no modifica nada fuera de sí. Es trivial de probar y razonar. Los efectos (leer la BD, escribir un archivo, la hora actual) son necesarios, pero conviene empujarlos a los bordes del programa.</p>
        ${code('py', `
          # Impura: depende del reloj y escribe en consola
          def saludo():
              hora = datetime.now().hour
              print("Buenos días" if hora < 12 else "Buenas tardes")

          # Pura: recibe lo que necesita, devuelve un valor
          def saludo(hora: int) -> str:
              return "Buenos días" if hora < 12 else "Buenas tardes"
        `, 'pureza.py')}
        <h3>Retornos tempranos en vez de anidamiento</h3>
        ${code('js', `
          function precioFinal(pedido) {
            if (!pedido) throw new Error('pedido requerido');
            if (pedido.items.length === 0) return 0;
            if (!pedido.cupon) return pedido.subtotal;
            return pedido.subtotal * (1 - pedido.cupon.descuento);
          }
        `, '✓ guard clauses')}
        <h3>Ámbito y closures</h3>
        <p>Un <strong>closure</strong> es una función que recuerda las variables del ámbito donde se creó. Es la base de callbacks, decoradores, middlewares y muchos patrones funcionales.</p>
        ${code('js', `
          function crearContador() {
            let n = 0;                 // privado: nadie más puede tocarlo
            return () => ++n;
          }
          const siguiente = crearContador();
          siguiente(); // 1
          siguiente(); // 2
        `, 'closure.js')}
      `,
    },
    {
      id: 'recursion',
      title: 'Recursión',
      html: `
        <p>Una función recursiva se llama a sí misma sobre un problema más pequeño. Necesita dos cosas: un <strong>caso base</strong> que termine y un <strong>paso recursivo</strong> que avance hacia él. Es la forma natural de recorrer estructuras recursivas: árboles, carpetas, JSON anidado, ASTs.</p>
        ${code('py', `
          def tamano_total(nodo) -> int:
              """Suma el tamaño de un árbol de carpetas."""
              if nodo.es_archivo:            # caso base
                  return nodo.tamano
              return sum(tamano_total(h) for h in nodo.hijos)  # paso recursivo
        `, 'recursion.py')}
        ${callout('warn', 'La pila no es infinita', 'Cada llamada ocupa un marco en la pila. Con entradas profundas (listas de 100 000 elementos) obtendrás un <em>stack overflow</em>. En esos casos convierte la recursión en un bucle con una pila explícita.')}
      `,
    },
    {
      id: 'paradigmas',
      title: 'Paradigmas de programación',
      html: `
        <p>Un paradigma es una forma de organizar el pensamiento. Los lenguajes modernos son multiparadigma: el buen desarrollador elige la herramienta según el problema.</p>
        ${cards([
          ['Imperativo', 'Cómo hacerlo, paso a paso', 'Instrucciones que mutan estado. Directo y eficiente; difícil de seguir cuando el estado crece.'],
          ['Orientado a objetos', 'Datos + comportamiento', 'Encapsula estado tras una interfaz. Útil para modelar entidades con reglas y ciclos de vida.'],
          ['Funcional', 'Transformar datos', 'Funciones puras, inmutabilidad y composición. Excelente para pipelines de datos y concurrencia.'],
          ['Declarativo', 'Qué quieres, no cómo', 'SQL, HTML, CSS, configuración. Describes el resultado y el motor decide el cómo.'],
        ])}
        ${code('js', `
          // Imperativo
          let total = 0;
          for (const p of pedidos) {
            if (p.estado === 'pagado') total += p.importe;
          }

          // Funcional / declarativo
          const total = pedidos
            .filter(p => p.estado === 'pagado')
            .reduce((suma, p) => suma + p.importe, 0);
        `, 'dos estilos, mismo resultado')}
      `,
    },
    {
      id: 'errores',
      title: 'Manejo de errores',
      html: `
        <p>El camino feliz es la parte fácil. La calidad de un programa se nota en cómo se comporta cuando algo falla.</p>
        <ul>
          <li><strong>Falla rápido y ruidosamente.</strong> Un error detectado pronto es barato; uno que corrompe datos en silencio es carísimo.</li>
          <li><strong>Valida en los bordes</strong> (entrada de usuario, APIs, archivos) y confía en los datos dentro de tu núcleo ya validado.</li>
          <li><strong>Distingue errores esperados de bugs.</strong> «Usuario no encontrado» es un resultado normal; un <code>null</code> inesperado es un bug.</li>
          <li><strong>Nunca tragues excepciones</strong> sin registrarlas o relanzarlas con contexto.</li>
        </ul>
        ${code('py', `
          try:
              procesar(pedido)
          except Exception:
              pass   # el error desaparece; nadie sabrá por qué falta el pedido
        `, '✗ tragar el error')}
        ${code('py', `
          try:
              procesar(pedido)
          except PagoRechazado as e:
              notificar_cliente(pedido, e.motivo)       # error esperado: se maneja
          except Exception as e:
              raise ErrorProcesamiento(f"pedido {pedido.id}") from e  # bug: se propaga con contexto
        `, '✓ manejar lo esperado, propagar lo inesperado')}
      `,
    },
    {
      id: 'depurar',
      title: 'Depurar con método',
      html: `
        <p>Depurar es aplicar el <strong>método científico</strong>: observa, formula una hipótesis, diseña un experimento que la confirme o descarte, repite. Cambiar cosas al azar hasta que «funcione» no es depurar.</p>
        <ol>
          <li><strong>Reproduce</strong> el fallo de forma fiable. Sin reproducción no hay arreglo verificable.</li>
          <li><strong>Lee el error completo</strong>, incluida la traza. La línea relevante suele ser la primera de <em>tu</em> código.</li>
          <li><strong>Reduce</strong> el caso al mínimo que sigue fallando.</li>
          <li><strong>Divide y vencerás:</strong> breakpoints, logs o <code>git bisect</code> para localizar dónde se rompe.</li>
          <li><strong>Arregla la causa, no el síntoma</strong>, y añade un test que habría detectado el bug.</li>
        </ol>
        ${callout('tip', 'Explícaselo a un pato', 'Explicar el código línea por línea en voz alta (a un compañero, a un pato de goma o a una IA) revela sorprendentemente a menudo la suposición equivocada.')}
      `,
    },
  ],
  ai: `
    <p>La IA puede escribir un bucle o una función recursiva en segundos. Lo que no puede es garantizarte que <strong>sea la solución correcta para tu problema</strong>. Sin fundamentos, no tienes forma de saberlo.</p>
    <ul>
      <li><strong>Úsala como tutor, no como muleta.</strong> Pídele que te explique un concepto con tres ejemplos distintos, o que te haga preguntas para comprobar si lo entendiste.</li>
      <li><strong>Escribe primero, compara después.</strong> Resuelve el ejercicio tú y luego pide a la IA su versión. La diferencia es donde está el aprendizaje.</li>
      <li><strong>Pide el porqué de cada error.</strong> En vez de «arréglalo», pregunta «¿qué suposición mía es incorrecta?».</li>
      <li><strong>Lee el código generado como si fuera de un junior:</strong> ¿maneja la lista vacía?, ¿el <code>null</code>?, ¿muta datos que no debería?</li>
    </ul>
  `,
  checklist: [
    'Descompongo un problema nuevo en subproblemas antes de escribir código',
    'Explico la diferencia entre paso por valor y por referencia con un ejemplo',
    'Distingo tipado estático/dinámico y fuerte/débil',
    'Escribo funciones puras y sé aislar los efectos secundarios',
    'Uso retornos tempranos para evitar anidamiento profundo',
    'Implemento una solución recursiva y sé convertirla en iterativa',
    'Explico qué es un closure y para qué sirve',
    'Manejo errores sin tragarlos y distingo errores esperados de bugs',
    'Depuro con método: reproduzco, reduzco, aíslo y añado un test',
  ],
  resources: [
    ['Libro', 'Structure and Interpretation of Computer Programs', 'Abelson & Sussman'],
    ['Libro', 'Think Like a Programmer', 'V. Anton Spraul'],
    ['Libro', 'How to Solve It', 'George Pólya'],
    ['Curso', 'CS50: Introduction to Computer Science', 'Harvard (gratuito)'],
    ['Práctica', 'Exercism', 'Ejercicios con mentoría en +60 lenguajes'],
    ['Libro', 'The Pragmatic Programmer (20th Anniversary)', 'Thomas & Hunt'],
  ],
});

addModule({
  id: 'computador',
  n: '02',
  cat: 'Fundamentos',
  title: 'Cómo funciona el computador',
  tagline: 'Memoria, procesos, concurrencia, sistema operativo y redes: lo que pasa debajo de tu código.',
  level: 'Base',
  time: '3–4 semanas',
  intro: 'Las abstracciones son maravillosas hasta que gotean. Cuando una consulta tarda 3 segundos, un servicio se queda sin memoria o dos peticiones corrompen el mismo registro, necesitas entender <strong>qué ocurre de verdad en la máquina y en la red</strong>. Este conocimiento distingue a quien sigue recetas de quien diagnostica problemas.',
  sections: [
    {
      id: 'latencias',
      title: 'La jerarquía de memoria y las latencias',
      html: `
        <p>La CPU es rapidísima; casi todo lo demás es lento en comparación. El rendimiento de un programa depende sobre todo de <strong>cuántas veces espera</strong> a la memoria, al disco o a la red.</p>
        ${table(['Operación', 'Latencia aprox.', 'Si 1 ns fuera 1 segundo…'], [
          ['Acceso a caché L1', '~1 ns', '1 segundo'],
          ['Acceso a memoria RAM', '~100 ns', '~1,5 minutos'],
          ['Lectura aleatoria en SSD', '~100 µs', '~1 día'],
          ['Ida y vuelta en el mismo datacenter', '~500 µs', '~6 días'],
          ['Lectura aleatoria en disco duro', '~10 ms', '~4 meses'],
          ['Ida y vuelta Europa ↔ América', '~150 ms', '~5 años'],
        ])}
        ${callout('info', 'La consecuencia práctica', 'Una consulta a la base de datos dentro de un bucle de 1 000 iteraciones no cuesta «un poco más»: cuesta 1 000 viajes de red. Minimizar viajes (batching, caché, joins) suele importar más que micro-optimizar el código.')}
      `,
    },
    {
      id: 'memoria',
      title: 'Stack, heap y gestión de memoria',
      html: `
        ${cards([
          ['Stack', 'Pila de llamadas', 'Variables locales y marcos de función. Rapidísima, de tamaño limitado, se libera sola al retornar.'],
          ['Heap', 'Montículo', 'Objetos de vida larga o tamaño dinámico. Flexible, más lenta y hay que liberarla (a mano o con GC).'],
        ])}
        <p>Los lenguajes resuelven la liberación del heap de tres formas: <strong>manual</strong> (C: <code>malloc/free</code>), <strong>recolector de basura</strong> (Java, Go, Python, JS) o <strong>propiedad y préstamo</strong> verificados en compilación (Rust).</p>
        <h3>Fugas de memoria con recolector de basura</h3>
        <p>El GC solo libera lo que ya no es alcanzable. Si algo mantiene una referencia, nunca se libera:</p>
        ${code('js', `
          const cache = new Map();
          app.get('/usuario/:id', async (req, res) => {
            const u = await db.usuario(req.params.id);
            cache.set(req.params.id, u);   // crece sin límite: fuga de memoria
            res.json(u);
          });
          // Solución: caché con tamaño máximo (LRU) y/o TTL
        `, '✗ fuga clásica')}
      `,
    },
    {
      id: 'concurrencia',
      title: 'Procesos, hilos y concurrencia',
      html: `
        <p>Un <strong>proceso</strong> es un programa en ejecución con su propia memoria aislada. Un <strong>hilo</strong> es un flujo de ejecución dentro de un proceso que comparte memoria con otros hilos. Compartir memoria es eficiente y peligroso.</p>
        <p><strong>Concurrencia</strong> es gestionar varias tareas que progresan a la vez (aunque sea alternándose); <strong>paralelismo</strong> es ejecutarlas literalmente al mismo tiempo en varios núcleos.</p>
        <h3>Condición de carrera</h3>
        ${code('py', `
          # Dos peticiones simultáneas leen saldo = 100
          saldo = cuenta.saldo          # A lee 100      B lee 100
          saldo = saldo - 30            # A calcula 70   B calcula 70
          cuenta.saldo = saldo          # A escribe 70   B escribe 70
          # Resultado: 70. Debería ser 40. Se perdió un retiro.
        `, '✗ lectura-modificación-escritura')}
        ${code('sql', `
          -- ✓ Operación atómica en la base de datos
          UPDATE cuentas SET saldo = saldo - 30
          WHERE id = 42 AND saldo >= 30;
        `, '✓ atomicidad')}
        <h3>Herramientas para coordinar</h3>
        <ul>
          <li><strong>Locks / mutex:</strong> solo uno entra a la sección crítica. Cuidado con los <em>deadlocks</em> (A espera a B y B espera a A).</li>
          <li><strong>Operaciones atómicas</strong> y transacciones.</li>
          <li><strong>Paso de mensajes:</strong> no compartir memoria, comunicar mediante colas o canales (Go, actores, Erlang).</li>
          <li><strong>Inmutabilidad:</strong> lo que no cambia no puede tener carreras.</li>
        </ul>
        <h3>Asincronía y el event loop</h3>
        <p>Node.js, Python asyncio y muchos frameworks usan un único hilo que alterna entre tareas mientras esperan E/S. Es muy eficiente para servidores web, pero <strong>un cálculo pesado bloquea a todos</strong>.</p>
        ${code('js', `
          // ✗ Secuencial: ~3 segundos si cada llamada tarda 1 s
          const u = await getUsuario(id);
          const p = await getPedidos(id);
          const r = await getRecomendaciones(id);

          // ✓ En paralelo: ~1 segundo (las llamadas son independientes)
          const [u, p, r] = await Promise.all([
            getUsuario(id), getPedidos(id), getRecomendaciones(id),
          ]);
        `, 'await en paralelo')}
      `,
    },
    {
      id: 'ejecucion',
      title: 'Compiladores, intérpretes y runtimes',
      html: `
        ${table(['Modelo', 'Cómo funciona', 'Ejemplos'], [
          ['Compilado a nativo', 'El código se traduce a instrucciones de máquina antes de ejecutarse', 'C, C++, Rust, Go'],
          ['Bytecode + VM', 'Se compila a un formato intermedio que ejecuta una máquina virtual', 'Java, Kotlin, C#'],
          ['Interpretado + JIT', 'Se interpreta y las partes calientes se compilan en caliente', 'JavaScript (V8), PyPy'],
          ['Interpretado', 'Se ejecuta instrucción a instrucción', 'CPython, Ruby (con matices)'],
        ])}
        <p>No hace falta construir un compilador, pero sí entender las fases: <strong>análisis léxico → sintáctico (AST) → semántico → optimización → generación</strong>. Linters, formateadores, transpiladores (TypeScript, Babel) y herramientas de refactoring trabajan sobre el AST.</p>
      `,
    },
    {
      id: 'redes',
      title: 'Redes: qué pasa cuando escribes una URL',
      html: `
        <ol>
          <li><strong>DNS:</strong> el navegador traduce <code>ejemplo.com</code> a una IP (consultando cachés y resolutores).</li>
          <li><strong>TCP:</strong> se abre una conexión con el <em>three-way handshake</em> (SYN, SYN-ACK, ACK). En HTTP/3 se usa QUIC sobre UDP.</li>
          <li><strong>TLS:</strong> se negocian claves y se verifica el certificado del servidor. A partir de aquí todo va cifrado.</li>
          <li><strong>HTTP:</strong> se envía <code>GET /</code> con cabeceras; el servidor responde con un código de estado, cabeceras y cuerpo.</li>
          <li><strong>Render:</strong> el navegador parsea HTML, pide CSS/JS/imágenes, construye el DOM y pinta.</li>
        </ol>
        ${table(['Protocolo', 'Garantías', 'Uso típico'], [
          ['TCP', 'Orden, entrega fiable, control de congestión', 'Web, APIs, bases de datos'],
          ['UDP', 'Ninguna: rápido y sin conexión', 'Vídeo en vivo, juegos, DNS, QUIC'],
        ])}
        ${code('bash', `
          dig ejemplo.com +short          # resolución DNS
          curl -v https://ejemplo.com     # ver handshake TLS, cabeceras y respuesta
          traceroute ejemplo.com          # saltos de red hasta el destino
        `, 'explora la red desde la terminal')}
      `,
    },
    {
      id: 'terminal',
      title: 'Sistema operativo y terminal',
      html: `
        <p>La terminal sigue siendo la herramienta más potente del desarrollador, y los agentes de IA trabajan principalmente a través de ella. Entender lo que ejecutan es imprescindible para supervisarlos.</p>
        ${code('bash', `
          ls -la                     # archivos, permisos y propietarios
          grep -rn "TODO" src/       # buscar texto recursivamente
          ps aux | grep node         # procesos en ejecución
          kill -15 <pid>             # pedir a un proceso que termine (SIGTERM)
          export API_URL=http://localhost:3000   # variable de entorno
          cat access.log | awk '{print $9}' | sort | uniq -c | sort -rn  # códigos HTTP más frecuentes
        `, 'comandos que usarás siempre')}
        <ul>
          <li><strong>Permisos</strong> (lectura/escritura/ejecución para usuario, grupo y otros).</li>
          <li><strong>Variables de entorno</strong>: cómo se configura una aplicación sin tocar su código.</li>
          <li><strong>Señales</strong>: <code>SIGTERM</code> para un apagado ordenado; tus servicios deben atenderla.</li>
          <li><strong>stdin / stdout / stderr</strong> y tuberías: la composición de pequeños programas.</li>
        </ul>
      `,
    },
    {
      id: 'datos',
      title: 'Cómo se representan los datos',
      html: `
        <p>Todo son bits. Saber cómo se codifican números y texto evita errores clásicos:</p>
        ${code('js', `
          0.1 + 0.2 === 0.3        // false → 0.30000000000000004 (coma flotante binaria)
          Number.MAX_SAFE_INTEGER  // 9007199254740991: por encima pierdes precisión
          '🙂'.length              // 2 (unidades UTF-16, no «caracteres»)
        `, 'sorpresas comunes')}
        ${callout('warn', 'Nunca uses float para dinero', 'Guarda importes como enteros en la unidad mínima (céntimos) o usa tipos decimales (<code>DECIMAL</code> en SQL, <code>Decimal</code> en Python, <code>BigDecimal</code> en Java).')}
        <p>Para texto, usa <strong>UTF-8</strong> en todas partes (archivos, base de datos, HTTP) y recuerda que «longitud de un string» puede significar bytes, unidades de código o caracteres visibles.</p>
      `,
    },
  ],
  ai: `
    <p>Los agentes de IA ejecutan comandos, levantan servidores y modifican configuraciones. <strong>Si no entiendes lo que ejecutan, no puedes supervisarlos.</strong></p>
    <ul>
      <li>Lee cada comando antes de aprobarlo: ¿borra algo?, ¿cambia permisos?, ¿abre un puerto?, ¿envía datos fuera?</li>
      <li>Los LLM suelen generar código con <strong>condiciones de carrera</strong> y consultas dentro de bucles porque «funciona» en pruebas con un solo usuario. Busca esos patrones activamente.</li>
      <li>Cuando algo es lento, pide a la IA que estime cuántos viajes de red o de disco hace el código: es una pregunta que la obliga a razonar sobre latencias.</li>
    </ul>
  `,
  checklist: [
    'Conozco órdenes de magnitud de latencia: RAM, SSD, red local, red intercontinental',
    'Explico la diferencia entre stack y heap y cómo funciona un recolector de basura',
    'Identifico una condición de carrera y sé al menos dos formas de evitarla',
    'Distingo concurrencia de paralelismo y sé cuándo un event loop se bloquea',
    'Describo paso a paso qué ocurre al visitar una URL (DNS, TCP, TLS, HTTP)',
    'Me muevo con soltura en la terminal: procesos, permisos, variables de entorno, pipes',
    'Sé por qué no usar coma flotante para dinero y qué es UTF-8',
  ],
  resources: [
    ['Libro', 'Computer Systems: A Programmer’s Perspective', 'Bryant & O’Hallaron'],
    ['Libro', 'Operating Systems: Three Easy Pieces', 'Arpaci-Dusseau (gratuito online)'],
    ['Curso', 'The Missing Semester of Your CS Education', 'MIT (gratuito)'],
    ['Libro', 'High Performance Browser Networking', 'Ilya Grigorik (gratuito online)'],
    ['Libro', 'Code: The Hidden Language of Computer Hardware and Software', 'Charles Petzold'],
    ['Curso', 'Nand2Tetris', 'De la puerta lógica al sistema operativo'],
  ],
});

addModule({
  id: 'algoritmos',
  n: '03',
  cat: 'Fundamentos',
  title: 'Estructuras de datos y algoritmos',
  tagline: 'Elegir la estructura adecuada y razonar sobre el coste: la diferencia entre milisegundos y horas.',
  level: 'Base → Intermedio',
  time: '6–8 semanas',
  intro: 'No vas a implementar un árbol rojo-negro en tu trabajo diario, pero sí vas a decidir constantemente <strong>qué estructura usar y cuánto cuesta una operación</strong>. Un <code>array.includes()</code> dentro de un bucle sobre 100 000 elementos convierte una tarea de milisegundos en minutos. Saberlo ver es una habilidad profesional, no académica.',
  sections: [
    {
      id: 'bigo',
      title: 'Complejidad y notación Big O',
      html: `
        <p>Big O describe <strong>cómo crece</strong> el coste (tiempo o memoria) cuando crece la entrada <em>n</em>. No mide segundos: mide escalabilidad.</p>
        ${table(['Complejidad', 'Nombre', 'Ejemplo', 'n = 1 000 000'], [
          ['<code>O(1)</code>', 'Constante', 'Acceso a un hash map por clave', 'instantáneo'],
          ['<code>O(log n)</code>', 'Logarítmica', 'Búsqueda binaria, índice B-tree', '~20 pasos'],
          ['<code>O(n)</code>', 'Lineal', 'Recorrer una lista', '1 M pasos'],
          ['<code>O(n log n)</code>', 'Linealítmica', 'Ordenar bien (merge sort, timsort)', '~20 M pasos'],
          ['<code>O(n²)</code>', 'Cuadrática', 'Dos bucles anidados sobre la misma lista', '10¹² pasos: horas'],
          ['<code>O(2ⁿ)</code>', 'Exponencial', 'Probar todos los subconjuntos', 'imposible'],
        ])}
        ${code('js', `
          // ✗ O(n·m): includes recorre la lista entera en cada iteración
          const comunes = listaA.filter(x => listaB.includes(x));

          // ✓ O(n + m): el Set da búsquedas O(1)
          const setB = new Set(listaB);
          const comunes = listaA.filter(x => setB.has(x));
        `, 'el bug de rendimiento más común')}
      `,
    },
    {
      id: 'estructuras',
      title: 'Estructuras de datos esenciales',
      html: `
        ${table(['Estructura', 'Buscar', 'Insertar', 'Úsala cuando…'], [
          ['Array / lista dinámica', 'O(n) · O(1) por índice', 'O(1) al final', 'Necesitas orden y acceso por posición'],
          ['Hash map / diccionario', 'O(1)', 'O(1)', 'Buscas por clave: índices, conteos, cachés'],
          ['Set (conjunto)', 'O(1)', 'O(1)', 'Necesitas unicidad o pertenencia rápida'],
          ['Pila (stack)', 'O(n)', 'O(1)', 'LIFO: deshacer, parsing, DFS'],
          ['Cola (queue / deque)', 'O(n)', 'O(1)', 'FIFO: tareas, BFS, buffers'],
          ['Heap / cola de prioridad', 'O(1) el mínimo', 'O(log n)', 'Siempre necesitas el menor/mayor: top-k, planificadores'],
          ['Árbol de búsqueda balanceado', 'O(log n)', 'O(log n)', 'Datos ordenados con búsquedas por rango'],
          ['Grafo', 'Depende', 'Depende', 'Relaciones: redes, dependencias, rutas'],
          ['Trie', 'O(longitud)', 'O(longitud)', 'Autocompletado, prefijos'],
        ])}
        ${callout('tip', 'Regla práctica', 'Si estás buscando algo repetidamente en una lista, probablemente necesitas un hash map o un set. Es la optimización con mejor relación esfuerzo/impacto que existe.')}
      `,
    },
    {
      id: 'busqueda',
      title: 'Búsqueda y ordenamiento',
      html: `
        <p>La búsqueda binaria es el ejemplo perfecto de cómo una estructura ordenada cambia el coste de O(n) a O(log n). Es fácil de entender y sorprendentemente fácil de implementar mal.</p>
        ${code('py', `
          def busqueda_binaria(nums: list[int], objetivo: int) -> int:
              izq, der = 0, len(nums) - 1
              while izq <= der:
                  medio = (izq + der) // 2
                  if nums[medio] == objetivo:
                      return medio
                  if nums[medio] < objetivo:
                      izq = medio + 1
                  else:
                      der = medio - 1
              return -1
        `, 'busqueda_binaria.py')}
        ${table(['Algoritmo', 'Promedio', 'Peor caso', 'Estable', 'Nota'], [
          ['Quicksort', 'O(n log n)', 'O(n²)', 'No', 'Muy rápido en la práctica'],
          ['Merge sort', 'O(n log n)', 'O(n log n)', 'Sí', 'Ideal para listas enlazadas y datos externos'],
          ['Heapsort', 'O(n log n)', 'O(n log n)', 'No', 'Memoria O(1)'],
          ['Timsort', 'O(n log n)', 'O(n log n)', 'Sí', 'El de Python y Java (objetos): aprovecha tramos ya ordenados'],
        ])}
        <p>En la práctica <strong>usa el sort de tu lenguaje</strong>; lo importante es saber su coste y si es estable.</p>
      `,
    },
    {
      id: 'tecnicas',
      title: 'Técnicas de resolución',
      html: `
        ${cards([
          ['Hashing', 'Intercambiar memoria por tiempo', 'Guarda lo visto en un mapa para responder en O(1).'],
          ['Dos punteros', 'Recorrer desde ambos extremos', 'Arrays ordenados, palíndromos, eliminar duplicados.'],
          ['Ventana deslizante', 'Subarrays contiguos', 'Máximo en ventana, substring más largo sin repetidos.'],
          ['Divide y vencerás', 'Partir, resolver, combinar', 'Merge sort, búsqueda binaria.'],
          ['Programación dinámica', 'Reutilizar subproblemas', 'Memoiza resultados cuando los subproblemas se repiten.'],
          ['Voraz (greedy)', 'La mejor opción local', 'Funciona solo cuando lo local lleva a lo global: demuéstralo.'],
        ], 3)}
        ${code('py', `
          def dos_suma(nums: list[int], objetivo: int) -> tuple[int, int] | None:
              vistos = {}                      # valor -> índice
              for i, n in enumerate(nums):
                  complemento = objetivo - n
                  if complemento in vistos:    # O(1)
                      return vistos[complemento], i
                  vistos[n] = i
              return None
          # O(n) en lugar del O(n²) de probar todos los pares
        `, 'hashing: two sum')}
        ${code('py', `
          from functools import cache

          @cache
          def formas_de_subir(n: int) -> int:
              """¿De cuántas formas subes n escalones dando pasos de 1 o 2?"""
              if n <= 1:
                  return 1
              return formas_de_subir(n - 1) + formas_de_subir(n - 2)
          # Sin @cache: O(2ⁿ). Con memoización: O(n).
        `, 'programación dinámica')}
      `,
    },
    {
      id: 'grafos',
      title: 'Grafos',
      html: `
        <p>Muchos problemas reales son grafos disfrazados: dependencias entre paquetes, rutas, redes sociales, flujos de trabajo, permisos heredados.</p>
        ${code('py', `
          from collections import deque

          def camino_mas_corto(grafo: dict, inicio, fin) -> int:
              """BFS: mínimo número de saltos en un grafo no ponderado."""
              cola = deque([(inicio, 0)])
              visitados = {inicio}
              while cola:
                  nodo, dist = cola.popleft()
                  if nodo == fin:
                      return dist
                  for vecino in grafo.get(nodo, []):
                      if vecino not in visitados:
                          visitados.add(vecino)
                          cola.append((vecino, dist + 1))
              return -1
        `, 'bfs.py')}
        ${table(['Algoritmo', 'Para qué'], [
          ['BFS', 'Camino más corto sin pesos; recorrer por niveles'],
          ['DFS', 'Explorar todo, detectar ciclos, componentes conexas'],
          ['Orden topológico', 'Ordenar tareas con dependencias (build systems, migraciones)'],
          ['Dijkstra', 'Camino más corto con pesos positivos'],
          ['Union-Find', 'Agrupar elementos conectados de forma incremental'],
        ])}
      `,
    },
    {
      id: 'practica',
      title: 'Cómo practicar sin perder el tiempo',
      html: `
        <ul>
          <li><strong>Aprende patrones, no problemas.</strong> Tras resolver uno, escribe en una frase qué patrón usaste y cómo lo reconociste.</li>
          <li><strong>Limita el tiempo.</strong> 30–45 minutos atascado es suficiente; entonces estudia la solución y repítela días después sin mirar.</li>
          <li><strong>Analiza siempre la complejidad</strong> de tu solución antes de pedir la óptima.</li>
          <li><strong>Lleva lo aprendido al trabajo real:</strong> busca en tu código bucles anidados, búsquedas lineales repetidas y ordenaciones innecesarias.</li>
        </ul>
      `,
    },
  ],
  ai: `
    <p>Los LLM resuelven bien problemas clásicos de algoritmos porque están en sus datos de entrenamiento. Por eso el valor ya no está en memorizarlos, sino en <strong>reconocer qué estructura necesita tu problema real</strong> y detectar cuándo el código generado escala mal.</p>
    <ul>
      <li>Pide siempre: «indica la complejidad temporal y espacial y qué pasa con n = 10 millones».</li>
      <li>El código generado tiende a lo «obvio»: filtros dentro de bucles, <code>includes</code> repetidos, ordenaciones redundantes. Revisa con ojo de Big O.</li>
      <li>Usa la IA como entrenador: pídele pistas graduales en lugar de la solución.</li>
    </ul>
  `,
  checklist: [
    'Calculo la complejidad Big O de una función con bucles y llamadas',
    'Elijo entre array, hash map, set, heap y árbol según las operaciones necesarias',
    'Implemento búsqueda binaria sin errores de límites',
    'Reconozco problemas de ventana deslizante, dos punteros y hashing',
    'Aplico memoización para convertir una recursión exponencial en lineal',
    'Implemento BFS y DFS y sé cuándo usar cada uno',
    'Detecto bucles O(n²) ocultos en código real y los reescribo',
  ],
  resources: [
    ['Libro', 'Grokking Algorithms', 'Aditya Bhargava'],
    ['Libro', 'The Algorithm Design Manual', 'Steven Skiena'],
    ['Libro', 'Introduction to Algorithms (CLRS)', 'Cormen et al.'],
    ['Práctica', 'NeetCode 150 / LeetCode', 'Problemas agrupados por patrón'],
    ['Visual', 'VisuAlgo', 'Visualización interactiva de estructuras y algoritmos'],
    ['Curso', 'Algorithms, Part I & II', 'Princeton · Sedgewick (Coursera)'],
  ],
});

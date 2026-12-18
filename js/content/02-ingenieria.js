/* Módulos 04–08 · Diseño e ingeniería */

addModule({
  id: 'clean-code',
  n: '04',
  cat: 'Diseño',
  title: 'Código limpio y buenas prácticas',
  tagline: 'Escribir código que otros (y tú dentro de seis meses) puedan leer, cambiar y confiar.',
  level: 'Intermedio',
  time: '3–4 semanas',
  intro: 'El código se lee muchas más veces de las que se escribe. Con la IA generando volúmenes enormes, esto se multiplica: <strong>la legibilidad es lo que permite revisar, mantener y evolucionar un sistema</strong>. El código limpio no es estética; es reducir el coste de cada cambio futuro.',
  sections: [
    {
      id: 'nombres',
      title: 'Nombres que revelan intención',
      html: `
        <p>Un buen nombre elimina la necesidad de un comentario. Debe decir <strong>qué es o qué hace</strong>, no cómo está implementado.</p>
        ${code('js', `
          const d = 86400000;
          function proc(l) {
            return l.filter(x => x.f && Date.now() - x.t < d);
          }
        `, '✗ hay que descifrarlo')}
        ${code('js', `
          const UN_DIA_MS = 24 * 60 * 60 * 1000;
          function pedidosPagadosHoy(pedidos) {
            return pedidos.filter(p => p.pagado && Date.now() - p.creadoEn < UN_DIA_MS);
          }
        `, '✓ se lee como prosa')}
        <ul>
          <li><strong>Variables y clases:</strong> sustantivos (<code>factura</code>, <code>RepositorioUsuarios</code>).</li>
          <li><strong>Funciones:</strong> verbos (<code>calcularImpuesto</code>, <code>enviarCorreo</code>).</li>
          <li><strong>Booleanos:</strong> preguntas (<code>estaActivo</code>, <code>tienePermiso</code>, <code>puedeEditar</code>).</li>
          <li><strong>Longitud proporcional al ámbito:</strong> <code>i</code> está bien en un bucle de tres líneas; no en una variable global.</li>
          <li><strong>Usa el lenguaje del negocio:</strong> si el equipo de producto dice «suscripción», no la llames <code>planUsuarioRecurrente</code>.</li>
        </ul>
      `,
    },
    {
      id: 'funciones',
      title: 'Funciones pequeñas con una sola responsabilidad',
      html: `
        <p>Una función debería hacer <strong>una cosa</strong>, a <strong>un nivel de abstracción</strong>. Si para describirla necesitas la palabra «y», probablemente son dos funciones.</p>
        ${code('ts', `
          async function registrarUsuario(datos: DatosRegistro) {
            const usuario = validarRegistro(datos);       // reglas de negocio
            await asegurarEmailDisponible(usuario.email); // consulta
            const guardado = await usuarios.crear(usuario);
            await correo.enviarBienvenida(guardado);
            return guardado;
          }
          // Cada línea está al mismo nivel: se lee como un índice.
          // Los detalles viven en funciones con nombre propio.
        `, '✓ un nivel de abstracción')}
        <ul>
          <li><strong>Pocos parámetros.</strong> Más de tres suele indicar que falta un objeto (<code>{ desde, hasta, zonaHoraria }</code>).</li>
          <li><strong>Evita parámetros booleanos</strong> que cambian el comportamiento: <code>render(true)</code> no dice nada. Mejor dos funciones o un objeto con nombre.</li>
          <li><strong>Separa consultas de órdenes</strong> (CQS): una función o devuelve información o cambia estado, no ambas.</li>
        </ul>
      `,
    },
    {
      id: 'principios',
      title: 'Principios que guían las decisiones',
      html: `
        ${cards([
          ['KISS', 'Keep It Simple', 'La solución más simple que resuelve el problema real. La complejidad debe ganarse su lugar.'],
          ['YAGNI', 'You Aren’t Gonna Need It', 'No construyas para requisitos imaginarios. El futuro rara vez llega como lo predijiste.'],
          ['DRY', 'Don’t Repeat Yourself', 'Cada <em>conocimiento</em> en un solo lugar. Ojo: dos códigos iguales que cambian por razones distintas no son duplicación.'],
          ['Regla de tres', 'Duplica, luego abstrae', 'Espera a la tercera repetición para abstraer. Una mala abstracción es peor que la duplicación.'],
          ['Composición > herencia', 'Combinar piezas', 'La herencia acopla fuerte. Prefiere componer objetos pequeños con interfaces claras.'],
          ['Ley de Deméter', 'Habla con tus amigos', 'Evita <code>pedido.cliente.direccion.ciudad.nombre</code>: conoces demasiado de la estructura interna.'],
        ], 3)}
        ${quote('Duplication is far cheaper than the wrong abstraction.', 'Sandi Metz')}
      `,
    },
    {
      id: 'comentarios',
      title: 'Comentarios y documentación',
      html: `
        <p>El código explica <strong>qué</strong> y <strong>cómo</strong>. Los comentarios deben explicar <strong>por qué</strong>: decisiones, restricciones externas, trampas no evidentes.</p>
        ${code('py', `
          # Incrementa el contador
          contador += 1
        `, '✗ repite el código')}
        ${code('py', `
          # El proveedor de pagos rechaza reintentos antes de 2 s y nos
          # bloquea la cuenta tras 3 rechazos seguidos (ver ticket PAY-412).
          time.sleep(2)
        `, '✓ explica una restricción invisible')}
        <ul>
          <li><strong>README</strong>: qué es, cómo ejecutarlo, cómo probarlo, cómo desplegarlo.</li>
          <li><strong>Docstrings</strong> en APIs públicas: contrato, parámetros, errores posibles.</li>
          <li><strong>ADRs</strong> para decisiones de arquitectura (ver módulo de Arquitectura).</li>
          <li>Un comentario desactualizado es peor que ninguno: mantenlos cerca del código que describen.</li>
        </ul>
      `,
    },
    {
      id: 'smells',
      title: 'Code smells y refactoring',
      html: `
        <p><strong>Refactorizar</strong> es cambiar la estructura del código sin cambiar su comportamiento, en pasos pequeños y con tests que lo garanticen. Los <em>code smells</em> son señales de que conviene hacerlo.</p>
        ${table(['Smell', 'Síntoma', 'Refactoring típico'], [
          ['Función larga', 'Hay que hacer scroll para entenderla', 'Extraer función'],
          ['Clase dios', 'Una clase que sabe y hace de todo', 'Extraer clase, separar responsabilidades'],
          ['Obsesión por primitivos', 'Emails, dineros y fechas como strings sueltos', 'Introducir value object'],
          ['Lista de parámetros larga', '<code>crear(a, b, c, d, e, f)</code>', 'Introducir objeto parámetro'],
          ['Switch repetido', 'El mismo <code>switch(tipo)</code> en varios sitios', 'Reemplazar por polimorfismo / estrategia'],
          ['Cirugía de escopeta', 'Un cambio obliga a tocar 10 archivos', 'Mover lógica relacionada junta'],
          ['Envidia de funcionalidad', 'Un método usa más datos de otra clase que de la suya', 'Mover método'],
          ['Código muerto', 'Funciones, flags o ramas que nunca se ejecutan', 'Eliminar (Git lo recuerda)'],
        ])}
        ${code('ts', `
          // Antes: primitivos sueltos y validación repetida por todo el código
          function cobrar(importe: number, moneda: string) { /* ... */ }

          // Después: un value object que garantiza su propia validez
          class Dinero {
            private constructor(readonly centimos: number, readonly moneda: 'EUR' | 'USD') {}
            static de(importe: number, moneda: 'EUR' | 'USD') {
              if (!Number.isFinite(importe) || importe < 0) throw new Error('importe inválido');
              return new Dinero(Math.round(importe * 100), moneda);
            }
            sumar(otro: Dinero) {
              if (otro.moneda !== this.moneda) throw new Error('monedas distintas');
              return new Dinero(this.centimos + otro.centimos, this.moneda);
            }
          }
        `, 'introducir value object')}
      `,
    },
    {
      id: 'deuda',
      title: 'Deuda técnica',
      html: `
        <p>La deuda técnica es el coste extra futuro de un atajo presente. No es mala por definición: a veces endeudarse es la decisión correcta para validar algo rápido. El problema es la deuda <strong>inconsciente</strong> y la que nunca se paga.</p>
        ${table(['', 'Imprudente', 'Prudente'], [
          ['<strong>Deliberada</strong>', '«No hay tiempo para diseñar»', '«Lanzamos ya y refactorizamos tras validar»'],
          ['<strong>Inadvertida</strong>', '«¿Qué es una capa?»', '«Ahora sabemos cómo deberíamos haberlo hecho»'],
        ])}
        <ul>
          <li><strong>Regla del boy scout:</strong> deja el código un poco mejor de lo que lo encontraste.</li>
          <li><strong>Hazla visible:</strong> regístrala con su coste concreto («cada nuevo método de pago lleva 3 días por X»).</li>
          <li><strong>Págala donde duele:</strong> prioriza las zonas que cambian a menudo, no las que son feas pero estables.</li>
        </ul>
      `,
    },
    {
      id: 'automatizar',
      title: 'Automatiza el estilo',
      html: `
        <p>Las discusiones sobre comillas, punto y coma o indentación no aportan valor. <strong>Automatízalas</strong> y dedica el code review a lo que importa: diseño, corrección y claridad.</p>
        ${cards([
          ['Formateador', 'Prettier, Black, gofmt, rustfmt', 'Un único estilo, aplicado al guardar. Fin del debate.'],
          ['Linter', 'ESLint, Ruff, golangci-lint, Clippy', 'Detecta bugs probables y malas prácticas.'],
          ['Tipos', 'TypeScript estricto, mypy, pyright', 'Atrapa clases enteras de errores antes de ejecutar.'],
          ['Hooks / CI', 'pre-commit, lint-staged, pipeline', 'Nada entra al repositorio sin pasar los controles.'],
        ])}
      `,
    },
  ],
  ai: `
    <p>Los modelos imitan el estilo del contexto que reciben. <strong>Un código base limpio produce código generado limpio; uno caótico produce más caos.</strong> La calidad de tu código es ahora también la calidad de tus prompts.</p>
    <ul>
      <li>La IA tiende a <strong>duplicar en lugar de reutilizar</strong>: crea una nueva función de formato de fechas aunque ya exista una. Revisa si lo generado ya existe.</li>
      <li>Tiende a <strong>sobre-ingeniería</strong> (capas, interfaces y opciones que nadie pidió) y a comentarios que repiten el código. Pide explícitamente la solución mínima.</li>
      <li>Es excelente para refactorings mecánicos (renombrar, extraer, mover) <strong>si hay tests</strong> que confirmen que el comportamiento no cambió.</li>
      <li>Escribe tus convenciones en un archivo de instrucciones del repositorio para que los agentes las sigan.</li>
    </ul>
  `,
  checklist: [
    'Elijo nombres que hacen innecesarios los comentarios explicativos',
    'Escribo funciones cortas, con un solo nivel de abstracción',
    'Aplico KISS y YAGNI y sé cuándo NO abstraer (regla de tres)',
    'Escribo comentarios que explican el porqué, no el qué',
    'Identifico al menos 6 code smells y su refactoring',
    'Refactorizo en pasos pequeños protegidos por tests',
    'Explico la deuda técnica a alguien no técnico en términos de coste',
    'Tengo formateador, linter y tipos estrictos configurados en mis proyectos',
  ],
  resources: [
    ['Libro', 'Refactoring (2ª ed.)', 'Martin Fowler'],
    ['Libro', 'A Philosophy of Software Design', 'John Ousterhout'],
    ['Libro', 'Clean Code', 'Robert C. Martin (léelo con espíritu crítico)'],
    ['Libro', 'Tidy First?', 'Kent Beck'],
    ['Libro', 'The Art of Readable Code', 'Boswell & Foucher'],
    ['Web', 'refactoring.guru', 'Catálogo visual de smells y refactorings'],
  ],
});

addModule({
  id: 'patrones',
  n: '05',
  cat: 'Diseño',
  title: 'SOLID y patrones de diseño',
  tagline: 'Soluciones probadas a problemas recurrentes, y el criterio para saber cuándo no usarlas.',
  level: 'Intermedio',
  time: '3–4 semanas',
  intro: 'Los patrones de diseño son un <strong>vocabulario compartido</strong>: decir «aquí usamos una estrategia» comunica en tres palabras una estructura completa. Pero no son un objetivo. Un patrón aplicado donde no hace falta es complejidad gratuita. El objetivo siempre es el mismo: <strong>código fácil de cambiar</strong>.',
  sections: [
    {
      id: 'solid',
      title: 'Los principios SOLID',
      html: `
        ${table(['Principio', 'Idea', 'Señal de que lo violas'], [
          ['<strong>S</strong> — Responsabilidad única', 'Un módulo tiene una sola razón para cambiar', 'La clase cambia cuando cambia la UI, la BD y las reglas fiscales'],
          ['<strong>O</strong> — Abierto/cerrado', 'Extender comportamiento sin modificar código existente', 'Cada nuevo tipo obliga a añadir un <code>case</code> en varios sitios'],
          ['<strong>L</strong> — Sustitución de Liskov', 'Un subtipo debe poder usarse donde se espera el tipo base', 'Subclases que lanzan «no soportado» o ignoran métodos'],
          ['<strong>I</strong> — Segregación de interfaces', 'Interfaces pequeñas y específicas', 'Implementaciones llenas de métodos vacíos'],
          ['<strong>D</strong> — Inversión de dependencias', 'Depender de abstracciones, no de detalles', 'La lógica de negocio importa directamente el cliente SQL o HTTP'],
        ])}
        <h3>Inversión de dependencias en la práctica</h3>
        ${code('ts', `
          // El dominio define lo que necesita (un puerto)…
          interface NotificadorPedidos {
            pedidoConfirmado(pedido: Pedido): Promise<void>;
          }

          class ConfirmarPedido {
            constructor(
              private pedidos: RepositorioPedidos,
              private notificador: NotificadorPedidos,
            ) {}

            async ejecutar(id: string) {
              const pedido = await this.pedidos.obtener(id);
              pedido.confirmar();                 // regla de negocio pura
              await this.pedidos.guardar(pedido);
              await this.notificador.pedidoConfirmado(pedido);
            }
          }

          // …y la infraestructura lo implementa (un adaptador).
          class NotificadorEmail implements NotificadorPedidos { /* SMTP, plantillas… */ }
          class NotificadorFalso implements NotificadorPedidos { enviados: Pedido[] = []; /* para tests */ }
        `, 'inyección de dependencias')}
        <p>El caso de uso no sabe si notifica por email, SMS o una cola. Puedes probarlo sin red y cambiar de proveedor sin tocarlo.</p>
      `,
    },
    {
      id: 'creacionales',
      title: 'Patrones creacionales',
      html: `
        ${cards([
          ['Factory', 'Encapsular la creación', 'Decide qué clase concreta instanciar según parámetros o configuración.'],
          ['Builder', 'Construcción paso a paso', 'Objetos con muchos campos opcionales; muy usado en tests (<em>test data builders</em>).'],
          ['Singleton', 'Una sola instancia', 'Úsalo con cautela: es estado global disfrazado y dificulta los tests. Prefiere inyectar una instancia compartida.'],
          ['Prototype', 'Clonar un ejemplar', 'Crear variaciones a partir de un objeto base configurado.'],
        ])}
        ${code('ts', `
          const pedido = unPedido()
            .conCliente('ana@ejemplo.com')
            .conLinea('LIBRO-1', 2)
            .pagado()
            .build();
          // En tests: solo especificas lo relevante, el builder rellena el resto.
        `, 'test data builder')}
      `,
    },
    {
      id: 'estructurales',
      title: 'Patrones estructurales',
      html: `
        ${cards([
          ['Adapter', 'Traducir interfaces', 'Envuelve una librería externa para que encaje con la interfaz que tu dominio espera.'],
          ['Decorator', 'Añadir comportamiento envolviendo', 'Caché, reintentos, logging o métricas alrededor de un objeto sin modificarlo.'],
          ['Facade', 'Simplificar un subsistema', 'Una interfaz sencilla sobre un conjunto de piezas complejas.'],
          ['Proxy', 'Controlar el acceso', 'Carga perezosa, control de permisos, llamadas remotas.'],
        ])}
        ${code('ts', `
          class RepositorioConCache implements RepositorioProductos {
            constructor(private inner: RepositorioProductos, private cache: Cache) {}

            async obtener(id: string) {
              const enCache = await this.cache.get(id);
              if (enCache) return enCache;
              const producto = await this.inner.obtener(id);
              await this.cache.set(id, producto, { ttl: 60 });
              return producto;
            }
          }
          // Misma interfaz: quien lo usa no sabe que hay caché.
        `, 'decorator')}
      `,
    },
    {
      id: 'comportamiento',
      title: 'Patrones de comportamiento',
      html: `
        ${cards([
          ['Strategy', 'Algoritmos intercambiables', 'Reemplaza condicionales por objetos/funciones con la misma interfaz.'],
          ['Observer', 'Notificar cambios', 'Eventos y suscriptores: base de la UI reactiva y de la arquitectura orientada a eventos.'],
          ['Command', 'Una acción como objeto', 'Permite encolar, registrar, deshacer y reintentar operaciones.'],
          ['State', 'Comportamiento según estado', 'Máquinas de estados explícitas en lugar de flags booleanos cruzados.'],
          ['Template method', 'Esqueleto con pasos variables', 'Útil, pero a menudo mejor resuelto con composición.'],
          ['Chain of responsibility', 'Una cadena de manejadores', 'Middlewares HTTP, validaciones encadenadas.'],
        ], 3)}
        ${code('ts', `
          type CalculoEnvio = (p: Pedido) => Dinero;

          const estrategias: Record<TipoEnvio, CalculoEnvio> = {
            estandar: (p) => p.peso > 5 ? Dinero.de(9, 'EUR') : Dinero.de(4, 'EUR'),
            urgente:  (p) => Dinero.de(15, 'EUR'),
            recogida: ()  => Dinero.de(0, 'EUR'),
          };

          const coste = estrategias[pedido.tipoEnvio](pedido);
          // Nuevo tipo de envío = nueva entrada, sin tocar el resto (abierto/cerrado).
        `, 'strategy con funciones')}
      `,
    },
    {
      id: 'antipatrones',
      title: 'Antipatrones',
      html: `
        ${table(['Antipatrón', 'Qué es'], [
          ['Objeto dios', 'Una clase central que concentra toda la lógica'],
          ['Código espagueti', 'Flujo enredado sin estructura ni límites claros'],
          ['Martillo de oro', 'Usar la herramienta favorita para todo (microservicios, Kubernetes, un patrón concreto)'],
          ['Optimización prematura', 'Complicar el código por rendimiento sin haber medido'],
          ['Abstracción especulativa', 'Interfaces, factorías y plugins para casos que nunca llegarán'],
          ['Lava flow', 'Código antiguo que nadie entiende ni se atreve a borrar'],
          ['Copy-paste programming', 'Duplicar bloques en lugar de entenderlos y extraerlos'],
        ])}
      `,
    },
    {
      id: 'cuando',
      title: 'Cuándo aplicar un patrón',
      html: `
        <ol>
          <li><strong>Empieza simple.</strong> Escribe la solución directa.</li>
          <li><strong>Espera la presión del cambio.</strong> Cuando un requisito nuevo duele (tercer <code>if</code> para otro caso), refactoriza <em>hacia</em> el patrón.</li>
          <li><strong>Nómbralo.</strong> Si usas un patrón, llama a las cosas por su nombre: <code>EstrategiaEnvio</code>, <code>AdaptadorStripe</code>.</li>
          <li><strong>Reevalúa.</strong> Si el patrón ya no aporta, simplifica.</li>
        </ol>
        ${callout('info', 'En lenguajes modernos', 'Muchos patrones del libro Gang of Four eran sustitutos de funciones de primera clase. En JavaScript, Python o Kotlin, una estrategia o un comando suelen ser simplemente una función.')}
      `,
    },
  ],
  ai: `
    <p>Los LLM conocen todos los patrones y tienden a aplicarlos <strong>de más</strong>: factorías de una sola implementación, interfaces para todo, jerarquías profundas. Tu papel es decidir cuándo un patrón aporta y cuándo es ruido.</p>
    <ul>
      <li>Pide primero la versión simple; después pregunta «¿qué patrón facilitaría añadir X?» solo si X es real.</li>
      <li>La inversión de dependencias es especialmente valiosa con IA: <strong>los puertos bien definidos son contratos que un agente puede implementar y que tú puedes probar aisladamente</strong>.</li>
      <li>Usa el vocabulario de patrones en tus prompts: «implementa un decorator con caché sobre este repositorio» es mucho más preciso que una descripción larga.</li>
    </ul>
  `,
  checklist: [
    'Explico los cinco principios SOLID con un ejemplo de violación de cada uno',
    'Aplico inversión de dependencias para probar lógica sin infraestructura',
    'Uso Strategy para reemplazar condicionales repetidos',
    'Uso Decorator para añadir caché, logging o reintentos sin modificar el original',
    'Reconozco antipatrones como el objeto dios o la abstracción especulativa',
    'Sé refactorizar hacia un patrón cuando el cambio lo pide, no antes',
  ],
  resources: [
    ['Libro', 'Design Patterns (Gang of Four)', 'Gamma, Helm, Johnson & Vlissides'],
    ['Libro', 'Head First Design Patterns (2ª ed.)', 'Freeman & Robson'],
    ['Libro', 'Practical Object-Oriented Design', 'Sandi Metz'],
    ['Libro', 'Refactoring to Patterns', 'Joshua Kerievsky'],
    ['Web', 'refactoring.guru/design-patterns', 'Patrones con ejemplos en varios lenguajes'],
    ['Charla', 'Functional Design Patterns', 'Scott Wlaschin'],
  ],
});

addModule({
  id: 'arquitectura',
  n: '06',
  cat: 'Diseño',
  title: 'Arquitectura de software',
  tagline: 'Las decisiones difíciles de cambiar: cómo estructurar sistemas que resistan el crecimiento.',
  level: 'Intermedio → Avanzado',
  time: '6–8 semanas',
  intro: 'La arquitectura es el conjunto de <strong>decisiones que son caras de revertir</strong>: cómo se divide el sistema, cómo se comunican sus partes, dónde viven los datos. No hay arquitectura correcta en abstracto, solo <strong>trade-offs</strong> adecuados para un contexto concreto: tamaño del equipo, carga, regulación, velocidad de cambio. Con la IA acelerando la escritura de código, la arquitectura es el principal lugar donde un ingeniero humano aporta valor.',
  sections: [
    {
      id: 'atributos',
      title: 'Atributos de calidad',
      html: `
        <p>Los requisitos funcionales dicen qué hace el sistema. Los <strong>atributos de calidad</strong> dicen cómo de bien, y son los que realmente determinan la arquitectura.</p>
        ${table(['Atributo', 'Pregunta clave', 'Tácticas típicas'], [
          ['Rendimiento', '¿Cuánto tarda bajo carga?', 'Caché, índices, procesamiento asíncrono'],
          ['Escalabilidad', '¿Qué pasa con 10× usuarios?', 'Servicios sin estado, particionado, colas'],
          ['Disponibilidad', '¿Cuánto tiempo puede estar caído?', 'Redundancia, failover, degradación elegante'],
          ['Mantenibilidad', '¿Cuánto cuesta un cambio?', 'Modularidad, bajo acoplamiento, tests'],
          ['Seguridad', '¿Qué pasa si alguien ataca?', 'Mínimo privilegio, defensa en profundidad'],
          ['Observabilidad', '¿Sabremos qué falla y por qué?', 'Logs estructurados, métricas, trazas'],
          ['Coste', '¿Cuánto cuesta operar?', 'Dimensionado, serverless, arquitecturas simples'],
        ])}
        ${callout('tip', 'Hazlos medibles', '«Rápido» no es un requisito. «El p95 del checkout debe ser menor de 300 ms con 500 peticiones/s» sí lo es, y te permite tomar decisiones y verificarlas.')}
      `,
    },
    {
      id: 'estilos',
      title: 'Estilos arquitectónicos',
      html: `
        ${table(['Estilo', 'Ventajas', 'Costes', 'Cuándo'], [
          ['<strong>Monolito</strong>', 'Simple de desarrollar, probar y desplegar', 'Se degrada sin disciplina interna', 'Casi siempre al empezar'],
          ['<strong>Monolito modular</strong>', 'Límites claros sin coste de red', 'Requiere hacer cumplir los límites', 'El mejor punto de partida para la mayoría'],
          ['<strong>Microservicios</strong>', 'Despliegue y escalado independientes por equipo', 'Complejidad distribuida, observabilidad, consistencia', 'Muchos equipos con dominios estables'],
          ['<strong>Orientado a eventos</strong>', 'Desacoplamiento, extensibilidad', 'Flujo difícil de seguir, consistencia eventual', 'Integraciones, procesos asíncronos'],
          ['<strong>Serverless</strong>', 'Sin servidores que gestionar, pago por uso', 'Arranques en frío, límites, vendor lock-in', 'Cargas irregulares, tareas puntuales'],
        ])}
        ${quote('Si no sabes construir un monolito bien estructurado, ¿qué te hace pensar que los microservicios son la respuesta?', 'Simon Brown')}
        <p>Los microservicios resuelven un problema <strong>organizativo</strong> (muchos equipos pisándose) a cambio de problemas técnicos considerables. Si no tienes el problema organizativo, probablemente no te compensan.</p>
      `,
    },
    {
      id: 'hexagonal',
      title: 'Arquitectura hexagonal y Clean Architecture',
      html: `
        <p>Ambas comparten una idea: <strong>el dominio (las reglas de negocio) está en el centro y no depende de nada externo</strong>. Base de datos, frameworks, HTTP y proveedores son detalles que se conectan mediante <em>puertos</em> (interfaces) y <em>adaptadores</em> (implementaciones).</p>
        <p><strong>Regla de dependencia:</strong> las dependencias del código apuntan siempre hacia dentro. El dominio no importa nada de infraestructura.</p>
        ${code('txt', `
          src/
          ├── dominio/               ← reglas de negocio puras, sin frameworks
          │   ├── pedido.ts          (entidad con invariantes)
          │   ├── dinero.ts          (value object)
          │   └── puertos.ts         (interfaces: RepositorioPedidos, PasarelaPago)
          ├── aplicacion/            ← casos de uso que orquestan el dominio
          │   └── confirmar-pedido.ts
          ├── infraestructura/       ← adaptadores: implementan los puertos
          │   ├── postgres-pedidos.ts
          │   └── stripe-pasarela.ts
          └── entrada/               ← adaptadores de entrada
              ├── http/rutas-pedidos.ts
              └── cli/importar.ts
        `, 'estructura por capas')}
        ${cards([
          ['Ventaja', 'Testabilidad', 'El dominio y los casos de uso se prueban en milisegundos, sin base de datos ni red.'],
          ['Ventaja', 'Sustituibilidad', 'Cambiar de proveedor de pagos o de base de datos afecta solo a un adaptador.'],
          ['Coste', 'Más indirección', 'Más archivos e interfaces. En un CRUD sencillo puede ser excesivo.'],
          ['Consejo', 'Organiza por funcionalidad', 'A gran escala, agrupa primero por módulo de negocio (pedidos, pagos) y dentro por capas.'],
        ])}
      `,
    },
    {
      id: 'ddd',
      title: 'Domain-Driven Design',
      html: `
        <p>DDD propone que la estructura del software refleje el <strong>dominio del negocio</strong> y su lenguaje. Su parte estratégica es la más valiosa:</p>
        ${cards([
          ['Estratégico', 'Lenguaje ubicuo', 'Un vocabulario compartido entre negocio y código. Si negocio dice «póliza», el código dice <code>Poliza</code>.'],
          ['Estratégico', 'Bounded context', 'Límite dentro del cual un término tiene un significado preciso. «Cliente» en ventas ≠ «cliente» en soporte.'],
          ['Táctico', 'Entidades y value objects', 'Entidades tienen identidad (un pedido); value objects se definen por su valor (un importe, una dirección).'],
          ['Táctico', 'Agregados', 'Grupo de objetos que se modifica como una unidad y protege sus invariantes. Una transacción = un agregado.'],
        ])}
        ${code('ts', `
          class Pedido {
            private lineas: Linea[] = [];
            private estado: 'borrador' | 'confirmado' | 'enviado' = 'borrador';

            agregarLinea(producto: ProductoId, cantidad: number, precio: Dinero) {
              if (this.estado !== 'borrador') throw new Error('Pedido ya confirmado');
              if (cantidad <= 0) throw new Error('Cantidad inválida');
              this.lineas.push(new Linea(producto, cantidad, precio));
            }

            confirmar() {
              if (this.lineas.length === 0) throw new Error('Pedido vacío');
              this.estado = 'confirmado';
            }
          }
          // Las reglas viven en el agregado: es imposible dejarlo en un estado inválido.
        `, 'agregado con invariantes')}
      `,
    },
    {
      id: 'comunicacion',
      title: 'Comunicación entre componentes',
      html: `
        ${table(['Estilo', 'Cómo', 'Pros', 'Contras'], [
          ['Síncrono', 'HTTP/REST, gRPC', 'Simple, respuesta inmediata', 'Acoplamiento temporal: si B cae, A falla'],
          ['Asíncrono (mensajes)', 'Colas: SQS, RabbitMQ', 'Absorbe picos, tolera caídas', 'Más piezas, consistencia eventual'],
          ['Eventos', 'Pub/sub, Kafka', 'Emisor no conoce a los receptores', 'Flujo implícito, difícil de depurar'],
        ])}
        <p><strong>Coreografía</strong> (cada servicio reacciona a eventos) frente a <strong>orquestación</strong> (un coordinador dirige el proceso): la primera desacopla más, la segunda hace visible el flujo. Para procesos de negocio largos con compensaciones (sagas), la orquestación suele ser más fácil de razonar.</p>
      `,
    },
    {
      id: 'decisiones',
      title: 'Documentar decisiones: ADRs y C4',
      html: `
        <p>Un <strong>Architecture Decision Record</strong> es un documento corto que captura una decisión, su contexto y sus consecuencias. Dentro de dos años nadie recordará por qué se eligió esa cola; el ADR sí.</p>
        ${code('md', `
          # ADR-007: Usar PostgreSQL como cola de trabajos

          ## Estado
          Aceptado — 2026-03-12

          ## Contexto
          Necesitamos procesar ~2 000 trabajos/hora en segundo plano.
          El equipo es de 4 personas y ya operamos PostgreSQL.

          ## Decisión
          Usaremos una tabla con SELECT ... FOR UPDATE SKIP LOCKED
          en lugar de introducir RabbitMQ o SQS.

          ## Consecuencias
          + Sin nueva infraestructura; transacciones junto a los datos.
          − Límite práctico de ~1 000 trabajos/s; revisar si lo superamos.
          − Los workers compiten por conexiones del pool.
        `, 'docs/adr/007-cola-en-postgres.md')}
        <h3>El modelo C4</h3>
        <p>Diagramas a cuatro niveles de zoom: <strong>Contexto</strong> (el sistema y su entorno), <strong>Contenedores</strong> (apps, bases de datos, colas), <strong>Componentes</strong> (módulos dentro de un contenedor) y <strong>Código</strong>. Casi siempre bastan los dos primeros.</p>
      `,
    },
    {
      id: 'evolucion',
      title: 'Arquitectura evolutiva',
      html: `
        <ul>
          <li><strong>Pospón las decisiones irreversibles</strong> hasta tener información; haz que las reversibles sean baratas.</li>
          <li><strong>Diseña los límites, no los detalles.</strong> Unos módulos bien separados permiten cambiar casi todo lo demás.</li>
          <li><strong>Funciones de aptitud:</strong> tests automáticos que verifican propiedades arquitectónicas (p. ej. «el dominio no importa infraestructura», «el p95 &lt; 300 ms»).</li>
          <li><strong>Patrón estrangulador</strong> para migrar sistemas legados: reemplazar funcionalidad poco a poco detrás de una fachada, nunca un «big bang».</li>
        </ul>
        ${code('ts', `
          // Test de arquitectura: el dominio no puede depender de la infraestructura
          test('dominio independiente', () => {
            const imports = analizarImports('src/dominio/**/*.ts');
            expect(imports.filter(i => i.includes('/infraestructura/'))).toEqual([]);
          });
        `, 'función de aptitud')}
      `,
    },
  ],
  ai: `
    <p>Un agente puede generar un microservicio completo en minutos. Eso hace <strong>más peligrosa</strong> la mala arquitectura: puedes crear complejidad más rápido de lo que puedes entenderla.</p>
    <ul>
      <li><strong>La arquitectura es el contexto más valioso para la IA.</strong> Límites claros, módulos pequeños e interfaces explícitas permiten que un agente trabaje en una parte sin romper otras.</li>
      <li>Documenta la arquitectura (ADRs, mapa de módulos, reglas de dependencia) en el repositorio: los agentes la leerán y la respetarán mejor.</li>
      <li>Usa la IA como <strong>sparring de diseño</strong>: «propón tres alternativas para X con sus trade-offs» o «¿qué fallaría en este diseño con 100× carga?».</li>
      <li>Haz cumplir los límites con herramientas (tests de arquitectura, reglas de importación), no solo con convenciones: los agentes las romperán si nada lo impide.</li>
    </ul>
  `,
  checklist: [
    'Traduzco requisitos vagos («rápido», «fiable») en atributos de calidad medibles',
    'Explico cuándo elegir monolito modular frente a microservicios',
    'Estructuro un proyecto con arquitectura hexagonal y la regla de dependencia',
    'Identifico bounded contexts y diseño agregados que protegen invariantes',
    'Elijo entre comunicación síncrona, asíncrona y por eventos según el caso',
    'Escribo ADRs y diagramas C4 de contexto y contenedores',
    'Planifico la migración de un sistema legado con el patrón estrangulador',
  ],
  resources: [
    ['Libro', 'Fundamentals of Software Architecture', 'Richards & Ford'],
    ['Libro', 'Designing Data-Intensive Applications', 'Martin Kleppmann'],
    ['Libro', 'Domain-Driven Design Distilled', 'Vaughn Vernon'],
    ['Libro', 'Clean Architecture', 'Robert C. Martin'],
    ['Libro', 'Building Evolutionary Architectures (2ª ed.)', 'Ford, Parsons, Kua & Sadalage'],
    ['Web', 'c4model.com', 'Simon Brown'],
  ],
});

addModule({
  id: 'testing',
  n: '07',
  cat: 'Ingeniería',
  title: 'Testing y calidad',
  tagline: 'La red de seguridad que te permite cambiar código con confianza, lo escribas tú o una IA.',
  level: 'Intermedio',
  time: '3–4 semanas',
  intro: 'Los tests no existen para demostrar que el código funciona hoy, sino para que <strong>puedas cambiarlo mañana sin miedo</strong>. En la era de la IA son aún más críticos: son la especificación ejecutable que define qué es «correcto» y el mecanismo automático que detecta cuando el código generado no lo es.',
  sections: [
    {
      id: 'estrategia',
      title: 'Estrategia: la pirámide y el trofeo',
      html: `
        ${table(['Tipo', 'Qué prueba', 'Velocidad', 'Cantidad'], [
          ['Estático', 'Tipos, linters', 'Instantáneo', 'Todo el código'],
          ['Unitario', 'Una función o clase aislada', 'Milisegundos', 'Muchos'],
          ['Integración', 'Varias piezas juntas (con BD real, HTTP)', 'Segundos', 'Bastantes'],
          ['End-to-end', 'El sistema completo como un usuario', 'Minutos', 'Pocos, los flujos críticos'],
        ])}
        <p>La <strong>pirámide</strong> clásica pone la mayoría en unitarios; el <strong>trofeo</strong> (popular en frontend) da más peso a integración. Ambas coinciden en lo esencial: <strong>muchos tests rápidos y fiables, pocos tests lentos y frágiles</strong>, y elegir según dónde está el riesgo.</p>
      `,
    },
    {
      id: 'unitarios',
      title: 'Tests unitarios bien escritos',
      html: `
        <p>Estructura <strong>Arrange · Act · Assert</strong>: prepara, ejecuta, verifica. Un comportamiento por test, con un nombre que lo describa como una especificación.</p>
        ${code('ts', `
          import { describe, it, expect } from 'vitest';

          describe('Pedido', () => {
            it('aplica el envío gratis a partir de 50 €', () => {
              // Arrange
              const pedido = unPedido().conLinea('LIBRO', 2, Dinero.de(30, 'EUR')).build();
              // Act
              const total = pedido.total();
              // Assert
              expect(total).toEqual(Dinero.de(60, 'EUR'));
            });

            it('no permite confirmar un pedido vacío', () => {
              const pedido = unPedido().build();
              expect(() => pedido.confirmar()).toThrow('Pedido vacío');
            });
          });
        `, 'pedido.test.ts')}
        ${code('py', `
          import pytest

          @pytest.mark.parametrize("entrada, esperado", [
              ("ana@ejemplo.com", True),
              ("ana@", False),
              ("", False),
              ("a" * 250 + "@x.com", False),   # caso límite: longitud máxima
          ])
          def test_validar_email(entrada, esperado):
              assert validar_email(entrada) == esperado
        `, 'tests parametrizados')}
      `,
    },
    {
      id: 'dobles',
      title: 'Dobles de prueba',
      html: `
        ${table(['Tipo', 'Qué hace', 'Úsalo para'], [
          ['Dummy', 'Rellena un parámetro, nunca se usa', 'Satisfacer firmas'],
          ['Stub', 'Devuelve respuestas predefinidas', 'Controlar entradas indirectas'],
          ['Fake', 'Implementación funcional simplificada', 'Repositorio en memoria, reloj falso'],
          ['Spy', 'Registra cómo fue llamado', 'Verificar efectos (¿se envió el correo?)'],
          ['Mock', 'Spy con expectativas preprogramadas', 'Verificar interacciones con colaboradores'],
        ])}
        ${callout('warn', 'Cuidado con el exceso de mocks', 'Si cada test mockea cinco colaboradores, estás probando la implementación, no el comportamiento: cualquier refactor romperá los tests sin que haya un bug. Mockea en los bordes (red, reloj, servicios externos) y usa objetos reales o fakes dentro.')}
      `,
    },
    {
      id: 'integracion',
      title: 'Integración y end-to-end',
      html: `
        <ul>
          <li><strong>Usa dependencias reales cuando sea posible:</strong> contenedores efímeros (Testcontainers) con la misma base de datos que en producción. SQLite en tests y PostgreSQL en producción ocultan bugs.</li>
          <li><strong>Contract testing</strong> (Pact) entre servicios: el consumidor define lo que espera y el proveedor lo verifica en su CI.</li>
          <li><strong>E2E solo para recorridos críticos:</strong> registro, compra, pago. Herramientas como Playwright con selectores accesibles (<code>getByRole</code>) son mucho más estables.</li>
        </ul>
        ${code('ts', `
          import { test, expect } from '@playwright/test';

          test('un usuario puede completar una compra', async ({ page }) => {
            await page.goto('/productos/libro-1');
            await page.getByRole('button', { name: 'Añadir al carrito' }).click();
            await page.getByRole('link', { name: 'Carrito' }).click();
            await page.getByRole('button', { name: 'Pagar' }).click();
            await expect(page.getByText('¡Gracias por tu compra!')).toBeVisible();
          });
        `, 'checkout.spec.ts')}
      `,
    },
    {
      id: 'tdd',
      title: 'TDD: desarrollo guiado por tests',
      html: `
        <ol>
          <li><strong>Rojo:</strong> escribe un test pequeño que falla para el siguiente comportamiento.</li>
          <li><strong>Verde:</strong> escribe el código mínimo para que pase.</li>
          <li><strong>Refactor:</strong> mejora el diseño con la red de seguridad de los tests.</li>
        </ol>
        <p>TDD es, sobre todo, una herramienta de <strong>diseño</strong>: te obliga a pensar en la interfaz antes que en la implementación y produce código naturalmente desacoplado. No hace falta aplicarlo siempre, pero brilla en lógica de negocio con reglas claras.</p>
        ${callout('tip', 'TDD + IA', 'Es uno de los flujos más eficaces con agentes: tú escribes (o revisas a fondo) los tests que definen el comportamiento y el agente implementa hasta ponerlos en verde. Los tests son la especificación; el agente no puede «hacer trampa» si no le dejas tocarlos.')}
      `,
    },
    {
      id: 'avanzado',
      title: 'Técnicas avanzadas',
      html: `
        ${cards([
          ['Property-based', 'Propiedades, no ejemplos', 'Genera cientos de entradas aleatorias y comprueba invariantes. Encuentra casos límite que no imaginarías.'],
          ['Mutation testing', 'Testear los tests', 'Introduce bugs artificiales; si ningún test falla, tus tests no protegen esa lógica (Stryker, mutmut).'],
          ['Snapshot', 'Comparar con una salida guardada', 'Útil para salidas grandes y estables; peligroso si se actualizan sin mirar.'],
          ['Golden / aprobación', 'Caracterizar código legado', 'Captura el comportamiento actual antes de refactorizar código sin tests.'],
        ])}
        ${code('ts', `
          import fc from 'fast-check';

          test('ordenar es idempotente y conserva los elementos', () => {
            fc.assert(fc.property(fc.array(fc.integer()), (arr) => {
              const una = ordenar(arr);
              expect(ordenar(una)).toEqual(una);           // idempotente
              expect(una.length).toBe(arr.length);         // no pierde elementos
              for (let i = 1; i < una.length; i++) {
                expect(una[i - 1]).toBeLessThanOrEqual(una[i]);
              }
            }));
          });
        `, 'property-based testing')}
      `,
    },
    {
      id: 'buenos',
      title: 'Qué hace bueno a un test',
      html: `
        <ul>
          <li><strong>Falla cuando hay un bug</strong> y solo entonces. Un test que nunca puede fallar es decoración.</li>
          <li><strong>Prueba comportamiento observable</strong>, no detalles internos: puedes refactorizar sin tocarlo.</li>
          <li><strong>Es determinista.</strong> Controla el reloj, la aleatoriedad y la concurrencia. Un test intermitente (<em>flaky</em>) destruye la confianza en toda la suite: arréglalo o elimínalo.</li>
          <li><strong>Es rápido</strong> para ejecutarse constantemente.</li>
          <li><strong>Se lee como documentación:</strong> el nombre y el cuerpo explican la regla de negocio.</li>
        </ul>
        ${callout('info', 'Cobertura no es calidad', 'El 100 % de cobertura solo significa que cada línea se ejecutó, no que se verificó. Úsala para encontrar zonas sin probar, nunca como objetivo en sí.')}
      `,
    },
  ],
  ai: `
    <p>Los tests son tu <strong>principal herramienta de control</strong> sobre el código generado. Pero cuidado: la IA también genera tests, y los tests generados tienen fallos característicos.</p>
    <ul>
      <li><strong>Tests tautológicos:</strong> mockean la función bajo prueba o verifican que el mock devuelve lo que se le dijo. Pasan siempre y no prueban nada.</li>
      <li><strong>Tests que copian la implementación:</strong> recalculan el resultado esperado con la misma lógica (y el mismo bug) que el código.</li>
      <li><strong>Agentes que «arreglan» tests</strong> cambiando la aserción para que coincida con el código erróneo. Revisa cada cambio en un test con lupa.</li>
      <li>Haz que el agente ejecute la suite tras cada cambio: <strong>un bucle de verificación automático</strong> es lo que convierte a un agente en algo fiable.</li>
    </ul>
    ${code('ts', `
      vi.mock('./calcularDescuento', () => ({ calcularDescuento: () => 10 }));
      it('calcula el descuento', () => {
        expect(calcularDescuento(pedido)).toBe(10);  // prueba el mock, no el código
      });
    `, '✗ test generado que no prueba nada')}
  `,
  checklist: [
    'Diseño una estrategia de tests según el riesgo (unitario, integración, E2E)',
    'Escribo tests con estructura AAA y nombres que describen el comportamiento',
    'Distingo stub, fake, spy y mock y evito el exceso de mocks',
    'Pruebo contra dependencias reales con contenedores efímeros',
    'Practico TDD en lógica de negocio y entiendo su valor de diseño',
    'Uso property-based testing para encontrar casos límite',
    'Detecto tests tautológicos o débiles, incluidos los generados por IA',
    'Elimino o arreglo tests intermitentes en lugar de tolerarlos',
  ],
  resources: [
    ['Libro', 'Unit Testing: Principles, Practices, and Patterns', 'Vladimir Khorikov'],
    ['Libro', 'Test-Driven Development: By Example', 'Kent Beck'],
    ['Libro', 'Growing Object-Oriented Software, Guided by Tests', 'Freeman & Pryce'],
    ['Libro', 'Working Effectively with Legacy Code', 'Michael Feathers'],
    ['Herramienta', 'Vitest · pytest · Playwright · Testcontainers', 'El stack de testing moderno'],
    ['Artículo', 'Test Desiderata', 'Kent Beck'],
  ],
});

addModule({
  id: 'git',
  n: '08',
  cat: 'Ingeniería',
  title: 'Git y colaboración',
  tagline: 'Control de versiones, flujos de trabajo y code review: el software se construye en equipo.',
  level: 'Base → Intermedio',
  time: '2 semanas',
  intro: 'Git es la memoria del proyecto y el lenguaje de la colaboración. Dominarlo de verdad (no solo <code>add</code>, <code>commit</code>, <code>push</code>) te permite experimentar sin miedo, entender por qué el código es como es y rescatar cualquier situación. Y el <strong>code review</strong> es probablemente el mecanismo de calidad y aprendizaje más potente de un equipo.',
  sections: [
    {
      id: 'modelo',
      title: 'El modelo mental de Git',
      html: `
        <ul>
          <li>Un <strong>commit</strong> es una instantánea completa del proyecto más metadatos y un puntero a su(s) padre(s).</li>
          <li>Los commits forman un <strong>grafo dirigido acíclico</strong> (DAG).</li>
          <li>Una <strong>rama</strong> es solo un puntero móvil a un commit. Crear ramas es gratis.</li>
          <li><strong>HEAD</strong> indica dónde estás ahora.</li>
          <li>Tres zonas: <strong>directorio de trabajo</strong> → <strong>staging</strong> (<code>git add</code>) → <strong>repositorio</strong> (<code>git commit</code>).</li>
        </ul>
        ${callout('tip', 'Si entiendes esto, entiendes Git', 'Merge, rebase, reset y cherry-pick son solo formas de crear commits nuevos o mover punteros en el grafo. Visualízalo con <code>git log --oneline --graph --all</code>.')}
      `,
    },
    {
      id: 'diario',
      title: 'El flujo diario',
      html: `
        ${code('bash', `
          git switch -c feat/filtro-pedidos     # nueva rama desde la actual
          git status                            # qué ha cambiado
          git diff                              # revisa ANTES de añadir
          git add -p                            # añade por fragmentos, revisando cada uno
          git commit -m "feat(pedidos): filtrar por estado"
          git fetch origin
          git rebase origin/main                # actualiza tu rama sobre main
          git push -u origin feat/filtro-pedidos
        `, 'flujo de una funcionalidad')}
        <p><code>git add -p</code> es un hábito excelente: te obliga a revisar cada cambio antes de confirmarlo y evita commits con restos de depuración.</p>
      `,
    },
    {
      id: 'estrategias',
      title: 'Estrategias de ramas',
      html: `
        ${table(['Estrategia', 'Cómo', 'Cuándo'], [
          ['<strong>Trunk-based</strong>', 'Ramas muy cortas (horas o 1–2 días) que se integran en main continuamente; lo inacabado se oculta tras feature flags', 'Equipos con CI/CD sólido; la opción recomendada por la evidencia (DORA)'],
          ['<strong>GitHub flow</strong>', 'Rama por funcionalidad → PR → merge a main → deploy', 'La mayoría de equipos y proyectos'],
          ['<strong>Git flow</strong>', 'Ramas develop, release, hotfix…', 'Software con versiones empaquetadas; demasiado pesado para servicios web'],
        ])}
        <p>La regla de oro: <strong>integra pronto y a menudo</strong>. Una rama que vive tres semanas es un merge doloroso garantizado.</p>
      `,
    },
    {
      id: 'commits',
      title: 'Buenos commits',
      html: `
        <ul>
          <li><strong>Atómicos:</strong> un cambio lógico por commit. Facilita revisar, revertir y hacer bisect.</li>
          <li><strong>El mensaje explica el porqué:</strong> el diff ya muestra el qué.</li>
          <li><strong>Conventional Commits</strong> permite generar changelogs y versiones automáticamente.</li>
        </ul>
        ${code('txt', `
          fix(pagos): reintentar cobros rechazados por timeout del proveedor

          El proveedor devuelve 504 en ~0,3 % de cobros durante picos, aunque
          el cargo no se realiza. Reintentamos hasta 3 veces con backoff
          exponencial usando la misma clave de idempotencia para no cobrar
          dos veces.

          Refs: PAY-231
        `, '✓ mensaje de commit')}
        ${table(['Tipo', 'Uso'], [
          ['<code>feat</code>', 'Nueva funcionalidad'],
          ['<code>fix</code>', 'Corrección de bug'],
          ['<code>refactor</code>', 'Cambio de estructura sin cambio de comportamiento'],
          ['<code>test</code> / <code>docs</code> / <code>chore</code>', 'Tests, documentación, mantenimiento'],
          ['<code>perf</code>', 'Mejora de rendimiento'],
        ])}
      `,
    },
    {
      id: 'rescate',
      title: 'Rescates y superpoderes',
      html: `
        ${code('bash', `
          git reflog                      # historial de dónde estuvo HEAD: recupera "commits perdidos"
          git revert <sha>                # deshace un commit creando otro (seguro en ramas compartidas)
          git reset --soft HEAD~1         # deshace el último commit, conserva los cambios
          git commit --fixup <sha>        # corrección para un commit anterior…
          git rebase -i --autosquash main # …que se fusiona al limpiar el historial
          git stash push -m "wip"         # aparca cambios temporalmente
          git bisect start                # búsqueda binaria del commit que introdujo un bug
          git bisect bad && git bisect good v2.3.0
          git log -S "calcularIVA" -p     # ¿qué commits añadieron o quitaron este texto?
          git blame -w -C archivo.ts      # quién y cuándo cambió cada línea (ignorando movimientos)
        `, 'comandos de rescate')}
        ${callout('warn', 'Nunca reescribas historia compartida', 'Rebase, reset y push --force reescriben el historial. En ramas que otros usan (main), usa revert. Si necesitas forzar en tu propia rama, usa <code>--force-with-lease</code>.')}
      `,
    },
    {
      id: 'review',
      title: 'Pull requests y code review',
      html: `
        <h3>Como autor</h3>
        <ul>
          <li><strong>PRs pequeños</strong> (idealmente &lt; 400 líneas). La calidad de la revisión cae en picado con el tamaño.</li>
          <li><strong>Descripción útil:</strong> qué problema resuelve, cómo, cómo probarlo, capturas si hay UI, riesgos.</li>
          <li><strong>Revísate primero</strong> leyendo tu propio diff como si fuera de otro.</li>
        </ul>
        <h3>Como revisor</h3>
        <ol>
          <li><strong>¿Resuelve el problema correcto?</strong> ¿El enfoque tiene sentido?</li>
          <li><strong>Corrección:</strong> casos límite, errores, concurrencia, seguridad.</li>
          <li><strong>Diseño y legibilidad:</strong> ¿lo entenderá alguien nuevo?</li>
          <li><strong>Tests:</strong> ¿protegen el comportamiento nuevo?</li>
          <li>Estilo: solo si no lo cubre ya el linter.</li>
        </ol>
        ${callout('tip', 'El tono importa', 'Comenta sobre el código, no sobre la persona. Pregunta en vez de ordenar («¿qué pasa si la lista está vacía?»). Marca lo opcional como <em>nit:</em>. Y reconoce lo que está bien hecho.')}
      `,
    },
  ],
  ai: `
    <p>Con agentes, Git se convierte en tu <strong>sistema de puntos de control</strong>. Cada paso del agente debería poder deshacerse con un comando.</p>
    <ul>
      <li><strong>Commit antes de dejar trabajar a un agente</strong> y commits frecuentes después de cada paso validado. Si se desvía, vuelves atrás en segundos.</li>
      <li>Usa <strong>worktrees</strong> (<code>git worktree add</code>) para tener varios agentes trabajando en paralelo en ramas distintas sin pisarse.</li>
      <li>El volumen de código generado <strong>dispara el tamaño de los PRs</strong>. Exige igualmente PRs pequeños: un PR de 3 000 líneas no se revisa, se aprueba a ciegas.</li>
      <li>La revisión asistida por IA es útil como primer filtro, pero <strong>no sustituye la revisión humana</strong> de diseño, intención y riesgo.</li>
      <li>Revisa el código generado con el mismo rigor que el de un compañero nuevo: el autor del commit eres tú.</li>
    </ul>
  `,
  checklist: [
    'Explico commits, ramas y HEAD como un grafo de punteros',
    'Uso git add -p y reviso el diff antes de cada commit',
    'Escribo commits atómicos con mensajes que explican el porqué',
    'Uso rebase para mantener mi rama al día y sé cuándo no usarlo',
    'Recupero trabajo «perdido» con reflog y deshago cambios con revert',
    'Localizo el commit que introdujo un bug con git bisect',
    'Abro PRs pequeños con descripciones útiles',
    'Hago code reviews centrados en corrección y diseño, con buen tono',
  ],
  resources: [
    ['Libro', 'Pro Git', 'Chacon & Straub (gratuito online)'],
    ['Web', 'Learn Git Branching', 'Tutorial visual interactivo'],
    ['Web', 'Conventional Commits', 'conventionalcommits.org'],
    ['Guía', 'Google Engineering Practices: Code Review', 'google.github.io/eng-practices'],
    ['Web', 'trunkbaseddevelopment.com', 'Paul Hammant'],
    ['Libro', 'Accelerate', 'Forsgren, Humble & Kim'],
  ],
});

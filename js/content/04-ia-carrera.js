/* Módulos 14–16 · IA y carrera */

addModule({
  id: 'ia',
  n: '14',
  cat: 'IA',
  title: 'Desarrollar con IA',
  tagline: 'Cómo trabajar con asistentes y agentes de programación sin perder calidad, criterio ni aprendizaje.',
  level: 'Todos los niveles',
  time: 'Continuo',
  intro: 'Los agentes de IA ya escriben buena parte del código en muchos equipos. Eso no elimina al desarrollador: <strong>cambia su trabajo</strong>. Pasas de teclear a especificar, dirigir, verificar e integrar. Quien domina este nuevo flujo multiplica su productividad; quien acepta código sin entenderlo acumula deuda, bugs y vulnerabilidades a una velocidad sin precedentes.',
  sections: [
    {
      id: 'panorama',
      title: 'El panorama: de autocompletar a agentes',
      html: `
        ${table(['Nivel', 'Qué hace', 'Tu papel'], [
          ['Autocompletado', 'Sugiere la siguiente línea o bloque', 'Escribes; aceptas o rechazas sugerencias'],
          ['Chat', 'Responde preguntas y genera fragmentos', 'Copias, adaptas e integras'],
          ['Agente en el editor/terminal', 'Lee el repositorio, edita varios archivos, ejecuta comandos y tests', 'Especificas, supervisas y revisas'],
          ['Agentes en segundo plano', 'Trabajan en paralelo en tareas completas y abren PRs', 'Defines tareas, revisas resultados, integras'],
        ])}
        ${table(['La IA suele hacerlo bien', 'La IA suele fallar en'], [
          ['Boilerplate, CRUD, configuración, scripts', 'Requisitos implícitos que no le contaste'],
          ['Traducir entre lenguajes o frameworks', 'Contexto de negocio y decisiones históricas'],
          ['Tests a partir de una especificación clara', 'Concurrencia, fallos parciales, rendimiento a escala'],
          ['Explicar código desconocido', 'Seguridad si no se le exige y verifica'],
          ['Refactorings mecánicos con tests', 'Saber cuándo parar y pedir aclaración'],
          ['Primeros borradores de diseño y documentación', 'APIs y librerías recientes o poco comunes (las inventa)'],
        ])}
      `,
    },
    {
      id: 'rol',
      title: 'Tu nuevo rol: de autor a director técnico',
      html: `
        <p>Las habilidades que <strong>suben de valor</strong> son justamente las que la IA no sustituye:</p>
        ${cards([
          ['↑', 'Definir el problema', 'Entender qué necesita el usuario y traducirlo a especificaciones precisas y verificables.'],
          ['↑', 'Diseño y arquitectura', 'Decidir la estructura, los límites y los trade-offs. La IA propone; tú decides.'],
          ['↑', 'Leer y revisar código', 'Detectar rápido lo incorrecto, lo inseguro y lo innecesario en grandes volúmenes de código.'],
          ['↑', 'Verificación', 'Tests, tipos, observabilidad: sistemas que comprueban automáticamente que lo generado es correcto.'],
          ['↑', 'Depurar sistemas', 'Cuando algo falla en producción, alguien tiene que entender el sistema completo.'],
          ['↑', 'Comunicación', 'Escribir con claridad: para personas y para modelos es la misma habilidad.'],
        ], 3)}
        ${quote('La IA es un amplificador: hace mejores a los buenos ingenieros y más peligrosos a los descuidados.')}
      `,
    },
    {
      id: 'contexto',
      title: 'Ingeniería de contexto',
      html: `
        <p>La calidad de la salida depende sobre todo del <strong>contexto</strong> que recibe el modelo: qué archivos ve, qué convenciones conoce, qué restricciones le das. La mayoría de «la IA no sirve» son en realidad «la IA no sabía lo que yo sabía».</p>
        <h3>Archivo de instrucciones del repositorio</h3>
        <p>La mayoría de agentes leen un archivo de instrucciones en la raíz del proyecto (por ejemplo <code>CLAUDE.md</code> o <code>AGENTS.md</code>). Es la forma más rentable de mejorar todo lo que generan:</p>
        ${code('md', `
          # Proyecto: API de pedidos

          ## Comandos
          - Instalar: \`pnpm install\`
          - Tests: \`pnpm test\` (ejecútalos SIEMPRE tras cada cambio)
          - Lint y tipos: \`pnpm check\`

          ## Arquitectura
          - Hexagonal: src/dominio no importa NADA de src/infraestructura
          - Casos de uso en src/aplicacion, uno por archivo
          - Validación de entrada con Zod en los controladores

          ## Convenciones
          - Dinero siempre como value object Dinero (céntimos, nunca float)
          - Errores de negocio: clases que extienden ErrorDominio
          - Nada de dependencias nuevas sin preguntar

          ## Seguridad
          - Consultas siempre parametrizadas
          - Comprobar que el recurso pertenece al usuario en cada endpoint
        `, 'CLAUDE.md / AGENTS.md')}
        <h3>Principios del buen contexto</h3>
        <ul>
          <li><strong>Específico mejor que exhaustivo:</strong> un contexto saturado degrada los resultados.</li>
          <li><strong>Señala ejemplos existentes:</strong> «sigue el patrón de <code>crear-pedido.ts</code>» vale más que un párrafo de explicación.</li>
          <li><strong>Da el porqué de las restricciones:</strong> el modelo generaliza mejor si entiende la razón.</li>
          <li><strong>Mantenlo vivo:</strong> cuando el agente cometa un error recurrente, añade una línea al archivo.</li>
        </ul>
      `,
    },
    {
      id: 'flujo',
      title: 'Un flujo de trabajo con agentes',
      html: `
        <ol>
          <li><strong>Explorar:</strong> pide al agente que lea el código relevante y te explique cómo funciona antes de cambiar nada.</li>
          <li><strong>Planificar:</strong> pide un plan paso a paso. Revísalo y corrígelo: es mucho más barato corregir un plan que 500 líneas de código.</li>
          <li><strong>Definir la verificación:</strong> ¿qué tests deben pasar?, ¿cómo sabremos que está bien? Si puedes, escribe o revisa los tests primero.</li>
          <li><strong>Implementar en pasos pequeños</strong>, ejecutando tests y linters tras cada paso. Haz commit de cada paso validado.</li>
          <li><strong>Revisar el diff completo</strong> como si fuera el PR de un compañero nuevo.</li>
          <li><strong>Iterar o descartar:</strong> si se ha desviado mucho, vuelve al último commit bueno y reformula. No sigas «parcheando» una dirección equivocada.</li>
        </ol>
        ${callout('tip', 'Tareas del tamaño adecuado', 'Una buena tarea para un agente tiene un objetivo claro, un alcance acotado y un criterio de éxito verificable automáticamente. «Mejora la app» es una mala tarea; «añade paginación por cursor a GET /pedidos con tests» es una buena.')}
      `,
    },
    {
      id: 'pedir',
      title: 'Cómo pedir',
      html: `
        ${code('txt', `
          haz un endpoint para los pedidos
        `, '✗ prompt vago')}
        ${code('txt', `
          Añade GET /v1/clientes/:id/pedidos al router de src/entrada/http.

          Requisitos:
          - Solo puede consultarlo el propio cliente o un admin (403 si no).
          - Filtro opcional ?estado=pagado|enviado. Valida con Zod.
          - Paginación por cursor (limit por defecto 20, máximo 100),
            igual que en GET /v1/productos.
          - Respuesta: { items, siguienteCursor }.

          Antes de implementar, muéstrame el plan y los casos de test.
          Ejecuta pnpm test y pnpm check al terminar. No añadas dependencias.
        `, '✓ prompt con contexto, restricciones y verificación')}
        <p>Un buen pedido incluye: <strong>objetivo</strong>, <strong>contexto</strong> (dónde, qué patrón seguir), <strong>restricciones</strong> (seguridad, rendimiento, lo que no debe hacer), <strong>criterio de éxito</strong> y <strong>formato</strong> (plan primero, solo el diff, etc.).</p>
      `,
    },
    {
      id: 'verificar',
      title: 'Verificar el código generado',
      html: `
        <p>El código generado tiene fallos característicos. Busca activamente:</p>
        ${table(['Fallo típico', 'Qué buscar'], [
          ['APIs inventadas', 'Métodos u opciones que no existen en esa versión de la librería'],
          ['Paquetes alucinados', 'Dependencias con nombres plausibles que no existen (o que un atacante registró)'],
          ['Errores tragados', '<code>try/catch</code> vacíos o que devuelven valores por defecto silenciosamente'],
          ['Tests tautológicos', 'Tests que mockean lo que prueban o que se modificaron para pasar'],
          ['Casos límite ignorados', 'Listas vacías, nulos, concurrencia, zonas horarias, Unicode'],
          ['Seguridad', 'Falta de autorización por objeto, concatenación en SQL/shell, secretos en código'],
          ['Sobre-ingeniería', 'Capas, opciones y abstracciones que nadie pidió'],
          ['Duplicación', 'Reimplementa utilidades que ya existen en el proyecto'],
          ['Cambios fuera de alcance', 'Archivos modificados que no tenían que ver con la tarea'],
        ])}
        ${callout('warn', 'La regla de oro', 'Si no puedes explicar qué hace cada línea y por qué, no está listo para hacer merge. «Lo generó la IA» no es una justificación válida en un incidente.')}
      `,
    },
    {
      id: 'riesgos',
      title: 'Riesgos y trampas',
      html: `
        ${cards([
          ['Riesgo', 'Atrofia de habilidades', 'Si nunca resuelves nada sin ayuda, dejas de poder juzgar las soluciones. Practica sin IA a propósito.'],
          ['Riesgo', 'Deuda acelerada', 'Generar es tan barato que se acumula código que nadie entiende. Borra sin piedad lo que no aporta.'],
          ['Riesgo', 'Datos y privacidad', 'No envíes código propietario, datos de clientes ni secretos a herramientas no aprobadas por tu organización.'],
          ['Riesgo', 'Exceso de confianza', 'El código generado parece seguro de sí mismo y bien formateado incluso cuando está mal.'],
          ['Riesgo', 'Licencias', 'Conoce la política de tu empresa sobre código generado y su procedencia.'],
          ['Riesgo', 'Agentes con demasiados permisos', 'Un agente con acceso a producción, credenciales o borrado es un riesgo serio. Mínimo privilegio también aquí.'],
        ], 3)}
      `,
    },
    {
      id: 'medir',
      title: 'Medir el impacto real',
      html: `
        <p>La sensación de productividad no es productividad. Hay estudios en los que desarrolladores con IA <em>creían</em> ir más rápido y en realidad iban más lentos. Mide:</p>
        <ul>
          <li><strong>Lead time y frecuencia de despliegue</strong> (¿entregamos antes?).</li>
          <li><strong>Tasa de fallos y bugs escapados</strong> (¿entregamos peor?).</li>
          <li><strong>Tiempo de revisión y tamaño de PRs</strong> (¿estamos trasladando el cuello de botella a la revisión?).</li>
          <li><strong>Código eliminado o reescrito</strong> poco después de escribirse (churn).</li>
        </ul>
      `,
    },
  ],
  ai: `
    <p>Este módulo entero trata de la IA, así que aquí va la síntesis en una frase: <strong>usa la IA para ir más rápido en lo que ya sabes hacer y para aprender más rápido lo que no sabes, pero nunca para saltarte entender.</strong></p>
    <ul>
      <li>Para aprender: pide explicaciones, ejemplos, preguntas de repaso y críticas a tu código.</li>
      <li>Para producir: especifica, acota, verifica automáticamente y revisa.</li>
      <li>Para crecer: invierte el tiempo ahorrado en lo que la IA no hace bien: diseño, producto, comunicación y comprensión profunda de sistemas.</li>
    </ul>
  `,
  checklist: [
    'Conozco qué tareas delegar a un agente y cuáles no',
    'Mantengo un archivo de instrucciones del repositorio útil y actualizado',
    'Pido planes antes de implementaciones y los corrijo',
    'Escribo prompts con objetivo, contexto, restricciones y criterio de éxito',
    'Trabajo en pasos pequeños con tests y commits tras cada paso',
    'Detecto APIs inventadas, paquetes alucinados y tests tautológicos',
    'Reviso todo el diff generado y puedo explicar cada línea',
    'Practico regularmente sin IA para mantener mi criterio',
    'Respeto las políticas de datos y seguridad al usar herramientas de IA',
  ],
  resources: [
    ['Guía', 'Documentación de tu agente de programación', 'Buenas prácticas oficiales (Claude Code, Copilot, Cursor…)'],
    ['Libro', 'AI Engineering', 'Chip Huyen'],
    ['Artículo', 'Building effective agents', 'Anthropic Engineering'],
    ['Web', 'Simon Willison’s Weblog', 'Análisis práctico y riguroso del uso de LLMs'],
    ['Informe', 'DORA State of AI-assisted Software Development', 'Google Cloud'],
    ['Libro', 'The Pragmatic Programmer', 'Thomas & Hunt (más vigente que nunca)'],
  ],
});

addModule({
  id: 'llm',
  n: '15',
  cat: 'IA',
  title: 'Construir productos con LLMs',
  tagline: 'Integrar modelos de lenguaje en software real: RAG, herramientas, agentes, evaluaciones y producción.',
  level: 'Intermedio → Avanzado',
  time: '4–6 semanas',
  intro: 'Saber usar la IA para programar es una cosa; saber <strong>construir software que use IA</strong> es otra, y cada vez más demandada. Los LLM son componentes probabilísticos, lentos y caros dentro de sistemas que deben ser fiables. Integrarlos bien es, sobre todo, buena ingeniería de software clásica aplicada a una pieza nueva.',
  sections: [
    {
      id: 'conceptos',
      title: 'Cómo funciona un LLM (lo que necesitas saber)',
      html: `
        ${cards([
          ['Tokens', 'La unidad de todo', 'El texto se divide en tokens (~¾ de palabra en inglés). Se paga, se limita y se mide en tokens.'],
          ['Ventana de contexto', 'Lo que el modelo «ve»', 'Instrucciones + historial + documentos + respuesta. Todo lo que no está ahí, no existe para el modelo.'],
          ['No determinismo', 'Misma entrada, salidas distintas', 'Diseña para la variabilidad: validación, reintentos y evaluaciones estadísticas.'],
          ['Alucinaciones', 'Plausible no es verdadero', 'El modelo genera texto probable. Ancla las respuestas en datos (RAG) y verifica.'],
        ])}
        <p>Elige el modelo por tarea: los modelos grandes razonan mejor; los pequeños son más rápidos y baratos. Muchas aplicaciones combinan ambos (un modelo pequeño clasifica, uno grande resuelve los casos difíciles).</p>
      `,
    },
    {
      id: 'integrar',
      title: 'Integrar un modelo como cualquier dependencia',
      html: `
        <p>Trata el LLM como un servicio externo: detrás de un puerto propio, con timeouts, reintentos, validación de la salida y observabilidad.</p>
        ${code('ts', `
          import { z } from 'zod';

          const Clasificacion = z.object({
            categoria: z.enum(['facturacion', 'tecnico', 'cuenta', 'otro']),
            urgencia: z.enum(['baja', 'media', 'alta']),
            resumen: z.string().max(200),
          });

          // Puerto propio: el dominio no sabe qué proveedor ni qué modelo hay detrás
          interface ModeloLenguaje {
            generarJSON(params: { sistema: string; usuario: string; esquema: object }): Promise<unknown>;
          }

          export async function clasificarTicket(llm: ModeloLenguaje, texto: string) {
            const crudo = await conReintentos(() =>
              llm.generarJSON({
                sistema: 'Clasificas tickets de soporte. Responde solo con el JSON pedido.',
                usuario: '<ticket>\\n' + texto + '\\n</ticket>',   // datos delimitados
                esquema: zodToJsonSchema(Clasificacion),
              }),
            );
            const resultado = Clasificacion.safeParse(crudo);   // nunca confíes en la salida
            if (!resultado.success) return { categoria: 'otro', urgencia: 'media', resumen: '' };
            return resultado.data;
          }
        `, 'salida estructurada y validada')}
        ${callout('tip', 'Salidas estructuradas', 'Siempre que el resultado lo consuma código (no una persona), pide JSON con un esquema y valídalo. Los principales proveedores ofrecen modos de salida estructurada que lo garantizan a nivel de API.')}
      `,
    },
    {
      id: 'rag',
      title: 'RAG: responder con tus datos',
      html: `
        <p><strong>Retrieval-Augmented Generation</strong>: en lugar de esperar que el modelo «sepa» algo, recuperas los documentos relevantes y se los das como contexto.</p>
        <ol>
          <li><strong>Ingesta:</strong> divide los documentos en fragmentos (chunks) con sentido propio y metadatos (fuente, fecha, permisos).</li>
          <li><strong>Indexado:</strong> calcula embeddings (vectores que capturan significado) y guárdalos en un índice vectorial; combínalo con búsqueda por palabras clave (búsqueda híbrida).</li>
          <li><strong>Recuperación:</strong> busca los fragmentos más relevantes para la pregunta, filtrando por permisos del usuario.</li>
          <li><strong>Reordenación</strong> (reranking) opcional para mejorar la precisión.</li>
          <li><strong>Generación:</strong> el modelo responde usando solo esos fragmentos y cita las fuentes.</li>
        </ol>
        ${callout('warn', 'El fallo más común no es el modelo', 'Casi siempre es la recuperación: chunks mal cortados, documentos desactualizados o búsqueda que no encuentra lo relevante. Evalúa la recuperación por separado de la generación.')}
      `,
    },
    {
      id: 'agentes',
      title: 'Herramientas, agentes y MCP',
      html: `
        <p>Con <strong>tool use</strong>, el modelo puede decidir llamar a funciones que tú defines (buscar en la BD, consultar una API). Un <strong>agente</strong> es un bucle: el modelo elige una herramienta, la ejecutas, le devuelves el resultado y repite hasta terminar.</p>
        ${code('py', `
          def ejecutar_agente(objetivo: str, herramientas: dict, max_pasos: int = 10):
              mensajes = [{"rol": "usuario", "contenido": objetivo}]
              for _ in range(max_pasos):                      # límite duro de iteraciones
                  respuesta = llm.responder(mensajes, herramientas=esquemas(herramientas))
                  if not respuesta.llamadas_herramienta:
                      return respuesta.texto                  # terminado
                  for llamada in respuesta.llamadas_herramienta:
                      if llamada.nombre in ACCIONES_SENSIBLES and not confirmar_con_humano(llamada):
                          resultado = "El usuario rechazó esta acción."
                      else:
                          resultado = herramientas[llamada.nombre](**llamada.argumentos)
                      mensajes.append(resultado_herramienta(llamada.id, resultado))
              raise LimiteDePasosAlcanzado()
        `, 'el bucle de un agente')}
        <ul>
          <li><strong>Empieza por lo más simple:</strong> una llamada bien diseñada, luego un flujo fijo (cadena de pasos) y solo después un agente autónomo, si de verdad hace falta.</li>
          <li><strong>Diseña bien las herramientas:</strong> nombres y descripciones claras, parámetros tipados y errores que expliquen cómo corregirse.</li>
          <li><strong>MCP (Model Context Protocol)</strong> es un estándar abierto para exponer herramientas y datos a cualquier aplicación de IA compatible: escribes el servidor una vez y lo usan muchos clientes.</li>
          <li><strong>Humano en el bucle</strong> para acciones irreversibles: pagos, envíos, borrados.</li>
        </ul>
      `,
    },
    {
      id: 'evals',
      title: 'Evaluaciones (evals)',
      html: `
        <p>Sin evals no sabes si un cambio de prompt o de modelo mejora o empeora tu producto. Son los <strong>tests de las aplicaciones con LLM</strong>.</p>
        ${cards([
          ['1', 'Conjunto de referencia', 'Decenas o cientos de casos reales con la salida esperada o criterios de calidad. Incluye casos difíciles y adversarios.'],
          ['2', 'Verificación por código', 'Cuando se puede: ¿el JSON es válido?, ¿la categoría coincide?, ¿cita una fuente existente?'],
          ['3', 'LLM como juez', 'Un modelo evalúa con una rúbrica concreta. Calíbralo contra juicios humanos antes de fiarte.'],
          ['4', 'En CI y producción', 'Ejecuta las evals en cada cambio y muestrea tráfico real para detectar regresiones.'],
        ])}
        ${code('py', `
          CASOS = cargar_jsonl("evals/clasificacion.jsonl")   # [{"texto": ..., "esperado": ...}]

          def test_precision_clasificacion():
              aciertos = sum(clasificar(c["texto"]).categoria == c["esperado"] for c in CASOS)
              precision = aciertos / len(CASOS)
              assert precision >= 0.92, f"Precisión {precision:.0%} por debajo del umbral"
        `, 'eval como test')}
      `,
    },
    {
      id: 'produccion',
      title: 'En producción',
      html: `
        ${table(['Aspecto', 'Prácticas'], [
          ['Coste', 'Mide tokens por petición y por usuario; usa modelos pequeños donde basten; cachea prompts y respuestas repetidas'],
          ['Latencia', 'Streaming de la respuesta, llamadas en paralelo, procesamiento por lotes para tareas no interactivas'],
          ['Fiabilidad', 'Timeouts, reintentos, proveedor o modelo de respaldo, límites de tasa'],
          ['Observabilidad', 'Registra prompts, respuestas, herramientas usadas, tokens y latencia (respetando la privacidad)'],
          ['Seguridad', 'Defensas frente a prompt injection, mínimo privilegio en herramientas, validación de salidas'],
          ['Privacidad', 'Qué datos envías, a quién y con qué retención; anonimiza cuando sea posible'],
          ['Experiencia', 'Muestra incertidumbre, cita fuentes, permite corregir y da salida a un humano'],
        ])}
      `,
    },
  ],
  ai: `
    <p>Construir con LLMs es un campo que cambia cada pocos meses. Lo que perdura son los principios de ingeniería:</p>
    <ul>
      <li><strong>Aísla al proveedor</strong> detrás de tus propias interfaces: los modelos y precios cambian constantemente.</li>
      <li><strong>Evalúa con datos, no con impresiones:</strong> «parece que funciona mejor» no es una métrica.</li>
      <li><strong>La simplicidad gana:</strong> la mayoría de problemas se resuelven con una buena llamada y buen contexto, no con sistemas multiagente.</li>
      <li><strong>Consulta la documentación oficial</strong> del proveedor: las APIs, modelos y capacidades evolucionan más rápido que cualquier curso.</li>
    </ul>
  `,
  checklist: [
    'Explico tokens, ventana de contexto, no determinismo y alucinaciones',
    'Integro un LLM detrás de un puerto propio con timeouts y reintentos',
    'Uso salidas estructuradas y valido la respuesta con un esquema',
    'Construyo un sistema RAG y evalúo la recuperación por separado',
    'Implemento un bucle de agente con límites y confirmación humana',
    'Expongo herramientas mediante MCP o tool use con buenas descripciones',
    'Mantengo un conjunto de evals que se ejecuta en CI',
    'Controlo coste, latencia, privacidad y seguridad en producción',
  ],
  resources: [
    ['Libro', 'AI Engineering', 'Chip Huyen'],
    ['Libro', 'Prompt Engineering for LLMs', 'Berryman & Ziegler'],
    ['Artículo', 'Building effective agents', 'Anthropic Engineering'],
    ['Web', 'modelcontextprotocol.io', 'Especificación y SDKs de MCP'],
    ['Web', 'Documentación oficial de los proveedores', 'Anthropic, OpenAI, Google: guías de prompting, tool use y evals'],
    ['Artículo', 'Your AI Product Needs Evals', 'Hamel Husain'],
  ],
});

addModule({
  id: 'carrera',
  n: '16',
  cat: 'Carrera',
  title: 'Habilidades profesionales y carrera',
  tagline: 'Comunicación, producto, estimación, trabajo en equipo y aprendizaje continuo: lo que multiplica tu impacto.',
  level: 'Todos los niveles',
  time: 'Continuo',
  intro: 'A partir de cierto punto, lo que limita tu impacto no es tu código, sino <strong>tu capacidad de entender problemas, comunicar, decidir y trabajar con otros</strong>. Con la IA abaratando la escritura de código, estas habilidades son ahora el principal diferenciador entre desarrolladores.',
  sections: [
    {
      id: 'comunicacion',
      title: 'Comunicación y escritura técnica',
      html: `
        <p>Escribir bien es pensar bien. Los mejores ingenieros escriben documentos de diseño claros, PRs que se entienden solos y mensajes que no necesitan una reunión.</p>
        <ul>
          <li><strong>Lo importante primero:</strong> conclusión o petición en la primera frase; el contexto después.</li>
          <li><strong>Conoce a tu lector:</strong> el mismo incidente se explica distinto a tu equipo, a producto y a dirección.</li>
          <li><strong>Concreto mejor que abstracto:</strong> «el checkout tarda 4 s en el p95» en vez de «va lento».</li>
          <li><strong>Escribe documentos de diseño</strong> antes de cambios grandes: contexto, objetivos y no-objetivos, propuesta, alternativas descartadas, riesgos.</li>
        </ul>
        ${code('md', `
          # RFC: Pagos recurrentes

          **Estado:** borrador · **Autora:** … · **Revisores:** …

          ## Contexto y problema
          ## Objetivos / No-objetivos
          ## Propuesta
          ## Alternativas consideradas (y por qué no)
          ## Riesgos, seguridad y plan de despliegue
          ## Preguntas abiertas
        `, 'plantilla de documento de diseño')}
      `,
    },
    {
      id: 'producto',
      title: 'Pensamiento de producto',
      html: `
        <p>El código no tiene valor en sí mismo: lo tiene el problema que resuelve. Los desarrolladores que entienden el negocio toman mejores decisiones técnicas.</p>
        <ul>
          <li><strong>Pregunta «¿por qué?»</strong> antes del «¿cómo?». A menudo la mejor solución es más pequeña que la pedida, o no requiere código.</li>
          <li><strong>Conoce a tus usuarios:</strong> lee tickets de soporte, mira grabaciones, asiste a entrevistas.</li>
          <li><strong>Mide el resultado</strong>, no la entrega: ¿cambió la métrica que queríamos mover?</li>
          <li><strong>Entrega incrementalmente</strong> para aprender antes: la versión más pequeña que valida la hipótesis.</li>
        </ul>
      `,
    },
    {
      id: 'estimar',
      title: 'Estimar y planificar',
      html: `
        <ul>
          <li><strong>Divide hasta que cada pieza sea pequeña</strong> (≤ 1–2 días). Lo que no sabes dividir es lo que no entiendes todavía.</li>
          <li><strong>Estima en rangos</strong> con nivel de confianza: «3–5 días, 80 %» es más honesto y útil que «4 días».</li>
          <li><strong>Identifica lo desconocido</strong> y reduce el riesgo primero con un spike acotado en el tiempo.</li>
          <li><strong>Comunica pronto</strong> cuando algo se desvía. Las malas noticias tempranas son información; las tardías son sorpresas.</li>
          <li>Recuerda la <strong>ley de Hofstadter:</strong> siempre lleva más de lo esperado, incluso teniendo en cuenta la ley de Hofstadter.</li>
        </ul>
      `,
    },
    {
      id: 'equipo',
      title: 'Trabajo en equipo y feedback',
      html: `
        ${cards([
          ['Colaborar', 'Pide ayuda a tiempo', 'Atascarse un día entero en silencio no es heroísmo. Pregunta tras un tiempo razonable, explicando qué intentaste.'],
          ['Feedback', 'Específico y oportuno', 'Situación, comportamiento, impacto. Sobre hechos, no sobre la persona. Y acéptalo sin defenderte.'],
          ['Mentoría', 'Enseñar te hace mejor', 'Explicar consolida tu conocimiento. Busca mentores y sé mentor de alguien.'],
          ['Fiabilidad', 'Haz lo que dices', 'La confianza se construye cumpliendo compromisos pequeños de forma consistente.'],
        ])}
        <p>La <strong>seguridad psicológica</strong> (poder decir «no sé», «me equivoqué» o «no estoy de acuerdo» sin miedo) es el factor que más predice el rendimiento de un equipo. Contribuye a crearla.</p>
      `,
    },
    {
      id: 'aprender',
      title: 'Aprender a aprender',
      html: `
        <ul>
          <li><strong>Perfil en T:</strong> amplitud en muchos temas y profundidad real en uno o dos.</li>
          <li><strong>Aprende construyendo:</strong> un proyecto que te obliga a resolver problemas reales enseña más que diez cursos.</li>
          <li><strong>Práctica deliberada:</strong> trabaja justo en el borde de tu capacidad, con feedback, y repite.</li>
          <li><strong>Fundamentos antes que modas:</strong> los frameworks caducan; HTTP, SQL, concurrencia y diseño no.</li>
          <li><strong>Lee código de calidad</strong> y documentación oficial, no solo resúmenes.</li>
          <li><strong>Enseña lo que aprendes:</strong> blog, charlas internas, notas. Es la prueba de que lo entiendes.</li>
        </ul>
        ${callout('tip', 'Con IA, aprende el doble de rápido', 'Pídele que te explique un concepto a tres niveles de profundidad, que te haga un examen, que critique tu solución o que te proponga un ejercicio. Es el mejor tutor personal que ha existido, si lo usas para entender y no para evitar entender.')}
      `,
    },
    {
      id: 'portafolio',
      title: 'Portafolio, entrevistas y crecimiento',
      html: `
        <ul>
          <li><strong>Portafolio:</strong> pocos proyectos, terminados, desplegados y bien documentados (README con el problema, decisiones y trade-offs). Mejor 2 proyectos con tests y CI que 10 tutoriales clonados.</li>
          <li><strong>Contribuye a open source:</strong> documentación, bugs pequeños, tests. Demuestra que sabes trabajar en código ajeno y en equipo.</li>
          <li><strong>Entrevistas:</strong> practica explicar en voz alta tu razonamiento, diseño de sistemas y tus proyectos con el formato situación → acción → resultado.</li>
          <li><strong>Lleva un registro de logros</strong> (brag document): qué hiciste, qué impacto tuvo. Te servirá en evaluaciones y entrevistas.</li>
          <li><strong>Crecer a senior</strong> es ampliar el radio de impacto: de tu tarea, a tu equipo, a varios equipos.</li>
        </ul>
      `,
    },
    {
      id: 'sostenible',
      title: 'Una carrera sostenible',
      html: `
        <p>Esto es una maratón de décadas. El rendimiento sostenido vale más que los sprints heroicos.</p>
        <ul>
          <li><strong>Protege tu foco:</strong> bloques de trabajo profundo sin notificaciones.</li>
          <li><strong>Desconecta de verdad.</strong> Muchos problemas se resuelven en la ducha o paseando, no a las 2 de la mañana.</li>
          <li><strong>Cuida el cuerpo:</strong> sueño, movimiento, ergonomía. Son herramientas de trabajo.</li>
          <li><strong>No compitas con la IA en velocidad de tecleo;</strong> compite en criterio, comprensión y relaciones.</li>
        </ul>
      `,
    },
  ],
  ai: `
    <p>Cuando producir código cuesta casi nada, <strong>el valor se desplaza hacia decidir qué código merece existir</strong>. Eso requiere entender al usuario, al negocio y al equipo.</p>
    <ul>
      <li>Usa la IA para preparar documentos de diseño, revisar tu escritura y simular preguntas difíciles de revisores o entrevistadores.</li>
      <li>Invierte el tiempo que te ahorra en las conversaciones, el diseño y el aprendizaje profundo que la IA no puede hacer por ti.</li>
      <li>La reputación de un ingeniero se construye sobre su <strong>juicio</strong>: lo que aprueba, lo que rechaza y lo que advierte antes de que ocurra.</li>
    </ul>
  `,
  checklist: [
    'Escribo documentos de diseño claros con alternativas y riesgos',
    'Explico un tema técnico adaptado a públicos técnicos y no técnicos',
    'Pregunto el porqué de un requisito antes de implementarlo',
    'Divido el trabajo en piezas pequeñas y estimo en rangos',
    'Comunico desviaciones y riesgos pronto',
    'Doy y recibo feedback específico y constructivo',
    'Tengo un plan de aprendizaje con proyectos propios',
    'Mantengo un portafolio con proyectos terminados y documentados',
  ],
  resources: [
    ['Libro', 'The Staff Engineer’s Path', 'Tanya Reilly'],
    ['Libro', 'The Software Engineer’s Guidebook', 'Gergely Orosz'],
    ['Libro', 'A Philosophy of Software Design', 'John Ousterhout'],
    ['Libro', 'Deep Work', 'Cal Newport'],
    ['Libro', 'Ultralearning', 'Scott H. Young'],
    ['Web', 'The Pragmatic Engineer', 'Newsletter de Gergely Orosz'],
  ],
});

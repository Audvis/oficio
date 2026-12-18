/* Módulos 09–13 · Sistemas y producción */

addModule({
  id: 'datos',
  n: '09',
  cat: 'Sistemas',
  title: 'Bases de datos y modelado',
  tagline: 'Los datos sobreviven al código: modelarlos bien, consultarlos rápido y mantenerlos consistentes.',
  level: 'Intermedio',
  time: '4–5 semanas',
  intro: 'El código se reescribe; los datos permanecen durante décadas. Un mal modelo de datos condiciona todo lo que se construye encima, y la mayoría de los problemas de rendimiento de una aplicación web están en la base de datos. <strong>SQL y el modelo relacional siguen siendo la habilidad de datos más rentable</strong> que puedes aprender.',
  sections: [
    {
      id: 'sql',
      title: 'El modelo relacional y SQL',
      html: `
        ${code('sql', `
          CREATE TABLE clientes (
            id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            email       TEXT NOT NULL UNIQUE,
            creado_en   TIMESTAMPTZ NOT NULL DEFAULT now()
          );

          CREATE TABLE pedidos (
            id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            cliente_id   BIGINT NOT NULL REFERENCES clientes(id),
            estado       TEXT NOT NULL CHECK (estado IN ('borrador','pagado','enviado')),
            total_cent   INTEGER NOT NULL CHECK (total_cent >= 0),
            creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
          );
        `, 'esquema con restricciones')}
        <p>Las <strong>restricciones</strong> (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>CHECK</code>, claves foráneas) son tu última línea de defensa: la base de datos garantiza la integridad aunque el código tenga bugs.</p>
        ${code('sql', `
          -- Los 10 clientes con más gasto en los últimos 30 días
          SELECT c.email, SUM(p.total_cent) / 100.0 AS gasto, COUNT(*) AS pedidos
          FROM pedidos p
          JOIN clientes c ON c.id = p.cliente_id
          WHERE p.estado = 'pagado'
            AND p.creado_en >= now() - interval '30 days'
          GROUP BY c.email
          ORDER BY gasto DESC
          LIMIT 10;
        `, 'consulta analítica')}
        <p>Domina: <code>JOIN</code> (inner, left), agregaciones, <code>GROUP BY</code>/<code>HAVING</code>, subconsultas, CTEs (<code>WITH</code>) y funciones de ventana (<code>ROW_NUMBER() OVER (...)</code>).</p>
      `,
    },
    {
      id: 'modelado',
      title: 'Modelado y normalización',
      html: `
        ${table(['Forma normal', 'Regla', 'Evita'], [
          ['1FN', 'Valores atómicos, sin listas en una columna', '<code>telefonos = "600..., 611..."</code>'],
          ['2FN', 'Todo depende de la clave completa', 'Datos del producto repetidos en cada línea de pedido'],
          ['3FN', 'Nada depende de otra columna no clave', 'Guardar <code>ciudad</code> y <code>provincia</code> que se deduce de ella'],
        ])}
        <p>Normaliza por defecto para evitar inconsistencias. <strong>Desnormaliza a propósito</strong> cuando midas un problema de lectura (y asume el coste de mantener las copias sincronizadas).</p>
        ${callout('tip', 'Decisiones que conviene tomar pronto', '<ul><li>Fechas siempre con zona horaria (<code>TIMESTAMPTZ</code>) y en UTC.</li><li>Dinero en enteros (céntimos) o <code>NUMERIC</code>.</li><li>Borrado lógico (<code>eliminado_en</code>) solo si de verdad lo necesitas: complica todas las consultas.</li><li>Guarda un precio histórico en la línea de pedido: el precio del producto cambiará.</li></ul>')}
      `,
    },
    {
      id: 'indices',
      title: 'Índices y planes de ejecución',
      html: `
        <p>Un índice (normalmente un <strong>B-tree</strong>) convierte una búsqueda de O(n) en O(log n). A cambio, ocupa espacio y ralentiza las escrituras.</p>
        ${code('sql', `
          EXPLAIN ANALYZE
          SELECT * FROM pedidos
          WHERE cliente_id = 42 AND estado = 'pagado'
          ORDER BY creado_en DESC
          LIMIT 20;
          -- "Seq Scan on pedidos ... rows=2000000"  ← lee la tabla entera

          CREATE INDEX idx_pedidos_cliente_estado_fecha
            ON pedidos (cliente_id, estado, creado_en DESC);
          -- "Index Scan using idx_pedidos_..." ← milisegundos
        `, 'diagnóstico con EXPLAIN')}
        <ul>
          <li><strong>Índices compuestos:</strong> el orden de las columnas importa (igualdades primero, luego rangos/orden).</li>
          <li>Indexa las <strong>claves foráneas</strong> y las columnas de filtros frecuentes.</li>
          <li>Una función sobre la columna (<code>WHERE lower(email) = ...</code>) anula el índice salvo que crees un índice de expresión.</li>
          <li>No indexes todo: cada índice cuesta en cada <code>INSERT</code> y <code>UPDATE</code>.</li>
        </ul>
      `,
    },
    {
      id: 'transacciones',
      title: 'Transacciones y aislamiento',
      html: `
        ${cards([
          ['A', 'Atomicidad', 'Todo o nada: si falla un paso, se deshace la transacción completa.'],
          ['C', 'Consistencia', 'La transacción lleva la base de datos de un estado válido a otro válido.'],
          ['I', 'Aislamiento', 'Las transacciones concurrentes no se ven a medias (según el nivel elegido).'],
          ['D', 'Durabilidad', 'Lo confirmado sobrevive a una caída.'],
        ])}
        ${table(['Nivel', 'Evita', 'Permite'], [
          ['Read committed (por defecto en PostgreSQL)', 'Lecturas sucias', 'Lecturas no repetibles, actualizaciones perdidas'],
          ['Repeatable read', 'Lo anterior + lecturas no repetibles', 'Algunas anomalías de escritura (write skew)'],
          ['Serializable', 'Todas las anomalías', 'Nada, pero hay que reintentar transacciones que fallan'],
        ])}
        ${code('sql', `
          BEGIN;
          -- Bloquea la fila para que nadie la modifique hasta el COMMIT
          SELECT stock FROM productos WHERE id = 7 FOR UPDATE;
          UPDATE productos SET stock = stock - 1 WHERE id = 7;
          INSERT INTO lineas_pedido (pedido_id, producto_id) VALUES (99, 7);
          COMMIT;
        `, 'bloqueo pesimista')}
      `,
    },
    {
      id: 'nosql',
      title: 'Más allá de lo relacional',
      html: `
        ${table(['Tipo', 'Ejemplos', 'Ideal para'], [
          ['Documental', 'MongoDB, Firestore', 'Datos jerárquicos leídos juntos, esquemas flexibles'],
          ['Clave-valor', 'Redis, DynamoDB', 'Cachés, sesiones, contadores, acceso por clave a gran escala'],
          ['Columnar / analítica', 'ClickHouse, BigQuery, DuckDB', 'Agregaciones sobre miles de millones de filas'],
          ['Grafos', 'Neo4j', 'Relaciones profundas: recomendaciones, fraude'],
          ['Búsqueda', 'Elasticsearch, OpenSearch', 'Texto completo, filtros facetados'],
          ['Vectorial', 'pgvector, Qdrant, Pinecone', 'Búsqueda semántica y RAG con embeddings'],
        ])}
        ${callout('info', 'Empieza con PostgreSQL', 'Con JSONB, búsqueda de texto y pgvector, PostgreSQL cubre la gran mayoría de casos. Añade una base de datos especializada cuando un caso de uso concreto lo justifique con datos.')}
      `,
    },
    {
      id: 'rendimiento',
      title: 'Problemas típicos en producción',
      html: `
        <h3>El problema N+1</h3>
        ${code('py', `
          pedidos = Pedido.objects.filter(estado="pagado")[:100]   # 1 consulta
          for p in pedidos:
              print(p.cliente.email)                               # +100 consultas
        `, '✗ N+1 consultas')}
        ${code('py', `
          pedidos = (Pedido.objects
                     .filter(estado="pagado")
                     .select_related("cliente")[:100])             # 1 consulta con JOIN
        `, '✓ carga anticipada')}
        <h3>Otros clásicos</h3>
        <ul>
          <li><strong>Paginación con OFFSET</strong> grande: lenta. Usa paginación por cursor (<code>WHERE id &lt; :ultimo ORDER BY id DESC LIMIT 20</code>).</li>
          <li><strong>Pool de conexiones</strong> agotado: dimensiónalo y usa PgBouncer con muchas instancias.</li>
          <li><strong>Migraciones peligrosas:</strong> añadir una columna <code>NOT NULL</code> con default o crear un índice sin <code>CONCURRENTLY</code> puede bloquear tablas grandes. Usa el patrón <em>expand → migrar → contract</em>.</li>
          <li><strong>Copias de seguridad sin probar</strong> no son copias de seguridad. Ensaya la restauración.</li>
        </ul>
      `,
    },
  ],
  ai: `
    <p>Los LLM escriben SQL con soltura, pero no conocen <strong>tus volúmenes de datos, tus índices ni tus patrones de acceso</strong>. Una consulta correcta puede ser catastrófica en producción.</p>
    <ul>
      <li>Ejecuta <code>EXPLAIN ANALYZE</code> sobre cada consulta generada que vaya a correr sobre tablas grandes.</li>
      <li>Revisa las migraciones generadas con especial cuidado: son de las pocas cosas <strong>que no se pueden deshacer con un revert</strong>.</li>
      <li>Nunca des a un agente acceso de escritura a una base de datos de producción. Usa réplicas de solo lectura o datos anonimizados.</li>
      <li>Dale el esquema real como contexto (DDL) para que no invente columnas.</li>
    </ul>
  `,
  checklist: [
    'Diseño un esquema normalizado con restricciones de integridad',
    'Escribo consultas con JOINs, agregaciones, CTEs y funciones de ventana',
    'Leo un plan de EXPLAIN ANALYZE y creo el índice compuesto adecuado',
    'Explico ACID y los niveles de aislamiento con sus anomalías',
    'Detecto y corrijo problemas N+1 en un ORM',
    'Implemento paginación por cursor',
    'Planifico migraciones sin tiempo de inactividad (expand/contract)',
    'Elijo entre relacional, documental, clave-valor o vectorial según el caso',
  ],
  resources: [
    ['Libro', 'Designing Data-Intensive Applications', 'Martin Kleppmann'],
    ['Web', 'Use The Index, Luke!', 'Markus Winand (gratuito)'],
    ['Libro', 'SQL Antipatterns', 'Bill Karwin'],
    ['Libro', 'Database Internals', 'Alex Petrov'],
    ['Curso', 'CMU Intro to Database Systems', 'Andy Pavlo (YouTube, gratuito)'],
    ['Práctica', 'pgexercises.com', 'Ejercicios de SQL en PostgreSQL'],
  ],
});

addModule({
  id: 'apis',
  n: '10',
  cat: 'Sistemas',
  title: 'APIs y la web',
  tagline: 'Diseñar contratos claros, robustos y seguros entre sistemas.',
  level: 'Intermedio',
  time: '3–4 semanas',
  intro: 'Una API es una promesa: una vez publicada, otros dependen de ella y cambiarla cuesta. Diseñarla bien (recursos claros, errores útiles, idempotencia, seguridad) <strong>ahorra años de fricción</strong>. Y hoy tus consumidores no son solo personas y frontends: también son agentes de IA que leen tu especificación para usarla.',
  sections: [
    {
      id: 'http',
      title: 'HTTP en profundidad',
      html: `
        ${table(['Método', 'Semántica', 'Seguro', 'Idempotente'], [
          ['<code>GET</code>', 'Leer un recurso', 'Sí', 'Sí'],
          ['<code>POST</code>', 'Crear o ejecutar una acción', 'No', 'No'],
          ['<code>PUT</code>', 'Reemplazar completo', 'No', 'Sí'],
          ['<code>PATCH</code>', 'Modificar parcialmente', 'No', 'No necesariamente'],
          ['<code>DELETE</code>', 'Eliminar', 'No', 'Sí'],
        ])}
        ${table(['Código', 'Significado', 'Cuándo'], [
          ['200 / 201 / 204', 'OK / Creado / Sin contenido', 'Éxito'],
          ['400', 'Petición mal formada', 'Validación fallida'],
          ['401 / 403', 'No autenticado / No autorizado', 'Falta identidad / falta permiso'],
          ['404 / 409', 'No existe / Conflicto', 'Recurso ausente / estado incompatible'],
          ['422', 'Entidad no procesable', 'Datos válidos en forma, inválidos en negocio'],
          ['429', 'Demasiadas peticiones', 'Rate limit superado'],
          ['500 / 503', 'Error interno / No disponible', 'Bug / sobrecarga o mantenimiento'],
        ])}
        <p>Cabeceras que debes conocer: <code>Content-Type</code>, <code>Authorization</code>, <code>Cache-Control</code>, <code>ETag</code>/<code>If-None-Match</code>, <code>Retry-After</code> y las de CORS.</p>
      `,
    },
    {
      id: 'rest',
      title: 'Diseño de APIs REST',
      html: `
        ${code('txt', `
          GET    /v1/clientes/42/pedidos?estado=pagado&limit=20&cursor=eyJpZCI6OTl9
          POST   /v1/pedidos                 → 201 Created + Location: /v1/pedidos/123
          GET    /v1/pedidos/123
          PATCH  /v1/pedidos/123             { "direccion": { ... } }
          POST   /v1/pedidos/123/cancelacion → acción como sub-recurso
        `, 'recursos con sustantivos, en plural')}
        <h3>Errores útiles y consistentes</h3>
        ${code('json', `
          {
            "type": "https://api.ejemplo.com/errores/stock-insuficiente",
            "title": "Stock insuficiente",
            "status": 409,
            "detail": "Solo quedan 2 unidades de LIBRO-1; se pidieron 5.",
            "instance": "/v1/pedidos",
            "producto": "LIBRO-1",
            "disponible": 2
          }
        `, 'Problem Details (RFC 9457)')}
        <ul>
          <li><strong>Versiona</strong> desde el día uno (<code>/v1</code> o cabecera) y añade campos sin romper; nunca cambies el significado de uno existente.</li>
          <li><strong>Pagina siempre</strong> las colecciones, preferiblemente por cursor.</li>
          <li><strong>Valida la entrada</strong> en el borde con un esquema (Zod, Pydantic) y devuelve errores precisos.</li>
          <li><strong>Documenta con OpenAPI</strong> y genera clientes y tests a partir de ella.</li>
        </ul>
      `,
    },
    {
      id: 'alternativas',
      title: 'GraphQL, gRPC, WebSockets y webhooks',
      html: `
        ${table(['Tecnología', 'Fortaleza', 'Coste', 'Úsala para'], [
          ['REST', 'Simple, cacheable, universal', 'Sobre/infra-obtención de datos', 'APIs públicas, CRUD'],
          ['GraphQL', 'El cliente pide exactamente lo que necesita', 'Caché y seguridad más complejas, N+1', 'Frontends con datos muy relacionados'],
          ['gRPC', 'Rápido, tipado, streaming', 'No nativo en navegador', 'Comunicación interna entre servicios'],
          ['WebSockets / SSE', 'Tiempo real del servidor al cliente', 'Conexiones persistentes que gestionar', 'Chat, notificaciones, streaming de LLMs'],
          ['Webhooks', 'El servidor avisa al cliente', 'Reintentos, firma, orden', 'Integraciones entre empresas (pagos, CI)'],
        ])}
      `,
    },
    {
      id: 'auth',
      title: 'Autenticación y autorización',
      html: `
        ${cards([
          ['AuthN', 'Autenticación', '¿Quién eres? Contraseña + MFA, passkeys, SSO.'],
          ['AuthZ', 'Autorización', '¿Qué puedes hacer? Roles (RBAC), atributos (ABAC), relaciones (ReBAC).'],
          ['Sesiones', 'Cookie + estado en servidor', 'Revocables al instante. Ideal para aplicaciones web propias.'],
          ['Tokens (JWT)', 'Firmados, sin estado', 'Prácticos entre servicios; difíciles de revocar: vida corta + refresh token.'],
        ])}
        <p><strong>OAuth 2.0</strong> sirve para delegar acceso («esta app puede leer tu calendario»); <strong>OpenID Connect</strong> añade la identidad («inicia sesión con…»). Usa un proveedor o librería probada: implementar autenticación desde cero es una fuente clásica de vulnerabilidades.</p>
        ${callout('warn', 'Autoriza en cada petición', 'El fallo más común (Broken Object Level Authorization) es comprobar que el usuario está autenticado pero no que el recurso le pertenece: <code>GET /facturas/123</code> devuelve la factura de otro cliente.')}
      `,
    },
    {
      id: 'robustez',
      title: 'Robustez: idempotencia, reintentos y límites',
      html: `
        <p>En una red, las peticiones fallan, se duplican y llegan tarde. Una API robusta lo asume.</p>
        ${code('ts', `
          // El cliente envía una clave única por operación lógica
          // POST /v1/pagos   Idempotency-Key: 5f1c...e9
          async function crearPago(req) {
            const clave = req.headers['idempotency-key'];
            const previa = await db.respuestasIdempotentes.buscar(clave);
            if (previa) return previa;                  // reintento: misma respuesta, sin cobrar dos veces

            const resultado = await pasarela.cobrar(req.body);
            await db.respuestasIdempotentes.guardar(clave, resultado, { ttlHoras: 24 });
            return resultado;
          }
        `, 'claves de idempotencia')}
        ${code('ts', `
          async function conReintentos<T>(fn: () => Promise<T>, intentos = 4): Promise<T> {
            for (let i = 0; ; i++) {
              try {
                return await fn();
              } catch (e) {
                if (i >= intentos - 1 || !esReintentable(e)) throw e;
                const base = 200 * 2 ** i;                       // 200, 400, 800 ms…
                await dormir(base / 2 + Math.random() * base / 2); // backoff exponencial + jitter
              }
            }
          }
        `, 'reintentos con backoff y jitter')}
        <ul>
          <li><strong>Timeouts en todas las llamadas salientes.</strong> Sin timeout, una dependencia lenta te tumba.</li>
          <li><strong>Reintenta solo lo seguro:</strong> errores transitorios (503, timeouts) y operaciones idempotentes.</li>
          <li><strong>Rate limiting</strong> (token bucket) para protegerte de abusos y picos; responde 429 con <code>Retry-After</code>.</li>
        </ul>
      `,
    },
  ],
  ai: `
    <p>Las APIs están ganando un nuevo tipo de consumidor: <strong>los agentes de IA</strong>, que las usan mediante herramientas y protocolos como MCP. Una API bien diseñada para humanos suele serlo también para agentes, con algunos matices:</p>
    <ul>
      <li><strong>Descripciones precisas</strong> en OpenAPI: el agente decide qué endpoint llamar leyendo esos textos.</li>
      <li><strong>Errores accionables:</strong> «falta el campo <code>fecha</code> en formato ISO 8601» permite al agente corregirse solo; «400 Bad Request» no.</li>
      <li><strong>Idempotencia y confirmaciones</strong> en operaciones destructivas: los agentes reintentan y a veces se equivocan.</li>
      <li>Al generar endpoints con IA, revisa siempre la <strong>autorización por objeto</strong>: es lo que más se olvida.</li>
    </ul>
  `,
  checklist: [
    'Elijo métodos HTTP y códigos de estado correctos y explico idempotencia',
    'Diseño recursos REST con versionado, paginación por cursor y filtros',
    'Devuelvo errores consistentes con Problem Details',
    'Elijo entre REST, GraphQL, gRPC, WebSockets y webhooks según el caso',
    'Explico sesiones vs JWT y la diferencia entre OAuth 2.0 y OIDC',
    'Compruebo autorización a nivel de objeto en cada endpoint',
    'Implemento claves de idempotencia, timeouts y reintentos con backoff',
    'Documento la API con OpenAPI',
  ],
  resources: [
    ['Libro', 'The Design of Web APIs', 'Arnaud Lauret'],
    ['Libro', 'API Design Patterns', 'JJ Geewax'],
    ['Web', 'MDN Web Docs: HTTP', 'developer.mozilla.org'],
    ['Guía', 'Google API Design Guide', 'cloud.google.com/apis/design'],
    ['Estándar', 'RFC 9457 · Problem Details for HTTP APIs', 'IETF'],
    ['Web', 'OWASP API Security Top 10', 'owasp.org'],
  ],
});

addModule({
  id: 'distribuidos',
  n: '11',
  cat: 'Sistemas',
  title: 'Sistemas distribuidos y escalabilidad',
  tagline: 'Cuando una máquina no basta: caché, colas, consistencia y diseño para el fallo.',
  level: 'Avanzado',
  time: '6–8 semanas',
  intro: 'En cuanto tu sistema tiene más de un proceso comunicándose por red, es un sistema distribuido, con todo lo que implica: <strong>fallos parciales, latencias variables y relojes desincronizados</strong>. Entender estos problemas es lo que separa a quien construye funcionalidades de quien construye sistemas que aguantan.',
  sections: [
    {
      id: 'falacias',
      title: 'Las falacias de la computación distribuida',
      html: `
        <p>Ocho suposiciones falsas que todos hacemos al principio:</p>
        ${cards([
          ['1', 'La red es fiable', 'Los paquetes se pierden y las conexiones se cortan.'],
          ['2', 'La latencia es cero', 'Cada salto de red cuesta milisegundos.'],
          ['3', 'El ancho de banda es infinito', 'Mover gigas tiene coste y tiempo.'],
          ['4', 'La red es segura', 'Cifra y autentica también el tráfico interno.'],
          ['5', 'La topología no cambia', 'Instancias aparecen y desaparecen.'],
          ['6', 'Hay un administrador', 'Hay muchos equipos y proveedores.'],
          ['7', 'El transporte no cuesta', 'Serializar y transferir consume CPU y dinero.'],
          ['8', 'La red es homogénea', 'Conviven versiones, protocolos y hardware distintos.'],
        ], 2)}
      `,
    },
    {
      id: 'escalar',
      title: 'Escalar',
      html: `
        ${table(['Estrategia', 'Cómo', 'Límite'], [
          ['Vertical', 'Máquina más grande', 'Techo físico y punto único de fallo; pero es simple: no lo descartes'],
          ['Horizontal', 'Más instancias detrás de un balanceador', 'Requiere servicios sin estado'],
          ['Réplicas de lectura', 'Copias de la BD para consultas', 'Retraso de replicación: puedes leer datos viejos'],
          ['Particionado (sharding)', 'Repartir los datos por clave', 'Consultas entre particiones, rebalanceo, claves calientes'],
        ])}
        <p><strong>Servicios sin estado:</strong> guarda sesiones, archivos y cachés fuera de la instancia (Redis, almacenamiento de objetos) para que cualquier réplica pueda atender cualquier petición.</p>
        ${callout('tip', 'Estimaciones de servilleta', '1 M usuarios activos/día × 20 peticiones = 20 M/día ≈ 230 peticiones/s de media, ~1 000/s en pico. Un único servidor bien hecho maneja eso. Haz la cuenta antes de diseñar para Google.')}
      `,
    },
    {
      id: 'cache',
      title: 'Caché',
      html: `
        ${code('ts', `
          async function obtenerProducto(id: string) {
            const clave = 'producto:' + id;
            const enCache = await redis.get(clave);
            if (enCache) return JSON.parse(enCache);              // hit

            const producto = await db.productos.buscar(id);        // miss
            await redis.set(clave, JSON.stringify(producto), 'EX', 300); // TTL 5 min
            return producto;
          }

          async function actualizarProducto(id: string, cambios) {
            await db.productos.actualizar(id, cambios);
            await redis.del('producto:' + id);                     // invalidar tras escribir
          }
        `, 'cache-aside')}
        ${table(['Problema', 'Solución'], [
          ['Datos obsoletos', 'TTL + invalidación explícita tras escrituras'],
          ['Estampida (miles de misses simultáneos)', 'Bloqueo por clave, refresco anticipado, TTL con jitter'],
          ['Memoria ilimitada', 'Política de expulsión (LRU) y límites'],
          ['Caché en varias capas', 'Documenta cuál manda: CDN → app → BD'],
        ])}
        ${quote('There are only two hard things in Computer Science: cache invalidation and naming things.', 'Phil Karlton')}
      `,
    },
    {
      id: 'colas',
      title: 'Colas, mensajes y eventos',
      html: `
        <p>Las colas desacoplan productores y consumidores: absorben picos, permiten reintentos y aíslan fallos. Pero cambian las garantías:</p>
        ${table(['Garantía', 'Significado', 'Consecuencia'], [
          ['At-most-once', 'Puede perderse', 'Solo para datos prescindibles (métricas)'],
          ['At-least-once', 'Puede duplicarse', 'Lo habitual: <strong>los consumidores deben ser idempotentes</strong>'],
          ['Exactly-once', 'Ni pérdida ni duplicado', 'Solo dentro de sistemas concretos; en general se simula con idempotencia'],
        ])}
        <h3>El patrón outbox</h3>
        <p>¿Cómo guardas un pedido y publicas el evento «PedidoCreado» sin perder ninguno si el proceso cae entre medias? Escribiendo ambos en la <strong>misma transacción</strong>:</p>
        ${code('sql', `
          BEGIN;
          INSERT INTO pedidos (...) VALUES (...);
          INSERT INTO outbox (tipo, payload) VALUES ('PedidoCreado', '{"id": 123, ...}');
          COMMIT;
          -- Un proceso aparte lee la tabla outbox, publica en la cola y marca como enviado.
        `, 'transactional outbox')}
        <p>Para errores persistentes, usa una <strong>dead letter queue</strong>: los mensajes que fallan N veces se apartan para revisarlos sin bloquear al resto.</p>
      `,
    },
    {
      id: 'consistencia',
      title: 'Consistencia y el teorema CAP',
      html: `
        <p><strong>CAP:</strong> ante una partición de red (P), un sistema debe elegir entre Consistencia (C: todos ven el último dato) y Disponibilidad (A: siempre responde). <strong>PACELC</strong> lo completa: incluso sin particiones, eliges entre latencia y consistencia.</p>
        ${cards([
          ['Fuerte', 'Consistencia fuerte', 'Toda lectura ve la última escritura. Necesaria para saldos, stock, reservas.'],
          ['Eventual', 'Consistencia eventual', 'Las réplicas convergen con el tiempo. Aceptable para likes, feeds, catálogos.'],
          ['Sesión', 'Read-your-writes', 'El usuario siempre ve sus propios cambios. Un buen término medio para muchas UIs.'],
          ['Consenso', 'Raft, Paxos', 'Cómo varios nodos acuerdan un valor. Lo usan etcd, Consul, bases distribuidas.'],
        ])}
        <p>Para operaciones de negocio que cruzan varios servicios, en lugar de transacciones distribuidas se usan <strong>sagas</strong>: una secuencia de pasos locales con <em>acciones compensatorias</em> si algo falla (cancelar reserva, reembolsar pago).</p>
      `,
    },
    {
      id: 'resiliencia',
      title: 'Diseñar para el fallo',
      html: `
        ${cards([
          ['Timeouts', 'Nunca esperes para siempre', 'Toda llamada remota con un límite de tiempo explícito.'],
          ['Circuit breaker', 'Deja de insistir', 'Si una dependencia falla repetidamente, corta las llamadas un tiempo y falla rápido.'],
          ['Bulkhead', 'Compartimentos estancos', 'Pools separados para que una dependencia lenta no agote todos los recursos.'],
          ['Degradación elegante', 'Funcionar a medias', 'Si las recomendaciones fallan, muestra la página sin ellas.'],
          ['Backpressure', 'Decir «no» a tiempo', 'Rechazar carga (429/503) es mejor que colapsar.'],
          ['Chaos engineering', 'Romper a propósito', 'Inyectar fallos controlados para verificar que el sistema resiste.'],
        ], 3)}
      `,
    },
    {
      id: 'diseno',
      title: 'Cómo abordar un diseño de sistema',
      html: `
        <ol>
          <li><strong>Requisitos:</strong> funcionales (qué hace) y no funcionales (cuántos usuarios, latencia, disponibilidad, consistencia).</li>
          <li><strong>Estimaciones:</strong> peticiones por segundo, almacenamiento, ancho de banda.</li>
          <li><strong>API y modelo de datos.</strong></li>
          <li><strong>Diseño de alto nivel:</strong> clientes, balanceador, servicios, bases de datos, cachés, colas.</li>
          <li><strong>Profundiza</strong> en los cuellos de botella y puntos únicos de fallo.</li>
          <li><strong>Trade-offs:</strong> qué sacrificas y por qué. No hay diseño sin costes.</li>
        </ol>
      `,
    },
  ],
  ai: `
    <p>Los sistemas distribuidos son el terreno donde el código generado por IA es <strong>más peligroso</strong>: los bugs aparecen solo con concurrencia, fallos parciales o carga, justo lo que no se ve en una prueba local.</p>
    <ul>
      <li>Pregunta siempre por los caminos de fallo: «¿qué pasa si el proceso muere entre estas dos líneas?», «¿y si el mensaje llega dos veces?».</li>
      <li>Desconfía de soluciones que asumen orden, entrega exacta o relojes sincronizados.</li>
      <li>La IA es muy buena como compañera de <strong>diseño de sistemas</strong>: úsala para enumerar modos de fallo y estimar capacidades, y luego valida tú cada número.</li>
      <li>Las aplicaciones con LLM son sistemas distribuidos: llamadas lentas, caras, con límites de tasa y fallos. Aplica aquí todo lo de este módulo.</li>
    </ul>
  `,
  checklist: [
    'Enumero las falacias de la computación distribuida y sus consecuencias',
    'Hago estimaciones de capacidad (QPS, almacenamiento) de servilleta',
    'Implemento cache-aside con invalidación y prevengo estampidas',
    'Diseño consumidores idempotentes para colas at-least-once',
    'Aplico el patrón outbox para publicar eventos de forma fiable',
    'Explico CAP/PACELC y elijo el nivel de consistencia por caso de uso',
    'Uso timeouts, circuit breakers y degradación elegante',
    'Diseño un sistema de principio a fin explicando sus trade-offs',
  ],
  resources: [
    ['Libro', 'Designing Data-Intensive Applications', 'Martin Kleppmann'],
    ['Libro', 'Release It! (2ª ed.)', 'Michael Nygard'],
    ['Libro', 'System Design Interview Vol. 1 & 2', 'Alex Xu'],
    ['Libro', 'Understanding Distributed Systems', 'Roberto Vitillo'],
    ['Web', 'Amazon Builders’ Library', 'aws.amazon.com/builders-library'],
    ['Curso', 'MIT 6.824 Distributed Systems', 'Robert Morris (gratuito)'],
  ],
});

addModule({
  id: 'devops',
  n: '12',
  cat: 'Producción',
  title: 'DevOps, cloud y observabilidad',
  tagline: 'Del commit a producción de forma automática, segura y observable.',
  level: 'Intermedio → Avanzado',
  time: '4–6 semanas',
  intro: 'El software no aporta valor hasta que está en producción, y una vez allí, alguien tiene que operarlo. <strong>«You build it, you run it»</strong>: el desarrollador moderno entiende cómo se construye, despliega, monitoriza y recupera su código. Cuanto más rápido y seguro sea ese ciclo, más rápido aprende el equipo.',
  sections: [
    {
      id: 'dora',
      title: 'Cultura DevOps y métricas DORA',
      html: `
        <p>La investigación de DORA identificó cuatro métricas que predicen el rendimiento de los equipos de software. Lo notable: <strong>velocidad y estabilidad no se oponen</strong>; los mejores equipos destacan en ambas.</p>
        ${table(['Métrica', 'Mide', 'Equipos de élite'], [
          ['Frecuencia de despliegue', 'Velocidad', 'Varias veces al día, bajo demanda'],
          ['Lead time de cambios', 'Velocidad', 'Menos de un día del commit a producción'],
          ['Tasa de fallo en cambios', 'Estabilidad', 'Baja; la mayoría de cambios no causan incidentes'],
          ['Tiempo de recuperación', 'Estabilidad', 'Menos de una hora'],
        ])}
        <p>La palanca principal son los <strong>lotes pequeños</strong>: cambios pequeños, integrados y desplegados con frecuencia, son más fáciles de revisar, probar y revertir.</p>
      `,
    },
    {
      id: 'cicd',
      title: 'Integración y entrega continua',
      html: `
        ${code('yaml', `
          name: ci
          on:
            pull_request:
            push:
              branches: [main]

          jobs:
            verificar:
              runs-on: ubuntu-latest
              services:
                postgres:
                  image: postgres:17
                  env: { POSTGRES_PASSWORD: test }
                  ports: ["5432:5432"]
              steps:
                - uses: actions/checkout@v4
                - uses: actions/setup-node@v4
                  with: { node-version: 22, cache: npm }
                - run: npm ci
                - run: npm run lint
                - run: npm run typecheck
                - run: npm test -- --coverage
                - run: npm audit --audit-level=high
        `, '.github/workflows/ci.yml')}
        <ul>
          <li><strong>CI:</strong> cada cambio se construye y prueba automáticamente. Si main está roja, arreglarla es la prioridad del equipo.</li>
          <li><strong>CD:</strong> cada cambio que pasa la pipeline puede desplegarse (entrega) o se despliega solo (despliegue continuo).</li>
          <li><strong>Pipelines rápidas:</strong> más de 10–15 minutos y la gente empieza a esquivarlas. Paraleliza y cachea.</li>
          <li><strong>Un solo artefacto</strong> construido una vez y promovido entre entornos.</li>
        </ul>
      `,
    },
    {
      id: 'contenedores',
      title: 'Contenedores y orquestación',
      html: `
        ${code('docker', `
          # Etapa de build: dependencias completas
          FROM node:22-slim AS build
          WORKDIR /app
          COPY package*.json ./
          RUN npm ci
          COPY . .
          RUN npm run build && npm prune --omit=dev

          # Etapa final: imagen mínima, sin herramientas de build
          FROM node:22-slim
          WORKDIR /app
          ENV NODE_ENV=production
          COPY --from=build /app/node_modules ./node_modules
          COPY --from=build /app/dist ./dist
          USER node
          EXPOSE 3000
          CMD ["node", "dist/server.js"]
        `, 'Dockerfile multi-stage')}
        <p><strong>Kubernetes</strong> orquesta contenedores a escala: despliegues, escalado, autorreparación, descubrimiento de servicios. Es potente y complejo. Para muchos equipos, plataformas gestionadas (Cloud Run, Fly.io, Railway, ECS, App Service) ofrecen el 80 % del valor con el 10 % del esfuerzo.</p>
        ${callout('tip', 'Conceptos de Kubernetes que conviene conocer', 'Pod, Deployment, Service, Ingress, ConfigMap, Secret, probes de <em>liveness</em> y <em>readiness</em>, requests/limits de recursos y HorizontalPodAutoscaler.')}
      `,
    },
    {
      id: 'iac',
      title: 'Infraestructura como código y 12-factor',
      html: `
        <p>La infraestructura se define en código versionado (Terraform/OpenTofu, Pulumi, CloudFormation): revisable, reproducible y sin «clics mágicos» en una consola que nadie recuerda.</p>
        ${table(['Factor', 'Principio de las aplicaciones 12-factor'], [
          ['Configuración', 'En variables de entorno, nunca en el código'],
          ['Dependencias', 'Declaradas explícitamente y aisladas'],
          ['Procesos', 'Sin estado; el estado vive en servicios de respaldo'],
          ['Paridad dev/prod', 'Entornos lo más parecidos posible'],
          ['Logs', 'Como flujo de eventos a stdout'],
          ['Desechabilidad', 'Arranque rápido y apagado ordenado'],
        ])}
      `,
    },
    {
      id: 'observabilidad',
      title: 'Observabilidad',
      html: `
        ${cards([
          ['Logs', '¿Qué pasó?', 'Eventos discretos con contexto. Estructurados (JSON), con un id de correlación.'],
          ['Métricas', '¿Cuánto y con qué frecuencia?', 'Series temporales agregadas: tasa, errores, latencia (RED) o uso, saturación, errores (USE).'],
          ['Trazas', '¿Dónde se fue el tiempo?', 'El recorrido de una petición a través de servicios. OpenTelemetry es el estándar.'],
          ['Alertas', '¿Debo despertar a alguien?', 'Solo sobre síntomas que afectan a usuarios y requieren acción humana.'],
        ])}
        ${code('ts', `
          // ✗ console.log('error al pagar ' + e)
          logger.error({
            evento: 'pago_fallido',
            pedidoId: pedido.id,
            proveedor: 'stripe',
            codigo: e.code,
            duracionMs: Date.now() - inicio,
            traceId: ctx.traceId,
          }, 'Cobro rechazado por el proveedor');
        `, 'log estructurado')}
        <h3>SLI, SLO y presupuesto de errores</h3>
        <ul>
          <li><strong>SLI:</strong> lo que mides (p. ej., % de peticiones de checkout con éxito en menos de 500 ms).</li>
          <li><strong>SLO:</strong> el objetivo (99,9 % en 30 días).</li>
          <li><strong>Presupuesto de errores:</strong> el 0,1 % restante. Mientras quede, se despliega con libertad; si se agota, se prioriza la fiabilidad.</li>
        </ul>
      `,
    },
    {
      id: 'despliegues',
      title: 'Estrategias de despliegue',
      html: `
        ${table(['Estrategia', 'Cómo', 'Ventaja'], [
          ['Rolling', 'Reemplaza instancias poco a poco', 'Sin infraestructura extra'],
          ['Blue/green', 'Dos entornos; se cambia el tráfico de golpe', 'Rollback instantáneo'],
          ['Canary', 'Un pequeño % de tráfico a la versión nueva, se observa y se amplía', 'Limita el impacto de un fallo'],
          ['Feature flags', 'El código se despliega apagado y se activa por usuario/porcentaje', 'Separa desplegar de lanzar'],
        ])}
        ${callout('info', 'Desplegar ≠ lanzar', 'Con feature flags, el código llega a producción en cuanto está listo y la funcionalidad se activa cuando negocio decide. Elimina los flags viejos: se convierten en deuda rápidamente.')}
      `,
    },
    {
      id: 'incidentes',
      title: 'Incidentes y postmortems',
      html: `
        <ol>
          <li><strong>Mitiga primero:</strong> rollback, desactivar flag, escalar. Entender viene después.</li>
          <li><strong>Comunica:</strong> un responsable del incidente, un canal, actualizaciones periódicas.</li>
          <li><strong>Postmortem sin culpables:</strong> cronología, impacto, causas contribuyentes y acciones concretas con responsable y fecha.</li>
        </ol>
        ${quote('Las personas no fallan; los sistemas permiten que los errores humanos causen daño.', 'Principio de la cultura blameless')}
      `,
    },
  ],
  ai: `
    <p>Los agentes de IA escriben pipelines, Dockerfiles y Terraform con fluidez. Precisamente por eso <strong>el riesgo se desplaza a la revisión</strong>: un error en infraestructura puede exponer datos o generar facturas enormes.</p>
    <ul>
      <li>Revisa con lupa permisos IAM generados: los modelos tienden a <code>"Action": "*"</code> para que «funcione».</li>
      <li>Ejecuta siempre <code>terraform plan</code> y lee el plan antes de aplicar nada generado.</li>
      <li>La CI es el <strong>árbitro objetivo</strong> del código generado: cuanto más completa (tipos, lint, tests, seguridad), más puedes confiar en los agentes.</li>
      <li>La IA es excelente analizando logs y trazas durante un incidente: dale contexto estructurado y úsala para proponer hipótesis, no para ejecutar cambios en producción sin supervisión.</li>
    </ul>
  `,
  checklist: [
    'Explico las cuatro métricas DORA y por qué los lotes pequeños importan',
    'Configuro una pipeline de CI con lint, tipos, tests y auditoría de dependencias',
    'Escribo un Dockerfile multi-stage mínimo que no corre como root',
    'Gestiono configuración y secretos fuera del código (12-factor)',
    'Emito logs estructurados, métricas y trazas con OpenTelemetry',
    'Defino SLIs y SLOs y entiendo el presupuesto de errores',
    'Uso canary o feature flags para desplegar con bajo riesgo',
    'Participo en un incidente y escribo un postmortem sin culpables',
  ],
  resources: [
    ['Libro', 'Accelerate', 'Forsgren, Humble & Kim'],
    ['Libro', 'Site Reliability Engineering', 'Google (gratuito online)'],
    ['Libro', 'The Phoenix Project / The DevOps Handbook', 'Gene Kim et al.'],
    ['Libro', 'Observability Engineering', 'Majors, Fong-Jones & Miranda'],
    ['Web', 'The Twelve-Factor App', '12factor.net'],
    ['Web', 'OpenTelemetry', 'opentelemetry.io'],
  ],
});

addModule({
  id: 'seguridad',
  n: '13',
  cat: 'Producción',
  title: 'Seguridad',
  tagline: 'Pensar como un atacante para construir como un defensor. Responsabilidad de todo desarrollador.',
  level: 'Intermedio → Avanzado',
  time: '4 semanas',
  intro: 'La seguridad no es un equipo ni una fase final: es una propiedad del código que escribes cada día. La mayoría de brechas no explotan fallos exóticos, sino <strong>errores básicos repetidos</strong>: inyección, autorización ausente, secretos expuestos, dependencias vulnerables. Con IA generando código a gran velocidad, esos errores se multiplican si nadie los busca.',
  sections: [
    {
      id: 'mentalidad',
      title: 'Mentalidad de seguridad',
      html: `
        ${cards([
          ['Principio', 'Mínimo privilegio', 'Cada usuario, servicio y token con los permisos justos y nada más.'],
          ['Principio', 'Defensa en profundidad', 'Varias capas independientes: si una falla, otra contiene el daño.'],
          ['Principio', 'Nunca confíes en la entrada', 'Todo lo que viene de fuera (usuario, API, archivo, LLM) es hostil hasta validarse.'],
          ['Principio', 'Seguro por defecto', 'La opción por defecto debe ser la segura; lo inseguro requiere un esfuerzo explícito.'],
        ])}
        <h3>Modelado de amenazas</h3>
        <p>Cuatro preguntas: <strong>¿Qué estamos construyendo? ¿Qué puede salir mal? ¿Qué vamos a hacer al respecto? ¿Lo hicimos bien?</strong> STRIDE ayuda a enumerar amenazas: suplantación, manipulación, repudio, divulgación de información, denegación de servicio y elevación de privilegios.</p>
      `,
    },
    {
      id: 'owasp',
      title: 'OWASP Top 10',
      html: `
        ${table(['Riesgo', 'Ejemplo', 'Defensa'], [
          ['Control de acceso roto', 'Cambiar el id en la URL y ver datos de otro', 'Autorizar cada acceso a cada objeto en el servidor'],
          ['Fallos criptográficos', 'Contraseñas en MD5, datos sin cifrar', 'TLS, argon2/bcrypt, librerías estándar'],
          ['Inyección', 'SQL, comandos del SO, LDAP', 'Consultas parametrizadas, nunca concatenar'],
          ['Diseño inseguro', 'Recuperación de contraseña por pregunta secreta', 'Modelado de amenazas desde el diseño'],
          ['Configuración insegura', 'Debug activo en producción, buckets públicos', 'Configuración endurecida y automatizada'],
          ['Componentes vulnerables', 'Dependencia con CVE conocido', 'Escaneo y actualización continua'],
          ['Fallos de autenticación', 'Sin límite de intentos, sesiones eternas', 'MFA, rate limiting, expiración'],
          ['Fallos de integridad', 'Pipeline que descarga scripts sin verificar', 'Firmas, lockfiles, CI protegida'],
          ['Logging insuficiente', 'Un ataque que nadie detecta', 'Registrar eventos de seguridad y alertar'],
          ['SSRF', 'El servidor pide una URL controlada por el atacante', 'Listas de permitidos, bloquear redes internas'],
        ])}
      `,
    },
    {
      id: 'inyeccion',
      title: 'Inyección y XSS',
      html: `
        ${code('py', `
          query = f"SELECT * FROM usuarios WHERE email = '{email}'"
          # email = "' OR '1'='1" → devuelve todos los usuarios
          cursor.execute(query)
        `, '✗ inyección SQL')}
        ${code('py', `
          cursor.execute("SELECT * FROM usuarios WHERE email = %s", (email,))
          # El driver envía el valor por separado: nunca se interpreta como SQL
        `, '✓ consulta parametrizada')}
        <h3>Cross-Site Scripting (XSS)</h3>
        ${code('js', `
          // ✗ Inserta HTML controlado por el usuario
          comentario.innerHTML = datos.texto;   // "<img src=x onerror=robarCookies()>"

          // ✓ Trátalo como texto
          comentario.textContent = datos.texto;
        `, 'XSS')}
        <p>Los frameworks modernos (React, Vue, Angular) escapan por defecto; el peligro está en las vías de escape (<code>dangerouslySetInnerHTML</code>, <code>v-html</code>). Añade una <strong>Content Security Policy</strong> como segunda capa.</p>
      `,
    },
    {
      id: 'credenciales',
      title: 'Contraseñas, sesiones y navegador',
      html: `
        <ul>
          <li><strong>Contraseñas:</strong> hash con argon2id o bcrypt (lentos a propósito y con sal). Nunca cifrado reversible, nunca SHA/MD5 sin más.</li>
          <li><strong>MFA y passkeys:</strong> eliminan la mayoría de ataques de credenciales robadas.</li>
          <li><strong>Cookies de sesión:</strong> <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code> o <code>Strict</code>.</li>
          <li><strong>CSRF:</strong> SameSite y tokens anti-CSRF en formularios que cambian estado.</li>
          <li><strong>CORS</strong> no es un mecanismo de seguridad para tu API: es una relajación controlada de la política de mismo origen. Nunca <code>Access-Control-Allow-Origin: *</code> con credenciales.</li>
          <li><strong>Mensajes de error genéricos</strong> en el login («credenciales incorrectas») para no revelar qué emails existen.</li>
        </ul>
      `,
    },
    {
      id: 'secretos',
      title: 'Secretos',
      html: `
        ${callout('warn', 'Un secreto en Git es un secreto filtrado', 'Aunque lo borres en el siguiente commit, sigue en el historial. Si ocurre: <strong>rota la credencial inmediatamente</strong>; limpiar el historial es secundario.')}
        <ul>
          <li>Guarda secretos en un gestor (Vault, AWS Secrets Manager, Doppler, 1Password) e inyéctalos en tiempo de ejecución.</li>
          <li><code>.env</code> en <code>.gitignore</code> y un <code>.env.example</code> sin valores reales.</li>
          <li>Escaneo automático de secretos en pre-commit y CI (gitleaks, trufflehog, GitHub secret scanning).</li>
          <li>Credenciales de corta duración (OIDC en CI en lugar de claves estáticas).</li>
        </ul>
      `,
    },
    {
      id: 'cadena',
      title: 'Cadena de suministro',
      html: `
        <p>Tu aplicación es en un 80–90 % código de terceros. Cada dependencia es código ajeno ejecutándose con tus permisos.</p>
        <ul>
          <li><strong>Lockfiles</strong> commiteados e instalación reproducible (<code>npm ci</code>, <code>uv sync --locked</code>).</li>
          <li><strong>Escaneo de vulnerabilidades</strong> continuo (Dependabot, Renovate, Snyk, osv-scanner).</li>
          <li><strong>Evalúa antes de añadir:</strong> ¿mantenimiento activo?, ¿cuántos mantenedores?, ¿realmente lo necesitas?</li>
          <li><strong>Typosquatting y slopsquatting:</strong> paquetes maliciosos con nombres parecidos a los reales o con nombres que <em>los LLM inventan</em> y los atacantes registran.</li>
          <li><strong>SBOM</strong> (lista de materiales de software) para saber qué incluye cada versión.</li>
        </ul>
      `,
    },
    {
      id: 'llm',
      title: 'Seguridad en aplicaciones con LLM',
      html: `
        <p>Integrar un LLM abre una superficie de ataque nueva. La principal: <strong>prompt injection</strong>, instrucciones maliciosas escondidas en los datos que el modelo procesa (un correo, una web, un PDF, un comentario en un issue).</p>
        ${table(['Riesgo', 'Mitigación'], [
          ['Inyección de prompt directa o indirecta', 'Trata la salida del modelo como no confiable; separa instrucciones de datos; nunca confíes en el «system prompt» como control de seguridad'],
          ['Exfiltración de datos', 'No mezcles datos sensibles y contenido no confiable con herramientas que pueden enviar datos fuera'],
          ['Agencia excesiva', 'Mínimo privilegio en herramientas; confirmación humana para acciones destructivas o irreversibles'],
          ['Salida insegura', 'Valida y escapa la salida antes de ejecutarla, renderizarla o usarla en SQL/shell'],
          ['Fuga del prompt del sistema', 'No pongas secretos en el prompt'],
          ['Consumo descontrolado', 'Límites de tokens, de iteraciones y de coste por usuario'],
        ])}
        ${callout('tip', 'La regla de las tres condiciones', 'Si un agente tiene a la vez (1) acceso a datos privados, (2) exposición a contenido no confiable y (3) capacidad de comunicarse hacia fuera, un atacante puede robar esos datos. Rompe al menos una de las tres.')}
      `,
    },
  ],
  ai: `
    <p>Los estudios sobre código generado por IA encuentran sistemáticamente vulnerabilidades: inyección, validación ausente, criptografía débil, secretos hardcodeados. El modelo optimiza para «que funcione», no para «que sea seguro», salvo que se lo exijas y lo verifiques.</p>
    <ul>
      <li><strong>Pide seguridad explícitamente</strong> en tus prompts y en las instrucciones del repositorio: «consultas parametrizadas, validación con esquema, autorización por objeto».</li>
      <li><strong>Verifica cada dependencia sugerida</strong>: que exista, que sea la oficial y que esté mantenida. Los paquetes alucinados son un vector de ataque real.</li>
      <li><strong>SAST y escaneo de secretos en CI</strong> son imprescindibles cuando el volumen de código crece.</li>
      <li>Los propios agentes de programación pueden sufrir prompt injection a través de archivos, issues o páginas web que leen. Revisa lo que ejecutan y limita sus permisos.</li>
    </ul>
  `,
  checklist: [
    'Aplico mínimo privilegio y defensa en profundidad en mis diseños',
    'Hago un modelado de amenazas básico con STRIDE',
    'Explico y prevengo cada riesgo del OWASP Top 10',
    'Uso siempre consultas parametrizadas y evito XSS',
    'Almaceno contraseñas con argon2/bcrypt y configuro cookies seguras',
    'Gestiono secretos fuera del código y sé qué hacer si se filtra uno',
    'Audito dependencias y verifico que los paquetes sugeridos por IA existen',
    'Explico prompt injection y cómo limitar la agencia de un agente',
  ],
  resources: [
    ['Web', 'OWASP Top 10 y Cheat Sheet Series', 'owasp.org'],
    ['Web', 'OWASP Top 10 for LLM Applications', 'genai.owasp.org'],
    ['Libro', 'The Web Application Hacker’s Handbook', 'Stuttard & Pinto'],
    ['Libro', 'Threat Modeling: Designing for Security', 'Adam Shostack'],
    ['Práctica', 'PortSwigger Web Security Academy', 'Laboratorios gratuitos'],
    ['Libro', 'Security Engineering (3ª ed.)', 'Ross Anderson'],
  ],
});

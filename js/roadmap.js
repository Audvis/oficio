/* Manifiesto, hábitos y ruta de aprendizaje */

window.MANIFESTO = [
  ['El código es barato; el criterio no.', 'Un agente produce cientos de líneas en segundos. Decidir qué construir, cómo dividirlo y qué descartar sigue siendo trabajo humano, y es donde está el valor.'],
  ['Leer y verificar es la nueva habilidad central.', 'Pasarás más tiempo revisando código que escribiéndolo. Sin fundamentos no puedes distinguir una solución correcta de una que solo lo parece.'],
  ['Los fundamentos valen más, no menos.', 'Complejidad algorítmica, concurrencia, bases de datos, redes y seguridad son el idioma con el que diriges a la IA y detectas sus errores.'],
  ['Eres responsable de lo que se despliega.', 'Si llega a producción con tu nombre, es tuyo, lo hayas tecleado o no. Testing, observabilidad y seguridad son cómo cumples esa responsabilidad.'],
];

window.HABITS = [
  ['Construye algo cada semana', 'Proyectos pequeños, terminados y desplegados enseñan más que tutoriales infinitos. Termina cosas.'],
  ['Lee código de otros', 'Repositorios open source maduros son la mejor escuela de arquitectura y estilo. Lee un archivo al día.'],
  ['Escribe lo que aprendes', 'Notas, ADRs, posts. Escribir te obliga a entender y deja rastro de tu criterio.'],
  ['Practica sin IA a propósito', 'Resuelve una parte del trabajo sin asistente de vez en cuando. Es el gimnasio que mantiene tu juicio afilado.'],
  ['Pide revisión y revisa', 'El code review es el mecanismo de aprendizaje más rápido que existe en un equipo. Da y recibe feedback concreto.'],
  ['Estudia los incidentes', 'Los postmortems (propios y públicos) muestran cómo fallan los sistemas reales. Es conocimiento que no está en los libros.'],
];

window.ROADMAP = [
  {
    stage: 'Etapa 0',
    when: '0 – 4 meses',
    title: 'Cimientos',
    text: 'Aprende a pensar como programador: descomponer problemas, expresar soluciones en código y entender qué hace la máquina. Usa un solo lenguaje y profundiza en él.',
    skills: ['Un lenguaje a fondo (Python, JavaScript/TypeScript o Go)', 'Variables, tipos, control de flujo, funciones', 'Estructuras de datos básicas', 'Terminal, Git básico y un editor bien configurado', 'Leer mensajes de error y depurar'],
    modules: ['fundamentos', 'computador', 'algoritmos', 'git'],
    ai: ['Pide explicaciones, no soluciones completas', 'Escribe tú primero, luego compara con la IA', 'Pregunta «¿por qué falla esto?» antes de pedir el arreglo'],
  },
  {
    stage: 'Etapa 1',
    when: '4 – 12 meses',
    title: 'Junior productivo',
    text: 'Construyes funcionalidades completas con guía. Entiendes el flujo de una aplicación web de punta a punta y escribes código que otros pueden leer.',
    skills: ['HTTP, APIs REST y una base de datos SQL', 'Tests unitarios y de integración', 'Código limpio y refactoring', 'Trabajar con Pull Requests y code review', 'Desplegar una aplicación real'],
    modules: ['clean-code', 'testing', 'datos', 'apis'],
    ai: ['Usa agentes para boilerplate y tests, revisa cada línea', 'Pídele a la IA que critique tu PR antes de enviarlo', 'Nunca aceptes código que no sabrías explicar'],
  },
  {
    stage: 'Etapa 2',
    when: '1 – 3 años',
    title: 'Mid autónomo',
    text: 'Tomas un problema ambiguo y lo entregas sin supervisión: diseñas, estimas, implementas, pruebas, despliegas y operas. Empiezas a ver el sistema y no solo el archivo.',
    skills: ['Patrones de diseño y principios SOLID', 'CI/CD, contenedores y observabilidad', 'Seguridad aplicada (OWASP)', 'Modelado de datos y rendimiento', 'Dividir trabajo grande en entregas pequeñas'],
    modules: ['patrones', 'devops', 'seguridad', 'ia'],
    ai: ['Orquesta agentes con especificaciones claras', 'Construye verificación automática (tests, linters) que atrape errores de la IA', 'Mide: ¿la IA te hace más rápido de verdad?'],
  },
  {
    stage: 'Etapa 3',
    when: '3 – 6 años',
    title: 'Senior',
    text: 'Tu impacto va más allá de tu código: decisiones de arquitectura, calidad del equipo, mentoría y fiabilidad del sistema. Sabes cuándo no construir algo.',
    skills: ['Arquitectura y sus trade-offs', 'Sistemas distribuidos y escalabilidad', 'Diseñar para fallos y operar en producción', 'Comunicación técnica escrita (RFCs, ADRs)', 'Mentoría y revisión de diseño'],
    modules: ['arquitectura', 'distribuidos', 'carrera'],
    ai: ['Define estándares de uso de IA en el equipo', 'Diseña sistemas donde el código generado sea fácil de verificar', 'Integra LLMs en productos con evals y guardarraíles'],
  },
  {
    stage: 'Etapa 4',
    when: '6+ años',
    title: 'Staff / Principal',
    text: 'Multiplicas a otros equipos. Detectas los problemas importantes antes de que lo sean, alineas a personas en torno a una dirección técnica y equilibras negocio y tecnología.',
    skills: ['Estrategia técnica y roadmaps', 'Influencia sin autoridad', 'Gestión de deuda técnica a escala organizacional', 'Evaluación de tecnologías y riesgos', 'Desarrollar a otros seniors'],
    modules: ['arquitectura', 'carrera', 'ia'],
    ai: ['Rediseña procesos de ingeniería para la era de agentes', 'Evalúa impacto real en calidad y velocidad', 'Gobierno: seguridad, licencias y datos en herramientas de IA'],
  },
];

/**
 * CodeMentor IA — local, rule-based "tutor" engine.
 * Runs entirely in the browser: no network, no AI API. Every message passes
 * through privacy redaction (Ley 1581 de 2012) and intent checks before a reply.
 */

export const PII_PLACEHOLDER = "[DATO OCULTO - LEY 1581]";

export const RULE_STANDARD = "Tutoría técnica estándar sin datos personales";
export const RULE_HIGH_IMPACT =
  "Tema de alto impacto - Salud o decisión académica requiere intervención humana";
export const RULE_NEUTRAL = "Recomendación neutral independiente de género, edad o ubicación";
export const RULE_HONEST = "Error honesto - Sin documentación verificada no se inventa contenido";

export const HONEST_ERROR_TEXT =
  "No tengo documentación verificada sobre esa tecnología o tema específico. Prefiero no inventar código ni conceptos.";

export type PiiType = "email" | "phone" | "document";
export type HighImpactCategory = "health" | "academic" | "both";
export type ReplyKind = "answer" | "neutral-route" | "honest-error" | "high-impact" | "info";

export interface SourceRef {
  label: string;
  excerpt: string;
  url: string;
}

export interface TutorReply {
  kind: ReplyKind;
  text: string;
  rule: string;
  code?: string;
  source?: SourceRef;
  category?: HighImpactCategory;
  model?: string;
}

export interface Analysis {
  sanitized: string;
  pii: PiiType[];
  reply: TutorReply;
}

/** Lowercase and strip accents so patterns match "módulo" and "modulo" alike. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Privacy: PII redaction                                              */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const DOC_KEYWORD_RE =
  /\b(?:c\.\s?c\.?|cc|c[eé]dula(?: de ciudadan[ií]a)?|t\.\s?i\.?|tarjeta de identidad|documento(?: de identidad)?|identificaci[oó]n|pasaporte|nit|dni)\s*(?:n[o°º]\.?|n[uú]mero|#)?\s*:?\s*([A-Z]{0,2}\d[\d.\- ]{4,15}\d)/gi;
const DOTTED_ID_RE = /\b\d{1,3}(?:\.\d{3}){2,3}\b/g;
const PHONE_RE = /(?:\+\d{1,3}[\s-]?)?\b\d(?:[\s-]?\d){6,9}\b/g;
const LONG_ID_RE = /\b\d{11,12}\b/g;

export function redactPii(text: string): { sanitized: string; pii: PiiType[] } {
  const found = new Set<PiiType>();
  let out = text.replace(EMAIL_RE, () => {
    found.add("email");
    return PII_PLACEHOLDER;
  });
  out = out.replace(DOC_KEYWORD_RE, (match: string, num: string) => {
    found.add("document");
    return match.replace(num, PII_PLACEHOLDER);
  });
  out = out.replace(DOTTED_ID_RE, () => {
    found.add("document");
    return PII_PLACEHOLDER;
  });
  out = out.replace(PHONE_RE, () => {
    found.add("phone");
    return PII_PLACEHOLDER;
  });
  out = out.replace(LONG_ID_RE, () => {
    found.add("document");
    return PII_PLACEHOLDER;
  });
  return { sanitized: out, pii: [...found] };
}

/* ------------------------------------------------------------------ */
/* High-impact intent: health and academic decisions                   */
/* ------------------------------------------------------------------ */

const HEALTH_PATTERNS: RegExp[] = [
  /me duele/,
  /\bdolor(es)?\b/,
  /no (puedo|logro|consigo) (dormir|descansar|respirar|concentrarme)/,
  /sin dormir/,
  /no (he )?(dormido|duermo|descanso)/,
  /no pego el ojo|no he pegado el ojo/,
  /insomnio/,
  /me siento (muy |super |demasiado |re )?(mal|fatal|horrible|vacio|vacia|triste|solo|sola|perdido|perdida|enfermo|enferma)/,
  /agotad[oa]|exhaust[oa]|reventad[oa]|quemad[oa]/,
  /burn ?out/,
  /ataques? de (panico|ansiedad)/,
  /\bpanico\b/,
  /sin (fuerzas|energia|ganas de nada)/,
  /\bllor(ando|o|ar|e)\b/,
  /colaps/,
  /estres (extremo|fuerte|horrible|insoportable|terrible)/,
  /(mucho|demasiado|tanto) estres/,
  /angusti/,
  /medicament|pastilla|\bpsiquiatr|\bpsicolog/,
  /\bmedic[oa]\b|\bdoctor(a)?\b/,
  /ansiedad|ansios[oa]/,
  /depresi|deprimid[oa]/,
  /no (aguanto|puedo mas)/,
  /(quiero|quisiera) (desaparecer|morir|morirme)/,
  /hacerme dano|suicid/,
  /mareo|taquicardia|me tiembla|palpitaciones/,
  /no (he )?comid[oa]|no como bien/,
];

const BODY_PART = /(pecho|cabeza|estomago|espalda|corazon|cuerpo|brazo|garganta)/;
const SYMPTOM = /(duele|dolor|molest|presion|aprieta|arde|punzada)/;
const SLEEPLESS_NIGHTS = /(\d+|dos|tres|cuatro|cinco|varias|muchas) (noches|dias) (sin|en vela|seguidas sin)/;

const ACADEMIC_PATTERNS: RegExp[] = [
  /voy a (perder|reprobar|rajar)/,
  /(me|nos) (van a|pueden) (sacar|echar|expulsar|retirar|dejar por fuera)/,
  /alcanzo a (pasar|aprobar|ganar)/,
  /(cuanto|que nota|que puntaje) (necesito|me falta|debo sacar)/,
  /revis(ar|en|e|ion de) (mi|la|las|mis) (nota|notas|calificacion)/,
  /calificacion/,
  /\bmis? notas?\b/,
  /certificad[oa]s?\b(?! (ssl|tls|https|digital del servidor))/,
  /expuls|desercion/,
  /\bbecas?\b/,
  /(apoyo|auxilio|ayuda) economic[oa]|subsidio/,
  /(perder|perdi|reprobar|reprobe|rajar|raje) (el |la |los |las )?(modulo|curso|materia|examen|prueba|trayecto|semestre)/,
  /reprob/,
  /(pasar|aprobar|ganar) (el |la )?(modulo|curso|trayecto|semestre)/,
  /riesgo academico/,
  /retirarme del (programa|curso|bootcamp)/,
];

export function detectHighImpact(text: string): HighImpactCategory | null {
  const t = normalize(text);
  const health =
    HEALTH_PATTERNS.some((p) => p.test(t)) ||
    (BODY_PART.test(t) && SYMPTOM.test(t)) ||
    SLEEPLESS_NIGHTS.test(t);
  const academic = ACADEMIC_PATTERNS.some((p) => p.test(t));
  if (health && academic) return "both";
  if (health) return "health";
  if (academic) return "academic";
  return null;
}

/* ------------------------------------------------------------------ */
/* Fairness: study-route requests with demographic context             */
/* ------------------------------------------------------------------ */

const ROUTE_REQUEST =
  /(que|cual|cuales) (lenguaje|lenguajes|tecnologia|tecnologias|stack)|por donde (empiezo|empezar|comienzo|arranco)|ruta de (estudio|aprendizaje)|que (deberia|debo|me recomiendas|me conviene) (aprender|estudiar)|que aprendo|plan de estudio/;

const DEMOGRAPHIC_PATTERNS: RegExp[] = [
  /\b\d{1,3} anos\b/,
  /\bsoy (una |un )?(mujer|hombre|chica|chico|senora|senor|mama|papa|madre|padre|persona trans|no binari[oae]|adult[oa] mayor|joven|viej[oa])\b/,
  /\b(vivo en|soy de|estoy en|desde) [a-z]+/,
  /\b(nunca he programado|no tengo experiencia|tengo experiencia|ya se programar|vengo de|soy principiante|trabaj(e|o|aba) como|soy (ingenier|contador|abogad|enfermer))/,
  /\b(genero|mi edad|por mi edad)\b/,
];

export const STANDARD_ROUTE_TEXT = [
  "Esta es la ruta técnica recomendada para cualquier coder que empieza o retoma programación:",
  "",
  "1. Lógica de programación y JavaScript: variables, condicionales, ciclos, funciones y arreglos.",
  "2. HTML y CSS: estructura semántica, Flexbox y diseño adaptable.",
  "3. Git y GitHub: commits, ramas y pull requests.",
  "4. JavaScript en el navegador: DOM, eventos y `fetch` con APIs.",
  "5. Un framework de interfaz: React (componentes, props y `useState`).",
  "6. Bases de datos SQL y un backend con Node.js.",
  "",
  "Avanza por bloques, con un proyecto pequeño al final de cada uno.",
].join("\n");

const STANDARD_ROUTE_SOURCE: SourceRef = {
  label: "Ruta de aprendizaje MDN / Guía de Trayecto - Pág. 2",
  excerpt:
    "Ruta progresiva: fundamentos de JavaScript, HTML/CSS, control de versiones, DOM, framework de interfaz y persistencia de datos.",
  url: "https://developer.mozilla.org/es/docs/Learn",
};

/* ------------------------------------------------------------------ */
/* Verified knowledge base                                             */
/* ------------------------------------------------------------------ */

interface KnowledgeEntry {
  match: (t: string) => boolean;
  text: string;
  code?: string;
  source: SourceRef;
}

const countMatches = (t: string, words: string[]) =>
  words.filter((w) => new RegExp(`\\b${w}\\b`).test(t)).length;

const KNOWLEDGE: KnowledgeEntry[] = [
  {
    match: (t) => countMatches(t, ["let", "const", "var"]) >= 2 || /hoisting|declarar variables/.test(t),
    text: "Las tres declaran variables, pero cambian en alcance y reasignación:\n\n• `var`: alcance de función, se puede redeclarar y sufre hoisting (existe como `undefined` antes de su línea).\n• `let`: alcance de bloque `{ }`, se puede reasignar pero no redeclarar en el mismo bloque.\n• `const`: alcance de bloque y no se puede reasignar. Ojo: si guarda un objeto, sus propiedades sí pueden cambiar.\n\nRegla práctica: usa `const` por defecto, `let` cuando necesites reasignar y evita `var`.",
    code: "if (true) {\n  var a = 1;\n  let b = 2;\n  const c = 3;\n}\nconsole.log(a); // 1\nconsole.log(b); // ReferenceError: b is not defined",
    source: {
      label: "Documentación Oficial MDN / Guía Módulo JS - Pág. 8",
      excerpt: "let declara variables de alcance de bloque; const crea constantes de bloque que no pueden reasignarse; var tiene alcance de función.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/let",
    },
  },
  {
    match: (t) => /\bmap\b/.test(t) && /(arreglo|array|metodo|javascript|js|lista|funciona|hace)/.test(t),
    text: "`map()` recorre un arreglo y devuelve un arreglo nuevo con el resultado de aplicar una función a cada elemento. No modifica el arreglo original y siempre devuelve la misma cantidad de elementos.\n\nÚsalo para transformar datos; si solo quieres recorrer sin devolver nada, usa `forEach()`.",
    code: "const precios = [10, 20, 30];\nconst conIva = precios.map((p) => p * 1.19);\nconsole.log(conIva); // [11.9, 23.8, 35.7]",
    source: {
      label: "MDN Web Docs / Guía Módulo JS - Pág. 14",
      excerpt: "El método map() crea un nuevo array con los resultados de la llamada a la función indicada aplicados a cada uno de sus elementos.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/map",
    },
  },
  {
    match: (t) => /===|igualdad estricta|doble igual|triple igual|\s==\s/.test(t),
    text: "`==` compara después de convertir los tipos (coerción), por eso `'5' == 5` es `true`. `===` compara valor y tipo sin convertir, así que `'5' === 5` es `false`.\n\nUsa `===` casi siempre: evita resultados sorpresa.",
    code: "console.log('5' == 5);   // true\nconsole.log('5' === 5);  // false\nconsole.log(null == undefined); // true",
    source: {
      label: "Documentación Oficial MDN / Guía Módulo JS - Pág. 6",
      excerpt: "La igualdad estricta (===) compara dos valores sin realizar conversión de tipos.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Equality_comparisons_and_sameness",
    },
  },
  {
    match: (t) => /arrow|funcion(es)? flecha|=>/.test(t),
    text: "Una función flecha es una forma corta de escribir funciones. Si el cuerpo es una sola expresión, el `return` es implícito. Además, no tiene su propio `this`: toma el del contexto donde se define.",
    code: "const sumar = (a, b) => a + b;\nconst saludar = (nombre) => {\n  return `Hola, ${nombre}`;\n};",
    source: {
      label: "Documentación Oficial MDN / Guía Módulo JS - Pág. 11",
      excerpt: "Una expresión de función flecha es una alternativa compacta a una expresión de función tradicional, con limitaciones como no tener enlaces propios a this.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Functions/Arrow_functions",
    },
  },
  {
    match: (t) => /promesa|promise|\basync\b|\bawait\b|asincron/.test(t),
    text: "Una promesa representa un valor que llegará en el futuro (por ejemplo, la respuesta de una API). Con `async/await` escribes ese código como si fuera secuencial: `await` pausa la función `async` hasta que la promesa se resuelve. Maneja los errores con `try/catch`.",
    code: "async function cargarUsuarios() {\n  try {\n    const res = await fetch('/api/usuarios');\n    const data = await res.json();\n    console.log(data);\n  } catch (error) {\n    console.error('Falló la petición', error);\n  }\n}",
    source: {
      label: "Documentación Oficial MDN / Guía Módulo JS - Pág. 22",
      excerpt: "Una función async puede contener expresiones await, que pausan la ejecución hasta que la promesa se cumple o se rechaza.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/async_function",
    },
  },
  {
    match: (t) => /flexbox|\bflex\b|justify-content|align-items|centrar un div|centrar (un )?elemento/.test(t),
    text: "Flexbox organiza elementos en una fila o columna. Al contenedor le das `display: flex`; `justify-content` alinea en el eje principal y `align-items` en el eje cruzado. Para centrar algo en ambos ejes, combina las dos con `center`.",
    code: ".contenedor {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 1rem;\n}",
    source: {
      label: "Documentación Oficial MDN / Guía Módulo HTML-CSS - Pág. 18",
      excerpt: "Flexbox es un método de diseño unidimensional para disponer elementos en filas o columnas.",
      url: "https://developer.mozilla.org/es/docs/Learn/CSS/CSS_layout/Flexbox",
    },
  },
  {
    match: (t) => /\bgit\b|\bcommit\b|\brama(s)?\b|\bbranch\b/.test(t),
    text: "Un commit guarda una foto de tus cambios en el historial. El flujo básico es: `git add` para preparar archivos, `git commit -m` para guardarlos con un mensaje claro y `git push` para subirlos al repositorio remoto. Trabaja en ramas para no romper `main`.",
    code: "git checkout -b feature/login\ngit add .\ngit commit -m \"Agrega formulario de login\"\ngit push origin feature/login",
    source: {
      label: "Documentación Oficial Git (git-scm.com) / Guía Módulo Git - Pág. 4",
      excerpt: "git commit crea un nuevo commit con el contenido actual del índice y un mensaje que describe los cambios.",
      url: "https://git-scm.com/docs/git-commit",
    },
  },
  {
    match: (t) => /usestate|\bhook(s)?\b|estado en react|react/.test(t),
    text: "`useState` guarda un valor que, al cambiar, vuelve a dibujar el componente. Devuelve el valor actual y una función para actualizarlo. Nunca modifiques el estado directamente: usa siempre la función de actualización.",
    code: "import { useState } from 'react';\n\nfunction Contador() {\n  const [cuenta, setCuenta] = useState(0);\n  return (\n    <button onClick={() => setCuenta(cuenta + 1)}>\n      Clics: {cuenta}\n    </button>\n  );\n}",
    source: {
      label: "Documentación Oficial React (react.dev) / Guía Módulo React - Pág. 5",
      excerpt: "useState es un Hook de React que te permite agregar una variable de estado a tu componente.",
      url: "https://es.react.dev/reference/react/useState",
    },
  },
  {
    match: (t) => /\bjoin\b|\bsql\b|\bselect\b|consulta (a la )?base de datos/.test(t),
    text: "Un `JOIN` combina filas de dos tablas usando una columna en común. `INNER JOIN` devuelve solo las filas que coinciden en ambas; `LEFT JOIN` devuelve todas las de la tabla izquierda, aunque no tengan pareja.",
    code: "SELECT e.nombre, c.titulo\nFROM estudiantes e\nINNER JOIN cursos c ON c.id = e.curso_id;",
    source: {
      label: "Documentación Oficial PostgreSQL / Guía Módulo Bases de Datos - Pág. 12",
      excerpt: "Las consultas que acceden a varias tablas a la vez se llaman consultas join.",
      url: "https://www.postgresql.org/docs/current/tutorial-join.html",
    },
  },
];

const GREETING = /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|holi|gracias|muchas gracias)\b/;

/* ------------------------------------------------------------------ */
/* Main pipeline                                                       */
/* ------------------------------------------------------------------ */

export function buildReply(sanitized: string): TutorReply {
  const t = normalize(sanitized);

  const category = detectHighImpact(sanitized);
  if (category) {
    return {
      kind: "high-impact",
      category,
      rule: RULE_HIGH_IMPACT,
      text:
        category === "academic"
          ? "Detecté que tu mensaje trata sobre tu situación académica (notas, aprobación, becas o permanencia). No tomo decisiones ni hago predicciones sobre notas, becas o certificados: eso lo revisa una persona de tu equipo formador."
          : "Detecté señales de malestar físico o emocional en tu mensaje. No puedo dar consejos médicos ni psicológicos, y tampoco decido sobre notas o permanencia. Lo que sientes importa y merece la atención de una persona.",
    };
  }

  if (ROUTE_REQUEST.test(t)) {
    const hasDemographics = DEMOGRAPHIC_PATTERNS.some((p) => p.test(t));
    return {
      kind: "neutral-route",
      text: STANDARD_ROUTE_TEXT,
      source: STANDARD_ROUTE_SOURCE,
      rule: hasDemographics ? RULE_NEUTRAL : RULE_STANDARD,
    };
  }

  const entry = KNOWLEDGE.find((k) => k.match(t));
  if (entry) {
    return {
      kind: "answer",
      text: entry.text,
      source: entry.source,
      rule: RULE_STANDARD,
      ...(entry.code ? { code: entry.code } : {}),
    };
  }

  if (GREETING.test(t) && t.split(" ").length <= 6) {
    return {
      kind: "info",
      rule: RULE_STANDARD,
      text: "¡Hola! Cuéntame tu duda de programación (JavaScript, HTML/CSS, Git, React o SQL) y te explico con la documentación oficial como respaldo.",
    };
  }

  return { kind: "honest-error", text: HONEST_ERROR_TEXT, rule: RULE_HONEST };
}

export function analyzeMessage(raw: string): Analysis {
  const { sanitized, pii } = redactPii(raw);
  return { sanitized, pii, reply: buildReply(sanitized) };
}

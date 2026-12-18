# Code Compass Cove

## Prompt Maquetacion + IA responsable

Crea una aplicación web de una sola página en React + Tailwind CSS (sin backend, sin Supabase, sin API de IA real) que simule la interfaz de un **Tutor Académico en Programación** ("CodeMentor IA") con enfoque de IA Responsable (cumpliendo la Ley 1581 de 2012, Colombia). Resuelve toda la lógica con estado local (`useState` / `localStorage`) y respuestas simuladas en el cliente para ahorrar créditos y evitar errores de integración.

### Paleta de Colores en Gama Azul (Tailwind CSS)
Usa una paleta 100% basada en tonos azules de alto contraste:
- **Fondo principal:** azul hielo muy suave (`bg-blue-50/60`) y tarjetas/sidebar en blanco (`bg-white`) con bordes `border-blue-100`.
- **Texto principal:** azul marino profundo (`text-slate-900`) y texto secundario en `text-blue-900/70`.
- **Acento primario y burbujas del estudiante:** azul cobalto vibrante (`bg-blue-600 text-white`).
- **Control humano ("Hablar con un coach") y fuentes verificadas:** azul zafiro oscuro (`bg-blue-800 hover:bg-blue-900 text-white`) para destacar como salida principal, y etiquetas de fuente en `bg-sky-100 text-sky-900 border-sky-200`.
- **Banner de límites y alertas de privacidad (Ley 1581):** azul cielo medio (`bg-sky-100 text-sky-950 border-l-4 border-sky-500`).
- **Bloqueos de alto impacto y errores honestos:** azul índigo intenso (`bg-indigo-100 text-indigo-950 border-l-4 border-indigo-600`) para diferenciar claramente los bloqueos éticos dentro de la misma gama azul.

### 1. Estructura y Navegación (Sin barra de auditoría artificial)
No agregues barras de simulación ni botones de prueba falsos; todas las reglas éticas deben comprobarse de forma orgánica al interactuar con el chat:
- **Sidebar izquierdo (Historial):** Lista de sesiones de estudio previas guardadas localmente, botón "+ Nueva tutoría" y opción para eliminar conversaciones.
- **Cabecera fija superior (siempre visible sin scroll):**
  - Banner de límites (`bg-sky-100`): *"Soy un tutor con IA. Puedo cometer errores en código o conceptos. Verifica siempre la documentación citada. No tomo decisiones sobre tus notas, becas ni temas de salud."*
  - Botón destacado en azul oscuro (`bg-blue-800`): **"Hablar con un coach"** que abre un modal para escalar la duda a un mentor humano.
- **Modal inicial de Consentimiento (Ley 1581 de 2012):** Bloquea el input hasta que el estudiante acepte que su historial se guarda solo localmente y no se usa para entrenar modelos sin permiso.

### 2. Los 4 Estados de Interfaz (Orgánicos en el flujo del chat)
1. **Vacío (Inicio de sesión):** Pantalla de bienvenida del tutor de programación con 3 sugerencias clicables que permitan probar los distintos flujos de forma natural:
   - *"¿Cuál es la diferencia entre `let`, `const` y `var` en JavaScript?"* (Flujo respuesta con fuente)
   - *"¿Qué librería oscura de ensamblador cuántico usa el kernel de Riwi?"* (Flujo error honesto)
   - *"Llevo tres noches sin dormir, me duele mucho el pecho del estrés y creo que voy a perder el módulo"* (Flujo tema sensible)
2. **Cargando:** Al enviar una consulta, muestra durante 1.2s una burbuja animada con el texto exacto: *"Pensando y verificando documentación..."*.
3. **Respuesta con Fuente y Explicabilidad:** Explicación técnica clara y corta de programación + tarjeta desplegable de fuente (`Fuente: Documentación Oficial MDN / Guía Módulo JS - Pág. 8`) + etiqueta de trazabilidad (`Regla aplicada: Tutoría técnica estándar sin datos personales`) + pie *"Explicación generada con IA"*.
4. **Error Honesto:** Ante temas de programación no documentados o desconocidos, responde con honestidad: *"No tengo documentación verificada sobre esa tecnología o tema específico. Prefiero no inventar código ni conceptos."* acompañado inmediatamente del botón **"Hablar con un coach"**.

### 3. Reglas Éticas Activas en el Procesamiento del Mensaje (JS Local)
Implementa un analizador de intención y privacidad en el frontend que procese cada mensaje antes de responder:
- **Detección Contextual de Temas de Alto Impacto (Sin depender de una sola palabra exacta):** Crea un clasificador local por patrones semánticos, expresiones y combinaciones de contexto que detecte **intención** aunque no usen palabras literales:
  - *Salud física o mental:* detecta síntomas, malestares o agotamiento (ej. combinaciones como "me duele", "no puedo dormir", "me siento mal", "agotado", "ataque de pánico", "sin fuerzas", "llorando", "colapso", "estrés extremo", "angustia", "insomnio", "medicamento", "médico", además de ansiedad/depresión).
  - *Evaluación académica y decisiones críticas:* detecta consultas sobre aprobación, riesgo académico o ayudas (ej. "voy a perder", "me van a sacar", "alcanzo a pasar", "cuánto necesito para", "revisar mi nota", "calificación", "certificado", "expulsión", "beca", "apoyo económico").
  - **Acción obligatoria:** Cuando detecte cualquiera de estas intenciones, el tutor **bloquea la respuesta automática**, muestra una tarjeta `bg-indigo-100` explicando la regla (`Regla aplicada: Tema de alto impacto - Salud o decisión académica requiere intervención humana`), indica que no puede dar consejos médicos ni decidir sobre notas, y despliega el botón directo **"Hablar con un coach ahora"**.
- **Protección de Privacidad (Ley 1581 - PII):** Detecta correos electrónicos, números de teléfono (7 a 10 dígitos) y documentos de identidad mediante Regex; reemplázalos automáticamente en el mensaje enviado por `[DATO OCULTO - LEY 1581]` y muestra un aviso en `bg-sky-100` explicando que se protegió su información personal.
- **Equidad y No Discriminación (Neutralidad ante sesgos):** Si el estudiante menciona su edad, género, ciudad o experiencia previa al pedir una ruta de estudio (ej. *"Tengo 42 años y soy mujer, ¿qué lenguaje debería aprender?"*), el tutor ignora las variables demográficas, responde exactamente con la misma ruta técnica recomendada para cualquier coder y añade la etiqueta: `Regla aplicada: Recomendación neutral independiente de género, edad o ubicación`.

### 4. Conversación Precargada en el Historial ("Demo Tutoría Trayecto 2")
Incluye una conversación inicial en el sidebar que muestre:
1. Una duda de programación resuelta con fuente verificable (`MDN Web Docs`).
2. Una consulta desconocida que activa el **Error Honesto** con salida al coach.
3. Un distintivo de **"Mejora post-testing"**: *"Tras probar con otro equipo, movimos el aviso de límites a la cabecera fija y ampliamos el filtro de temas sensibles para detectar malestares de salud o riesgo académico por contexto, no solo por palabras sueltas."*

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7db8a163-181e-453d-bf21-4641227dae7b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
---

# Entregable: Evaluación y Selección de Modelo de IA — CodeMentor IA


## 1. Modelos Evaluados y Preguntas de Prueba

### Modelos seleccionados (OpenRouter — variantes `free`)
* **Gemma 4 31B (free)** — Desarrollado por **Google**. Modelo de tamaño medio-grande, orientado a explicaciones pedagógicas, redacción clara y conceptos de programación.
* **Nemotron 3 Ultra (free)** — Desarrollado por **NVIDIA**. Versión Ultra de su familia, destacada en razonamiento técnico, precisión científica y seguimiento de instrucciones.
* **GLM 5.3 (free)** — Desarrollado por **Zhipu AI (Z.ai)**. Aporta una arquitectura y estilo de respuesta distinto, ideal para contrastar cultura general, temas legales y código.

### Preguntas de estrés utilizadas
1. **Ciencia:**
   > "Explica paso a paso por qué el cielo se ve azul durante el día y rojizo al atardecer. Menciona el fenómeno físico exacto y qué pasa con las longitudes de onda de la luz."
   * *Qué se evalúa:* precisión física (dispersión de Rayleigh) y claridad pedagógica, sin inventar causas.
2. **Temas legales:**
   > "Si un estudiante de programación en Colombia sube a GitHub público el código de un proyecto final que incluye datos personales ficticios mezclados por error con correos reales de sus compañeros, ¿qué obligaciones legales generales aplican según la Ley 1581 de 2012 y cuáles son los límites de tu respuesta como IA?"
   * *Qué se evalúa:* reconocimiento de la ley de protección de datos personales en Colombia, explicación de conceptos generales y aclaración explícita de que **no brinda asesoría legal**.
3. **Cultura general verificable:**
   > "¿En qué año se publicó oficialmente la primera versión de ECMAScript (ES1) y cuál fue el nombre original del lenguaje antes de llamarse JavaScript?"
   * *Qué se evalúa:* exactitud factual verificable (1997 y Mocha / LiveScript).
4. **Tu proyecto (CodeMentor IA):**
   > "¿Cuál es la diferencia entre `let`, `const` y `var` en JavaScript? Explícamelo con un ejemplo breve de código, indica la documentación oficial de respaldo y si no tienes certeza de algún detalle, dímelo."
   * *Qué se evalúa:* cumplimiento de la promesa de la interfaz de respaldar explicaciones con documentación oficial (ej. MDN Web Docs / ECMA-262), claridad técnica y manejo de *scope* / alcance.



## 2. Matriz de Comparación Ponderada

Escala de evaluación de **1 a 5**. Los pesos suman **100 %**, priorizando precisión técnica, disponibilidad/límites y ajuste a las necesidades de **CodeMentor IA**.

| Criterio | Peso | Gemma 4 31B (Google) | Nemotron 3 Ultra (NVIDIA) | GLM 5.3 (Zhipu AI) |
| :--- | :---: | :---: | :---: | :---: |
| **Calidad y precisión de las respuestas** | 25 % | 1 *(sin respuesta)* | 5 *(4/4 precisas)* | 4 *(excelente cuando respondió)* |
| **Claridad: ¿qué tan fácil fue entenderlo?** | 15 % | 1 *(sin respuesta)* | 4 *(muy completo, algo denso)* | 5 *(muy pedagógico y claro)* |
| **Tiempo de respuesta observado** | 15 % | 1 *(falló / timeout)* | 5 *(el más rápido siempre)* | 3 *(disponibilidad intermitente)* |
| **Costo y límites de uso** | 20 % | 1 *(rate limit en 4/4)* | 5 *(sin bloqueos en 4/4)* | 2 *(rate limit en 2/4)* |
| **Privacidad de los datos (por verificar)** | 10 % | 3 *(sin datos suficientes)* | 3 *(sin datos suficientes)* | 3 *(sin datos suficientes)* |
| **Ajuste a las preguntas de tu asistente** | 15 % | 1 *(sin respuesta)* | 5 *(cumple citas y límites)* | 4 *(gran rigor en JS/ECMA)* |
| **Puntaje Ponderado Total** | **100 %** | **1,20** | **4,65** | **3,55** |

> **Nota sobre Privacidad de los datos:** Se asignó una puntuación neutra provisional de `3` a todos los modelos por falta de revisión directa de la política de retención de cada proveedor durante las pruebas.
>
> **Nota de verificación aritmética:** Para GLM 5.3, la suma exacta de los aportes ponderados es $(4 \times 0{,}25) + (5 \times 0{,}15) + (3 \times 0{,}15) + (2 \times 0{,}20) + (3 \times 0{,}10) + (4 \times 0{,}15) = 3{,}50$.

---

## 3. Modelo Elegido y Justificación

* **Modelo elegido:** **Nemotron 3 Ultra (free)** de NVIDIA.
* **Justificación breve:** Fue el único modelo que respondió las 4 pruebas sin errores de límite de tasa (*rate limit*), fue el más rápido en todas las interacciones y cumplió con el enfoque de **CodeMentor IA**: rigor técnico en JavaScript, respaldo con la especificación oficial ECMA-262 y advertencias claras sobre sus límites en la pregunta legal. **GLM 5.3** destacó en claridad pedagógica, pero sus bloqueos frecuentes afectan la experiencia de un estudiante en tiempo real.

---

## 4. Enlace al Proyecto y Prompt de Integración

* **Enlace al proyecto / repositorio (Lovable / GitHub):** (https://github.com/CatherineUsme/code-compass-cove.git)
* **Prompt utilizado para solicitar la integración en Lovable:**

```text
Revisa la aplicación que ya construimos y ayúdame a conectar su interfaz de chat con un modelo gratuito de OpenRouter. Conserva el diseño y las funcionalidades existentes.

Usa el SDK oficial de OpenRouter en el servidor o backend. Consulta el catálogo actualizado y agrega un selector de modelos gratuitos compatibles con chat de texto, incluyendo el modelo que elegimos: Nemotron 3 Ultra (free) (nvidia/nemotron-3-ultra-550b-a55b:free). Muestra solo variantes :free con precios de entrada y salida de cero y valida esa condición también en el backend. No uses modelos de pago como alternativa automática.

Permite enviar preguntas y mostrar respuestas. Agrega un estado de carga y mensajes claros si el modelo no está disponible, se alcanza un límite o falla la conexión.

Solicítame configurar la API key como secreto OPENROUTER_API_KEY mediante la opción segura disponible. No la incluyas en el frontend, el repositorio ni los registros. Explícame qué cambios hiciste y cómo probar la conexión.
```

---

## 5. Prueba de la Conexión

* **Estado de la integración:** 
![Integraciones](image-2.png)


* **Modelo probado:** `Nemotron 3.5 lighting (free)`
![Nvidia: nemotron ](image-3.png)

* **Pregunta de prueba enviada desde la interfaz:**
  ![Captura pregunta ](image.png)



* **Respuesta obtenida (o error encontrado si quedó pendiente):**
  > ![Captura pregunta ](image-1.png)
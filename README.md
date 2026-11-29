# RecipeMaker

Web app (PWA) para gestionar tu despensa, tus utensilios de cocina y descubrir qué recetas puedes preparar con lo que ya tienes.

## Funcionalidades

- **Despensa**: añade ingredientes escaneando su código de barras (Open Food Facts, con categorización automática) o dándolos de alta manualmente con sus valores nutricionales.
- **Utensilios**: marca qué utensilios tienes disponibles (sartén, horno, airfryer, wok, batidora, Thermomix, etc.) para que se tengan en cuenta al buscar recetas.
- **Recetas**: crea recetas con ingredientes, cantidades, pasos, tiempo de preparación/cocción, raciones y utensilios necesarios.
- **Qué puedo cocinar**: filtra recetas por tiempo disponible, por si puedes hacerlas ya con tu despensa actual, o por si dispones de los utensilios necesarios.
- **Nutrición**: cálculo automático de calorías, proteínas, grasas, carbohidratos, fibra, azúcares y sal por receta, total y por ración.
- **Panel de control**: anillo de calorías del día frente a tu objetivo, progreso de proteínas, hidratos y grasas, gráfica semanal de kcal, calendario mensual para planificar comidas por franja (desayuno, comida, merienda, cena) y resumen del mes (media diaria, días en objetivo, reparto energético y recetas más repetidas).
- **Planificación**: añade cualquier receta al calendario desde su ficha (día, franja y raciones) o desde el propio calendario.
- **Cocina guiada**: asistente paso a paso para configurar tus utensilios (plantillas de partida y una pregunta por familia) y editor de recetas en cinco pasos que sugiere los utensilios a partir del texto de los pasos.
- **Diseño adaptable**: móvil con barra de pestañas inferior, tablet con barra lateral compacta y escritorio con barra lateral completa, panel a dos columnas, ficha de receta a dos columnas y paneles emergentes centrados.
- **Objetivo personalizado**: a partir de sexo, edad, altura, peso, actividad diaria y deporte semanal calcula calorías y macros (Mifflin-St Jeor + deporte por MET + ajuste por ritmo de pérdida/ganancia, nunca por debajo del metabolismo basal), con IMC y fecha estimada. Si hay perfil, sustituye a los objetivos manuales del panel.
- **Diario de hoy**: recetas (compartidas con el calendario del panel), alimentos por cantidad y registro rápido por franja, ejercicio (20 actividades con MET), agua, peso, % de progreso hacia el peso objetivo, racha e ideas de recetas que caben en lo que te queda.
- **Progreso**: evolución del peso frente al objetivo, calorías de los últimos 14 días y media de macros.
- **Recetario por objetivo**: 61 recetas es/en etiquetadas como equilibrada, ganar músculo, perder peso, vegetariana, vegana o cheat day (validado por tests contra su nutrición e ingredientes), con filtro "según mi dieta".
- **Marcas que cuentan como su ingrediente**: un producto escaneado (p. ej. una marca de huevos) se vincula solo al ingrediente genérico que usan las recetas, con alias comerciales; el vínculo se puede corregir en la despensa.
- **Lista de la compra**: altas como en la despensa o rápidas, autor de cada elemento y alta automática de lo que se agota; desde una receta, "la he cocinado" descuenta de la despensa y "añadir lo que falta" la completa.
- **Acceso privado**: login en el servidor de Vercel; solo entran los usuarios configurados.
- **Ajustes**: tema claro (por defecto), oscuro o del sistema, idioma y objetivos nutricionales diarios, todo en un único panel.

## Stack técnico

- React + TypeScript + Vite, como PWA instalable (`vite-plugin-pwa`).
- Tailwind CSS para el UI, con la tipografía Plus Jakarta Sans empaquetada localmente (funciona sin conexión).
- Gráficas en SVG propio, sin librerías externas.
- Dexie (IndexedDB) para almacenamiento 100% local, sin backend.
- `@zxing/browser` para el escaneo de códigos de barras con la cámara.
- [Open Food Facts](https://world.openfoodfacts.org/) como base de datos abierta de productos para el escaneo.

Todos los datos (despensa, ingredientes, recetas, utensilios, lista de la compra, perfil y diario) se guardan localmente en el navegador de cada dispositivo (IndexedDB, base de datos `recipemaker`); no hay base de datos en servidor ni sincronización entre dispositivos.

## Desarrollo

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción (typecheck + build)
npm run lint      # oxlint
npm test         # vitest (catálogo, objetivos, vinculación de marcas)
npm run preview  # sirve el build de producción
```

## Despliegue en Vercel

Proyecto Vite estándar, detectado automáticamente por Vercel (build command `vite build`, output `dist`). El `vercel.json` incluido añade el rewrite necesario para que las rutas de React Router (p. ej. `/recipes/abc123`) funcionen al recargar o compartir un enlace directo.

Para desplegar: importa el repositorio en [vercel.com/new](https://vercel.com/new) (framework preset "Vite", sin variables de entorno necesarias) o, con la CLI, `vercel --prod` desde la raíz del proyecto.

### Acceso privado (obligatorio)

`middleware.ts` (Vercel Routing Middleware) protege todo el sitio: sin sesión válida solo se sirve la pantalla de login. Configura en Vercel → Settings → Environment Variables (Production y Preview) y vuelve a desplegar:

| Variable | Valor |
| --- | --- |
| `APP_USERS` | Usuarios permitidos, `nombre:contraseña` separados por comas. Ej.: `Alex:una-frase-larga,María:otra-frase-larga`. El nombre es el que aparece en la lista de la compra. |
| `AUTH_SECRET` | Cadena aleatoria de 32+ caracteres (`openssl rand -base64 48`). Cambiarla cierra todas las sesiones. |

- Sin estas variables la app responde 503 (cerrada, nunca abierta).
- Dar o quitar acceso: editar `APP_USERS` y redesplegar. Una sesión de un usuario eliminado deja de valer en su siguiente acceso con conexión.
- Sesiones de 30 días en cookie `HttpOnly`/`Secure` firmada (HMAC-SHA256). Cerrar sesión: Ajustes.
- En local (`npm run dev`) el middleware no se ejecuta; la app pide un nombre para la lista de la compra.

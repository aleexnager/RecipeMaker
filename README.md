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
- **Ajustes**: tema claro (por defecto), oscuro o del sistema, idioma y objetivos nutricionales diarios, todo en un único panel.

## Stack técnico

- React + TypeScript + Vite, como PWA instalable (`vite-plugin-pwa`).
- Tailwind CSS para el UI, con la tipografía Plus Jakarta Sans empaquetada localmente (funciona sin conexión).
- Gráficas en SVG propio, sin librerías externas.
- Dexie (IndexedDB) para almacenamiento 100% local, sin backend.
- `@zxing/browser` para el escaneo de códigos de barras con la cámara.
- [Open Food Facts](https://world.openfoodfacts.org/) como base de datos abierta de productos para el escaneo.

Todos los datos (despensa, ingredientes, recetas, utensilios) se guardan localmente en el navegador del dispositivo; no hay servidor propio ni sincronización entre dispositivos.

## Desarrollo

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción (typecheck + build)
npm run lint      # oxlint
npm run preview  # sirve el build de producción
```

## Despliegue en Vercel

Proyecto Vite estándar, detectado automáticamente por Vercel (build command `vite build`, output `dist`). El `vercel.json` incluido añade el rewrite necesario para que las rutas de React Router (p. ej. `/recipes/abc123`) funcionen al recargar o compartir un enlace directo.

Para desplegar: importa el repositorio en [vercel.com/new](https://vercel.com/new) (framework preset "Vite", sin variables de entorno necesarias) o, con la CLI, `vercel --prod` desde la raíz del proyecto.

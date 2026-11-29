import { db } from './database'
import { buildSeedTools } from '../lib/seedTools'

/** Siembra el catálogo de utensilios en el primer arranque. Ingredientes y recetas de ejemplo los
 * añade (y mantiene al día) `syncCatalog` (ver ./catalogSync.ts), tanto en instalaciones nuevas
 * como en las que ya tenían datos.
 *
 * Todo ocurre dentro de una única transacción Dexie guardada por una entrada en `meta`: como las
 * transacciones de lectura-escritura de IndexedDB sobre las mismas tablas se serializan, esto evita
 * sembrar datos duplicados si el efecto de inicialización se invoca más de una vez (p.ej. React StrictMode). */
export async function ensureSeeded(): Promise<void> {
  await db.transaction('rw', db.meta, db.tools, async () => {
    const alreadySeeded = await db.meta.get('seeded')
    if (alreadySeeded) return
    await db.tools.bulkAdd(buildSeedTools())
    await db.meta.put({ key: 'seeded', value: true })
    // Instalación nueva: aún no se ha sembrado ninguna receta, así que syncCatalog las añadirá todas.
    await db.meta.put({ key: 'seeded_recipe_keys', value: [] })
  })
}

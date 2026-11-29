import type { ComponentType } from 'react'
import { ApplianceIcon, BlenderIcon, KnifeIcon, OvenIcon, PanIcon, type IconProps } from '../components/icons'
import type { KitchenTool, ToolCategory } from '../types'

/** Icono y tono suave por categoría de utensilio: da identidad visual a cada paso del asistente. */
export const TOOL_CATEGORY_META: Record<ToolCategory, { icon: ComponentType<IconProps>; tint: string }> = {
  stovetop: { icon: PanIcon, tint: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300' },
  oven_dry_heat: { icon: OvenIcon, tint: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' },
  appliances: { icon: ApplianceIcon, tint: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' },
  small_appliances: { icon: BlenderIcon, tint: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' },
  other_tools: { icon: KnifeIcon, tint: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
}

/**
 * Configuraciones de partida para el asistente: el usuario elige una y luego ajusta.
 * Se refieren a las claves neutras de los utensilios predefinidos.
 */
export const KITCHEN_PRESETS = {
  basic: ['frying_pan', 'pot', 'oven', 'microwave', 'chef_knife', 'cutting_board', 'strainer'],
  complete: [
    'frying_pan',
    'pot',
    'wok',
    'griddle',
    'oven',
    'air_fryer',
    'microwave',
    'toaster',
    'blender',
    'hand_blender',
    'kitchen_scale',
    'chef_knife',
    'cutting_board',
    'grater',
    'strainer',
    'baking_pan',
  ],
} as const

export type KitchenPreset = keyof typeof KITCHEN_PRESETS | 'empty'

/**
 * Palabras clave (es/en, en minúsculas y sin tildes) que delatan el uso de un utensilio
 * en el texto de los pasos. Sirve para sugerir utensilios al crear una receta.
 */
const TOOL_KEYWORDS: Record<string, string[]> = {
  frying_pan: ['sarten', 'saltea', 'sofrie', 'frying pan', 'skillet', 'pan-fry', 'saute'],
  pot: ['olla', 'cazo', 'hierv', 'cuece', 'cocer', 'saucepan', 'large pot', 'a pot', 'boil', 'simmer'],
  wok: ['wok', 'stir-fry', 'stir fry'],
  pressure_cooker: ['olla a presion', 'olla express', 'pressure cooker'],
  griddle: ['plancha', 'griddle'],
  clay_pot: ['cazuela', 'clay pot'],
  steamer: ['vapor', 'steam'],
  oven: ['horno', 'hornea', 'gratina', 'oven', 'bake', 'roast'],
  air_fryer: ['airfryer', 'air fryer', 'freidora de aire'],
  microwave: ['microondas', 'microwave'],
  toaster: ['tostadora', 'toaster', 'tuesta el pan'],
  grill_bbq: ['barbacoa', 'parrilla', 'brasa', 'bbq', 'barbecue', 'grill'],
  sandwich_press: ['sandwichera', 'sandwich press'],
  cooking_food_processor: ['thermomix', 'robot de cocina', 'food processor with cooking'],
  slow_cooker: ['slow cooker', 'coccion lenta'],
  bread_maker: ['panificadora', 'maquina de pan', 'bread maker'],
  deep_fryer: ['freidora de aceite', 'deep fry', 'deep-fry', 'deep fryer'],
  rice_cooker: ['arrocera', 'rice cooker'],
  blender: ['batidora de vaso', 'batido', 'blender', 'smoothie'],
  hand_blender: ['batidora de mano', 'tritura', 'hand blender', 'puree', 'blend'],
  food_processor: ['picadora', 'procesador', 'food processor'],
  juicer: ['licuadora', 'zumo', 'juicer', 'juice'],
  stand_mixer: ['varillas', 'amasadora', 'monta las claras', 'mixer', 'whisk'],
  citrus_squeezer: ['exprim', 'squeez'],
  kitchen_scale: ['bascula', 'weigh'],
  chef_knife: ['cuchillo', 'picad', 'pica la', 'pica el', 'trocea', 'corta', 'knife', 'chop', 'dice', 'slice'],
  cutting_board: ['tabla', 'cutting board', 'chopping board'],
  grater: ['rall', 'grate'],
  strainer: ['escurr', 'colador', 'cuela', 'drain', 'strain'],
  baking_pan: ['molde', 'bandeja de horno', 'baking pan', 'baking tray', 'baking dish'],
  kitchen_thermometer: ['termometro', 'thermometer'],
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

/** Devuelve los ids de utensilios cuyo uso se intuye en los pasos y el nombre de la receta. */
export function suggestToolIds(text: string, tools: KitchenTool[]): string[] {
  const haystack = ` ${normalize(text).replace(/[^a-z0-9]+/g, ' ')} `
  if (!haystack.trim()) return []
  // Coincidencia al inicio de palabra: "olla" encaja con "olla" pero "pot" no con "potato".
  const matches = (keyword: string) => keyword.length > 1 && haystack.includes(` ${keyword.replace(/[^a-z0-9]+/g, ' ')}`)
  return tools
    .filter((tool) => {
      const keywords = tool.custom ? [normalize(tool.name)] : TOOL_KEYWORDS[tool.name] ?? []
      return keywords.some(matches)
    })
    .map((tool) => tool.id)
}

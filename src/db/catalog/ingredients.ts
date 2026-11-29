import type { IngredientCategory, NutritionFacts, Unit } from '../../types'

/**
 * Catálogo de ingredientes genéricos que usan las recetas de ejemplo.
 *
 * - Nutrición por 100 g / 100 ml de producto crudo o seco (tal y como se pesa al cocinar),
 *   con valores medios de referencia (BEDCA / USDA). Orden: kcal, proteínas, grasas, saturadas,
 *   hidratos, azúcares, fibra, sal.
 * - `gramsPerUnit`: peso medio de una unidad, para ingredientes que se cuentan (huevos, plátanos…).
 * - `diet`: el más restrictivo con el que es compatible (vegan ⊂ vegetarian ⊂ omnivore).
 * - `aliases`: nombres habituales de productos comerciales. Sirven para que, al escanear una marca
 *   ("Huevos camperos L", "Macarrones Gallo"), se vincule sola al ingrediente genérico y cuente
 *   para las recetas (ver src/lib/ingredientLinks.ts).
 *
 * La clave (`key`) se guarda como `seedKey` en la base de datos: no renombrar.
 */
export type IngredientDiet = 'vegan' | 'vegetarian' | 'omnivore'

export interface CatalogIngredient {
  key: string
  es: string
  en: string
  category: IngredientCategory
  unit: Unit
  gramsPerUnit?: number
  diet: IngredientDiet
  aliases?: string[]
  n: [number, number, number, number, number, number, number, number]
}

export function catalogNutrition(entry: CatalogIngredient): NutritionFacts {
  const [calories, protein, fat, saturatedFat, carbs, sugars, fiber, salt] = entry.n
  return { calories, protein, fat, saturatedFat, carbs, sugars, fiber, salt }
}

export const CATALOG_INGREDIENTS: CatalogIngredient[] = [
  // Huevos y lácteos
  { key: 'egg', es: 'Huevo', en: 'Egg', category: 'eggs', unit: 'unit', gramsPerUnit: 60, diet: 'vegetarian', aliases: ['huevos', 'eggs', 'oeufs', 'huevo campero', 'free range eggs'], n: [143, 12.6, 9.5, 3.1, 0.7, 0.4, 0, 0.36] },
  { key: 'egg_white', es: 'Claras de huevo', en: 'Egg whites', category: 'eggs', unit: 'g', diet: 'vegetarian', aliases: ['clara de huevo', 'claras', 'egg white', 'liquid egg whites'], n: [52, 10.9, 0.2, 0, 0.7, 0.7, 0, 0.42] },
  { key: 'whole_milk', es: 'Leche entera', en: 'Whole milk', category: 'dairy', unit: 'ml', diet: 'vegetarian', aliases: ['leche', 'milk'], n: [61, 3.2, 3.3, 2, 4.8, 4.8, 0, 0.1] },
  { key: 'skimmed_milk', es: 'Leche desnatada', en: 'Skimmed milk', category: 'dairy', unit: 'ml', diet: 'vegetarian', aliases: ['leche semidesnatada', 'semi skimmed milk', 'skim milk'], n: [35, 3.4, 0.1, 0.1, 5, 5, 0, 0.1] },
  { key: 'plain_yogurt', es: 'Yogur natural', en: 'Plain yogurt', category: 'dairy', unit: 'unit', gramsPerUnit: 125, diet: 'vegetarian', aliases: ['yogur', 'yogures', 'yogurt', 'yoghurt'], n: [61, 3.5, 3.3, 2.1, 4.7, 4.7, 0, 0.13] },
  { key: 'greek_yogurt', es: 'Yogur griego', en: 'Greek-style yogurt', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['griego', 'greek yogurt'], n: [130, 3.5, 10, 6.5, 4, 4, 0, 0.1] },
  { key: 'skyr', es: 'Skyr', en: 'Skyr', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['yogur proteico', 'yogur alto en proteinas', 'protein yogurt', 'high protein yogurt'], n: [63, 11, 0.2, 0.1, 4, 4, 0, 0.1] },
  { key: 'quark', es: 'Queso fresco batido 0%', en: 'Fat-free quark', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['queso batido', 'quark', 'fromage frais'], n: [46, 8, 0.2, 0.1, 3.5, 3.5, 0, 0.1] },
  { key: 'fresh_cheese', es: 'Queso fresco', en: 'Fresh cheese', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['queso de burgos', 'queso tierno'], n: [174, 12.4, 13, 8, 2.5, 2.5, 0, 1] },
  { key: 'mozzarella', es: 'Mozzarella', en: 'Mozzarella', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['queso mozzarella'], n: [254, 18, 19, 12, 2.2, 1, 0, 0.9] },
  { key: 'grated_cheese', es: 'Queso rallado', en: 'Grated cheese', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['emmental', 'cheddar', 'gouda', 'queso emmental', 'shredded cheese'], n: [400, 25, 33, 21, 1.3, 0.5, 0, 1.8] },
  { key: 'parmesan', es: 'Queso parmesano', en: 'Parmesan cheese', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['parmesano', 'parmigiano', 'grana padano'], n: [392, 35.8, 25.8, 16.4, 4.1, 0.9, 0, 1.53] },
  { key: 'feta', es: 'Queso feta', en: 'Feta cheese', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['feta'], n: [264, 14, 21, 15, 4, 4, 0, 2.7] },
  { key: 'cream_cheese', es: 'Queso crema', en: 'Cream cheese', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['queso untar', 'philadelphia'], n: [342, 6, 34, 19, 4, 3, 0, 0.8] },
  { key: 'butter', es: 'Mantequilla', en: 'Butter', category: 'dairy', unit: 'g', diet: 'vegetarian', aliases: ['butter'], n: [717, 0.9, 81, 51, 0.1, 0.1, 0, 0.02] },
  { key: 'cooking_cream', es: 'Nata para cocinar', en: 'Cooking cream', category: 'dairy', unit: 'ml', diet: 'vegetarian', aliases: ['nata', 'cream'], n: [195, 2.5, 18, 11, 4, 3.5, 0, 0.1] },
  { key: 'whey_protein', es: 'Proteína whey', en: 'Whey protein', category: 'other', unit: 'g', diet: 'vegetarian', aliases: ['whey', 'proteina en polvo', 'protein powder', 'proteina de suero'], n: [380, 78, 6, 3, 8, 5, 0, 0.5] },

  // Carnes
  { key: 'chicken_breast', es: 'Pechuga de pollo', en: 'Chicken breast', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['filetes de pollo', 'chicken fillets'], n: [120, 22.5, 2.6, 0.6, 0, 0, 0, 0.12] },
  { key: 'chicken_thigh', es: 'Contramuslo de pollo', en: 'Chicken thigh', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['contramuslos', 'muslo de pollo', 'chicken thighs'], n: [177, 17, 12, 3.4, 0, 0, 0, 0.2] },
  { key: 'turkey_breast', es: 'Pechuga de pavo', en: 'Turkey breast', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['pavo', 'turkey', 'carne picada de pavo'], n: [114, 24, 1.5, 0.4, 0, 0, 0, 0.15] },
  { key: 'turkey_slices', es: 'Fiambre de pavo', en: 'Sliced turkey', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['pechuga de pavo en lonchas', 'lonchas de pavo', 'turkey slices', 'turkey ham'], n: [100, 19, 1.5, 0.5, 2, 1.5, 0, 1.8] },
  { key: 'ground_beef', es: 'Carne picada de ternera', en: 'Ground beef', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['carne picada', 'picada de vacuno', 'minced beef', 'burger meat'], n: [212, 19, 15, 6, 0, 0, 0, 0.17] },
  { key: 'beef_steak', es: 'Filete de ternera', en: 'Beef steak', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['ternera', 'solomillo', 'entrecot', 'beef'], n: [131, 21, 5, 2, 0, 0, 0, 0.15] },
  { key: 'pork_loin', es: 'Lomo de cerdo', en: 'Pork loin', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['lomo', 'cinta de lomo', 'pork chops'], n: [143, 21, 6, 2, 0, 0, 0, 0.15] },
  { key: 'bacon', es: 'Bacon', en: 'Bacon', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['beicon', 'panceta', 'tocino'], n: [417, 13, 40, 14, 1, 0, 0, 2.5] },
  { key: 'serrano_ham', es: 'Jamón serrano', en: 'Serrano ham', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['jamon', 'jamon iberico', 'cured ham', 'prosciutto'], n: [241, 31, 13, 4.5, 0, 0, 0, 4.5] },
  { key: 'chorizo', es: 'Chorizo', en: 'Chorizo', category: 'meat', unit: 'g', diet: 'omnivore', aliases: ['pepperoni', 'salchichon'], n: [455, 24, 38, 14, 2, 1, 0, 4] },

  // Pescados y mariscos
  { key: 'salmon', es: 'Salmón', en: 'Salmon', category: 'fish_seafood', unit: 'g', diet: 'omnivore', aliases: ['lomos de salmon', 'salmon fillet'], n: [208, 20, 13, 3, 0, 0, 0, 0.15] },
  { key: 'hake', es: 'Merluza', en: 'Hake', category: 'fish_seafood', unit: 'g', diet: 'omnivore', aliases: ['lomos de merluza', 'pescado blanco', 'bacalao', 'cod', 'white fish'], n: [71, 15.9, 0.9, 0.2, 0, 0, 0, 0.25] },
  { key: 'canned_tuna', es: 'Atún en lata al natural', en: 'Canned tuna in water', category: 'fish_seafood', unit: 'g', diet: 'omnivore', aliases: ['atun', 'atun claro', 'tuna'], n: [116, 26, 1, 0.3, 0, 0, 0, 0.9] },
  { key: 'prawns', es: 'Gambas', en: 'Prawns', category: 'fish_seafood', unit: 'g', diet: 'omnivore', aliases: ['langostinos', 'gambones', 'shrimp'], n: [99, 24, 0.3, 0.1, 0.2, 0, 0, 0.6] },

  // Verduras y hortalizas
  { key: 'tomato', es: 'Tomate', en: 'Tomato', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['tomates', 'tomate cherry', 'cherry tomatoes'], n: [18, 0.9, 0.2, 0, 3.9, 2.6, 1.2, 0.01] },
  { key: 'onion', es: 'Cebolla', en: 'Onion', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['cebolleta', 'cebolla morada', 'red onion'], n: [40, 1.1, 0.1, 0, 9.3, 4.2, 1.7, 0] },
  { key: 'garlic', es: 'Ajo', en: 'Garlic', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['ajos', 'dientes de ajo'], n: [149, 6.4, 0.5, 0.1, 33, 1, 2.1, 0.02] },
  { key: 'potato', es: 'Patata', en: 'Potato', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['patatas', 'potatoes'], n: [77, 2, 0.1, 0, 17, 0.8, 2.2, 0.01] },
  { key: 'sweet_potato', es: 'Boniato', en: 'Sweet potato', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['batata', 'boniatos'], n: [86, 1.6, 0.1, 0, 20, 4.2, 3, 0.14] },
  { key: 'carrot', es: 'Zanahoria', en: 'Carrot', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['zanahorias', 'carrots'], n: [41, 0.9, 0.2, 0, 9.6, 4.7, 2.8, 0.17] },
  { key: 'zucchini', es: 'Calabacín', en: 'Zucchini', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['calabacines', 'courgette'], n: [17, 1.2, 0.3, 0.1, 3.1, 2.5, 1, 0.02] },
  { key: 'bell_pepper', es: 'Pimiento', en: 'Bell pepper', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['pimiento rojo', 'pimiento verde', 'pimientos', 'red pepper'], n: [31, 1, 0.3, 0, 6, 4.2, 2.1, 0.01] },
  { key: 'spinach', es: 'Espinacas', en: 'Spinach', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['espinaca', 'baby spinach'], n: [23, 2.9, 0.4, 0.1, 3.6, 0.4, 2.2, 0.2] },
  { key: 'broccoli', es: 'Brócoli', en: 'Broccoli', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['brocoli'], n: [34, 2.8, 0.4, 0, 6.6, 1.7, 2.6, 0.08] },
  { key: 'mushrooms', es: 'Champiñones', en: 'Mushrooms', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['champinon', 'setas', 'champignon'], n: [22, 3.1, 0.3, 0, 3.3, 2, 1, 0.01] },
  { key: 'lettuce', es: 'Lechuga', en: 'Lettuce', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['ensalada', 'canonigos', 'rucula', 'mezclum', 'salad leaves', 'arugula'], n: [15, 1.4, 0.2, 0, 2.9, 0.8, 1.3, 0.03] },
  { key: 'cucumber', es: 'Pepino', en: 'Cucumber', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['pepinos'], n: [15, 0.7, 0.1, 0, 3.6, 1.7, 0.5, 0] },
  { key: 'eggplant', es: 'Berenjena', en: 'Eggplant', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['berenjenas', 'aubergine'], n: [25, 1, 0.2, 0, 6, 3.5, 3, 0] },
  { key: 'green_beans', es: 'Judías verdes', en: 'Green beans', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['judia verde', 'green bean'], n: [31, 1.8, 0.2, 0, 7, 3.3, 2.7, 0] },
  { key: 'peas', es: 'Guisantes', en: 'Peas', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['guisante', 'green peas'], n: [81, 5.4, 0.4, 0.1, 14, 5.7, 5.1, 0.01] },
  { key: 'corn', es: 'Maíz dulce', en: 'Sweetcorn', category: 'vegetables', unit: 'g', diet: 'vegan', aliases: ['maiz', 'corn'], n: [81, 2.7, 1.2, 0.2, 14, 4, 2, 0.5] },
  { key: 'ginger', es: 'Jengibre', en: 'Ginger', category: 'vegetables', unit: 'g', diet: 'vegan', n: [80, 1.8, 0.8, 0.2, 18, 1.7, 2, 0.03] },
  { key: 'canned_tomato', es: 'Tomate triturado', en: 'Crushed tomatoes', category: 'canned', unit: 'g', diet: 'vegan', aliases: ['tomate natural triturado', 'tomate troceado', 'chopped tomatoes', 'passata'], n: [32, 1.6, 0.3, 0, 5, 3.5, 1.5, 0.3] },

  // Frutas
  { key: 'banana', es: 'Plátano', en: 'Banana', category: 'fruits', unit: 'unit', gramsPerUnit: 120, diet: 'vegan', aliases: ['platanos', 'banana', 'bananas', 'platano de canarias'], n: [89, 1.1, 0.3, 0.1, 22.8, 12.2, 2.6, 0] },
  { key: 'apple', es: 'Manzana', en: 'Apple', category: 'fruits', unit: 'unit', gramsPerUnit: 180, diet: 'vegan', aliases: ['manzanas', 'apples'], n: [52, 0.3, 0.2, 0, 13.8, 10.4, 2.4, 0] },
  { key: 'orange', es: 'Naranja', en: 'Orange', category: 'fruits', unit: 'unit', gramsPerUnit: 200, diet: 'vegan', aliases: ['naranjas', 'oranges'], n: [47, 0.9, 0.1, 0, 11.8, 9.4, 2.4, 0] },
  { key: 'lemon', es: 'Limón', en: 'Lemon', category: 'fruits', unit: 'unit', gramsPerUnit: 100, diet: 'vegan', aliases: ['limones', 'lemons', 'lima'], n: [29, 1.1, 0.3, 0, 9.3, 2.5, 2.8, 0] },
  { key: 'strawberries', es: 'Fresas', en: 'Strawberries', category: 'fruits', unit: 'g', diet: 'vegan', aliases: ['fresa', 'freson', 'strawberry'], n: [32, 0.7, 0.3, 0, 7.7, 4.9, 2, 0] },
  { key: 'berries', es: 'Frutos rojos', en: 'Mixed berries', category: 'fruits', unit: 'g', diet: 'vegan', aliases: ['frutos del bosque', 'arandanos', 'frambuesas', 'blueberries', 'raspberries'], n: [50, 0.9, 0.3, 0, 11, 7, 4, 0] },
  { key: 'mango', es: 'Mango', en: 'Mango', category: 'fruits', unit: 'g', diet: 'vegan', n: [60, 0.8, 0.4, 0.1, 15, 13.7, 1.6, 0] },
  { key: 'avocado', es: 'Aguacate', en: 'Avocado', category: 'fruits', unit: 'g', diet: 'vegan', aliases: ['aguacates', 'avocados', 'guacamole'], n: [160, 2, 15, 2.1, 8.5, 0.7, 6.7, 0.02] },
  { key: 'dates', es: 'Dátiles', en: 'Dates', category: 'fruits', unit: 'g', diet: 'vegan', aliases: ['datil', 'medjool'], n: [282, 2.5, 0.4, 0, 75, 63, 8, 0] },

  // Cereales, pasta y arroz
  { key: 'white_rice', es: 'Arroz blanco', en: 'White rice', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['arroz', 'arroz redondo', 'arroz largo', 'arroz basmati', 'rice', 'basmati'], n: [354, 7, 0.6, 0.2, 79, 0.1, 1.3, 0.01] },
  { key: 'brown_rice', es: 'Arroz integral', en: 'Brown rice', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', n: [362, 7.5, 2.7, 0.5, 76, 0.9, 3.4, 0.01] },
  { key: 'pasta', es: 'Pasta (macarrones)', en: 'Pasta (macaroni)', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['pasta', 'macarrones', 'espaguetis', 'spaghetti', 'penne', 'tallarines', 'fusilli', 'tagliatelle', 'hélices'], n: [357, 12, 1.5, 0.3, 72, 3, 3, 0.01] },
  { key: 'wholewheat_pasta', es: 'Pasta integral', en: 'Wholewheat pasta', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['macarrones integrales', 'espaguetis integrales', 'whole wheat pasta'], n: [348, 13, 2.5, 0.5, 64, 3, 8, 0.01] },
  { key: 'oats', es: 'Copos de avena', en: 'Rolled oats', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['avena', 'harina de avena', 'oats', 'porridge', 'oatmeal'], n: [372, 13.5, 7, 1.2, 58.7, 1, 10, 0.01] },
  { key: 'quinoa', es: 'Quinoa', en: 'Quinoa', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['quinua'], n: [368, 14, 6, 0.7, 64, 0, 7, 0.01] },
  { key: 'couscous', es: 'Cuscús', en: 'Couscous', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['cous cous'], n: [376, 12.8, 0.6, 0.1, 77, 0, 5, 0.02] },
  { key: 'flour', es: 'Harina de trigo', en: 'Wheat flour', category: 'grains_pasta_rice', unit: 'g', diet: 'vegan', aliases: ['harina', 'flour'], n: [364, 10, 1, 0.2, 76, 0.3, 2.7, 0] },

  // Pan y bollería
  { key: 'bread', es: 'Pan', en: 'Bread', category: 'bakery', unit: 'g', diet: 'vegan', aliases: ['barra de pan', 'baguette', 'pan blanco', 'pan de molde', 'white bread'], n: [265, 9, 3.2, 0.7, 49, 5, 2.7, 1.2] },
  { key: 'wholegrain_bread', es: 'Pan integral', en: 'Wholegrain bread', category: 'bakery', unit: 'g', diet: 'vegan', aliases: ['pan de molde integral', 'pan de centeno', 'wholemeal bread', 'rye bread'], n: [247, 13, 3.4, 0.7, 41, 6, 7, 1.1] },
  { key: 'tortilla_wrap', es: 'Tortillas de trigo', en: 'Flour tortillas', category: 'bakery', unit: 'unit', gramsPerUnit: 60, diet: 'vegan', aliases: ['wraps', 'tortitas de trigo', 'fajitas', 'burrito tortillas'], n: [310, 8.5, 7.5, 3, 51, 3, 3, 1.3] },
  { key: 'burger_bun', es: 'Pan de hamburguesa', en: 'Burger bun', category: 'bakery', unit: 'unit', gramsPerUnit: 60, diet: 'vegetarian', aliases: ['panecillos de hamburguesa', 'brioche', 'burger buns'], n: [279, 9, 4.5, 1, 49, 6, 2.5, 1.1] },
  { key: 'pizza_dough', es: 'Masa de pizza', en: 'Pizza dough', category: 'bakery', unit: 'g', diet: 'vegan', aliases: ['base de pizza', 'pizza base'], n: [250, 7, 4, 1.5, 46, 2, 2, 1.3] },

  // Legumbres
  { key: 'chickpeas', es: 'Garbanzos cocidos', en: 'Cooked chickpeas', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['garbanzos', 'chickpeas', 'garbanzo'], n: [139, 7, 2.6, 0.3, 20, 0.5, 6.4, 0.5] },
  { key: 'lentils', es: 'Lentejas cocidas', en: 'Cooked lentils', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['lentejas', 'lentils', 'lenteja pardina'], n: [116, 9, 0.4, 0.1, 16, 1.8, 7.9, 0.3] },
  { key: 'beans', es: 'Alubias cocidas', en: 'Cooked beans', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['alubias', 'judias blancas', 'frijoles', 'alubia roja', 'black beans', 'kidney beans'], n: [114, 7.6, 0.5, 0.1, 15, 0.3, 7, 0.4] },
  { key: 'tofu', es: 'Tofu', en: 'Tofu', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['tofu firme'], n: [144, 15.7, 8.7, 1.3, 2.8, 0.6, 2.3, 0.02] },
  { key: 'textured_soy', es: 'Soja texturizada', en: 'Textured soy protein', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['proteina de soja texturizada', 'tvp', 'soy mince'], n: [330, 50, 1, 0.2, 30, 7, 14, 0.02] },
  { key: 'hummus', es: 'Hummus', en: 'Hummus', category: 'legumes', unit: 'g', diet: 'vegan', aliases: ['humus'], n: [237, 7.9, 17, 2.3, 14, 0.3, 6, 1.2] },

  // Frutos secos y semillas
  { key: 'peanut_butter', es: 'Crema de cacahuete', en: 'Peanut butter', category: 'nuts_seeds', unit: 'g', diet: 'vegan', aliases: ['mantequilla de cacahuete', 'peanut butter', 'crema de cacahuete natural'], n: [588, 25, 50, 10, 20, 9, 6, 0.5] },
  { key: 'almonds', es: 'Almendras', en: 'Almonds', category: 'nuts_seeds', unit: 'g', diet: 'vegan', aliases: ['almendra', 'almonds'], n: [579, 21, 50, 3.8, 21.6, 4.4, 12.5, 0] },
  { key: 'walnuts', es: 'Nueces', en: 'Walnuts', category: 'nuts_seeds', unit: 'g', diet: 'vegan', aliases: ['nuez', 'walnut'], n: [654, 15, 65, 6, 13.7, 2.6, 6.7, 0] },
  { key: 'chia', es: 'Semillas de chía', en: 'Chia seeds', category: 'nuts_seeds', unit: 'g', diet: 'vegan', aliases: ['chia'], n: [486, 17, 31, 3.3, 42, 0, 34, 0.04] },

  // Aceites, salsas y condimentos
  { key: 'olive_oil', es: 'Aceite de oliva virgen extra', en: 'Extra virgin olive oil', category: 'sauces_oils', unit: 'ml', diet: 'vegan', aliases: ['aove', 'olive oil'], n: [884, 0, 100, 14, 0, 0, 0, 0] },
  { key: 'soy_sauce', es: 'Salsa de soja', en: 'Soy sauce', category: 'sauces_oils', unit: 'ml', diet: 'vegan', aliases: ['soja', 'tamari'], n: [53, 8, 0.6, 0.1, 4.9, 0.4, 0.8, 14.5] },
  { key: 'mayonnaise', es: 'Mayonesa', en: 'Mayonnaise', category: 'sauces_oils', unit: 'g', diet: 'vegetarian', aliases: ['mahonesa', 'mayo'], n: [680, 1, 75, 6, 1, 1, 0, 1.3] },
  { key: 'ketchup', es: 'Kétchup', en: 'Ketchup', category: 'sauces_oils', unit: 'g', diet: 'vegan', aliases: ['ketchup', 'catsup'], n: [101, 1.2, 0.1, 0, 25, 22, 0.3, 1.8] },
  { key: 'fried_tomato', es: 'Tomate frito', en: 'Tomato sauce', category: 'sauces_oils', unit: 'g', diet: 'vegan', aliases: ['salsa de tomate', 'tomato sauce', 'pizza sauce'], n: [80, 1.5, 4, 0.5, 9, 7, 1.5, 1.2] },
  { key: 'coconut_milk', es: 'Leche de coco', en: 'Coconut milk', category: 'sauces_oils', unit: 'ml', diet: 'vegan', aliases: ['coconut milk', 'crema de coco'], n: [197, 2, 21, 18, 2.8, 2, 0, 0.03] },
  { key: 'vegetable_stock', es: 'Caldo de verduras', en: 'Vegetable stock', category: 'sauces_oils', unit: 'ml', diet: 'vegan', aliases: ['caldo vegetal', 'vegetable broth'], n: [5, 0.2, 0.1, 0, 0.8, 0.4, 0, 0.7] },
  { key: 'salt', es: 'Sal', en: 'Salt', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['sal marina', 'sal fina', 'sea salt'], n: [0, 0, 0, 0, 0, 0, 0, 100] },
  { key: 'black_pepper', es: 'Pimienta negra', en: 'Black pepper', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['pimienta'], n: [251, 10.4, 3.3, 1.4, 64, 0.6, 25, 0.02] },
  { key: 'paprika', es: 'Pimentón', en: 'Paprika', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['pimenton dulce', 'pimenton de la vera', 'smoked paprika'], n: [282, 14, 13, 2, 54, 10, 35, 0.2] },
  { key: 'cumin', es: 'Comino', en: 'Cumin', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['comino molido'], n: [375, 18, 22, 1.5, 44, 2, 10.5, 0.4] },
  { key: 'oregano', es: 'Orégano', en: 'Oregano', category: 'spices_condiments', unit: 'g', diet: 'vegan', n: [265, 9, 4.3, 1.6, 69, 4, 42.5, 0.06] },
  { key: 'cinnamon', es: 'Canela', en: 'Cinnamon', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['canela molida'], n: [247, 4, 1.2, 0.3, 81, 2.2, 53, 0.03] },
  { key: 'curry', es: 'Curry en polvo', en: 'Curry powder', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['curry', 'garam masala'], n: [325, 14, 14, 2.2, 56, 2.8, 53, 0.13] },
  { key: 'baking_powder', es: 'Levadura química', en: 'Baking powder', category: 'spices_condiments', unit: 'g', diet: 'vegan', aliases: ['levadura en polvo', 'polvo de hornear', 'royal'], n: [53, 0, 0, 0, 13, 0, 0.2, 27] },

  // Bebidas
  { key: 'oat_drink', es: 'Bebida de avena', en: 'Oat drink', category: 'beverages', unit: 'ml', diet: 'vegan', aliases: ['leche de avena', 'oat milk'], n: [42, 0.5, 1.5, 0.2, 6.6, 4, 0.8, 0.1] },
  { key: 'soy_drink', es: 'Bebida de soja', en: 'Soy drink', category: 'beverages', unit: 'ml', diet: 'vegan', aliases: ['leche de soja', 'soy milk', 'soya'], n: [39, 3.3, 1.8, 0.3, 2.5, 2.5, 0.5, 0.1] },

  // Dulces, snacks y congelados
  { key: 'honey', es: 'Miel', en: 'Honey', category: 'snacks_sweets', unit: 'g', diet: 'vegetarian', aliases: ['miel de flores', 'honey'], n: [304, 0.3, 0, 0, 82, 82, 0.2, 0.01] },
  { key: 'sugar', es: 'Azúcar', en: 'Sugar', category: 'snacks_sweets', unit: 'g', diet: 'vegan', aliases: ['azucar blanco', 'azucar moreno', 'sugar'], n: [400, 0, 0, 0, 100, 100, 0, 0] },
  { key: 'dark_chocolate', es: 'Chocolate negro', en: 'Dark chocolate', category: 'snacks_sweets', unit: 'g', diet: 'vegetarian', aliases: ['chocolate negro 70', 'chocolate fondant', 'chocolate para fundir'], n: [598, 7.8, 43, 24, 46, 24, 11, 0.02] },
  { key: 'cocoa_powder', es: 'Cacao puro en polvo', en: 'Cocoa powder', category: 'snacks_sweets', unit: 'g', diet: 'vegan', aliases: ['cacao en polvo', 'cacao puro', 'cocoa'], n: [354, 23, 11, 6.5, 13, 0.5, 33, 0.05] },
  { key: 'hazelnut_spread', es: 'Crema de cacao y avellanas', en: 'Chocolate hazelnut spread', category: 'snacks_sweets', unit: 'g', diet: 'vegetarian', aliases: ['nutella', 'nocilla', 'crema de cacao'], n: [539, 6.3, 30.9, 10.6, 57.5, 56.3, 3.4, 0.1] },
  { key: 'cookies', es: 'Galletas', en: 'Biscuits', category: 'snacks_sweets', unit: 'g', diet: 'vegetarian', aliases: ['galletas maria', 'galletas digestive', 'cookies', 'digestive biscuits'], n: [480, 6.5, 20, 9, 68, 25, 2.5, 0.8] },
  { key: 'tortilla_chips', es: 'Totopos', en: 'Tortilla chips', category: 'snacks_sweets', unit: 'g', diet: 'vegan', aliases: ['nachos', 'tortilla chips'], n: [489, 7, 23, 3, 64, 1, 5, 1.2] },
  { key: 'frozen_fries', es: 'Patatas fritas congeladas', en: 'Frozen fries', category: 'frozen', unit: 'g', diet: 'vegan', aliases: ['patatas prefritas', 'patatas congeladas', 'french fries'], n: [150, 2.5, 5, 0.6, 23, 0.5, 2.5, 0.3] },
  { key: 'ice_cream', es: 'Helado de vainilla', en: 'Vanilla ice cream', category: 'frozen', unit: 'g', diet: 'vegetarian', aliases: ['helado', 'ice cream'], n: [207, 3.5, 11, 6.8, 24, 21, 0.7, 0.2] },
]

export const CATALOG_INGREDIENTS_BY_KEY = new Map(CATALOG_INGREDIENTS.map((entry) => [entry.key, entry]))

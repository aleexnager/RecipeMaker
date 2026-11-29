import type { DietTag, RecipeCategoryTag, Unit } from '../../types'

/**
 * Recetario de ejemplo. Cada receta usa ingredientes genéricos del catálogo (por `key`, ver
 * ./ingredients.ts) y utensilios predefinidos (por clave, ver src/lib/seedTools.ts).
 *
 * `tags` clasifica la receta por objetivo/dieta. Los tests (catalog.test.ts) comprueban que sean
 * coherentes con la nutrición calculada y con los ingredientes: una receta "vegana" no puede
 * llevar huevo ni lácteos, una de "pérdida de peso" no puede pasar de ~500 kcal por ración, etc.
 *
 * La clave (`key`) se guarda como `seedKey`: no renombrar.
 */
export interface CatalogRecipeText {
  name: string
  description: string
  steps: string[]
}

export interface CatalogRecipe {
  key: string
  servings: number
  prep: number
  cook: number
  categories: RecipeCategoryTag[]
  tags: DietTag[]
  tools: string[]
  /** [clave de ingrediente, cantidad, unidad, opcional] */
  ingredients: Array<[string, number, Unit, boolean?]>
  es: CatalogRecipeText
  en: CatalogRecipeText
}

export const CATALOG_RECIPES: CatalogRecipe[] = [
  // ───────────────────────── Desayunos ─────────────────────────
  {
    key: 'protein_oatmeal', servings: 1, prep: 2, cook: 6, categories: ['breakfast'], tags: ['muscle_gain', 'vegetarian'], tools: ['pot'],
    ingredients: [['oats', 50, 'g'], ['skimmed_milk', 250, 'ml'], ['whey_protein', 30, 'g'], ['banana', 1, 'unit'], ['cinnamon', 1, 'g', true]],
    es: { name: 'Porridge de avena proteico', description: 'Avena cremosa con proteína y plátano: desayuno saciante para ganar músculo.', steps: ['Calienta la leche con la avena a fuego medio removiendo 5 minutos.', 'Retira del fuego y mezcla la proteína hasta que no queden grumos.', 'Sirve con el plátano en rodajas y canela por encima.'] },
    en: { name: 'Protein oatmeal', description: 'Creamy oats with protein and banana: a filling breakfast for muscle gain.', steps: ['Heat the milk with the oats over medium heat, stirring for 5 minutes.', 'Take off the heat and stir in the protein until smooth.', 'Serve topped with sliced banana and cinnamon.'] },
  },
  {
    key: 'overnight_oats', servings: 1, prep: 5, cook: 0, categories: ['breakfast'], tags: ['weight_loss', 'vegetarian', 'balanced'], tools: [],
    ingredients: [['oats', 50, 'g'], ['plain_yogurt', 1, 'unit'], ['skimmed_milk', 100, 'ml'], ['chia', 10, 'g'], ['berries', 80, 'g']],
    es: { name: 'Overnight oats con frutos rojos', description: 'Se prepara la noche anterior y por la mañana solo hay que sacarlo de la nevera.', steps: ['Mezcla en un tarro la avena, el yogur, la leche y la chía.', 'Tapa y deja en la nevera toda la noche.', 'Por la mañana añade los frutos rojos por encima.'] },
    en: { name: 'Overnight oats with berries', description: 'Prepared the night before; in the morning just take it out of the fridge.', steps: ['Mix the oats, yogurt, milk and chia in a jar.', 'Cover and refrigerate overnight.', 'In the morning top with the berries.'] },
  },
  {
    key: 'scrambled_eggs_toast', servings: 1, prep: 3, cook: 5, categories: ['breakfast', 'brunch'], tags: ['muscle_gain', 'vegetarian', 'balanced'], tools: ['frying_pan'],
    ingredients: [['egg', 3, 'unit'], ['wholegrain_bread', 60, 'g'], ['olive_oil', 5, 'ml'], ['spinach', 50, 'g'], ['salt', 1, 'g', true]],
    es: { name: 'Huevos revueltos con espinacas y tostada', description: 'Proteína de calidad y fibra para empezar el día.', steps: ['Saltea las espinacas con el aceite 1 minuto.', 'Añade los huevos batidos con sal y remueve a fuego bajo hasta que cuajen.', 'Sirve sobre el pan integral tostado.'] },
    en: { name: 'Scrambled eggs with spinach on toast', description: 'Quality protein and fibre to start the day.', steps: ['Sauté the spinach in the oil for 1 minute.', 'Add the beaten eggs with salt and stir over low heat until set.', 'Serve on toasted wholegrain bread.'] },
  },
  {
    key: 'avocado_toast', servings: 1, prep: 5, cook: 8, categories: ['breakfast', 'brunch'], tags: ['balanced', 'weight_loss', 'vegetarian'], tools: ['pot', 'toaster'],
    ingredients: [['wholegrain_bread', 80, 'g'], ['avocado', 70, 'g'], ['egg', 1, 'unit'], ['tomato', 50, 'g'], ['salt', 1, 'g', true], ['black_pepper', 0.5, 'g', true]],
    es: { name: 'Tostada de aguacate y huevo', description: 'Grasas saludables, proteína y un toque de tomate.', steps: ['Cuece el huevo 7 minutos y pélalo.', 'Tuesta el pan y unta el aguacate machacado con sal y pimienta.', 'Añade el tomate en rodajas y el huevo cortado.'] },
    en: { name: 'Avocado and egg toast', description: 'Healthy fats, protein and a touch of tomato.', steps: ['Boil the egg for 7 minutes and peel it.', 'Toast the bread and spread the mashed avocado with salt and pepper.', 'Top with sliced tomato and the egg.'] },
  },
  {
    key: 'protein_pancakes', servings: 1, prep: 5, cook: 8, categories: ['breakfast', 'brunch'], tags: ['muscle_gain', 'vegetarian'], tools: ['frying_pan', 'blender'],
    ingredients: [['oats', 60, 'g'], ['egg', 1, 'unit'], ['egg_white', 100, 'g'], ['banana', 1, 'unit'], ['cinnamon', 1, 'g', true], ['honey', 10, 'g', true]],
    es: { name: 'Tortitas de avena y plátano', description: 'Tortitas sin harina ni azúcar, altas en proteína.', steps: ['Tritura la avena, el huevo, las claras, el plátano y la canela.', 'Cocina pequeñas porciones en una sartén antiadherente 1-2 minutos por lado.', 'Sirve con un hilo de miel si quieres.'] },
    en: { name: 'Oat and banana pancakes', description: 'Flourless, sugar-free pancakes high in protein.', steps: ['Blend the oats, egg, egg whites, banana and cinnamon.', 'Cook small portions in a non-stick pan for 1-2 minutes per side.', 'Serve with a drizzle of honey if you like.'] },
  },
  {
    key: 'skyr_bowl', servings: 1, prep: 3, cook: 0, categories: ['breakfast', 'snack'], tags: ['muscle_gain', 'weight_loss', 'vegetarian'], tools: [],
    ingredients: [['skyr', 250, 'g'], ['berries', 100, 'g'], ['oats', 30, 'g'], ['almonds', 15, 'g'], ['honey', 10, 'g', true]],
    es: { name: 'Bowl de skyr con frutos rojos', description: 'Más de 30 g de proteína en 3 minutos.', steps: ['Pon el skyr en un bol.', 'Añade los frutos rojos, la avena y las almendras picadas.', 'Termina con la miel si quieres.'] },
    en: { name: 'Skyr bowl with berries', description: 'Over 30 g of protein in 3 minutes.', steps: ['Put the skyr in a bowl.', 'Add the berries, oats and chopped almonds.', 'Finish with honey if you like.'] },
  },
  {
    key: 'vegan_smoothie_bowl', servings: 1, prep: 5, cook: 0, categories: ['breakfast'], tags: ['vegan', 'weight_loss'], tools: ['blender'],
    ingredients: [['banana', 1, 'unit'], ['berries', 150, 'g'], ['soy_drink', 150, 'ml'], ['chia', 15, 'g'], ['oats', 30, 'g']],
    es: { name: 'Smoothie bowl vegano', description: 'Fresco, lleno de fibra y sin ningún ingrediente de origen animal.', steps: ['Tritura el plátano, los frutos rojos y la bebida de soja hasta que quede espeso.', 'Vierte en un bol.', 'Decora con la avena y la chía.'] },
    en: { name: 'Vegan smoothie bowl', description: 'Fresh, full of fibre and with no animal products.', steps: ['Blend the banana, berries and soy drink until thick.', 'Pour into a bowl.', 'Top with the oats and chia seeds.'] },
  },
  {
    key: 'chia_pudding', servings: 1, prep: 5, cook: 0, categories: ['breakfast', 'snack'], tags: ['vegan', 'weight_loss'], tools: [],
    ingredients: [['chia', 30, 'g'], ['soy_drink', 200, 'ml'], ['berries', 80, 'g'], ['cinnamon', 1, 'g', true]],
    es: { name: 'Pudin de chía', description: 'Desayuno vegano que se prepara solo en la nevera.', steps: ['Mezcla la chía con la bebida de soja y la canela.', 'Remueve a los 10 minutos para que no se apelmace y deja en la nevera al menos 4 horas.', 'Sirve con los frutos rojos.'] },
    en: { name: 'Chia pudding', description: 'A vegan breakfast that makes itself in the fridge.', steps: ['Mix the chia with the soy drink and cinnamon.', 'Stir again after 10 minutes so it does not clump and refrigerate for at least 4 hours.', 'Serve with the berries.'] },
  },
  {
    key: 'tofu_scramble', servings: 1, prep: 5, cook: 8, categories: ['breakfast', 'brunch'], tags: ['vegan', 'muscle_gain'], tools: ['frying_pan'],
    ingredients: [['tofu', 200, 'g'], ['spinach', 60, 'g'], ['mushrooms', 80, 'g'], ['olive_oil', 5, 'ml'], ['curry', 1, 'g'], ['wholegrain_bread', 60, 'g'], ['salt', 1, 'g', true]],
    es: { name: 'Revuelto de tofu', description: 'La alternativa vegana a los huevos revueltos, con más de 40 g de proteína.', steps: ['Saltea los champiñones laminados en el aceite 3 minutos.', 'Desmenuza el tofu con las manos y añádelo con el curry y la sal.', 'Incorpora las espinacas hasta que se ablanden y sirve con el pan.'] },
    en: { name: 'Tofu scramble', description: 'The vegan take on scrambled eggs, with over 40 g of protein.', steps: ['Sauté the sliced mushrooms in the oil for 3 minutes.', 'Crumble the tofu by hand and add it with the curry and salt.', 'Stir in the spinach until wilted and serve with the bread.'] },
  },
  {
    key: 'french_omelette', servings: 1, prep: 3, cook: 4, categories: ['brunch', 'dinner'], tags: ['weight_loss', 'vegetarian'], tools: ['frying_pan'],
    ingredients: [['egg', 2, 'unit'], ['salt', 1, 'g'], ['olive_oil', 5, 'ml']],
    es: { name: 'Tortilla francesa rápida', description: 'Un clásico sencillo y rápido, ideal cuando el tiempo apremia.', steps: ['Bate los huevos con una pizca de sal en un bol.', 'Calienta el aceite en una sartén a fuego medio-alto.', 'Vierte el huevo batido y cuaja 1-2 minutos por cada lado.'] },
    en: { name: 'Quick French omelette', description: 'A simple, quick classic, ideal when time is short.', steps: ['Beat the eggs with a pinch of salt in a bowl.', 'Heat the oil in a frying pan over medium-high heat.', 'Pour in the beaten egg and cook 1-2 minutes per side.'] },
  },
  {
    key: 'turkey_wrap', servings: 1, prep: 5, cook: 0, categories: ['brunch', 'lunch', 'snack'], tags: ['weight_loss'], tools: [],
    ingredients: [['tortilla_wrap', 1, 'unit'], ['turkey_slices', 60, 'g'], ['quark', 50, 'g'], ['lettuce', 30, 'g'], ['tomato', 50, 'g']],
    es: { name: 'Wrap de pavo', description: 'Ligero, rápido y fácil de llevar.', steps: ['Unta la tortilla con el queso batido.', 'Reparte la lechuga, el tomate en tiras y el pavo.', 'Enrolla bien apretado y corta por la mitad.'] },
    en: { name: 'Turkey wrap', description: 'Light, quick and easy to take with you.', steps: ['Spread the tortilla with the quark.', 'Add the lettuce, sliced tomato and turkey.', 'Roll up tightly and cut in half.'] },
  },
  {
    key: 'nutella_crepes', servings: 2, prep: 10, cook: 15, categories: ['breakfast', 'dessert'], tags: ['cheat_day', 'vegetarian'], tools: ['frying_pan', 'hand_blender'],
    ingredients: [['flour', 120, 'g'], ['whole_milk', 300, 'ml'], ['egg', 2, 'unit'], ['butter', 20, 'g'], ['hazelnut_spread', 80, 'g'], ['banana', 2, 'unit']],
    es: { name: 'Crepes de crema de cacao y plátano', description: 'Para un domingo sin remordimientos.', steps: ['Bate la harina, la leche, los huevos y la mitad de la mantequilla fundida.', 'Engrasa la sartén con la mantequilla restante y cuaja capas finas 1 minuto por lado.', 'Rellena con crema de cacao y plátano en rodajas y dobla.'] },
    en: { name: 'Chocolate hazelnut and banana crêpes', description: 'For a guilt-free Sunday.', steps: ['Whisk the flour, milk, eggs and half of the melted butter.', 'Grease the pan with the remaining butter and cook thin layers 1 minute per side.', 'Fill with the spread and sliced banana and fold.'] },
  },
  {
    key: 'american_pancakes_bacon', servings: 2, prep: 10, cook: 15, categories: ['breakfast', 'brunch'], tags: ['cheat_day'], tools: ['frying_pan'],
    ingredients: [['flour', 150, 'g'], ['whole_milk', 200, 'ml'], ['egg', 1, 'unit'], ['butter', 30, 'g'], ['sugar', 20, 'g'], ['baking_powder', 8, 'g'], ['bacon', 80, 'g'], ['honey', 40, 'g']],
    es: { name: 'Tortitas americanas con bacon', description: 'El brunch clásico: esponjosas, con bacon crujiente y miel.', steps: ['Mezcla la harina, el azúcar y la levadura; añade la leche, el huevo y la mantequilla fundida.', 'Dora el bacon en la sartén y reserva.', 'Cocina las tortitas en la misma sartén hasta que salgan burbujas y dales la vuelta.', 'Sirve en torre con el bacon y la miel.'] },
    en: { name: 'American pancakes with bacon', description: 'The classic brunch: fluffy, with crispy bacon and honey.', steps: ['Mix the flour, sugar and baking powder; add the milk, egg and melted butter.', 'Crisp the bacon in the pan and set aside.', 'Cook the pancakes in the same pan until bubbles appear, then flip.', 'Serve stacked with the bacon and honey.'] },
  },
  {
    key: 'huevos_rotos', servings: 2, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['cheat_day'], tools: ['frying_pan'],
    ingredients: [['potato', 400, 'g'], ['egg', 4, 'unit'], ['serrano_ham', 80, 'g'], ['olive_oil', 60, 'ml'], ['salt', 2, 'g']],
    es: { name: 'Huevos rotos con jamón', description: 'Patatas fritas, huevos con la yema líquida y jamón serrano.', steps: ['Corta las patatas en bastones y fríelas a fuego medio hasta que estén doradas.', 'Fríe los huevos dejando la yema líquida.', 'Pon los huevos sobre las patatas, rómpelos y añade el jamón.'] },
    en: { name: 'Broken eggs with ham', description: 'Fried potatoes, runny-yolk eggs and Serrano ham.', steps: ['Cut the potatoes into sticks and fry over medium heat until golden.', 'Fry the eggs, keeping the yolks runny.', 'Place the eggs over the potatoes, break them and add the ham.'] },
  },

  // ───────────────────────── Comidas y cenas ─────────────────────────
  {
    key: 'tomato_garlic_pasta', servings: 2, prep: 10, cook: 20, categories: ['lunch', 'dinner'], tags: ['vegetarian', 'balanced'], tools: ['pot', 'frying_pan'],
    ingredients: [['pasta', 200, 'g'], ['tomato', 300, 'g'], ['onion', 50, 'g'], ['garlic', 10, 'g'], ['olive_oil', 15, 'ml'], ['salt', 3, 'g'], ['parmesan', 20, 'g', true]],
    es: { name: 'Pasta con tomate y ajo', description: 'Pasta sencilla con un sofrito de tomate, cebolla y ajo.', steps: ['Pon a hervir agua con sal y cuece la pasta según el paquete.', 'Sofríe la cebolla y el ajo picados en aceite hasta que estén dorados.', 'Añade el tomate troceado y cocina 10-12 minutos a fuego medio.', 'Escurre la pasta, mézclala con la salsa y sirve con queso al gusto.'] },
    en: { name: 'Tomato garlic pasta', description: 'Simple pasta with a tomato, onion and garlic sauté.', steps: ['Bring salted water to a boil and cook the pasta per the package instructions.', 'Sauté the chopped onion and garlic in oil until golden.', 'Add the chopped tomato and cook 10-12 minutes over medium heat.', 'Drain the pasta, mix it with the sauce and serve with cheese to taste.'] },
  },
  {
    key: 'airfryer_chicken_rice', servings: 2, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'balanced'], tools: ['air_fryer', 'pot'],
    ingredients: [['chicken_breast', 300, 'g'], ['white_rice', 150, 'g'], ['olive_oil', 10, 'ml'], ['salt', 3, 'g'], ['black_pepper', 1, 'g', true]],
    es: { name: 'Pollo al airfryer con arroz', description: 'Pechuga de pollo crujiente en freidora de aire acompañada de arroz blanco.', steps: ['Salpimienta la pechuga y pincélala con aceite.', 'Cocina en el airfryer a 190°C durante 15-18 minutos, dando la vuelta a mitad.', 'Mientras, cuece el arroz en agua con sal según el paquete.', 'Sirve el pollo troceado sobre el arroz.'] },
    en: { name: 'Air fryer chicken with rice', description: 'Crispy air-fried chicken breast served with white rice.', steps: ['Season the chicken breast with salt and pepper and brush with oil.', 'Cook in the air fryer at 190°C (375°F) for 15-18 minutes, flipping halfway.', 'Meanwhile, cook the rice in salted water per the package instructions.', 'Serve the sliced chicken over the rice.'] },
  },
  {
    key: 'chicken_rice_broccoli', servings: 4, prep: 10, cook: 30, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'weight_loss'], tools: ['pot', 'frying_pan', 'steamer'],
    ingredients: [['chicken_breast', 400, 'g'], ['brown_rice', 200, 'g'], ['broccoli', 400, 'g'], ['olive_oil', 20, 'ml'], ['soy_sauce', 20, 'ml'], ['garlic', 5, 'g', true]],
    es: { name: 'Meal prep de pollo, arroz integral y brócoli', description: 'El táper de gimnasio por excelencia: 4 raciones listas para la semana.', steps: ['Cuece el arroz integral según el paquete (unos 25 minutos).', 'Cuece el brócoli al vapor 5 minutos para que quede crujiente.', 'Dora el pollo en dados con el aceite y el ajo, y añade la soja al final.', 'Reparte en 4 tápers y guarda en la nevera hasta 4 días.'] },
    en: { name: 'Chicken, brown rice and broccoli meal prep', description: 'The ultimate gym lunchbox: 4 servings ready for the week.', steps: ['Cook the brown rice per the package (about 25 minutes).', 'Steam the broccoli for 5 minutes so it stays crisp.', 'Brown the diced chicken with the oil and garlic, adding the soy sauce at the end.', 'Divide into 4 containers and refrigerate for up to 4 days.'] },
  },
  {
    key: 'salmon_sweet_potato', servings: 2, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'balanced'], tools: ['oven'],
    ingredients: [['salmon', 300, 'g'], ['sweet_potato', 400, 'g'], ['green_beans', 200, 'g'], ['olive_oil', 10, 'ml'], ['lemon', 1, 'unit'], ['salt', 2, 'g', true]],
    es: { name: 'Salmón al horno con boniato', description: 'Omega 3, hidratos de calidad y verdura en una sola bandeja.', steps: ['Precalienta el horno a 200°C y asa el boniato en dados con la mitad del aceite 15 minutos.', 'Añade las judías y el salmón con sal y el resto del aceite.', 'Hornea 12 minutos más y sirve con zumo de limón.'] },
    en: { name: 'Baked salmon with sweet potato', description: 'Omega-3, quality carbs and veg on a single tray.', steps: ['Preheat the oven to 200°C (400°F) and roast the diced sweet potato with half the oil for 15 minutes.', 'Add the green beans and salmon with salt and the remaining oil.', 'Bake 12 more minutes and serve with lemon juice.'] },
  },
  {
    key: 'hake_papillote', servings: 2, prep: 10, cook: 18, categories: ['lunch', 'dinner'], tags: ['weight_loss', 'muscle_gain'], tools: ['oven'],
    ingredients: [['hake', 400, 'g'], ['zucchini', 200, 'g'], ['carrot', 100, 'g'], ['lemon', 1, 'unit'], ['olive_oil', 15, 'ml'], ['salt', 2, 'g', true]],
    es: { name: 'Merluza en papillote', description: 'Pescado jugoso con verduras, casi sin grasa y sin manchar.', steps: ['Corta el calabacín y la zanahoria en tiras finas.', 'Pon las verduras y la merluza sobre papel de horno con sal, aceite y rodajas de limón.', 'Cierra el paquete y hornea a 200°C 15-18 minutos.'] },
    en: { name: 'Hake en papillote', description: 'Juicy fish with vegetables, almost fat-free and mess-free.', steps: ['Cut the zucchini and carrot into thin strips.', 'Place the vegetables and hake on baking paper with salt, oil and lemon slices.', 'Seal the parcel and bake at 200°C (400°F) for 15-18 minutes.'] },
  },
  {
    key: 'lentil_stew', servings: 4, prep: 15, cook: 30, categories: ['lunch'], tags: ['vegan', 'weight_loss', 'balanced'], tools: ['pot'],
    ingredients: [['lentils', 600, 'g'], ['carrot', 150, 'g'], ['potato', 300, 'g'], ['onion', 100, 'g'], ['garlic', 10, 'g'], ['bell_pepper', 100, 'g'], ['paprika', 5, 'g'], ['olive_oil', 20, 'ml'], ['vegetable_stock', 500, 'ml'], ['salt', 3, 'g', true]],
    es: { name: 'Lentejas estofadas con verduras', description: 'Plato de cuchara vegano, saciante y barato.', steps: ['Sofríe la cebolla, el ajo y el pimiento picados en el aceite 8 minutos.', 'Añade el pimentón, la zanahoria y la patata en dados y rehoga 1 minuto.', 'Cubre con el caldo y cuece 20 minutos.', 'Incorpora las lentejas cocidas escurridas y cuece 5 minutos más.'] },
    en: { name: 'Lentil and vegetable stew', description: 'A filling, cheap vegan stew.', steps: ['Sauté the chopped onion, garlic and pepper in the oil for 8 minutes.', 'Add the paprika, carrot and diced potato and stir for 1 minute.', 'Cover with the stock and simmer for 20 minutes.', 'Add the drained cooked lentils and simmer 5 more minutes.'] },
  },
  {
    key: 'chickpea_curry', servings: 4, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['vegan', 'balanced'], tools: ['pot'],
    ingredients: [['chickpeas', 800, 'g'], ['coconut_milk', 200, 'ml'], ['canned_tomato', 400, 'g'], ['onion', 150, 'g'], ['garlic', 10, 'g'], ['curry', 10, 'g'], ['spinach', 150, 'g'], ['white_rice', 200, 'g']],
    es: { name: 'Curry de garbanzos con arroz', description: 'Cremoso, especiado y 100% vegetal.', steps: ['Cuece el arroz según el paquete.', 'Pocha la cebolla y el ajo, añade el curry y tuesta 1 minuto.', 'Incorpora el tomate, la leche de coco y los garbanzos y cuece 15 minutos.', 'Añade las espinacas al final y sirve con el arroz.'] },
    en: { name: 'Chickpea curry with rice', description: 'Creamy, spiced and 100% plant-based.', steps: ['Cook the rice per the package.', 'Soften the onion and garlic, add the curry and toast for 1 minute.', 'Add the tomatoes, coconut milk and chickpeas and simmer for 15 minutes.', 'Stir in the spinach at the end and serve with the rice.'] },
  },
  {
    key: 'classic_burger_fries', servings: 2, prep: 15, cook: 20, categories: ['lunch', 'dinner'], tags: ['cheat_day'], tools: ['griddle', 'air_fryer'],
    ingredients: [['ground_beef', 300, 'g'], ['burger_bun', 2, 'unit'], ['grated_cheese', 40, 'g'], ['bacon', 40, 'g'], ['lettuce', 20, 'g'], ['tomato', 60, 'g'], ['ketchup', 20, 'g'], ['frozen_fries', 300, 'g'], ['salt', 2, 'g', true]],
    es: { name: 'Hamburguesa con queso, bacon y patatas', description: 'La hamburguesa de siempre, para el día libre.', steps: ['Cocina las patatas en el airfryer a 200°C 15-18 minutos.', 'Forma 2 hamburguesas con la carne y sal, y hazlas en la plancha 3-4 minutos por lado.', 'Pon el queso encima al final y dora el bacon.', 'Monta en el pan con lechuga, tomate y kétchup.'] },
    en: { name: 'Cheese and bacon burger with fries', description: 'The classic burger, for your day off.', steps: ['Cook the fries in the air fryer at 200°C (400°F) for 15-18 minutes.', 'Shape 2 patties with the beef and salt and grill 3-4 minutes per side.', 'Melt the cheese on top at the end and crisp the bacon.', 'Assemble in the bun with lettuce, tomato and ketchup.'] },
  },
  {
    key: 'fit_chicken_burger', servings: 2, prep: 15, cook: 20, categories: ['lunch', 'dinner'], tags: ['muscle_gain'], tools: ['food_processor', 'griddle', 'air_fryer'],
    ingredients: [['chicken_breast', 300, 'g'], ['egg_white', 30, 'g'], ['oats', 20, 'g'], ['burger_bun', 2, 'unit'], ['lettuce', 20, 'g'], ['tomato', 60, 'g'], ['sweet_potato', 300, 'g'], ['olive_oil', 10, 'ml'], ['paprika', 2, 'g', true]],
    es: { name: 'Burger fit de pollo con boniato', description: 'Antojo de hamburguesa con 40 g de proteína por ración.', steps: ['Corta el boniato en bastones, mézclalo con el aceite y el pimentón y hazlo en el airfryer a 200°C 18 minutos.', 'Pica el pollo con las claras y la avena y forma 2 hamburguesas.', 'Hazlas en la plancha 4-5 minutos por lado.', 'Monta en el pan con lechuga y tomate.'] },
    en: { name: 'Lean chicken burger with sweet potato fries', description: 'Burger craving sorted with 40 g of protein per serving.', steps: ['Cut the sweet potato into sticks, toss with the oil and paprika and air fry at 200°C (400°F) for 18 minutes.', 'Mince the chicken with the egg whites and oats and shape 2 patties.', 'Grill 4-5 minutes per side.', 'Assemble in the bun with lettuce and tomato.'] },
  },
  {
    key: 'chorizo_pizza', servings: 2, prep: 10, cook: 15, categories: ['dinner'], tags: ['cheat_day'], tools: ['oven'],
    ingredients: [['pizza_dough', 250, 'g'], ['fried_tomato', 100, 'g'], ['mozzarella', 125, 'g'], ['chorizo', 60, 'g'], ['oregano', 1, 'g'], ['olive_oil', 10, 'ml']],
    es: { name: 'Pizza de chorizo y mozzarella', description: 'Pizza casera de las de antojo.', steps: ['Precalienta el horno a 230°C.', 'Estira la masa, extiende el tomate y reparte la mozzarella y el chorizo.', 'Hornea 12-15 minutos y termina con orégano y un hilo de aceite.'] },
    en: { name: 'Chorizo and mozzarella pizza', description: 'Homemade pizza for when the craving hits.', steps: ['Preheat the oven to 230°C (450°F).', 'Roll out the dough, spread the sauce and top with mozzarella and chorizo.', 'Bake 12-15 minutes and finish with oregano and a drizzle of oil.'] },
  },
  {
    key: 'veggie_pizza', servings: 2, prep: 15, cook: 15, categories: ['dinner'], tags: ['vegetarian', 'balanced'], tools: ['oven'],
    ingredients: [['pizza_dough', 250, 'g'], ['canned_tomato', 100, 'g'], ['mozzarella', 100, 'g'], ['mushrooms', 100, 'g'], ['bell_pepper', 80, 'g'], ['zucchini', 80, 'g'], ['oregano', 1, 'g']],
    es: { name: 'Pizza de verduras', description: 'Más verdura y menos queso: pizza que encaja en el día.', steps: ['Precalienta el horno a 230°C.', 'Estira la masa y cubre con el tomate y la mozzarella.', 'Reparte las verduras en láminas finas y hornea 12-15 minutos.', 'Termina con orégano.'] },
    en: { name: 'Vegetable pizza', description: 'More veg, less cheese: a pizza that fits your day.', steps: ['Preheat the oven to 230°C (450°F).', 'Roll out the dough and top with the tomato and mozzarella.', 'Add the thinly sliced vegetables and bake 12-15 minutes.', 'Finish with oregano.'] },
  },
  {
    key: 'carbonara', servings: 2, prep: 5, cook: 15, categories: ['lunch', 'dinner'], tags: ['cheat_day'], tools: ['pot', 'frying_pan'],
    ingredients: [['pasta', 200, 'g'], ['bacon', 120, 'g'], ['egg', 2, 'unit'], ['parmesan', 50, 'g'], ['black_pepper', 1, 'g']],
    es: { name: 'Espaguetis carbonara', description: 'La receta romana: huevo, queso y panceta, sin nata.', steps: ['Cuece la pasta en agua con sal.', 'Dora el bacon en tiras sin aceite.', 'Bate los huevos con el parmesano y mucha pimienta.', 'Fuera del fuego, mezcla la pasta escurrida con el bacon y el huevo, añadiendo un poco de agua de cocción para que quede cremosa.'] },
    en: { name: 'Spaghetti carbonara', description: 'The Roman way: egg, cheese and bacon, no cream.', steps: ['Cook the pasta in salted water.', 'Crisp the bacon strips without oil.', 'Beat the eggs with the parmesan and plenty of pepper.', 'Off the heat, toss the drained pasta with the bacon and egg, adding a little pasta water to make it creamy.'] },
  },
  {
    key: 'chicken_fajitas', servings: 3, prep: 15, cook: 15, categories: ['lunch', 'dinner'], tags: ['muscle_gain'], tools: ['frying_pan'],
    ingredients: [['chicken_breast', 400, 'g'], ['tortilla_wrap', 6, 'unit'], ['bell_pepper', 200, 'g'], ['onion', 150, 'g'], ['olive_oil', 15, 'ml'], ['paprika', 5, 'g'], ['cumin', 3, 'g'], ['quark', 100, 'g']],
    es: { name: 'Fajitas de pollo', description: 'Para compartir en familia, con más de 40 g de proteína por ración.', steps: ['Corta el pollo, el pimiento y la cebolla en tiras.', 'Saltea todo a fuego fuerte con el aceite, el pimentón y el comino 8-10 minutos.', 'Calienta las tortillas y rellena con el salteado y el queso batido.'] },
    en: { name: 'Chicken fajitas', description: 'Great for sharing, with over 40 g of protein per serving.', steps: ['Slice the chicken, pepper and onion into strips.', 'Stir-fry everything over high heat with the oil, paprika and cumin for 8-10 minutes.', 'Warm the tortillas and fill with the stir-fry and quark.'] },
  },
  {
    key: 'tuna_salad', servings: 2, prep: 15, cook: 10, categories: ['lunch', 'dinner'], tags: ['weight_loss', 'muscle_gain'], tools: ['pot'],
    ingredients: [['canned_tuna', 160, 'g'], ['lettuce', 150, 'g'], ['tomato', 200, 'g'], ['cucumber', 150, 'g'], ['corn', 80, 'g'], ['egg', 2, 'unit'], ['olive_oil', 15, 'ml'], ['salt', 1, 'g', true]],
    es: { name: 'Ensalada completa de atún', description: 'Plato único fresco, ligero y con mucha proteína.', steps: ['Cuece los huevos 10 minutos, enfría y trocea.', 'Corta la lechuga, el tomate y el pepino.', 'Mezcla con el atún escurrido, el maíz y los huevos, y aliña con aceite y sal.'] },
    en: { name: 'Hearty tuna salad', description: 'A fresh, light one-dish meal packed with protein.', steps: ['Boil the eggs for 10 minutes, cool and chop.', 'Chop the lettuce, tomato and cucumber.', 'Toss with the drained tuna, corn and eggs and dress with oil and salt.'] },
  },
  {
    key: 'quinoa_salad', servings: 3, prep: 15, cook: 15, categories: ['lunch'], tags: ['vegan', 'weight_loss'], tools: ['pot'],
    ingredients: [['quinoa', 150, 'g'], ['chickpeas', 200, 'g'], ['cucumber', 150, 'g'], ['tomato', 200, 'g'], ['bell_pepper', 100, 'g'], ['olive_oil', 20, 'ml'], ['lemon', 1, 'unit'], ['salt', 2, 'g', true]],
    es: { name: 'Ensalada de quinoa y garbanzos', description: 'Proteína vegetal completa para el táper.', steps: ['Lava la quinoa y cuécela 12-15 minutos; escurre y enfría.', 'Pica el pepino, el tomate y el pimiento.', 'Mezcla con los garbanzos y aliña con aceite, limón y sal.'] },
    en: { name: 'Quinoa and chickpea salad', description: 'Complete plant protein for your lunchbox.', steps: ['Rinse the quinoa and cook for 12-15 minutes; drain and cool.', 'Dice the cucumber, tomato and pepper.', 'Toss with the chickpeas and dress with oil, lemon and salt.'] },
  },
  {
    key: 'greek_salad', servings: 2, prep: 10, cook: 0, categories: ['lunch', 'dinner', 'appetizer'], tags: ['vegetarian', 'weight_loss'], tools: [],
    ingredients: [['tomato', 300, 'g'], ['cucumber', 200, 'g'], ['feta', 100, 'g'], ['onion', 50, 'g'], ['olive_oil', 20, 'ml'], ['oregano', 1, 'g']],
    es: { name: 'Ensalada griega', description: 'Tomate, pepino y feta: fresca y en 10 minutos.', steps: ['Trocea el tomate y el pepino y corta la cebolla en plumas finas.', 'Añade la feta en dados.', 'Aliña con aceite y orégano.'] },
    en: { name: 'Greek salad', description: 'Tomato, cucumber and feta: fresh and ready in 10 minutes.', steps: ['Chop the tomato and cucumber and thinly slice the onion.', 'Add the diced feta.', 'Dress with oil and oregano.'] },
  },
  {
    key: 'tofu_stir_fry', servings: 3, prep: 15, cook: 25, categories: ['lunch', 'dinner'], tags: ['vegan', 'muscle_gain'], tools: ['wok', 'pot'],
    ingredients: [['tofu', 400, 'g'], ['broccoli', 300, 'g'], ['bell_pepper', 150, 'g'], ['carrot', 100, 'g'], ['soy_sauce', 30, 'ml'], ['ginger', 10, 'g'], ['garlic', 10, 'g'], ['brown_rice', 200, 'g'], ['olive_oil', 15, 'ml']],
    es: { name: 'Wok de tofu y verduras', description: 'Salteado vegano con 30 g de proteína por ración.', steps: ['Cuece el arroz integral.', 'Dora el tofu en dados en el wok con la mitad del aceite y reserva.', 'Saltea el ajo, el jengibre y las verduras a fuego fuerte 5 minutos.', 'Devuelve el tofu, añade la soja y sirve con el arroz.'] },
    en: { name: 'Tofu and vegetable stir-fry', description: 'A vegan stir-fry with 30 g of protein per serving.', steps: ['Cook the brown rice.', 'Brown the diced tofu in the wok with half the oil and set aside.', 'Stir-fry the garlic, ginger and vegetables over high heat for 5 minutes.', 'Return the tofu, add the soy sauce and serve with the rice.'] },
  },
  {
    key: 'soy_bolognese', servings: 3, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['vegan', 'muscle_gain'], tools: ['pot', 'frying_pan'],
    ingredients: [['wholewheat_pasta', 240, 'g'], ['textured_soy', 100, 'g'], ['canned_tomato', 400, 'g'], ['onion', 100, 'g'], ['carrot', 100, 'g'], ['garlic', 10, 'g'], ['olive_oil', 15, 'ml'], ['oregano', 1, 'g']],
    es: { name: 'Boloñesa vegana de soja texturizada', description: 'Igual de reconfortante que la clásica y con 30 g de proteína vegetal.', steps: ['Hidrata la soja en agua caliente 10 minutos y escúrrela.', 'Sofríe la cebolla, la zanahoria y el ajo picados.', 'Añade la soja, el tomate y el orégano y cuece 15 minutos.', 'Mezcla con la pasta integral cocida.'] },
    en: { name: 'Vegan soy bolognese', description: 'As comforting as the classic, with 30 g of plant protein.', steps: ['Soak the soy in hot water for 10 minutes and drain.', 'Sauté the chopped onion, carrot and garlic.', 'Add the soy, tomatoes and oregano and simmer for 15 minutes.', 'Toss with the cooked wholewheat pasta.'] },
  },
  {
    key: 'beef_bolognese', servings: 4, prep: 10, cook: 30, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'balanced'], tools: ['pot', 'frying_pan'],
    ingredients: [['pasta', 320, 'g'], ['ground_beef', 400, 'g'], ['canned_tomato', 400, 'g'], ['onion', 100, 'g'], ['carrot', 100, 'g'], ['garlic', 10, 'g'], ['olive_oil', 15, 'ml'], ['salt', 3, 'g', true]],
    es: { name: 'Macarrones a la boloñesa', description: 'El plato familiar de siempre, con proteína de sobra.', steps: ['Sofríe la cebolla, la zanahoria y el ajo picados en el aceite.', 'Añade la carne y dórala bien.', 'Incorpora el tomate y cuece 20 minutos a fuego suave.', 'Mezcla con la pasta cocida.'] },
    en: { name: 'Pasta bolognese', description: 'The family favourite, with plenty of protein.', steps: ['Sauté the chopped onion, carrot and garlic in the oil.', 'Add the beef and brown well.', 'Add the tomatoes and simmer gently for 20 minutes.', 'Toss with the cooked pasta.'] },
  },
  {
    key: 'chicken_curry', servings: 4, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'balanced'], tools: ['pot'],
    ingredients: [['chicken_breast', 500, 'g'], ['coconut_milk', 200, 'ml'], ['onion', 150, 'g'], ['curry', 10, 'g'], ['canned_tomato', 200, 'g'], ['white_rice', 300, 'g']],
    es: { name: 'Pollo al curry con arroz', description: 'Curry suave y cremoso con leche de coco.', steps: ['Cuece el arroz.', 'Dora el pollo en dados y reserva.', 'Pocha la cebolla, añade el curry, el tomate y la leche de coco.', 'Devuelve el pollo y cuece 10 minutos.'] },
    en: { name: 'Chicken curry with rice', description: 'A mild, creamy coconut curry.', steps: ['Cook the rice.', 'Brown the diced chicken and set aside.', 'Soften the onion, add the curry, tomatoes and coconut milk.', 'Return the chicken and simmer for 10 minutes.'] },
  },
  {
    key: 'pork_loin_potatoes', servings: 3, prep: 10, cook: 40, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'weight_loss'], tools: ['oven'],
    ingredients: [['pork_loin', 400, 'g'], ['potato', 500, 'g'], ['onion', 100, 'g'], ['olive_oil', 20, 'ml'], ['garlic', 10, 'g'], ['oregano', 1, 'g'], ['salt', 3, 'g', true]],
    es: { name: 'Lomo al horno con patatas', description: 'Asado sencillo de domingo, más ligero de lo que parece.', steps: ['Corta las patatas y la cebolla en rodajas y hornéalas con el aceite a 190°C 20 minutos.', 'Unta el lomo con ajo picado, orégano y sal.', 'Ponlo sobre las patatas y hornea 20 minutos más.'] },
    en: { name: 'Roast pork loin with potatoes', description: 'A simple Sunday roast, lighter than it looks.', steps: ['Slice the potatoes and onion and roast with the oil at 190°C (375°F) for 20 minutes.', 'Rub the pork with chopped garlic, oregano and salt.', 'Place it on the potatoes and roast 20 more minutes.'] },
  },
  {
    key: 'stuffed_zucchini', servings: 3, prep: 20, cook: 30, categories: ['lunch', 'dinner'], tags: ['vegetarian', 'weight_loss'], tools: ['oven', 'frying_pan', 'pot'],
    ingredients: [['zucchini', 600, 'g'], ['mushrooms', 200, 'g'], ['onion', 100, 'g'], ['canned_tomato', 150, 'g'], ['quinoa', 90, 'g'], ['grated_cheese', 60, 'g']],
    es: { name: 'Calabacines rellenos gratinados', description: 'Verdura rellena de quinoa y champiñones con queso gratinado.', steps: ['Cuece la quinoa.', 'Parte los calabacines a lo largo y vacíalos con una cuchara.', 'Sofríe la cebolla, los champiñones y la pulpa del calabacín; añade el tomate y la quinoa.', 'Rellena, cubre con queso y gratina a 200°C 20 minutos.'] },
    en: { name: 'Cheesy stuffed zucchini', description: 'Zucchini filled with quinoa and mushrooms under melted cheese.', steps: ['Cook the quinoa.', 'Halve the zucchini lengthwise and scoop out the flesh.', 'Sauté the onion, mushrooms and zucchini flesh; add the tomatoes and quinoa.', 'Fill, top with cheese and bake at 200°C (400°F) for 20 minutes.'] },
  },
  {
    key: 'spanish_omelette', servings: 4, prep: 15, cook: 30, categories: ['lunch', 'dinner', 'appetizer'], tags: ['vegetarian', 'balanced'], tools: ['frying_pan'],
    ingredients: [['egg', 6, 'unit'], ['potato', 600, 'g'], ['onion', 150, 'g'], ['olive_oil', 80, 'ml'], ['salt', 4, 'g']],
    es: { name: 'Tortilla de patatas', description: 'La de toda la vida, con cebolla y jugosa por dentro.', steps: ['Pela y corta las patatas y la cebolla finas, y confítalas en el aceite a fuego medio 20 minutos.', 'Escurre el aceite y mezcla con los huevos batidos y la sal.', 'Cuaja en la sartén 3-4 minutos, dale la vuelta con un plato y cuaja 2 minutos más.'] },
    en: { name: 'Spanish potato omelette', description: 'The classic, with onion and juicy inside.', steps: ['Thinly slice the potatoes and onion and cook gently in the oil for 20 minutes.', 'Drain off the oil and mix with the beaten eggs and salt.', 'Cook in the pan for 3-4 minutes, flip using a plate and cook 2 more minutes.'] },
  },
  {
    key: 'gazpacho', servings: 4, prep: 15, cook: 0, categories: ['lunch', 'appetizer', 'drink'], tags: ['vegan', 'weight_loss'], tools: ['blender'],
    ingredients: [['tomato', 1000, 'g'], ['cucumber', 150, 'g'], ['bell_pepper', 100, 'g'], ['garlic', 5, 'g'], ['olive_oil', 40, 'ml'], ['bread', 50, 'g'], ['salt', 4, 'g']],
    es: { name: 'Gazpacho andaluz', description: 'Sopa fría vegana, perfecta para el verano.', steps: ['Trocea las verduras y el pan.', 'Tritura todo con el aceite y la sal hasta que quede fino.', 'Enfría en la nevera al menos 1 hora.'] },
    en: { name: 'Andalusian gazpacho', description: 'A chilled vegan soup, perfect for summer.', steps: ['Roughly chop the vegetables and bread.', 'Blend everything with the oil and salt until smooth.', 'Chill in the fridge for at least 1 hour.'] },
  },
  {
    key: 'zucchini_cream', servings: 4, prep: 10, cook: 25, categories: ['dinner', 'appetizer'], tags: ['vegetarian', 'weight_loss'], tools: ['pot', 'hand_blender'],
    ingredients: [['zucchini', 800, 'g'], ['potato', 200, 'g'], ['onion', 150, 'g'], ['olive_oil', 15, 'ml'], ['quark', 100, 'g'], ['vegetable_stock', 500, 'ml'], ['salt', 3, 'g', true]],
    es: { name: 'Crema de calabacín', description: 'Cena ligera y reconfortante, cremosa sin nata.', steps: ['Pocha la cebolla en el aceite.', 'Añade el calabacín y la patata troceados y cubre con el caldo.', 'Cuece 20 minutos y tritura con el queso batido.'] },
    en: { name: 'Creamy zucchini soup', description: 'A light, comforting dinner, creamy without cream.', steps: ['Soften the onion in the oil.', 'Add the chopped zucchini and potato and cover with the stock.', 'Simmer for 20 minutes and blend with the quark.'] },
  },
  {
    key: 'garlic_prawns', servings: 2, prep: 5, cook: 8, categories: ['appetizer', 'dinner'], tags: ['muscle_gain', 'weight_loss'], tools: ['clay_pot'],
    ingredients: [['prawns', 300, 'g'], ['garlic', 20, 'g'], ['olive_oil', 40, 'ml'], ['salt', 2, 'g'], ['bread', 40, 'g', true]],
    es: { name: 'Gambas al ajillo', description: 'Tapa clásica rica en proteína.', steps: ['Calienta el aceite con el ajo laminado en una cazuela de barro.', 'Cuando el ajo empiece a dorarse, añade las gambas peladas y la sal.', 'Cocina 2-3 minutos y sirve con pan para mojar.'] },
    en: { name: 'Garlic prawns', description: 'A classic tapa rich in protein.', steps: ['Heat the oil with the sliced garlic in a clay pot.', 'When the garlic starts to colour, add the peeled prawns and salt.', 'Cook 2-3 minutes and serve with bread for dipping.'] },
  },
  {
    key: 'salmon_poke', servings: 2, prep: 15, cook: 15, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'balanced'], tools: ['pot'],
    ingredients: [['salmon', 250, 'g'], ['white_rice', 150, 'g'], ['avocado', 100, 'g'], ['cucumber', 100, 'g'], ['soy_sauce', 20, 'ml'], ['mango', 100, 'g']],
    es: { name: 'Poke bowl de salmón', description: 'Bol hawaiano fresco con arroz, salmón y aguacate.', steps: ['Cuece el arroz y déjalo templar.', 'Corta el salmón en dados y macéralo con la soja 10 minutos.', 'Monta los boles con el arroz, el salmón, el aguacate, el pepino y el mango.'] },
    en: { name: 'Salmon poke bowl', description: 'A fresh Hawaiian bowl with rice, salmon and avocado.', steps: ['Cook the rice and let it cool slightly.', 'Dice the salmon and marinate in the soy sauce for 10 minutes.', 'Build the bowls with rice, salmon, avocado, cucumber and mango.'] },
  },
  {
    key: 'bean_burrito', servings: 4, prep: 15, cook: 20, categories: ['lunch', 'dinner'], tags: ['vegetarian', 'balanced'], tools: ['frying_pan', 'pot'],
    ingredients: [['tortilla_wrap', 4, 'unit'], ['beans', 400, 'g'], ['white_rice', 100, 'g'], ['corn', 100, 'g'], ['grated_cheese', 60, 'g'], ['bell_pepper', 100, 'g'], ['onion', 100, 'g'], ['cumin', 3, 'g']],
    es: { name: 'Burritos de alubias', description: 'Burritos vegetarianos rellenos y muy saciantes.', steps: ['Cuece el arroz.', 'Sofríe la cebolla y el pimiento, añade las alubias, el maíz y el comino.', 'Rellena las tortillas con el arroz, el sofrito y el queso.', 'Enróllalas y dóralas en la sartén por ambos lados.'] },
    en: { name: 'Bean burritos', description: 'Hearty, filling vegetarian burritos.', steps: ['Cook the rice.', 'Sauté the onion and pepper, then add the beans, corn and cumin.', 'Fill the tortillas with the rice, the bean mix and the cheese.', 'Roll up and toast in the pan on both sides.'] },
  },
  {
    key: 'steak_salad', servings: 2, prep: 10, cook: 25, categories: ['lunch', 'dinner'], tags: ['muscle_gain'], tools: ['griddle', 'oven'],
    ingredients: [['beef_steak', 400, 'g'], ['lettuce', 150, 'g'], ['tomato', 200, 'g'], ['olive_oil', 15, 'ml'], ['potato', 400, 'g'], ['salt', 2, 'g', true]],
    es: { name: 'Filete de ternera con patata asada y ensalada', description: 'Plato de recuperación tras el entreno: casi 50 g de proteína.', steps: ['Asa las patatas en gajos a 200°C 25 minutos.', 'Haz los filetes en la plancha muy caliente 2-3 minutos por lado.', 'Sirve con la ensalada aliñada con el aceite.'] },
    en: { name: 'Beef steak with roast potatoes and salad', description: 'A post-workout plate: nearly 50 g of protein.', steps: ['Roast the potato wedges at 200°C (400°F) for 25 minutes.', 'Sear the steaks on a very hot griddle 2-3 minutes per side.', 'Serve with the salad dressed with the oil.'] },
  },
  {
    key: 'turkey_meatballs', servings: 4, prep: 20, cook: 25, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'weight_loss'], tools: ['frying_pan', 'pot'],
    ingredients: [['turkey_breast', 500, 'g'], ['egg', 1, 'unit'], ['oats', 40, 'g'], ['canned_tomato', 400, 'g'], ['onion', 100, 'g'], ['garlic', 10, 'g'], ['olive_oil', 15, 'ml']],
    es: { name: 'Albóndigas de pavo en salsa de tomate', description: 'Albóndigas ligeras, perfectas para toda la familia.', steps: ['Mezcla el pavo picado con el huevo, la avena y la mitad del ajo; forma bolas.', 'Dóralas en la sartén con el aceite y reserva.', 'Sofríe la cebolla y el resto del ajo, añade el tomate y las albóndigas y cuece 15 minutos.'] },
    en: { name: 'Turkey meatballs in tomato sauce', description: 'Light meatballs the whole family will enjoy.', steps: ['Mix the minced turkey with the egg, oats and half the garlic; shape into balls.', 'Brown them in the pan with the oil and set aside.', 'Sauté the onion and remaining garlic, add the tomatoes and meatballs and simmer for 15 minutes.'] },
  },
  {
    key: 'chicken_caesar', servings: 2, prep: 15, cook: 12, categories: ['lunch', 'dinner'], tags: ['muscle_gain', 'weight_loss'], tools: ['griddle'],
    ingredients: [['chicken_breast', 300, 'g'], ['lettuce', 200, 'g'], ['parmesan', 30, 'g'], ['bread', 60, 'g'], ['mayonnaise', 30, 'g'], ['lemon', 0.5, 'unit', true]],
    es: { name: 'Ensalada César con pollo', description: 'La versión equilibrada de la clásica: mucha proteína y salsa justa.', steps: ['Haz el pollo a la plancha y córtalo en tiras.', 'Tuesta el pan en dados para hacer picatostes.', 'Mezcla la mayonesa con un poco de limón y parmesano rallado.', 'Monta la lechuga con el pollo, los picatostes, la salsa y lascas de parmesano.'] },
    en: { name: 'Chicken Caesar salad', description: 'A balanced take on the classic: lots of protein, just enough dressing.', steps: ['Grill the chicken and slice into strips.', 'Toast the diced bread into croutons.', 'Mix the mayonnaise with a little lemon and grated parmesan.', 'Toss the lettuce with the chicken, croutons, dressing and parmesan shavings.'] },
  },
  {
    key: 'vegan_buddha_bowl', servings: 2, prep: 15, cook: 25, categories: ['lunch'], tags: ['vegan', 'balanced'], tools: ['oven', 'pot'],
    ingredients: [['sweet_potato', 300, 'g'], ['chickpeas', 200, 'g'], ['quinoa', 100, 'g'], ['spinach', 100, 'g'], ['avocado', 100, 'g'], ['olive_oil', 10, 'ml'], ['paprika', 2, 'g', true]],
    es: { name: 'Buddha bowl vegano', description: 'Bol completo: hidratos, proteína vegetal y grasas buenas.', steps: ['Asa el boniato en dados con el aceite y el pimentón a 200°C 25 minutos.', 'Cuece la quinoa.', 'Monta el bol con espinacas, quinoa, boniato, garbanzos y aguacate.'] },
    en: { name: 'Vegan Buddha bowl', description: 'A complete bowl: carbs, plant protein and good fats.', steps: ['Roast the diced sweet potato with the oil and paprika at 200°C (400°F) for 25 minutes.', 'Cook the quinoa.', 'Build the bowl with spinach, quinoa, sweet potato, chickpeas and avocado.'] },
  },
  {
    key: 'mushroom_risotto', servings: 4, prep: 10, cook: 30, categories: ['lunch', 'dinner'], tags: ['vegetarian', 'balanced'], tools: ['pot'],
    ingredients: [['white_rice', 300, 'g'], ['mushrooms', 300, 'g'], ['onion', 100, 'g'], ['parmesan', 50, 'g'], ['butter', 20, 'g'], ['vegetable_stock', 1000, 'ml'], ['olive_oil', 15, 'ml']],
    es: { name: 'Risotto de champiñones', description: 'Cremoso y reconfortante, sin necesidad de nata.', steps: ['Sofríe la cebolla picada y los champiñones en el aceite.', 'Añade el arroz y nacáralo 1 minuto.', 'Ve añadiendo el caldo caliente poco a poco, removiendo, durante 18 minutos.', 'Fuera del fuego, incorpora la mantequilla y el parmesano.'] },
    en: { name: 'Mushroom risotto', description: 'Creamy and comforting, no cream needed.', steps: ['Sauté the chopped onion and mushrooms in the oil.', 'Add the rice and toast for 1 minute.', 'Add the hot stock a ladle at a time, stirring, for 18 minutes.', 'Off the heat, stir in the butter and parmesan.'] },
  },
  {
    key: 'mixed_paella', servings: 4, prep: 15, cook: 35, categories: ['lunch'], tags: ['balanced', 'muscle_gain'], tools: ['frying_pan'],
    ingredients: [['white_rice', 300, 'g'], ['chicken_thigh', 300, 'g'], ['prawns', 200, 'g'], ['green_beans', 150, 'g'], ['bell_pepper', 100, 'g'], ['canned_tomato', 100, 'g'], ['olive_oil', 40, 'ml'], ['paprika', 5, 'g'], ['vegetable_stock', 900, 'ml']],
    es: { name: 'Paella mixta', description: 'Pollo y marisco para la comida del domingo.', steps: ['Dora el pollo troceado en el aceite y aparta a los lados.', 'Sofríe las judías, el pimiento y el tomate; añade el pimentón.', 'Incorpora el arroz y el caldo caliente; cuece 10 minutos a fuego fuerte.', 'Añade las gambas, baja el fuego y cuece 8 minutos más. Reposa 5 minutos.'] },
    en: { name: 'Mixed paella', description: 'Chicken and seafood for Sunday lunch.', steps: ['Brown the chicken pieces in the oil and push to the sides.', 'Sauté the beans, pepper and tomatoes; add the paprika.', 'Add the rice and hot stock; cook 10 minutes over high heat.', 'Add the prawns, lower the heat and cook 8 more minutes. Rest for 5 minutes.'] },
  },
  {
    key: 'loaded_nachos', servings: 2, prep: 10, cook: 15, categories: ['dinner', 'appetizer'], tags: ['cheat_day'], tools: ['oven', 'frying_pan'],
    ingredients: [['tortilla_chips', 200, 'g'], ['grated_cheese', 100, 'g'], ['ground_beef', 200, 'g'], ['beans', 200, 'g'], ['avocado', 100, 'g'], ['fried_tomato', 50, 'g'], ['cumin', 2, 'g', true]],
    es: { name: 'Nachos completos', description: 'Para ver el partido: carne, alubias, queso fundido y guacamole.', steps: ['Dora la carne con el comino, añade las alubias y el tomate.', 'Cubre los totopos con la carne y el queso.', 'Gratina a 200°C 8 minutos y sirve con el aguacate machacado.'] },
    en: { name: 'Loaded nachos', description: 'Game night: beef, beans, melted cheese and guacamole.', steps: ['Brown the beef with the cumin, then add the beans and tomato sauce.', 'Cover the chips with the beef and cheese.', 'Bake at 200°C (400°F) for 8 minutes and serve with mashed avocado.'] },
  },

  // ───────────────────────── Snacks, postres y bebidas ─────────────────────────
  {
    key: 'hummus_crudites', servings: 2, prep: 10, cook: 0, categories: ['snack', 'appetizer'], tags: ['vegan', 'weight_loss'], tools: [],
    ingredients: [['hummus', 100, 'g'], ['carrot', 100, 'g'], ['cucumber', 100, 'g'], ['bell_pepper', 80, 'g', true]],
    es: { name: 'Hummus con crudités', description: 'Picoteo vegano y saciante.', steps: ['Corta las verduras en bastones.', 'Sirve con el hummus para mojar.'] },
    en: { name: 'Hummus with crudités', description: 'A filling vegan snack.', steps: ['Cut the vegetables into sticks.', 'Serve with the hummus for dipping.'] },
  },
  {
    key: 'protein_shake', servings: 1, prep: 3, cook: 0, categories: ['drink', 'snack'], tags: ['muscle_gain', 'vegetarian'], tools: ['blender'],
    ingredients: [['skimmed_milk', 300, 'ml'], ['whey_protein', 30, 'g'], ['banana', 1, 'unit'], ['peanut_butter', 15, 'g']],
    es: { name: 'Batido post-entreno', description: 'Casi 40 g de proteína para después del gimnasio.', steps: ['Pon todos los ingredientes en el vaso de la batidora.', 'Tritura 30 segundos y sirve frío.'] },
    en: { name: 'Post-workout shake', description: 'Nearly 40 g of protein for after the gym.', steps: ['Put all the ingredients in the blender.', 'Blend for 30 seconds and serve cold.'] },
  },
  {
    key: 'mass_gainer_shake', servings: 1, prep: 3, cook: 0, categories: ['drink', 'breakfast'], tags: ['muscle_gain', 'vegetarian'], tools: ['blender'],
    ingredients: [['whole_milk', 400, 'ml'], ['oats', 80, 'g'], ['banana', 1, 'unit'], ['peanut_butter', 30, 'g'], ['whey_protein', 30, 'g'], ['honey', 15, 'g']],
    es: { name: 'Batido hipercalórico para volumen', description: 'Casi 1.000 kcal y 55 g de proteína en un vaso, para quien no llega a sus calorías.', steps: ['Tritura primero la avena hasta hacerla harina.', 'Añade el resto de ingredientes y tritura hasta que quede homogéneo.'] },
    en: { name: 'Mass gainer shake', description: 'Nearly 1,000 kcal and 55 g of protein in a glass, for when you struggle to hit your calories.', steps: ['Blend the oats into a flour first.', 'Add the rest of the ingredients and blend until smooth.'] },
  },
  {
    key: 'green_smoothie', servings: 1, prep: 5, cook: 0, categories: ['drink', 'breakfast'], tags: ['vegan', 'weight_loss'], tools: ['blender'],
    ingredients: [['spinach', 50, 'g'], ['banana', 1, 'unit'], ['apple', 1, 'unit'], ['oat_drink', 200, 'ml'], ['ginger', 5, 'g', true]],
    es: { name: 'Smoothie verde', description: 'Fruta y verdura en un vaso, sin azúcar añadido.', steps: ['Trocea la manzana y el plátano.', 'Tritura con las espinacas, la bebida de avena y el jengibre.'] },
    en: { name: 'Green smoothie', description: 'Fruit and veg in a glass, no added sugar.', steps: ['Chop the apple and banana.', 'Blend with the spinach, oat drink and ginger.'] },
  },
  {
    key: 'banana_oat_bread', servings: 8, prep: 10, cook: 40, categories: ['dessert', 'snack', 'breakfast'], tags: ['vegetarian', 'balanced'], tools: ['oven', 'baking_pan'],
    ingredients: [['banana', 3, 'unit'], ['oats', 200, 'g'], ['egg', 2, 'unit'], ['honey', 40, 'g'], ['baking_powder', 8, 'g'], ['walnuts', 40, 'g']],
    es: { name: 'Bizcocho de plátano y avena', description: 'Sin harina ni azúcar refinado: merienda saludable para toda la semana.', steps: ['Machaca los plátanos maduros y mézclalos con los huevos y la miel.', 'Añade la avena, la levadura y las nueces troceadas.', 'Hornea en molde a 180°C 35-40 minutos.'] },
    en: { name: 'Banana oat bread', description: 'No flour, no refined sugar: a healthy snack for the whole week.', steps: ['Mash the ripe bananas and mix with the eggs and honey.', 'Add the oats, baking powder and chopped walnuts.', 'Bake in a loaf tin at 180°C (350°F) for 35-40 minutes.'] },
  },
  {
    key: 'fudgy_brownie', servings: 6, prep: 15, cook: 25, categories: ['dessert'], tags: ['cheat_day', 'vegetarian'], tools: ['oven', 'baking_pan'],
    ingredients: [['dark_chocolate', 200, 'g'], ['butter', 150, 'g'], ['sugar', 150, 'g'], ['egg', 3, 'unit'], ['flour', 80, 'g'], ['walnuts', 60, 'g']],
    es: { name: 'Brownie de chocolate', description: 'Denso, húmedo y con nueces: el postre del cheat day.', steps: ['Funde el chocolate con la mantequilla.', 'Bate los huevos con el azúcar y mezcla con el chocolate.', 'Añade la harina y las nueces y hornea a 180°C 20-25 minutos (que quede húmedo por dentro).'] },
    en: { name: 'Fudgy chocolate brownie', description: 'Dense, moist and nutty: the cheat-day dessert.', steps: ['Melt the chocolate with the butter.', 'Whisk the eggs with the sugar and mix into the chocolate.', 'Fold in the flour and walnuts and bake at 180°C (350°F) for 20-25 minutes (keep it moist inside).'] },
  },
  {
    key: 'cheesecake', servings: 8, prep: 20, cook: 50, categories: ['dessert'], tags: ['cheat_day', 'vegetarian'], tools: ['oven', 'baking_pan'],
    ingredients: [['cream_cheese', 400, 'g'], ['sugar', 120, 'g'], ['egg', 3, 'unit'], ['cooking_cream', 200, 'ml'], ['cookies', 150, 'g'], ['butter', 70, 'g']],
    es: { name: 'Tarta de queso', description: 'Cremosa por dentro, con base de galleta.', steps: ['Tritura las galletas, mézclalas con la mantequilla fundida y forra la base del molde.', 'Bate el queso, el azúcar, los huevos y la nata.', 'Vierte sobre la base y hornea a 170°C 45-50 minutos. Enfría en la nevera.'] },
    en: { name: 'Cheesecake', description: 'Creamy inside, with a biscuit base.', steps: ['Crush the biscuits, mix with the melted butter and press into the tin.', 'Beat the cream cheese, sugar, eggs and cream.', 'Pour over the base and bake at 170°C (340°F) for 45-50 minutes. Chill in the fridge.'] },
  },
  {
    key: 'protein_mousse', servings: 1, prep: 5, cook: 0, categories: ['dessert', 'snack'], tags: ['muscle_gain', 'weight_loss', 'vegetarian'], tools: [],
    ingredients: [['quark', 250, 'g'], ['cocoa_powder', 15, 'g'], ['whey_protein', 30, 'g'], ['honey', 10, 'g', true]],
    es: { name: 'Mousse de chocolate proteica', description: 'Postre de chocolate con más de 40 g de proteína y menos de 300 kcal.', steps: ['Bate el queso batido con el cacao y la proteína hasta que quede liso.', 'Endulza con la miel si quieres y enfría 15 minutos.'] },
    en: { name: 'Protein chocolate mousse', description: 'A chocolate dessert with over 40 g of protein and under 300 kcal.', steps: ['Whisk the quark with the cocoa and protein until smooth.', 'Sweeten with honey if you like and chill for 15 minutes.'] },
  },
  {
    key: 'energy_balls', servings: 10, prep: 15, cook: 0, categories: ['snack', 'dessert'], tags: ['vegan', 'balanced'], tools: ['food_processor'],
    ingredients: [['dates', 200, 'g'], ['almonds', 100, 'g'], ['oats', 80, 'g'], ['cocoa_powder', 20, 'g']],
    es: { name: 'Bolitas energéticas de dátil y cacao', description: 'Snack vegano sin azúcar añadido para antes de entrenar.', steps: ['Tritura las almendras y la avena.', 'Añade los dátiles deshuesados y el cacao y tritura hasta formar una masa.', 'Forma 10 bolitas y guarda en la nevera.'] },
    en: { name: 'Date and cocoa energy balls', description: 'A vegan, no-added-sugar pre-workout snack.', steps: ['Blitz the almonds and oats.', 'Add the pitted dates and cocoa and blitz into a dough.', 'Shape 10 balls and refrigerate.'] },
  },
  {
    key: 'ice_cream_sundae', servings: 1, prep: 5, cook: 0, categories: ['dessert'], tags: ['cheat_day', 'vegetarian'], tools: [],
    ingredients: [['ice_cream', 200, 'g'], ['hazelnut_spread', 30, 'g'], ['cookies', 30, 'g'], ['strawberries', 100, 'g']],
    es: { name: 'Copa de helado con galleta y fresas', description: 'Capricho de helado para el día libre.', steps: ['Pon el helado en una copa.', 'Añade las fresas, la galleta desmenuzada y la crema de cacao templada por encima.'] },
    en: { name: 'Ice cream sundae with biscuits and strawberries', description: 'An ice cream treat for your day off.', steps: ['Scoop the ice cream into a glass.', 'Top with the strawberries, crumbled biscuits and warmed chocolate spread.'] },
  },
  {
    key: 'baked_apples', servings: 2, prep: 5, cook: 25, categories: ['dessert'], tags: ['vegetarian', 'weight_loss'], tools: ['oven'],
    ingredients: [['apple', 2, 'unit'], ['cinnamon', 2, 'g'], ['walnuts', 20, 'g'], ['honey', 20, 'g']],
    es: { name: 'Manzanas asadas con canela', description: 'Postre de cuchara caliente y ligero.', steps: ['Descorazona las manzanas y ponlas en una fuente.', 'Rellena con las nueces, la miel y la canela.', 'Hornea a 180°C 25 minutos.'] },
    en: { name: 'Cinnamon baked apples', description: 'A warm, light spoon dessert.', steps: ['Core the apples and place them in a dish.', 'Fill with the walnuts, honey and cinnamon.', 'Bake at 180°C (350°F) for 25 minutes.'] },
  },
  {
    key: 'fruit_salad', servings: 2, prep: 10, cook: 0, categories: ['dessert', 'snack'], tags: ['vegan', 'weight_loss'], tools: [],
    ingredients: [['strawberries', 150, 'g'], ['orange', 1, 'unit'], ['banana', 1, 'unit'], ['mango', 150, 'g']],
    es: { name: 'Macedonia de frutas', description: 'Postre fresco, vegano y sin azúcar añadido.', steps: ['Pela y trocea toda la fruta.', 'Exprime un poco de la naranja por encima para que no se oxide y sirve fría.'] },
    en: { name: 'Fruit salad', description: 'A fresh, vegan dessert with no added sugar.', steps: ['Peel and chop all the fruit.', 'Squeeze a little of the orange over it so it does not brown and serve chilled.'] },
  },
]

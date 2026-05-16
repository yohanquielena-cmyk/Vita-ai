import { GoogleGenAI } from "@google/genai";

export type MacroMode = 'WELLBEING' | 'FITNESS' | 'ATHLETE';
export type WellbeingSubMode = 'GYM' | 'BODYWEIGHT';
export type WellbeingGoal = 'HABITS' | 'ENERGY' | 'LONGEVITY';
export type FitnessGoal = 'LEAN' | 'MUSCLE' | 'SHAPE';
export type Language = 'en' | 'es' | 'fr' | 'hi' | 'pt';
export type UnitSystem = 'METRIC' | 'IMPERIAL';

export interface DailyMission {
  id: string;
  label: string;
  target: number;
  current: number;
  unit: string;
  completed: boolean;
  icon: string;
}

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Blocks {
  p: number;
  c: number;
  f: number;
}

export interface Micros {
  iron?: number;
  vitaminC?: number;
  calcium?: number;
  vitaminD?: number;
  vitaminB12?: number;
  magnesium?: number;
  zinc?: number;
  potassium?: number;
  sodium?: number;
}

export type Unit = 
  // Weight
  | 'G' | 'KG' | 'MG' | 'OZ' | 'LB'
  // Volume
  | 'ML' | 'L' | 'FL_OZ' | 'CUP' | 'TBSP' | 'TSP'
  // Household
  | 'HALF_CUP' | 'QUARTER_CUP' | 'PINCH' | 'DASH'
  // Portion
  | 'SERVING' | 'PIECE' | 'SLICE' | 'UNIT' | 'PORTION' | 'BOWL' | 'PLATE' | 'HANDFUL'
  // Food-specific
  | 'EGG' | 'BANANA' | 'APPLE' | 'BREAD_SLICE' | 'CHICKEN_BREAST' | 'CAN' | 'BOTTLE' | 'PACK';

export interface FoodItem {
  id: string;
  name: string;
  amount: number;
  macros: Macros;
  blocks: Blocks;
  timestamp: number;
  state?: 'RAW' | 'COOKED';
  unit?: Unit;
  micros?: Micros;
  healthScore?: number;
  image?: string;
}

export interface Meal {
  id: string;
  name: string;
  items: FoodItem[];
  totalMacros: Macros;
  totalBlocks: Blocks;
}

export type Sport = 'RUNNING' | 'CYCLING' | 'SWIMMING' | 'WEIGHTLIFTING' | 'CROSSFIT' | 'TENNIS' | 'BASKETBALL' | 'SOCCER' | 'CALISTHENICS' | 'OTHER';
export type ActivityLevel = 'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'VERY_ACTIVE';
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface FoodLogEntry {
  id: string;
  name: string;
  type: MealType;
  macros: Macros;
  micros?: Micros;
  timestamp: number;
}

export interface SportMetric {
  name: string;
  value: number;
  unit: string;
  goal: number;
}

export interface UserProfile {
  name: string;
  age: number;
  height: number;
  weight: number;
  gender: 'MALE' | 'FEMALE';
  goal: 'LOSE' | 'MAINTAIN' | 'GAIN';
  unitSystem: UnitSystem;
  targetWeight: number;
  currentWeight: number;
  dailyCalorieTarget: number;
  mode: MacroMode;
  wellbeingSubMode?: WellbeingSubMode;
  wellbeingGoal?: WellbeingGoal;
  fitnessGoal?: FitnessGoal;
  selectedSports?: Sport[];
  language: Language;
  theme: 'light' | 'dark';
  lastActive?: number;
  sport?: Sport;
  sportMetrics?: SportMetric[];
  
  // New Metrics
  sleepQuality?: number; // 1-5
  recoveryLevel?: number; // 1-5
  steps?: number;
  waterIntake?: number; // in ml
  
  // Streaks
  streak: number;
  lastActiveDate?: string;
  achievements: string[];
  
  // Gamification
  xp: number;
  level: number;
  lastLogDate?: string;
  
  // Progress Tracking
  weightHistory: WeightEntry[];
  
  // Food Log Subdivisions
  foodLog: {
    breakfast: FoodItem[];
    lunch: FoodItem[];
    dinner: FoodItem[];
    snack: FoodItem[];
  };
  
  // Activity
  activityLevel: ActivityLevel;
  
  // Profile Picture
  profilePicture?: string;

  // Body Metrics
  bodyMetrics?: {
    chest?: number;
    back?: number;
    shoulders?: number;
    biceps?: number;
    triceps?: number;
    waist?: number;
    hips?: number;
    quads?: number;
    hamstrings?: number;
    calves?: number;
    glutes?: number;
  };
  targetBodyMetrics?: {
    chest?: number;
    back?: number;
    shoulders?: number;
    biceps?: number;
    triceps?: number;
    waist?: number;
    hips?: number;
    quads?: number;
    hamstrings?: number;
    calves?: number;
    glutes?: number;
  };
  bodyMetricsHistory?: {
    date: string;
    metrics: {
      chest?: number;
      back?: number;
      shoulders?: number;
      biceps?: number;
      triceps?: number;
      waist?: number;
      hips?: number;
      quads?: number;
      hamstrings?: number;
      calves?: number;
      glutes?: number;
    };
  }[];
  
  // Workouts
  workoutHistory?: string[]; // Array of ISO dates
  
  // Sub Goal
  subGoal?: string;
  
  // Benchmarks
  benchmarks?: {
    benchPress?: number;
    squat?: number;
    deadlift?: number;
    pushups?: number;
    pullups?: number;
    [key: string]: number | undefined;
  };
  benchmarkGoals?: {
    [key: string]: {
      targetPercent: number;
      timeframe: string;
    };
  };
  
  // Missions
  missions: DailyMission[];
}

export const BLOCK_CONVERSION = {
  P: 25,
  C: 25,
  F: 10
};

export const FOOD_MATRIX: Record<string, { name: string; per100g: Macros }> = {
  P1: { name: 'Eggs', per100g: { calories: 155, protein: 13, carbs: 1.1, fat: 11 } },
  P2: { name: 'Beef', per100g: { calories: 250, protein: 26, carbs: 0, fat: 15 } },
  P3: { name: 'Chicken', per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } },
  P4: { name: 'Fish', per100g: { calories: 208, protein: 20, carbs: 0, fat: 13 } },
  P5: { name: 'Whey Protein', per100g: { calories: 400, protein: 80, carbs: 5, fat: 5 } },
  C1: { name: 'Rice', per100g: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 } },
  C2: { name: 'Oats', per100g: { calories: 389, protein: 16.9, carbs: 66, fat: 6.9 } },
  C3: { name: 'Fruit', per100g: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 } },
  C4: { name: 'Dairy', per100g: { calories: 61, protein: 3.3, carbs: 4.8, fat: 3.3 } },
  C5: { name: 'Potatoes', per100g: { calories: 77, protein: 2, carbs: 17, fat: 0.1 } },
  F1: { name: 'Olive Oil', per100g: { calories: 884, protein: 0, carbs: 0, fat: 100 } },
  F2: { name: 'Butter', per100g: { calories: 717, protein: 0.9, carbs: 0.1, fat: 81 } },
  F3: { name: 'Avocado', per100g: { calories: 160, protein: 2, carbs: 9, fat: 15 } },
  V1: { name: 'Mixed Vegetables', per100g: { calories: 65, protein: 2, carbs: 13, fat: 0.2 } },
};

export const TRANSLATIONS = {
  en: {
    dashboard: "Dashboard",
    futureSelf: "Future Self",
    settings: "Settings",
    calories: "Calories",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
    blocks: "Blocks",
    addFood: "Add Food (e.g. +chicken200)",
    target: "Target",
    remaining: "Remaining",
    mode: "Mode",
    language: "Language",
    theme: "Theme",
    generate: "Visualize Future Self",
    loseWeight: "Lose 10 lbs",
    gainMuscle: "Gain 10 lbs Muscle",
    wellbeingMode: "Wellbeing Mode",
    fitnessMode: "Fitness Mode",
    athleteMode: "Athlete Mode",
    welcomeBack: "Welcome back! We are ready to engage once more.",
    health: "Health",
    bodyTransformation: "Body Transformation",
    fatLoss: "Fat Loss",
    muscleGain: "Muscle Gain",
    duration: "Duration (e.g. 3 months)",
    sport: "Sport",
    metrics: "Metrics",
    goals: "Goals",
    foodLibrary: "Food Library",
    createMeal: "Create Meal",
    scanMeal: "Scan Meal",
    tutorial: "Tutorial",
    play: "Play Audio",
    missions: "Missions",
    wellbeingDesc: "Focus on balance, health, and consistent habits for a long, vibrant life.",
    fitnessDesc: "Build muscle, lose fat, and transform your body through targeted nutrition.",
    athleteDesc: "Peak performance, recovery, and precision for your specific sport goals.",
    selectLanguage: "Select Language",
    next: "Next",
    back: "Back",
    finish: "Finish",
    register: "Register",
    selectMode: "Select Mode",
    gender: "Gender",
    male: "Male",
    female: "Female",
    age: "Age",
    height: "Height",
    weight: "Weight",
    targetWeight: "Target Weight",
    currentWeight: "Current Weight",
    dailyCalorieTarget: "Daily Calorie Target",
    sports: "Sports",
    selectSport: "Select your Sport",
    change: "Change",
    saveMeal: "Save Meal",
    mealName: "Meal Name",
    addItems: "Add Items",
    searchFoods: "Search foods...",
    yourMeals: "Your Meals",
    allFoods: "All Foods",
    analyzing: "Analyzing patterns...",
    getAdvice: "Get Advice",
    insights: "Insights",
    recoveryProtocol: "Recovery Protocol",
    steps: "Steps",
    water: "Water",
    sleepQuality: "Sleep Quality",
    recoveryLevel: "Recovery Level",
    vibrant: "Vibrant & Energized",
    peak: "Peak Performance",
    estimatedArrival: "Estimated Arrival",
    roadmap: "Transformation Roadmap",
    retake: "Retake Photo",
    generating: "Generating your future self...",
    aiGenerated: "AI Generated",
    physique: "Physique Sculpting",
    streak: "Day Streak",
    weekProgress: "Week Progress",
    distribution: "Distribution",
    recoveryPerformance: "Recovery & Performance tracking",
    visualizeTransformation: "Visualize your transformation",
    healthDesc: "Visualize a healthier, more vibrant you",
    physiqueDesc: "Model your future body goals",
    timeframe: "Timeframe",
    generateTransformation: "Generate Transformation",
    analyzingPatterns: "Analyzing patterns...",
    readyToAnalyze: "Ready to analyze?",
    aiAnalyzeDesc: "Our AI will identify the food and estimate portions.",
    analyze: "Analyze",
    dailySteps: "Daily Steps",
    hydration: "Hydration",
    workout: "Workout",
    calorieIntake: "Calorie Intake",
    durationPlaceholder: "e.g. 6 months",
    mealPlaceholder: "e.g. Post-Workout Shake",
    running: "Running",
    cycling: "Cycling",
    swimming: "Swimming",
    weightlifting: "Weightlifting",
    crossfit: "CrossFit",
    calisthenics: "Calisthenics",
    selectGoal: "Select your primary goal",
    habits: "Habits",
    energy: "Energy",
    longevity: "Longevity",
    stress: "Stress Management",
    lean: "Get Lean",
    muscle: "Build Muscle",
    shape: "Stay in Shape",
    strength: "Build Strength",
    performance: "Peak Performance",
    recovery: "Optimal Recovery",
    precision: "Precision Nutrition",
    endurance: "Endurance",
    sedentary: "Sedentary",
    light: "Lightly Active",
    moderate: "Moderately Active",
    active: "Active",
    veryActive: "Very Active",
    lose: "Lose Weight",
    maintain: "Maintain",
    gain: "Gain Weight",
    activityLevel: "Activity Level",
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack",
    macros: "Macros",
    micros: "Micros",
    progress: "Progress",
    foodLog: "Food Log",
    name: "Name",
    goal: "Goal",
    criticalRecovery: "Critical Recovery",
    deloadRecommended: "Deload Recommended",
    optimalState: "Optimal State",
    trackPerformance: "Track Performance",
    tailorMetrics: "Tailor Metrics",
    benchmarks: "Benchmarks",
    dailyMissions: "Daily Missions",
    unlockable: "Unlockable",
    locked: "Locked",
    levelRequired: "Level {level} Required",
    recommendation: "Recommendation",
    muscleVolume: "Muscle Volume",
    strengthProgress: "Strength Progress",
    customMetric: "Custom Metric",
    addMetric: "Add Metric",
    sportSubdivision: "Sport Subdivision",
    performanceMetrics: "Performance Metrics",
    hydrationGoal: "Hydration Goal",
    stepsGoal: "Steps Goal",
    workoutGoal: "Workout Goal",
    selectIngredients: "Select Ingredients",
    aiIdentifyFood: "AI Identify Food",
    tellUsAboutYourself: "Tell us about yourself",
    units: "Units",
    metric: "Metric (cm/kg)",
    imperial: "Imperial (ft/lb)",
    congratulations: "Congratulations! Goal reached!",
    caloriesConsumed: "Calories Consumed",
    caloriesLeft: "Calories Left",
    welcome: "Welcome",
    letsGetIt: "Let's Get It!",
    raw: "Raw",
    cooked: "Cooked",
    preview: "Preview",
    save: "Save",
    barcode: "Barcode",
    voice: "Voice",
    weightUnits: "Weight Units",
    volumeUnits: "Volume Units",
    householdUnits: "Household Units",
    portionUnits: "Portion Units",
    foodSpecificUnits: "Food Specific Units",
    quantity: "Quantity",
    unit: "Unit",
    greatJob: "Great job",
  },
  es: {
    dashboard: "Tablero",
    futureSelf: "Futuro Yo",
    settings: "Ajustes",
    calories: "Calorías",
    protein: "Proteína",
    carbs: "Carbohidratos",
    fat: "Grasa",
    blocks: "Bloques",
    addFood: "Añadir Comida (ej. +pollo200)",
    target: "Objetivo",
    remaining: "Restante",
    mode: "Modo",
    language: "Idioma",
    theme: "Tema",
    generate: "Visualizar Futuro Yo",
    loseWeight: "Perder 10 lbs",
    gainMuscle: "Ganar 10 lbs Músculo",
    wellbeingMode: "Modo Bienestar",
    fitnessMode: "Modo Fitness",
    athleteMode: "Modo Atleta",
    welcomeBack: "¡Bienvenido de nuevo! Estamos listos para interactuar una vez más.",
    health: "Salud",
    bodyTransformation: "Transformación Corporal",
    fatLoss: "Pérdida de Grasa",
    muscleGain: "Ganancia de Músculo",
    duration: "Duración (ej. 3 meses)",
    sport: "Deporte",
    metrics: "Métricas",
    goals: "Objetivos",
    foodLibrary: "Biblioteca de Alimentos",
    createMeal: "Crear Comida",
    scanMeal: "Escanear Comida",
    tutorial: "Tutorial",
    play: "Reproducir Audio",
    missions: "Misiones",
    wellbeingDesc: "Enfoque en el equilibrio, la salud y los hábitos constantes para una vida larga y vibrante.",
    fitnessDesc: "Gana músculo, pierde grasa y transforma tu cuerpo a través de una nutrición específica.",
    athleteDesc: "Máximo rendimiento, recuperación y precisión para tus objetivos deportivos específicos.",
    selectLanguage: "Seleccionar Idioma",
    next: "Siguiente",
    back: "Atrás",
    finish: "Finalizar",
    register: "Registrarse",
    selectMode: "Seleccionar Modo",
    gender: "Género",
    male: "Masculino",
    female: "Femenino",
    age: "Edad",
    height: "Altura",
    weight: "Peso",
    targetWeight: "Peso Objetivo",
    currentWeight: "Peso Actual",
    dailyCalorieTarget: "Objetivo Calórico Diario",
    sports: "Deportes",
    selectSport: "Selecciona tu Deporte",
    change: "Cambiar",
    saveMeal: "Guardar Comida",
    mealName: "Nombre de la Comida",
    addItems: "Añadir Artículos",
    searchFoods: "Buscar alimentos...",
    yourMeals: "Tus Comidas",
    allFoods: "Todos los Alimentos",
    analyzing: "Analizando patrones...",
    getAdvice: "Obtener Consejo",
    insights: "Perspectivas",
    recoveryProtocol: "Protocolo de Recuperación",
    steps: "Pasos",
    water: "Agua",
    sleepQuality: "Calidad del Sueño",
    recoveryLevel: "Nivel de Recuperación",
    vibrant: "Vibrante y Energizado",
    peak: "Rendimiento Máximo",
    estimatedArrival: "Llegada Estimada",
    roadmap: "Hoja de Ruta de Transformación",
    retake: "Volver a Tomar Foto",
    generating: "Generando tu futuro yo...",
    aiGenerated: "Generado por IA",
    physique: "Esculpir el Físico",
    streak: "Días de Racha",
    weekProgress: "Progreso Semanal",
    distribution: "Distribución",
    recoveryPerformance: "Seguimiento de Recuperación y Rendimiento",
    visualizeTransformation: "Visualiza tu transformación",
    healthDesc: "Visualiza un tú más saludable y vibrante",
    physiqueDesc: "Modela tus objetivos corporales futuros",
    timeframe: "Plazo",
    generateTransformation: "Generar Transformación",
    analyzingPatterns: "Analizando patrones...",
    readyToAnalyze: "¿Listo para analizar?",
    aiAnalyzeDesc: "Nuestra IA identificará la comida y estimará las porções.",
    analyze: "Analizar",
    dailySteps: "Pasos Diarios",
    hydration: "Hidratación",
    workout: "Entrenamiento",
    calorieIntake: "Ingesta de Calorías",
    durationPlaceholder: "ej. 6 meses",
    mealPlaceholder: "ej. Batido Post-Entrenamiento",
    running: "Correr",
    cycling: "Ciclismo",
    swimming: "Natación",
    weightlifting: "Levantamiento de Pesas",
    crossfit: "CrossFit",
    calisthenics: "Calistenia",
    selectGoal: "Selecciona tu objetivo principal",
    habits: "Hábitos",
    energy: "Energía",
    longevity: "Longevidad",
    stress: "Gestión del Estrés",
    lean: "Estar Delgado",
    muscle: "Ganar Músculo",
    shape: "Estar en Forma",
    strength: "Ganar Fuerza",
    performance: "Rendimiento Máximo",
    recovery: "Recuperación Óptima",
    precision: "Nutrición de Precisión",
    endurance: "Resistencia",
    sedentary: "Sedentario",
    light: "Ligeramente Activo",
    moderate: "Moderadamente Activo",
    active: "Activo",
    veryActive: "Muy Activo",
    lose: "Perder Peso",
    maintain: "Mantener",
    gain: "Ganar Peso",
    activityLevel: "Nivel de Actividad",
    breakfast: "Desayuno",
    lunch: "Almuerzo",
    dinner: "Cena",
    snack: "Merienda",
    macros: "Macros",
    micros: "Micros",
    progress: "Progreso",
    foodLog: "Registro de Comida",
    name: "Nombre",
    goal: "Objetivo",
    criticalRecovery: "Recuperación Crítica",
    deloadRecommended: "Descarga Recomendada",
    optimalState: "Estado Óptimo",
    trackPerformance: "Seguir Rendimiento",
    tailorMetrics: "Métricas Personalizadas",
    benchmarks: "Puntos de Referencia",
    dailyMissions: "Misiones Diarias",
    unlockable: "Desbloqueable",
    locked: "Bloqueado",
    levelRequired: "Nivel {level} Requerido",
    recommendation: "Recomendación",
    muscleVolume: "Volumen Muscular",
    strengthProgress: "Progreso de Fuerza",
    customMetric: "Métrica Personalizada",
    addMetric: "Añadir Métrica",
    sportSubdivision: "Subdivisión Deportiva",
    performanceMetrics: "Métricas de Rendimiento",
    hydrationGoal: "Objetivo de Hidratación",
    stepsGoal: "Objetivo de Pasos",
    workoutGoal: "Objetivo de Entrenamiento",
    selectIngredients: "Seleccionar Ingredientes",
    aiIdentifyFood: "IA Identificar Comida",
    tellUsAboutYourself: "Cuéntanos sobre ti",
    units: "Unidades",
    metric: "Métrico (cm/kg)",
    imperial: "Imperial (ft/lb)",
    congratulations: "¡Felicidades! ¡Objetivo alcanzado!",
    caloriesConsumed: "Calorías Consumidas",
    caloriesLeft: "Calorías Restantes",
    welcome: "Bienvenido",
    letsGetIt: "¡Vamos a darle!",
    raw: "Crudo",
    cooked: "Cocinado",
    preview: "Vista Previa",
    save: "Guardar",
    barcode: "Código de Barras",
    voice: "Voz",
    weightUnits: "Unidades de Peso",
    volumeUnits: "Unidades de Volumen",
    householdUnits: "Unidades Caseras",
    portionUnits: "Unidades de Porción",
    foodSpecificUnits: "Unidades Específicas",
    quantity: "Cantidad",
    unit: "Unidad",
    greatJob: "¡Buen trabajo!",
  },
  fr: {
    dashboard: "Tableau de bord",
    futureSelf: "Futur Moi",
    settings: "Paramètres",
    calories: "Calories",
    protein: "Protéines",
    carbs: "Glucides",
    fat: "Lipides",
    blocks: "Blocs",
    addFood: "Ajouter (ex. +poulet200)",
    target: "Cible",
    remaining: "Restant",
    mode: "Mode",
    language: "Langue",
    theme: "Thème",
    generate: "Visualiser Futur Moi",
    loseWeight: "Perdre 10 lbs",
    gainMuscle: "Gagner 10 lbs Muscle",
    wellbeingMode: "Mode Bien-être",
    fitnessMode: "Mode Fitness",
    athleteMode: "Mode Athlète",
    welcomeBack: "Bon retour ! Nous sommes prêts à nous engager une fois de plus.",
    health: "Santé",
    bodyTransformation: "Transformation Corporelle",
    fatLoss: "Perte de Gras",
    muscleGain: "Gain de Muscle",
    duration: "Durée (ex. 3 mois)",
    sport: "Sport",
    metrics: "Métriques",
    goals: "Objectifs",
    foodLibrary: "Bibliothèque Alimentaire",
    createMeal: "Créer un Repas",
    scanMeal: "Scanner le Repas",
    tutorial: "Tutoriel",
    play: "Lire l'audio",
    missions: "Missions",
    wellbeingDesc: "Concentrez-vous sur l'équilibre, la santé et les habitudes constantes pour une vie longue et dynamique.",
    fitnessDesc: "Gagnez du muscle, perdez du gras et transformez votre corps grâce à une nutrition ciblée.",
    athleteDesc: "Performance de pointe, récupération et précision pour vos objectifs sportifs spécifiques.",
    selectLanguage: "Choisir la Langue",
    next: "Suivant",
    back: "Retour",
    finish: "Terminer",
    register: "S'inscrire",
    selectMode: "Sélectionner le Mode",
    gender: "Genre",
    male: "Homme",
    female: "Femme",
    age: "Âge",
    height: "Taille",
    weight: "Poids",
    targetWeight: "Poids Cible",
    currentWeight: "Poids Actuel",
    dailyCalorieTarget: "Objectif Calorique Quotidien",
    sports: "Sports",
    selectSport: "Sélectionnez votre Sport",
    change: "Modifier",
    saveMeal: "Enregistrer le Repas",
    mealName: "Nom du Repas",
    addItems: "Ajouter des Articles",
    searchFoods: "Rechercher des aliments...",
    yourMeals: "Vos Repas",
    allFoods: "Tous les Alimentos",
    analyzing: "Analyse des modèles...",
    getAdvice: "Obtenir des Conseils",
    insights: "Aperçus",
    recoveryProtocol: "Protocole de Récupération",
    steps: "Pas",
    water: "Eau",
    sleepQuality: "Qualité du Sommeil",
    recoveryLevel: "Niveau de Récupération",
    vibrant: "Vibrant et Énergisé",
    peak: "Performance de Pointe",
    estimatedArrival: "Arrivée Estimée",
    roadmap: "Feuille de Route de Transformation",
    retake: "Reprendre la Photo",
    generating: "Génération de votre futur moi...",
    aiGenerated: "Généré par IA",
    physique: "Sculpter le Physique",
    streak: "Jours de Série",
    weekProgress: "Progression de la Semaine",
    distribution: "Distribution",
    recoveryPerformance: "Suivi de la Récupération et de la Performance",
    visualizeTransformation: "Visualisez votre transformation",
    healthDesc: "Visualisez un vous plus sain et plus dynamique",
    physiqueDesc: "Modélisez vos futurs objectifs corporels",
    timeframe: "Délai",
    generateTransformation: "Générer la Transformation",
    analyzingPatterns: "Analyse des modèles...",
    readyToAnalyze: "Prêt à analyser ?",
    aiAnalyzeDesc: "Notre IA identifiera les aliments et estimera les portions.",
    analyze: "Analyser",
    dailySteps: "Pas Quotidiens",
    hydration: "Hydratation",
    workout: "Entraînement",
    calorieIntake: "Apport Calorique",
    durationPlaceholder: "ex. 6 mois",
    mealPlaceholder: "ex. Shake Post-Entraînement",
    running: "Course à pied",
    cycling: "Cyclisme",
    swimming: "Natation",
    weightlifting: "Haltérophilie",
    crossfit: "CrossFit",
    calisthenics: "Calisthénie",
    selectGoal: "Sélectionnez votre objectif principal",
    habits: "Habitudes",
    energy: "Énergie",
    longevity: "Longévité",
    stress: "Gestion du Stress",
    lean: "S'affiner",
    muscle: "Prendre du Muscle",
    shape: "Rester en Forme",
    strength: "Gagner en Force",
    performance: "Performance de Pointe",
    recovery: "Récupération Optimale",
    precision: "Nutrition de Précision",
    endurance: "Endurance",
    sedentary: "Sédentaire",
    light: "Légèrement Actif",
    moderate: "Modérément Actif",
    active: "Actif",
    veryActive: "Très Actif",
    lose: "Perdre du Poids",
    maintain: "Maintenir",
    gain: "Prendre du Poids",
    activityLevel: "Niveau d'Activité",
    breakfast: "Petit Déjeuner",
    lunch: "Déjeuner",
    dinner: "Dîner",
    snack: "Collation",
    macros: "Macros",
    micros: "Micros",
    progress: "Progrès",
    foodLog: "Journal Alimentaire",
    name: "Nom",
    goal: "Objectif",
    criticalRecovery: "Récupération Critique",
    deloadRecommended: "Décharge Recommandée",
    optimalState: "État Optimal",
    trackPerformance: "Suivre la Performance",
    tailorMetrics: "Mesures Personnalisées",
    selectIngredients: "Sélectionner les Ingrédients",
    aiIdentifyFood: "IA Identifier les Aliments",
    tellUsAboutYourself: "Parlez-nous de vous",
    units: "Unités",
    metric: "Métrique (cm/kg)",
    imperial: "Impérial (ft/lb)",
    congratulations: "Félicitations ! Objectif atteint !",
    caloriesConsumed: "Calories Consommées",
    caloriesLeft: "Calories Restantes",
    welcome: "Bienvenue",
    letsGetIt: "C'est parti !",
    raw: "Cru",
    cooked: "Cuit",
    preview: "Aperçu",
    save: "Enregistrer",
    barcode: "Code-barres",
    voice: "Voix",
    weightUnits: "Unités de Poids",
    volumeUnits: "Unités de Volume",
    householdUnits: "Unités Domestiques",
    portionUnits: "Unités de Portion",
    foodSpecificUnits: "Unités Spécifiques",
    quantity: "Quantité",
    unit: "Unité",
    greatJob: "Bon travail !",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    futureSelf: "भविष्य का स्व",
    settings: "सेटिंग्स",
    calories: "कैलोरी",
    protein: "प्रोटीन",
    carbs: "कार्ब्स",
    fat: "वसा",
    blocks: "ब्लॉक",
    addFood: "भोजन जोड़ें (जैसे +चिकन200)",
    target: "लक्ष्य",
    remaining: "शेष",
    mode: "मोड",
    language: "भाषा",
    theme: "थीम",
    generate: "भविष्य की कल्पना करें",
    loseWeight: "10 पाउंड कम करें",
    gainMuscle: "10 पाउंड मांसपेशी बढ़ाएं",
    wellbeingMode: "वेलबीइंग मोड",
    fitnessMode: "फिटनेस मोड",
    athleteMode: "एथलीट मोड",
    welcomeBack: "वापसी पर स्वागत है! हम एक बार फिर जुड़ने के लिए तैयार हैं।",
    health: "स्वास्थ्य",
    bodyTransformation: "शरीर परिवर्तन",
    fatLoss: "वसा हानि",
    muscleGain: "मांसपेशी लाभ",
    duration: "अवधि (जैसे 3 महीने)",
    sport: "खेल",
    metrics: "मेट्रिक्स",
    goals: "लक्ष्य",
    foodLibrary: "भोजन पुस्तकालय",
    createMeal: "भोजन बनाएं",
    scanMeal: "भोजन स्कैन करें",
    tutorial: "ट्यूटोरियल",
    play: "ऑडियो चलाएं",
    missions: "मिशन",
    wellbeingDesc: "लंबे, जीवंत जीवन के लिए संतुलन, स्वास्थ्य और निरंतर आदतों पर ध्यान दें।",
    fitnessDesc: "लक्षित पोषण के माध्यम से मांसपेशियां बनाएं, वसा कम करें और अपने शरीर को बदलें।",
    athleteDesc: "आपके विशिष्ट खेल लक्ष्यों के लिए शिखर प्रदर्शन, रिकवरी और सटीकता।",
    selectLanguage: "भाषा चुनें",
    next: "अगला",
    back: "पीछे",
    finish: "समाप्त",
    register: "पंजीकरण करें",
    selectMode: "मोड चुनें",
    gender: "लिंग",
    male: "पुरुष",
    female: "महिला",
    age: "आयु",
    height: "ऊंचाई",
    weight: "वजन",
    targetWeight: "लक्ष्य वजन",
    currentWeight: "वर्तमान वजन",
    dailyCalorieTarget: "दैनिक कैलोरी लक्ष्य",
    sports: "खेल",
    selectSport: "अपना खेल चुनें",
    change: "बदलें",
    saveMeal: "भोजन सहेजें",
    mealName: "भोजन का नाम",
    addItems: "आइटम जोड़ें",
    searchFoods: "भोजन खोजें...",
    yourMeals: "आपका भोजन",
    allFoods: "सभी भोजन",
    analyzing: "पैटर्न का विश्लेषण...",
    getAdvice: "सलाह लें",
    insights: "इनसाइट्स",
    recoveryProtocol: "रिकवरी प्रोटोकॉल",
    steps: "कदम",
    water: "पानी",
    sleepQuality: "नींद की गुणवत्ता",
    recoveryLevel: "रिकवरी स्तर",
    vibrant: "जीवंत और ऊर्जावान",
    peak: "शिखर प्रदर्शन",
    estimatedArrival: "अनुमानित आगमन",
    roadmap: "परिवर्तन रोडमैप",
    retake: "फोटो फिर से लें",
    generating: "आपका भविष्य स्व उत्पन्न हो रहा है...",
    aiGenerated: "AI द्वारा उत्पन्न",
    physique: "फिजिक स्कल्प्टिंग",
    streak: "दिनों का सिलसिला",
    weekProgress: "साप्ताहिक प्रगति",
    distribution: "वितरण",
    recoveryPerformance: "रिकवरी और प्रदर्शन ट्रैकिंग",
    visualizeTransformation: "अपने परिवर्तन की कल्पना करें",
    healthDesc: "एक स्वस्थ, अधिक जीवंत स्वयं की कल्पना करें",
    physiqueDesc: "अपने भविष्य के शरीर के लक्ष्यों को मॉडल करें",
    timeframe: "समय सीमा",
    generateTransformation: "परिवर्तन उत्पन्न करें",
    analyzingPatterns: "पैटर्न का विश्लेषण...",
    readyToAnalyze: "विश्लेषण के लिए तैयार हैं?",
    aiAnalyzeDesc: "हमारा AI भोजन की पहचान करेगा और भागों का अनुमान लगाएगा।",
    analyze: "विश्लेषण करें",
    dailySteps: "दैनिक कदम",
    hydration: "जलयोजन",
    workout: "कसरत",
    calorieIntake: "कैलोरी सेवन",
    durationPlaceholder: "जैसे 6 महीने",
    mealPlaceholder: "जैसे पोस्ट-वर्कआउट शेक",
    running: "दौड़ना",
    cycling: "साइकिल चलाना",
    swimming: "तैरना",
    weightlifting: "भारोत्तोलन",
    crossfit: "क्रॉसफ़िट",
    calisthenics: "कैलिस्थेनिक्स",
    selectGoal: "अपना प्राथमिक लक्ष्य चुनें",
    habits: "आदतें",
    energy: "ऊर्जा",
    longevity: "दीर्घायु",
    stress: "तनाव प्रबंधन",
    lean: "दुबला होना",
    muscle: "मांसपेशी बनाना",
    shape: "फिट रहना",
    strength: "शक्ति बनाना",
    performance: "शिखर प्रदर्शन",
    recovery: "इष्टतम रिकवरी",
    precision: "सटीक पोषण",
    endurance: "सहनशक्ति",
    sedentary: "गतिहीन",
    light: "थोड़ा सक्रिय",
    moderate: "मध्यम सक्रिय",
    active: "सक्रिय",
    veryActive: "बहुत सक्रिय",
    lose: "वजन कम करना",
    maintain: "बनाए रखना",
    gain: "वजन बढ़ाना",
    activityLevel: "गतिविधि स्तर",
    breakfast: "नाश्ता",
    lunch: "दोपहर का भोजन",
    dinner: "रात का खाना",
    snack: "नाश्ता",
    macros: "मैक्रोज़",
    micros: "माइक्रोज़",
    progress: "प्रगति",
    foodLog: "भोजन लॉग",
    name: "नाम",
    goal: "लक्ष्य",
    criticalRecovery: "महत्वपूर्ण रिकवरी",
    deloadRecommended: "डिलोड अनुशंसित",
    optimalState: "इष्टतम स्थिति",
    trackPerformance: "प्रदर्शन ट्रैक करें",
    tailorMetrics: "अनुकूलित मेट्रिक्स",
    selectIngredients: "सामग्री चुनें",
    aiIdentifyFood: "AI भोजन की पहचान करें",
    tellUsAboutYourself: "अपने बारे में बताएं",
    units: "इकाइयाँ",
    metric: "मीट्रिक (सेमी/किग्रा)",
    imperial: "इंपीरियल (फीट/पौंड)",
    congratulations: "बधाई हो! लक्ष्य पूरा हुआ!",
    caloriesConsumed: "कैलोरी की खपत",
    caloriesLeft: "कैलोरी बची",
    welcome: "स्वागत है",
    letsGetIt: "चलो शुरू करते हैं!",
    raw: "कच्चा",
    cooked: "पका हुआ",
    preview: "पूर्वावलोकन",
    save: "सहेजें",
    barcode: "बारकोड",
    voice: "आवाज",
    weightUnits: "वजन इकाइयाँ",
    volumeUnits: "आयतन इकाइयाँ",
    householdUnits: "घरेलू इकाइयाँ",
    portionUnits: "हिस्सा इकाइयाँ",
    foodSpecificUnits: "भोजन विशिष्ट इकाइयाँ",
    quantity: "मात्रा",
    unit: "इकाई",
    greatJob: "बहुत अच्छा काम किया",
  },
  pt: {
    dashboard: "Painel",
    futureSelf: "Futuro Eu",
    settings: "Configurações",
    calories: "Calorias",
    protein: "Proteína",
    carbs: "Carboidratos",
    fat: "Gordura",
    blocks: "Blocos",
    addFood: "Adicionar (ex. +frango200)",
    target: "Meta",
    remaining: "Restante",
    mode: "Modo",
    language: "Idioma",
    theme: "Tema",
    generate: "Visualizar Futuro Eu",
    loseWeight: "Perder 10 lbs",
    gainMuscle: "Ganhar 10 lbs Músculo",
    wellbeingMode: "Modo Bem-estar",
    fitnessMode: "Modo Fitness",
    athleteMode: "Modo Atleta",
    welcomeBack: "Bem-vindo de volta! Estamos prontos para interagir mais uma vez.",
    health: "Saúde",
    bodyTransformation: "Transformação Corporal",
    fatLoss: "Perda de Gordura",
    muscleGain: "Ganho de Músculo",
    duration: "Duração (ex. 3 meses)",
    sport: "Esporte",
    metrics: "Métricas",
    goals: "Objetivos",
    foodLibrary: "Biblioteca de Alimentos",
    createMeal: "Criar Refeição",
    scanMeal: "Escanear Refeição",
    tutorial: "Tutorial",
    play: "Reproduzir Áudio",
    missions: "Missões",
    wellbeingDesc: "Foco no equilíbrio, saúde e hábitos consistentes para uma vida longa e vibrante.",
    fitnessDesc: "Ganhe músculos, perca gordura e transforme seu corpo através de nutrição direcionada.",
    athleteDesc: "Desempenho máximo, recuperação e precisão para seus objetivos esportivos específicos.",
    selectLanguage: "Selecionar Idioma",
    next: "Próximo",
    back: "Voltar",
    finish: "Finalizar",
    register: "Registrar",
    selectMode: "Selecionar Modo",
    gender: "Gênero",
    male: "Masculino",
    female: "Femenino",
    age: "Idade",
    height: "Altura",
    weight: "Peso",
    targetWeight: "Peso Meta",
    currentWeight: "Peso Atual",
    dailyCalorieTarget: "Meta Calórica Diária",
    sports: "Esportes",
    selectSport: "Selecione seu Esporte",
    change: "Alterar",
    saveMeal: "Salvar Refeição",
    mealName: "Nome da Refeição",
    addItems: "Adicionar Itens",
    searchFoods: "Buscar alimentos...",
    yourMeals: "Suas Refeições",
    allFoods: "Todos os Alimentos",
    analyzing: "Analisando padrões...",
    getAdvice: "Obter Conselho",
    insights: "Perspectivas",
    recoveryProtocol: "Protocolo de Recuperação",
    steps: "Passos",
    water: "Água",
    sleepQuality: "Qualidade do Sono",
    recoveryLevel: "Nível de Recuperação",
    vibrant: "Vibrante e Energizado",
    peak: "Desempenho Máximo",
    estimatedArrival: "Chegada Estimada",
    roadmap: "Roteiro de Transformação",
    retake: "Tirar Foto Novamente",
    generating: "Gerando seu futuro eu...",
    aiGenerated: "Gerado por IA",
    physique: "Esculpir o Físico",
    streak: "Dias de Sequência",
    weekProgress: "Progresso Semanal",
    distribution: "Distribuição",
    recoveryPerformance: "Acompanhamento de Recuperação e Desempenho",
    visualizeTransformation: "Visualize sua transformação",
    healthDesc: "Visualize um você mais saudável e vibrante",
    physiqueDesc: "Modele seus objetivos corporais futuros",
    timeframe: "Prazo",
    generateTransformation: "Gerar Transformação",
    analyzingPatterns: "Analisando padrões...",
    readyToAnalyze: "Pronto para analisar?",
    aiAnalyzeDesc: "Nossa IA identificará a comida e estimará as porções.",
    analyze: "Analisar",
    dailySteps: "Passos Diários",
    hydration: "Hidratação",
    workout: "Treino",
    calorieIntake: "Ingestão de Calorias",
    durationPlaceholder: "ex. 6 meses",
    mealPlaceholder: "ex. Shake Pós-Treino",
    running: "Corrida",
    cycling: "Ciclismo",
    swimming: "Natação",
    weightlifting: "Levantamento de Peso",
    crossfit: "CrossFit",
    calisthenics: "Calistenia",
    selectGoal: "Selecione seu objetivo principal",
    habits: "Hábitos",
    energy: "Energia",
    longevity: "Longevidade",
    stress: "Gestão de Estresse",
    lean: "Ficar Magro",
    muscle: "Ganhar Músculo",
    shape: "Ficar em Forma",
    strength: "Ganhar Força",
    performance: "Desempenho Máximo",
    recovery: "Recuperação Ideal",
    precision: "Nutrição de Precisão",
    endurance: "Resistência",
    sedentary: "Sedentário",
    light: "Levemente Ativo",
    moderate: "Moderadamente Ativo",
    active: "Ativo",
    veryActive: "Muito Ativo",
    lose: "Perder Peso",
    maintain: "Manter",
    gain: "Ganhar Peso",
    activityLevel: "Nível de Atividade",
    breakfast: "Café da Manhã",
    lunch: "Almoço",
    dinner: "Jantar",
    snack: "Lanche",
    macros: "Macros",
    micros: "Micros",
    progress: "Progresso",
    foodLog: "Registro de Comida",
    name: "Nome",
    goal: "Objetivo",
    criticalRecovery: "Recuperação Crítica",
    deloadRecommended: "Deload Recomendado",
    optimalState: "Estado Ideal",
    trackPerformance: "Acompanhar Desempenho",
    tailorMetrics: "Métricas Personalizadas",
    selectIngredients: "Selecionar Ingredientes",
    aiIdentifyFood: "IA Identificar Comida",
    tellUsAboutYourself: "Conte-nos sobre você",
    units: "Unidades",
    metric: "Métrico (cm/kg)",
    imperial: "Imperial (ft/lb)",
    congratulations: "Parabéns! Objetivo alcançado!",
    caloriesConsumed: "Calorias Consumidas",
    caloriesLeft: "Calorias Restantes",
    welcome: "Bem-vindo",
    letsGetIt: "Vamos lá!",
    raw: "Cru",
    cooked: "Cozido",
    preview: "Pré-visualização",
    save: "Salvar",
    barcode: "Código de Barras",
    voice: "Voz",
    weightUnits: "Unidades de Peso",
    volumeUnits: "Unidades de Volume",
    householdUnits: "Unidades Domésticas",
    portionUnits: "Unidades de Porção",
    foodSpecificUnits: "Unidades Específicas",
    quantity: "Quantidade",
    unit: "Unidade",
    greatJob: "Bom trabalho!",
  }
};

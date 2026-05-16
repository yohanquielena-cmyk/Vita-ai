import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Minus, 
  Camera, 
  Settings as SettingsIcon, 
  LayoutDashboard, 
  Flame, 
  Beef, 
  Wheat, 
  Droplets,
  Send,
  Moon,
  Sun,
  Trash2,
  ChevronRight,
  Sparkles,
  Loader2,
  Volume2,
  Search,
  Scan,
  Utensils,
  Trophy,
  Activity,
  Timer,
  Heart,
  TrendingUp,
  Coffee,
  Apple,
  ChevronLeft,
  Mic,
  Barcode,
  Wind,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area
} from 'recharts';
import { 
  UserProfile, 
  FoodItem, 
  Macros, 
  Blocks, 
  TRANSLATIONS, 
  Language, 
  MacroMode,
  WellbeingSubMode,
  WellbeingGoal,
  FitnessGoal,
  BLOCK_CONVERSION,
  FOOD_MATRIX,
  Sport,
  SportMetric,
  ActivityLevel,
  Meal,
  Unit,
  UnitSystem
} from './types';
import { parseCommand, generateFutureSelf, getNutritionAdvice, generateSpeech, analyzeMealImage, voiceLog } from './lib/gemini';
import { cn } from './lib/utils';

const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={cn("relative flex items-center justify-center rounded-3xl overflow-hidden shadow-2xl border border-white/10", className)} style={{ background: '#0a0c14' }}>
    <div className="relative z-10 flex items-center justify-center w-full h-full p-1.5">
      <svg 
        viewBox="0 0 24 24" 
        className="w-full h-full"
      >
        {/* Flame Outline */}
        <path 
          d="M12 2C12 2 4 10 4 16C4 20.42 7.58 24 12 24C16.42 24 20 20.42 20 16C20 10 12 2 12 2ZM12 22C8.69 22 6 19.31 6 16C6 12 12 5 12 5C12 5 18 12 18 16C18 19.31 15.31 22 12 22Z" 
          fill="white" 
        />
        {/* Pear Shape */}
        <path 
          d="M12 19C10.34 19 9 17.66 9 16C9 14.34 10.34 13 12 13C13.66 13 15 14.34 15 16C15 17.66 13.66 19 12 19ZM12 14.5C12.28 14.5 12.5 14.28 12.5 14V13.5C12.5 13.22 12.28 13 12 13C11.72 13 11.5 13.22 11.5 13.5V14C11.5 14.28 11.72 14.5 12 14.5Z" 
          fill="white" 
        />
        {/* "Ai" Text */}
        <text 
          x="12" 
          y="17" 
          fontSize="3" 
          fontWeight="900" 
          textAnchor="middle" 
          fill="#0a0c14" 
          style={{ fontFamily: 'sans-serif' }}
        >
          Ai
        </text>
      </svg>
    </div>
  </div>
);

const getWaterTarget = (profile: UserProfile) => {
  let base = 2500; // ml
  if (profile.mode === 'ATHLETE') base = 3500;
  if (profile.mode === 'FITNESS') base = 3000;
  
  const activityMultipliers: Record<ActivityLevel, number> = {
    SEDENTARY: 1,
    LIGHT: 1.1,
    MODERATE: 1.2,
    ACTIVE: 1.3,
    VERY_ACTIVE: 1.5
  };
  
  return Math.round(base * activityMultipliers[profile.activityLevel]);
};

const SPORT_EMOJIS: Record<Sport, string> = {
  RUNNING: '🏃‍♂️',
  CYCLING: '🚴‍♂️',
  SWIMMING: '🏊‍♂️',
  WEIGHTLIFTING: '🏋️‍♂️',
  CROSSFIT: '🔥',
  TENNIS: '🎾',
  BASKETBALL: '🏀',
  SOCCER: '⚽',
  CALISTHENICS: '🧗‍♂️',
  OTHER: '🎯'
};

const SPORT_COLORS: Record<Sport, string> = {
  RUNNING: 'text-orange-500 bg-orange-500/10',
  CYCLING: 'text-blue-500 bg-blue-500/10',
  SWIMMING: 'text-cyan-500 bg-cyan-500/10',
  WEIGHTLIFTING: 'text-red-500 bg-red-500/10',
  CROSSFIT: 'text-purple-500 bg-purple-500/10',
  TENNIS: 'text-yellow-500 bg-yellow-500/10',
  BASKETBALL: 'text-orange-600 bg-orange-600/10',
  SOCCER: 'text-emerald-500 bg-emerald-500/10',
  CALISTHENICS: 'text-blue-600 bg-blue-600/10',
  OTHER: 'text-zinc-500 bg-zinc-500/10'
};

const LOGO_MAIN = "https://cdn-icons-png.flaticon.com/512/426/426833.png";
const LOGO_GRID = "https://cdn-icons-png.flaticon.com/512/426/426833.png";

const FOOD_LIBRARY: { name: string; calories: number; protein: number; carbs: number; fat: number; img: string; category: string }[] = [
  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80', category: 'Protein' },
  { name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fat: 0.9, img: 'https://images.unsplash.com/photo-1512058560366-cd2427ff56f3?auto=format&fit=crop&w=200&q=80', category: 'Carbs' },
  { name: 'Avocado', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=200&q=80', category: 'Fat' },
  { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=200&q=80', category: 'Protein' },
  { name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80', category: 'Carbs' },
  { name: 'Eggs', calories: 155, protein: 13, carbs: 1.1, fat: 11, img: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=200&q=80', category: 'Protein' },
  { name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, img: 'https://images.unsplash.com/photo-1452967712862-0cca1839ff27?auto=format&fit=crop&w=200&q=80', category: 'Veggie' },
  { name: 'Oatmeal', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, img: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=200&q=80', category: 'Carbs' },
  { name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=200&q=80', category: 'Protein' },
  { name: 'Almonds', calories: 579, protein: 21, carbs: 22, fat: 50, img: 'https://images.unsplash.com/photo-1508029050422-bdde0ce96423?auto=format&fit=crop&w=200&q=80', category: 'Fat' },
  { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, img: 'https://images.unsplash.com/photo-1571771894821-ad9958a35c47?auto=format&fit=crop&w=200&q=80', category: 'Fruit' },
  { name: 'Peanut Butter', calories: 588, protein: 25, carbs: 20, fat: 50, img: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=200&q=80', category: 'Fat' },
];

const SPORT_GOALS: Record<Sport, { name: string; unit: string; img: string; icon: React.ReactNode }[]> = {
  RUNNING: [
    { name: '5k Time', unit: 'min', img: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: '10k Time', unit: 'min', img: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: 'Marathon Time', unit: 'hr', img: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=400&q=80', icon: <Trophy size={16} /> },
    { name: 'Weekly Mileage', unit: 'km', img: 'https://images.unsplash.com/photo-1530143311094-34d807799e8f?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ],
  CYCLING: [
    { name: '20k Time', unit: 'min', img: 'https://images.unsplash.com/photo-1484156818044-c040038b0719?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: '50k Time', unit: 'min', img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: 'FTP', unit: 'watts', img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&q=80', icon: <Flame size={16} /> },
    { name: 'Weekly Distance', unit: 'km', img: 'https://images.unsplash.com/photo-1484156818044-c040038b0719?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ],
  SWIMMING: [
    { name: '100m Time', unit: 'sec', img: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: '1000m Time', unit: 'min', img: 'https://images.unsplash.com/photo-1530549387631-afb16881127e?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: 'Weekly Laps', unit: 'laps', img: 'https://images.unsplash.com/photo-1530549387631-afb16881127e?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ],
  WEIGHTLIFTING: [
    { name: 'Bench Press', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
    { name: 'Squat', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
    { name: 'Deadlift', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
    { name: 'Overhead Press', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
  ],
  CROSSFIT: [
    { name: 'Fran Time', unit: 'min', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: 'Murph Time', unit: 'min', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
    { name: 'Clean & Jerk', unit: 'kg', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: 'Snatch', unit: 'kg', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80', icon: <Sparkles size={16} /> },
  ],
  CALISTHENICS: [
    { name: 'Pull-ups', unit: 'reps', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: 'Push-ups', unit: 'reps', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: 'Muscle-ups', unit: 'reps', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', icon: <Trophy size={16} /> },
    { name: 'Handstand Hold', unit: 'sec', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
  ],
  TENNIS: [
    { name: 'First Serve %', unit: '%', img: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: 'Aces', unit: 'count', img: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=400&q=80', icon: <Sparkles size={16} /> },
    { name: 'Match Wins', unit: 'count', img: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=400&q=80', icon: <Trophy size={16} /> },
  ],
  BASKETBALL: [
    { name: 'Free Throw %', unit: '%', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: '3PT %', unit: '%', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
    { name: 'Points per Game', unit: 'pts', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ],
  SOCCER: [
    { name: 'Goals', unit: 'count', img: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80', icon: <Trophy size={16} /> },
    { name: 'Assists', unit: 'count', img: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80', icon: <Sparkles size={16} /> },
    { name: 'Distance Covered', unit: 'km', img: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ],
  OTHER: [
    { name: 'Custom Metric', unit: 'unit', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
  ]
};

const MICRO_TARGETS = {
  iron: 18,
  vitaminC: 90,
  calcium: 1000,
  vitaminD: 600,
  vitaminB12: 2.4,
  magnesium: 400,
  zinc: 11,
  potassium: 4700,
  sodium: 2300,
};

const convertToGrams = (amount: number, unit: Unit): number => {
  const conversions: Record<string, number> = {
    'G': 1, 'KG': 1000, 'MG': 0.001, 'OZ': 28.35, 'LB': 453.59,
    'ML': 1, 'L': 1000, 'FL_OZ': 29.57, 'CUP': 240, 'TBSP': 15, 'TSP': 5,
    'HALF_CUP': 120, 'QUARTER_CUP': 60, 'PINCH': 0.5, 'DASH': 1,
    'SERVING': 100, 'PIECE': 50, 'SLICE': 30, 'UNIT': 100, 'PORTION': 150, 'BOWL': 300, 'PLATE': 400, 'HANDFUL': 30,
    'EGG': 50, 'BANANA': 120, 'APPLE': 180, 'BREAD_SLICE': 30, 'CHICKEN_BREAST': 150, 'CAN': 330, 'BOTTLE': 500, 'PACK': 100
  };
  return amount * (conversions[unit] || 1);
};

export default function App() {
  const [step, setStep] = useState<'landing' | 'onboarding_lang' | 'onboarding_info' | 'onboarding_sports' | 'onboarding_benchmarks' | 'onboarding_sub' | 'tutorial' | 'app' | 'loading'>('landing');
  const [history, setHistory] = useState<string[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: 25,
    height: 175,
    weight: 70,
    gender: 'MALE',
    goal: 'MAINTAIN',
    unitSystem: 'METRIC',
    targetWeight: 70,
    currentWeight: 70,
    dailyCalorieTarget: 2200,
    mode: 'FITNESS',
    language: 'en',
    theme: 'dark',
    lastActive: Date.now(),
    streak: 0,
    achievements: [],
    xp: 0,
    level: 1,
    weightHistory: [],
    foodLog: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    },
    activityLevel: 'MODERATE',
    missions: [
      { id: 'dailySteps', label: 'Daily Steps', target: 10000, current: 0, unit: 'steps', completed: false, icon: '👣' },
      { id: 'hydration', label: 'Hydration', target: 2500, current: 0, unit: 'ml', completed: false, icon: '🥛' },
      { id: 'workout', label: 'Workout', target: 1, current: 0, unit: 'session', completed: false, icon: '🏋️' },
      { id: 'calorieIntake', label: 'Calorie Intake', target: 2200, current: 0, unit: 'kcal', completed: false, icon: '🔥' },
    ]
  });

  const [meals, setMeals] = useState<Meal[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'metrics' | 'future' | 'settings' | 'progress' | 'foodlog'>('dashboard');
  const [muscleCategory, setMuscleCategory] = useState<'upper' | 'lower'>('upper');
  const [mealSearch, setMealSearch] = useState('');
  const [command, setCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [advice, setAdvice] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isFABDraggable, setIsFABDraggable] = useState(false);
  const [fabPosition, setFabPosition] = useState({ x: 0, y: 0 });
  const [futureImage, setFutureImage] = useState<string | null>(null);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [showFoodLibrary, setShowFoodLibrary] = useState(false);
  const [showMealCreator, setShowMealCreator] = useState(false);
  const [newMealName, setNewMealName] = useState('');
  const [selectedMealItems, setSelectedMealItems] = useState<FoodItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [onboardingSubStep, setOnboardingSubStep] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [activeMealSection, setActiveMealSection] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack' | null>(null);
  const [showGoalOptions, setShowGoalOptions] = useState(false);
  const [loadingFrame, setLoadingFrame] = useState(0);
  const [xpPopups, setXpPopups] = useState<{ id: string; amount: number }[]>([]);
  const [previewFood, setPreviewFood] = useState<FoodItem | null>(null);
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [showBenchmarks, setShowBenchmarks] = useState(false);
  const [showFABMenu, setShowFABMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showMicros, setShowMicros] = useState(false);
  const [showFabMenu, setShowFabMenu] = useState(false);
  
  // Future Self States
  const [futureGoal, setFutureGoal] = useState<'HEALTH' | 'FAT_LOSS' | 'MUSCLE_GAIN' | null>(null);
  const [futureDuration, setFutureDuration] = useState('3 months');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const t = TRANSLATIONS[profile.language];

  const addXP = (amount: number, healthScore: number = 5) => {
    const scaledAmount = Math.round(amount * (healthScore / 5));
    const id = Math.random().toString(36).substr(2, 9);
    setXpPopups(prev => [...prev, { id, amount: scaledAmount }]);
    setProfile(p => ({ ...p, xp: p.xp + scaledAmount }));
    playText(t.greatJob);
    setTimeout(() => {
      setXpPopups(prev => prev.filter(p => p.id !== id));
    }, 2000);
  };

  useEffect(() => {
    // Check for welcome back and streak
    const lastActive = localStorage.getItem('lastActive');
    if (lastActive) {
      const last = parseInt(lastActive);
      const diff = Date.now() - last;
      if (diff > 24 * 60 * 60 * 1000) { // More than 24 hours
        setShowWelcomeBack(true);
        setTimeout(() => setShowWelcomeBack(false), 5000);
        
        // Update streak
        if (diff < 48 * 60 * 60 * 1000) { // Within 48 hours
          setProfile(p => ({ ...p, streak: p.streak + 1 }));
        } else {
          setProfile(p => ({ ...p, streak: 1 }));
        }
      }
    } else {
      // First time login
      setProfile(p => ({ ...p, streak: 1 }));
    }
    localStorage.setItem('lastActive', Date.now().toString());
  }, []);

  const modeStyles = {
    WELLBEING: {
      bg: 'bg-stone-50 dark:bg-zinc-950',
      card: 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-stone-200 dark:border-zinc-800 rounded-[2.5rem]',
      accent: 'text-emerald-600 dark:text-emerald-400',
      button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      progress: 'bg-emerald-500',
      font: 'font-sans'
    },
    FITNESS: {
      bg: 'bg-gray-50 dark:bg-zinc-950',
      card: 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-3xl',
      accent: 'text-blue-600 dark:text-blue-400',
      button: 'bg-blue-600 hover:bg-blue-700 text-white',
      progress: 'bg-blue-500',
      font: 'font-sans'
    },
    ATHLETE: {
      bg: 'bg-zinc-100 dark:bg-black',
      card: 'bg-white dark:bg-zinc-900/50 border-zinc-300 dark:border-zinc-800 rounded-xl',
      accent: 'text-orange-600 dark:text-orange-500',
      button: 'bg-orange-600 hover:bg-orange-700 text-white',
      progress: 'bg-orange-500',
      font: 'font-mono'
    }
  }[profile.mode];

  const handleSocialLogin = () => {
    setStep('onboarding_lang');
  };

  const handleLanguageSelect = (lang: Language) => {
    setProfile(p => ({ ...p, language: lang }));
    setStep('onboarding_info');
  };

  const calculateCalories = (p: UserProfile) => {
    const bmr = p.gender === 'MALE' 
      ? (10 * p.weight) + (6.25 * p.height) - (5 * p.age) + 5
      : (10 * p.weight) + (6.25 * p.height) - (5 * p.age) - 161;
    
    const activityMultipliers = {
      SEDENTARY: 1.2,
      LIGHT: 1.375,
      MODERATE: 1.55,
      ACTIVE: 1.725,
      VERY_ACTIVE: 1.9
    };

    const goalAdjustments = {
      LOSE: -500,
      MAINTAIN: 0,
      GAIN: 500
    };

    const tdee = bmr * activityMultipliers[p.activityLevel];
    return Math.round(tdee + goalAdjustments[p.goal]);
  };

  const [onboardingWeight, setOnboardingWeight] = useState('70');
  const [onboardingHeightFt, setOnboardingHeightFt] = useState('5');
  const [onboardingHeightIn, setOnboardingHeightIn] = useState('9');

  const handleOnboardingInfo = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert to metric for calculations
    const weightKg = parseFloat(onboardingWeight) * 0.453592;
    const heightCm = (parseInt(onboardingHeightFt) * 30.48) + (parseInt(onboardingHeightIn) * 2.54);
    
    const updatedProfile = {
      ...profile,
      weight: weightKg,
      currentWeight: weightKg,
      targetWeight: weightKg,
      height: heightCm,
      unitSystem: 'IMPERIAL' as UnitSystem,
      weightHistory: [{ date: new Date().toLocaleDateString(), weight: weightKg }]
    };
    
    const calories = calculateCalories(updatedProfile);
    setProfile({ ...updatedProfile, dailyCalorieTarget: calories });
    setStep('tutorial');
  };

  const handleTutorialComplete = (mode: MacroMode) => {
    setProfile(prev => ({ ...prev, mode }));
    setStep('onboarding_sports');
  };

  const calculateWaterTarget = (mode: MacroMode, activity: string) => {
    let base = 2500;
    if (mode === 'ATHLETE') base = 4000;
    if (mode === 'FITNESS') base = 3000;
    if (activity === 'VERY_ACTIVE') base += 1000;
    if (activity === 'MODERATE') base += 500;
    return base;
  };

  const handleSubGoalSelect = (subGoal: string) => {
    const waterTarget = getWaterTarget(profile);
    setProfile(p => ({ 
      ...p, 
      subGoal,
      missions: p.missions.map(m => m.id === 'hydration' ? { ...m, target: waterTarget } : m)
    }));
    setStep('loading');
  };

  const playText = async (text: string) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      const audioUrl = await generateSpeech(text);
      if (audioUrl) {
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.play();
          audioRef.current.onended = () => setIsSpeaking(false);
        } else {
          const audio = new Audio(audioUrl);
          audioRef.current = audio;
          audio.play();
          audio.onended = () => setIsSpeaking(false);
        }
      }
    } catch (error) {
      console.error("Speech failed:", error);
      setIsSpeaking(false);
    }
  };

  const playTutorialAudio = async (text: string) => {
    await playText(text);
  };

  const navigate = (newStep: typeof step) => {
    setHistory(prev => [...prev, step]);
    setStep(newStep);
  };

  const handleBack = () => {
    if (history.length > 0) {
      const prevStep = history[history.length - 1];
      setHistory(prev => prev.slice(0, -1));
      setStep(prevStep as any);
    }
  };

  const allLogs = [...profile.foodLog.breakfast, ...profile.foodLog.lunch, ...profile.foodLog.dinner, ...profile.foodLog.snack];

  useEffect(() => {
    const allMissionsCompleted = profile.missions.length > 0 && profile.missions.every(m => m.completed);
    const today = new Date().toISOString().split('T')[0];
    
    if (allMissionsCompleted && profile.lastLogDate !== today) {
      setProfile(p => ({ 
        ...p, 
        streak: p.streak + 1,
        lastLogDate: today 
      }));
      addXP(500);
    }
  }, [profile.missions]);

  const totals = allLogs.reduce((acc, item) => ({
    calories: acc.calories + item.macros.calories,
    protein: acc.protein + item.macros.protein,
    carbs: acc.carbs + item.macros.carbs,
    fat: acc.fat + item.macros.fat,
    p: acc.p + item.blocks.p,
    c: acc.c + item.blocks.c,
    f: acc.f + item.blocks.f,
    micros: {
      iron: (acc.micros.iron || 0) + (item.micros?.iron || 0),
      vitaminC: (acc.micros.vitaminC || 0) + (item.micros?.vitaminC || 0),
      calcium: (acc.micros.calcium || 0) + (item.micros?.calcium || 0),
      vitaminD: (acc.micros.vitaminD || 0) + (item.micros?.vitaminD || 0),
      vitaminB12: (acc.micros.vitaminB12 || 0) + (item.micros?.vitaminB12 || 0),
      magnesium: (acc.micros.magnesium || 0) + (item.micros?.magnesium || 0),
      zinc: (acc.micros.zinc || 0) + (item.micros?.zinc || 0),
      potassium: (acc.micros.potassium || 0) + (item.micros?.potassium || 0),
      sodium: (acc.micros.sodium || 0) + (item.micros?.sodium || 0),
    }
  }), { 
    calories: 0, protein: 0, carbs: 0, fat: 0, p: 0, c: 0, f: 0,
    micros: {
      iron: 0, vitaminC: 0, calcium: 0, vitaminD: allLogs.length === 0 ? 400 : 0, vitaminB12: 0, magnesium: 0, zinc: 0, potassium: 0, sodium: 0
    }
  });

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const result = await parseCommand(command);
      if (result.action === 'ADD') {
        const newItem: FoodItem = {
          id: Math.random().toString(36).substr(2, 9),
          name: result.foodName,
          amount: result.amount,
          macros: result.macros,
          micros: result.micros,
          blocks: result.blocks,
          healthScore: result.healthScore,
          timestamp: Date.now(),
          state: 'COOKED',
          unit: 'G'
        };
        setPreviewFood(newItem);
      } else if (result.action === 'REMOVE') {
        // Simple remove from all
        setProfile(p => ({
          ...p,
          foodLog: {
            breakfast: p.foodLog.breakfast.filter(i => !i.name.toLowerCase().includes(result.foodName.toLowerCase())),
            lunch: p.foodLog.lunch.filter(i => !i.name.toLowerCase().includes(result.foodName.toLowerCase())),
            dinner: p.foodLog.dinner.filter(i => !i.name.toLowerCase().includes(result.foodName.toLowerCase())),
            snack: p.foodLog.snack.filter(i => !i.name.toLowerCase().includes(result.foodName.toLowerCase())),
          }
        }));
      }
      setCommand('');
    } catch (error) {
      console.error('Command failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          setIsProcessing(true);
          try {
            const command = await voiceLog(base64);
            setCommand(command);
            // Auto-submit if it looks like a command
            if (command.startsWith('+') || command.startsWith('-')) {
              // We'll let the user review it in the input first
            }
          } catch (err) {
            console.error('Voice log failed:', err);
          } finally {
            setIsProcessing(false);
          }
        };
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error('Mic access denied:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      mediaRecorder.stream.getTracks().forEach(t => t.stop());
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access denied:', err);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const data = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(data);
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const handleVisualize = async (goal: 'HEALTH' | 'FAT_LOSS' | 'MUSCLE_GAIN') => {
    if (!capturedImage) return;
    setIsVisualizing(true);
    try {
      const base64 = capturedImage.split(',')[1];
      const result = await generateFutureSelf(base64, goal, futureDuration);
      setFutureImage(result);
      setProfile(p => ({ ...p, xp: p.xp + 500 }));
    } catch (error) {
      console.error('Visualization failed:', error);
    } finally {
      setIsVisualizing(false);
    }
  };

  const handleScanMeal = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    try {
      const base64 = capturedImage.split(',')[1];
      const items = await analyzeMealImage(base64);
      
      const hour = new Date().getHours();
      let mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' = 'snack';
      if (hour >= 5 && hour < 11) mealType = 'breakfast';
      else if (hour >= 11 && hour < 16) mealType = 'lunch';
      else if (hour >= 16 && hour < 22) mealType = 'dinner';

      const newItems: FoodItem[] = [];
      for (const item of items) {
        const result = await parseCommand(`+${item.name}${item.weight}`);
        newItems.push({
          id: Math.random().toString(36).substr(2, 9),
          name: result.foodName,
          amount: result.amount,
          macros: result.macros,
          blocks: result.blocks,
          timestamp: Date.now()
        });
      }

      setProfile(p => ({
        ...p,
        xp: p.xp + (newItems.length * 100),
        foodLog: {
          ...p.foodLog,
          [mealType]: [...p.foodLog[mealType], ...newItems]
        }
      }));
      
      setActiveTab('dashboard');
      setCapturedImage(null);
    } catch (error) {
      console.error('Scan failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const macroData = [
    { name: t.protein, value: totals.protein, color: '#3b82f6' },
    { name: t.carbs, value: totals.carbs, color: '#10b981' },
    { name: t.fat, value: totals.fat, color: '#f59e0b' },
  ];

  if (step === 'onboarding_sports') {
    const sports: Sport[] = ['RUNNING', 'CYCLING', 'SWIMMING', 'WEIGHTLIFTING', 'CROSSFIT', 'TENNIS', 'BASKETBALL', 'SOCCER', 'CALISTHENICS', 'OTHER'];
    const selectedSports = profile.selectedSports || [];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full space-y-8 text-center relative"
        >
          <button 
            onClick={() => setStep('tutorial')}
            className="absolute -top-12 left-0 p-2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t.back}</span>
          </button>
          <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Select Your Sports</h2>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Choose up to 2 sports for personalized metrics</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {sports.map(sport => {
              const isSelected = selectedSports.includes(sport);
              return (
                <button 
                  key={sport}
                  onClick={() => {
                    if (isSelected) {
                      setProfile(p => ({ ...p, selectedSports: (p.selectedSports || []).filter(s => s !== sport) }));
                    } else if (selectedSports.length < 2) {
                      setProfile(p => ({ ...p, selectedSports: [...(p.selectedSports || []), sport] }));
                    }
                  }}
                  className={cn(
                    "p-6 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-3 group relative overflow-hidden",
                    isSelected 
                      ? "bg-zinc-900 dark:bg-white border-zinc-900 dark:border-white text-white dark:text-zinc-900 shadow-2xl scale-105" 
                      : "bg-zinc-50 dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 hover:border-blue-500"
                  )}
                >
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110", isSelected ? "bg-white/20" : SPORT_COLORS[sport])}>
                    {SPORT_EMOJIS[sport]}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">{sport}</span>
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <Plus size={12} className="text-white" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50">
            <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
              💡 You can always change your sports later in settings.
            </p>
          </div>

          <button 
            disabled={selectedSports.length === 0}
            onClick={() => setStep('onboarding_benchmarks')}
            className="w-full py-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[2.5rem] font-black text-xl shadow-2xl disabled:opacity-50 transition-all active:scale-95 uppercase italic tracking-tighter"
          >
            {t.next}
          </button>
        </motion.div>
      </div>
    );
  }

  if (step === 'onboarding_benchmarks') {
    const benchmarks = [
      { id: 'benchPress', label: 'Bench Press', icon: <Beef className="text-red-500" /> },
      { id: 'squat', label: 'Squat', icon: <Activity className="text-emerald-500" /> },
      { id: 'deadlift', label: 'Deadlift', icon: <TrendingUp className="text-blue-500" /> },
      { id: 'pushups', label: 'Pushups', icon: <Flame className="text-orange-500" /> },
      { id: 'pullups', label: 'Pullups', icon: <Wind className="text-cyan-500" /> }
    ];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full space-y-8 text-center relative"
        >
          <button 
            onClick={() => setStep('onboarding_sports')}
            className="absolute -top-12 left-0 p-2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t.back}</span>
          </button>
          <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Choose Benchmarks</h2>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Select what you want to improve</p>
          </div>

          <div className="grid grid-cols-1 gap-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            {benchmarks.map(b => {
              const goal = profile.benchmarkGoals?.[b.id];
              const isSelected = !!goal;
              return (
                <div key={b.id} className={cn(
                  "p-6 rounded-[2.5rem] border-2 transition-all flex flex-col gap-4",
                  isSelected ? "bg-blue-50 dark:bg-blue-900/20 border-blue-500" : "bg-zinc-50 dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800"
                )}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 flex items-center justify-center shadow-sm">
                        {b.icon}
                      </div>
                      <span className="text-lg font-black uppercase tracking-tighter italic">{b.label}</span>
                    </div>
                    <button 
                      onClick={() => {
                        if (isSelected) {
                          const newGoals = { ...profile.benchmarkGoals };
                          delete newGoals[b.id];
                          setProfile(p => ({ ...p, benchmarkGoals: newGoals }));
                        } else {
                          setProfile(p => ({ 
                            ...p, 
                            benchmarkGoals: { 
                              ...p.benchmarkGoals, 
                              [b.id]: { targetPercent: 5, timeframe: '1 month' } 
                            } 
                          }));
                        }
                      }}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                        isSelected ? "bg-blue-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                      )}
                    >
                      {isSelected ? <Minus size={20} /> : <Plus size={20} />}
                    </button>
                  </div>

                  {isSelected && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-4 pt-4 border-t border-blue-200 dark:border-blue-800/50"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Improvement Goal</span>
                        <div className="flex items-center gap-2">
                          <input 
                            type="number"
                            value={goal.targetPercent}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setProfile(p => ({
                                ...p,
                                benchmarkGoals: {
                                  ...p.benchmarkGoals,
                                  [b.id]: { ...goal, targetPercent: val }
                                }
                              }));
                            }}
                            className="w-12 bg-transparent text-right font-black text-blue-600 outline-none"
                          />
                          <span className="text-[10px] font-black text-blue-500">%</span>
                        </div>
                      </div>
                      <p className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest text-center">
                        Recommendation: 5% is the most effective tactic available
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Timeframe</span>
                        <select 
                          value={goal.timeframe}
                          onChange={(e) => {
                            setProfile(p => ({
                              ...p,
                              benchmarkGoals: {
                                ...p.benchmarkGoals,
                                [b.id]: { ...goal, timeframe: e.target.value }
                              }
                            }));
                          }}
                          className="bg-transparent font-black text-blue-600 outline-none text-xs"
                        >
                          <option value="2 weeks">2 Weeks</option>
                          <option value="1 month">1 Month</option>
                          <option value="2 months">2 Months</option>
                          <option value="3 months">3 Months</option>
                        </select>
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          <button 
            onClick={() => setStep('onboarding_sub')}
            className="w-full py-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[2.5rem] font-black text-xl shadow-2xl transition-all active:scale-95 uppercase italic tracking-tighter"
          >
            {t.next}
          </button>
        </motion.div>
      </div>
    );
  }
  if (step === 'onboarding_sub') {
    const subGoals = {
      WELLBEING: [
        { id: 'HABITS', label: t.habits || 'Habits', icon: <Activity />, img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80' },
        { id: 'ENERGY', label: t.energy || 'Energy', icon: <Flame />, img: 'https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&w=800&q=80' },
        { id: 'LONGEVITY', label: t.longevity || 'Longevity', icon: <Timer />, img: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=800&q=80' },
        { id: 'STRESS', label: t.stress || 'Stress', icon: <Moon />, img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80' },
      ],
      FITNESS: [
        { id: 'LEAN', label: t.lean || 'Lean', icon: <Flame />, img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80' },
        { id: 'MUSCLE', label: t.muscle || 'Muscle', icon: <Beef />, img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80' },
        { id: 'SHAPE', label: t.shape || 'Shape', icon: <Activity />, img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80' },
        { id: 'STRENGTH', label: t.strength || 'Strength', icon: <Trophy />, img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80' },
      ],
      ATHLETE: [
        { id: 'PERFORMANCE', label: t.performance || 'Performance', icon: <Trophy />, img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80' },
        { id: 'RECOVERY', label: t.recovery || 'Recovery', icon: <Activity />, img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80' },
        { id: 'PRECISION', label: t.precision || 'Precision', icon: <Sparkles />, img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80' },
        { id: 'ENDURANCE', label: t.endurance || 'Endurance', icon: <Timer />, img: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=80' },
      ],
    }[profile.mode];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full space-y-8 text-center relative"
        >
          <button 
            onClick={() => setStep('onboarding_benchmarks')}
            className="absolute -top-12 left-0 p-2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t.back}</span>
          </button>
          <h2 className="text-4xl font-black tracking-tighter">{t.selectGoal || "Select your primary goal"}</h2>
          <div className="grid grid-cols-2 gap-4">
            {subGoals.map(g => (
              <button 
                key={g.id}
                onClick={() => handleSubGoalSelect(g.id)}
                className="relative h-48 rounded-[2.5rem] overflow-hidden group shadow-2xl border-4 border-transparent hover:border-white transition-all"
              >
                <img src={g.img} className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col items-center justify-center text-white p-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-2">
                    {g.icon}
                  </div>
                  <span className="text-xl font-black">{g.label}</span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 'loading') {
    return <LoadingScreen onComplete={() => setStep('app')} />;
  }

  if (step === 'landing') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-sm w-full space-y-12 text-center"
        >
          <div className="space-y-4">
            <Logo className="w-24 h-24 mx-auto mb-8" />
            <h1 className="text-5xl font-bold tracking-tighter">VitaBlock</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-lg">Precision nutrition for your best self.</p>
          </div>

          <div className="space-y-4">
            <SocialButton icon="google" label="Continue with Google" onClick={handleSocialLogin} />
            <SocialButton icon="apple" label="Continue with Apple" onClick={handleSocialLogin} />
            <SocialButton icon="facebook" label="Continue with Facebook" onClick={handleSocialLogin} />
          </div>

          <p className="text-xs text-zinc-400">By continuing, you agree to our Terms and Privacy Policy.</p>
        </motion.div>
      </div>
    );
  }

  if (step === 'onboarding_lang') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-sm w-full space-y-8 text-center relative"
        >
          <button 
            onClick={() => setStep('landing')}
            className="absolute -top-12 left-0 p-2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t.back}</span>
          </button>
          <Logo className="w-20 h-20 mx-auto mb-8" />
          <h2 className="text-3xl font-bold tracking-tight">{t.selectLanguage}</h2>
          <div className="grid grid-cols-1 gap-3">
            {(['en', 'es', 'fr', 'hi', 'pt'] as Language[]).map(lang => (
              <button 
                key={lang}
                onClick={() => handleLanguageSelect(lang)}
                className="w-full py-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-bold text-lg shadow-sm hover:border-blue-500 transition-all active:scale-95"
              >
                {lang === 'en' ? 'English' : lang === 'es' ? 'Español' : lang === 'fr' ? 'Français' : lang === 'hi' ? 'हिन्दी' : 'Português'}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 'onboarding_info') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <motion.form 
          onSubmit={handleOnboardingInfo}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-sm w-full space-y-8 relative"
        >
          <button 
            type="button"
            onClick={() => setStep('onboarding_lang')}
            className="absolute -top-12 left-0 p-2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t.back}</span>
          </button>
          <Logo className="w-16 h-16 mb-4" />
          <h2 className="text-3xl font-bold tracking-tight">{t.tellUsAboutYourself}</h2>
          
          <div className="space-y-4">
            <Input label={t.name} value={profile.name} onChange={v => setProfile(p => ({ ...p, name: v }))} placeholder={t.name} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label={t.age} type="number" value={profile.age.toString()} onChange={v => setProfile(p => ({ ...p, age: parseInt(v) }))} />
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">{t.gender}</label>
                <div className="flex gap-2">
                  <button 
                    type="button"
                    onClick={() => setProfile(p => ({ ...p, gender: 'MALE' }))}
                    className={cn("flex-1 py-3 rounded-xl border font-bold transition-all", profile.gender === 'MALE' ? "bg-blue-500 border-blue-500 text-white" : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800")}
                  >{t.male}</button>
                  <button 
                    type="button"
                    onClick={() => setProfile(p => ({ ...p, gender: 'FEMALE' }))}
                    className={cn("flex-1 py-3 rounded-xl border font-bold transition-all", profile.gender === 'FEMALE' ? "bg-pink-500 border-pink-500 text-white" : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800")}
                  >{t.female}</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-2 gap-2">
                <Input label={`${t.height} (ft)`} type="number" value={onboardingHeightFt} onChange={setOnboardingHeightFt} />
                <Input label="(in)" type="number" value={onboardingHeightIn} onChange={setOnboardingHeightIn} />
              </div>
              <Input label={`${t.weight} (lb)`} type="number" value={onboardingWeight} onChange={setOnboardingWeight} />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">{t.activityLevel}</label>
              <select 
                value={profile.activityLevel}
                onChange={(e) => setProfile(p => ({ ...p, activityLevel: e.target.value as any }))}
                className="w-full py-3 px-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-bold outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SEDENTARY">{t.sedentary}</option>
                <option value="LIGHT">{t.light}</option>
                <option value="MODERATE">{t.moderate}</option>
                <option value="ACTIVE">{t.active}</option>
                <option value="VERY_ACTIVE">{t.veryActive}</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">{t.goal}</label>
              <div className="flex gap-2">
                {(['LOSE', 'MAINTAIN', 'GAIN'] as const).map(g => (
                  <button 
                    key={g}
                    type="button"
                    onClick={() => setProfile(p => ({ ...p, goal: g }))}
                    className={cn(
                      "flex-1 py-3 rounded-xl border font-bold transition-all text-xs", 
                      profile.goal === g 
                        ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white" 
                        : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    )}
                  >
                    {t[g.toLowerCase() as keyof typeof t] || g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="submit" className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-all">
            {t.next}
          </button>
        </motion.form>
      </div>
    );
  }

  if (step === 'tutorial') {
    const tutorialData = [
      { 
        mode: 'WELLBEING' as MacroMode, 
        title: t.wellbeingMode, 
        desc: t.wellbeingDesc, 
        img: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=1200" 
      },
      { 
        mode: 'FITNESS' as MacroMode, 
        title: t.fitnessMode, 
        desc: t.fitnessDesc, 
        img: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&q=80&w=1200" 
      },
      { 
        mode: 'ATHLETE' as MacroMode, 
        title: t.athleteMode, 
        desc: t.athleteDesc, 
        img: "https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&q=80&w=1200" 
      }
    ];

    const current = tutorialData[tutorialStep];

    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors overflow-hidden">
        <div className="flex-1 relative flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div 
              key={tutorialStep}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50 && tutorialStep < tutorialData.length - 1) {
                  setTutorialStep(s => s + 1);
                } else if (info.offset.x > 50 && tutorialStep > 0) {
                  setTutorialStep(s => s - 1);
                }
              }}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            >
              <img src={current.img} className="w-full h-full object-cover" alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 w-full max-w-lg px-8 mt-auto mb-32 space-y-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h2 className="text-6xl font-black text-white tracking-tighter drop-shadow-2xl italic uppercase">{current.title}</h2>
              <p className="text-xl text-white/80 leading-relaxed font-medium drop-shadow-lg">
                {current.desc}
              </p>
            </motion.div>

            <div className="flex flex-col items-center gap-4">
              <motion.button 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                onClick={() => playTutorialAudio(current.desc)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white font-bold hover:bg-white/20 transition-all text-sm"
              >
                <Volume2 size={18} className={isSpeaking ? "animate-pulse text-blue-400" : ""} />
                {t.play}
              </motion.button>

              <motion.button 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                onClick={() => {
                  setProfile(p => ({ ...p, mode: current.mode }));
                  setStep('app');
                }}
                className="w-full max-w-[200px] py-3 bg-blue-600 text-white rounded-xl font-black text-sm shadow-lg hover:bg-blue-700 active:scale-95 transition-all uppercase tracking-widest mx-auto"
              >
                {t.letsGetIt}
              </motion.button>
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-8 flex justify-between items-center max-w-lg mx-auto w-full z-20">
          <button 
            onClick={() => tutorialStep > 0 && setTutorialStep(s => s - 1)}
            className={cn(
              "p-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full transition-all active:scale-95",
              tutorialStep === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
          >
            <ChevronLeft size={24} />
          </button>

          <div className="flex gap-2">
            {tutorialData.map((_, i) => (
              <div key={i} className={cn("h-1.5 rounded-full transition-all duration-500", i === tutorialStep ? "w-8 bg-white" : "w-1.5 bg-white/30")} />
            ))}
          </div>

          <button 
            onClick={() => {
              if (tutorialStep < tutorialData.length - 1) {
                setTutorialStep(s => s + 1);
              } else {
                handleTutorialComplete(current.mode);
              }
            }}
            className="p-4 bg-blue-600 text-white rounded-full shadow-2xl active:scale-95 transition-all"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    );
  }

  const tabs: ('dashboard' | 'foodlog' | 'metrics' | 'future' | 'progress' | 'settings')[] = ['dashboard', 'foodlog', 'metrics', 'future', 'progress', 'settings'];
  const currentTabIndex = tabs.indexOf(activeTab);

  return (
    <div className={cn("min-h-screen transition-colors duration-300 pb-24", modeStyles.bg, modeStyles.font)}>
      <AnimatePresence>
        {xpPopups.map(popup => (
          <XPPopup key={popup.id} amount={popup.amount} t={t} />
        ))}
      </AnimatePresence>
      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-800 z-50 px-4 py-3">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {activeTab !== 'dashboard' && (
              <button 
                onClick={() => setActiveTab('dashboard')}
                className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <Logo className="w-8 h-8" />
              <span className="font-black tracking-tighter uppercase italic text-lg">Vita-Ai</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
              activeTab === 'settings' ? "bg-blue-500 text-white" : "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
            )}
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 pt-24 pb-32">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex items-center gap-3">
                <Logo className="w-10 h-10" />
                <div>
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">{t.dashboard}</h1>
                  <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-1">{t.welcome}, {profile.name}</p>
                </div>
              </header>

              {/* Gamification Header */}
              <section className={cn("p-6 border relative overflow-hidden", modeStyles.card)}>
                <div className="flex items-center gap-6">
                  <div className="relative group cursor-pointer" onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (re) => {
                          setProfile(p => ({ ...p, profilePicture: re.target?.result as string }));
                        };
                        reader.readAsDataURL(file);
                      }
                    };
                    input.click();
                  }}>
                    <div className="w-20 h-20 rounded-[2rem] bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-4 border-white dark:border-zinc-800 shadow-xl">
                      {profile.profilePicture ? (
                        <img src={profile.profilePicture} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <Logo className="w-full h-full p-2" />
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Camera size={20} className="text-white" />
                      </div>
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">
                      LVL {profile.level}
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-end">
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic">Vita-Ai</h3>
                      <span className="text-xs font-bold text-zinc-500">{profile.xp} / {profile.level * 1000} XP</span>
                    </div>
                    <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-700">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(profile.xp / (profile.level * 1000)) * 100}%` }}
                        className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Macro Overview */}
              <section className={cn("p-8 border space-y-8", modeStyles.card)}>
                <div className="flex flex-col items-center text-center space-y-2">
                  <span className="text-xs font-black text-zinc-500 uppercase tracking-[0.3em]">{t.caloriesConsumed}</span>
                  <div className="relative w-64 h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={macroData}
                          innerRadius={80}
                          outerRadius={100}
                          paddingAngle={8}
                          dataKey="value"
                          stroke="none"
                          cornerRadius={10}
                        >
                          {macroData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-6xl font-black tracking-tighter leading-none">{Math.round(totals.calories)}</span>
                      <span className="text-sm font-bold text-zinc-400 uppercase tracking-widest mt-1">/ {profile.dailyCalorieTarget} kcal</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {[
                    { label: 'Protein', value: totals.protein, target: profile.dailyCalorieTarget * 0.3 / 4, color: '#3b82f6', icon: <Beef size={14} /> },
                    { label: 'Carbs', value: totals.carbs, target: profile.dailyCalorieTarget * 0.4 / 4, color: '#10b981', icon: <Wheat size={14} /> },
                    { label: 'Fat', value: totals.fat, target: profile.dailyCalorieTarget * 0.3 / 9, color: '#f59e0b', icon: <Droplets size={14} /> },
                  ].map(macro => (
                    <div key={macro.label} className="flex flex-col items-center space-y-3">
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90">
                          <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="6" className="text-zinc-100 dark:text-zinc-800" />
                          <motion.circle 
                            cx="40" cy="40" r="34" fill="none" stroke={macro.color} strokeWidth="6" strokeLinecap="round"
                            strokeDasharray={213.6}
                            initial={{ strokeDashoffset: 213.6 }}
                            animate={{ strokeDashoffset: 213.6 - (213.6 * Math.min(macro.value / macro.target, 1)) }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-zinc-400">
                          {macro.icon}
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{macro.label}</p>
                        <p className="text-sm font-black tracking-tight">{Math.round(macro.value)}g</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

                {/* Main Dashboard Graph (Expandable Progress) */}
                <div 
                  onClick={() => setActiveTab('progress')}
                  className="h-40 w-full bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-4 left-4 z-10">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp size={12} />
                      Weight Progress
                    </p>
                  </div>
                  <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-blue-500 text-white text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-widest">
                      Expand
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={(profile.weightHistory.length > 0 ? profile.weightHistory : [{ date: 'Start', weight: profile.currentWeight }]).map(entry => ({
                      ...entry,
                      weight: profile.unitSystem === 'IMPERIAL' ? Math.round(entry.weight * 2.20462) : Math.round(entry.weight)
                    }))}>
                      <defs>
                        <linearGradient id="dashboardWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#dashboardWeight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-4 gap-4 w-full">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.protein}</span>
                    <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((totals.protein / (profile.dailyCalorieTarget * 0.3 / 4)) * 100, 100)}%` }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.carbs}</span>
                    <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((totals.carbs / (profile.dailyCalorieTarget * 0.4 / 4)) * 100, 100)}%` }}
                        className="h-full bg-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.fat}</span>
                    <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((totals.fat / (profile.dailyCalorieTarget * 0.3 / 9)) * 100, 100)}%` }}
                        className="h-full bg-amber-500"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <button 
                      onClick={() => setShowMicros(true)}
                      className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
                    >
                      <Droplets size={16} />
                    </button>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.micros}</span>
                  </div>
                </div>
              <section className={cn("p-6 border space-y-4", modeStyles.card)}>
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                    <Flame className="text-orange-500" />
                    {profile.streak} {t.streak}
                  </h3>
                  <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    Workout Consistency
                  </div>
                </div>
                <div className="flex flex-col gap-6">
                  {/* Previous Week */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Previous Week</span>
                    {(() => {
                      const currentStart = profile.streak - 6;
                      const previousStart = currentStart - 7;
                      return (
                        <div className="flex justify-between gap-2">
                          {Array.from({ length: 7 }).map((_, i) => {
                            const day = previousStart + i;
                            if (day < 1) return <div key={`prev-${i}`} className="flex-1" />;
                            return (
                              <div key={`prev-${day}`} className="flex-1 flex flex-col items-center gap-2">
                                <div className={cn(
                                  "w-full aspect-square rounded-2xl flex items-center justify-center transition-all",
                                  profile.streak >= day ? "bg-orange-500/20 text-orange-600 border border-orange-500/30" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                                )}>
                                  {profile.streak >= day ? <Trophy size={14} /> : <span className="text-[10px] font-bold">{day}</span>}
                                </div>
                                <span className="text-[9px] font-black text-zinc-500">{['MON','TUE','WED','THU','FRI','SAT','SUN'][(day - 1) % 7]}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Current Week */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">Current Week</span>
                    {(() => {
                      const currentStart = profile.streak - 6;
                      return (
                        <div className="flex justify-between gap-2">
                          {Array.from({ length: 7 }).map((_, i) => {
                            const day = currentStart + i;
                            const isToday = day === profile.streak;
                            if (day < 1) return <div key={`curr-${i}`} className="flex-1" />;
                            return (
                              <div key={`curr-${day}`} className="flex-1 flex flex-col items-center gap-2">
                                <motion.div 
                                  whileHover={{ scale: 1.05 }}
                                  className={cn(
                                    "w-full aspect-square rounded-2xl flex items-center justify-center transition-all shadow-sm",
                                    profile.streak >= day ? "bg-orange-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400",
                                    isToday && "ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-zinc-950 scale-110 z-10"
                                  )}
                                >
                                  {profile.streak >= day ? <Trophy size={16} /> : <span className="text-[10px] font-bold">{day}</span>}
                                </motion.div>
                                <span className={cn("text-[9px] font-black", isToday ? "text-orange-500" : "text-zinc-500")}>
                                  {['MON','TUE','WED','THU','FRI','SAT','SUN'][(day - 1) % 7]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </section>

              {/* Charts */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={cn("p-6 border h-64", modeStyles.card)}>
                  <p className="text-sm font-bold text-zinc-500 mb-4 uppercase tracking-widest">Metrics Overview</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Cals', val: Math.min((totals.calories / profile.dailyCalorieTarget) * 100, 100), color: '#3b82f6' },
                      { name: 'Steps', val: Math.min(((profile.steps || 0) / 10000) * 100, 100), color: '#10b981' },
                      { name: 'Water', val: Math.min(((profile.waterIntake || 0) / getWaterTarget(profile)) * 100, 100), color: '#06b6d4' },
                      { name: 'Sleep', val: ((profile.sleepQuality || 0) / 5) * 100, color: '#6366f1' },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="val" radius={[6, 6, 0, 0]} barSize={30}>
                        {
                          [0, 1, 2, 3].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#06b6d4', '#6366f1'][index]} />
                          ))
                        }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className={cn("p-6 border h-64", modeStyles.card)}>
                  <p className="text-sm font-bold text-zinc-500 mb-4 uppercase tracking-widest">{t.missions}</p>
                  <div className="flex flex-col justify-center h-full gap-4 pb-8">
                    <div className="flex justify-between items-end">
                      <span className="text-2xl font-black">{profile.missions.filter(m => m.completed).length} / {profile.missions.length}</span>
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Completed</span>
                    </div>
                    <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-1">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(profile.missions.filter(m => m.completed).length / profile.missions.length) * 100}%` }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full shadow-lg shadow-emerald-500/20"
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
                      <span>Daily Grind</span>
                      <span>{Math.round((profile.missions.filter(m => m.completed).length / profile.missions.length) * 100)}%</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Benchmarks & Daily Missions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className={cn("p-8 border space-y-8", modeStyles.card)}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic">Benchmarks</h3>
                      <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Track your strength progress</p>
                    </div>
                    <button className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                      <Plus size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { id: 'benchPress', label: 'Bench Press', icon: <Beef className="text-red-500" /> },
                      { id: 'squat', label: 'Squat', icon: <Activity className="text-emerald-500" /> },
                      { id: 'deadlift', label: 'Deadlift', icon: <TrendingUp className="text-blue-500" /> },
                      { id: 'pushups', label: 'Pushups', icon: <Flame className="text-orange-500" /> },
                      { id: 'pullups', label: 'Pullups', icon: <Wind className="text-cyan-500" /> }
                    ].map(bench => (
                      <div key={bench.id} className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 group hover:border-blue-500/30 transition-all">
                        <div className="flex items-center gap-4 w-full sm:w-auto">
                          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 flex items-center justify-center shadow-sm shrink-0">
                            {bench.icon}
                          </div>
                          <div className="flex-1">
                            <span className="text-xs font-black uppercase tracking-widest text-zinc-500 block mb-1">{bench.label}</span>
                            <div className="flex items-baseline gap-1">
                              <input 
                                type="number"
                                value={profile.benchmarks?.[bench.id] || 0}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 0;
                                  setProfile(p => ({
                                    ...p,
                                    benchmarks: { ...p.benchmarks, [bench.id]: val }
                                  }));
                                }}
                                className="bg-transparent text-2xl font-black tracking-tighter w-20 outline-none"
                              />
                              <span className="text-sm font-bold text-zinc-400">{bench.id.includes('ups') ? 'reps' : 'kg'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest whitespace-nowrap">
                              +{profile.benchmarkGoals?.[bench.id]?.targetPercent || 5}% in {profile.benchmarkGoals?.[bench.id]?.timeframe || '1 month'}
                            </span>
                            <button 
                              onClick={() => {
                                const percent = prompt('Enter target improvement %:', '5');
                                const time = prompt('Enter timeframe (e.g. 1 month):', '1 month');
                                if (percent && time) {
                                  setProfile(p => ({
                                    ...p,
                                    benchmarkGoals: {
                                      ...p.benchmarkGoals,
                                      [bench.id]: { targetPercent: parseInt(percent), timeframe: time }
                                    }
                                  }));
                                }
                              }}
                              className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-blue-500 transition-colors"
                            >
                              <SettingsIcon size={10} />
                            </button>
                          </div>
                          <div className="w-full sm:w-24 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 w-[65%]" />
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Custom Benchmarks */}
                    {Object.entries(profile.benchmarks || {}).filter(([id]) => ![ 'benchPress', 'squat', 'deadlift', 'pushups', 'pullups' ].includes(id)).map(([id, val]) => (
                      <div key={id} className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 flex items-center justify-between group hover:border-blue-500/30 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 flex items-center justify-center shadow-sm">
                            <Activity className="text-zinc-500" />
                          </div>
                          <div>
                            <span className="text-xs font-black uppercase tracking-widest text-zinc-500">{id}</span>
                            <div className="flex items-baseline gap-1">
                              <input 
                                type="number"
                                value={val as number}
                                onChange={(e) => {
                                  const newVal = parseInt(e.target.value) || 0;
                                  setProfile(p => ({
                                    ...p,
                                    benchmarks: { ...p.benchmarks, [id]: newVal }
                                  }));
                                }}
                                className="bg-transparent text-2xl font-black tracking-tighter w-20 outline-none"
                              />
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setProfile(p => {
                              const newBenches = { ...p.benchmarks };
                              delete newBenches[id];
                              return { ...p, benchmarks: newBenches };
                            });
                          }}
                          className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}

                    <button 
                      onClick={() => {
                        const name = prompt('Enter metric name (e.g. Plank Time):');
                        if (name) {
                          setProfile(p => ({
                            ...p,
                            benchmarks: { ...p.benchmarks, [name]: 0 }
                          }));
                        }
                      }}
                      className="w-full py-6 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] text-zinc-400 font-black uppercase text-[10px] tracking-widest hover:border-blue-500 hover:text-blue-500 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={16} />
                      Add Custom Metric
                    </button>
                  </div>
                </section>

                <section className={cn("p-8 border space-y-8", modeStyles.card)}>
                  <div>
                    <h3 className="text-2xl font-black tracking-tighter uppercase italic">{t.missions}</h3>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Complete tasks to level up</p>
                  </div>

                  <div className="space-y-4">
                    {profile.missions.map(mission => (
                      <div key={mission.id} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm transition-all", mission.completed ? "bg-emerald-500 text-white" : "bg-zinc-50 dark:bg-zinc-800")}>
                            {mission.completed ? '✓' : mission.icon}
                          </div>
                          <div>
                            <h4 className={cn("font-black tracking-tight uppercase italic", mission.completed ? "text-zinc-400 line-through" : "text-zinc-900 dark:text-white")}>
                              {mission.label}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="w-32 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(mission.current / mission.target) * 100}%` }}
                                  className={cn("h-full", mission.completed ? "bg-emerald-500" : "bg-blue-600")}
                                />
                              </div>
                              <span className="text-[10px] font-bold text-zinc-500">{mission.current}/{mission.target} {mission.unit}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Monthly Roadmap */}
              <section className={cn("p-8 border space-y-8", modeStyles.card)}>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic">Monthly Roadmap</h3>
                  <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Steps to achieve your benchmarks</p>
                </div>

                <div className="space-y-6">
                  {[
                    { month: 'Month 1', task: 'Foundation & Form', status: 'completed', steps: ['Master squat technique', 'Consistent 8k steps', 'Hydration baseline'] },
                    { month: 'Month 2', task: 'Hypertrophy Phase', status: 'current', steps: ['Increase volume by 10%', '10k steps daily', 'Protein surplus'] },
                    { month: 'Month 3', task: 'Strength Peak', status: 'upcoming', steps: ['Max effort benchmarks', 'Optimized recovery', 'Peak performance'] }
                  ].map((m, i) => (
                    <div key={i} className="relative pl-10 before:absolute before:left-4 before:top-8 before:bottom-0 before:w-0.5 before:bg-zinc-100 dark:before:bg-zinc-800 last:before:hidden">
                      <div className={cn(
                        "absolute left-0 top-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black z-10",
                        m.status === 'completed' ? "bg-emerald-500 text-white" : m.status === 'current' ? "bg-blue-600 text-white ring-4 ring-blue-500/20" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                      )}>
                        {m.status === 'completed' ? '✓' : i + 1}
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className={cn("font-black tracking-tight uppercase italic", m.status === 'upcoming' && "text-zinc-400")}>{m.month}: {m.task}</h4>
                          <span className={cn("text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-widest", m.status === 'current' ? "bg-blue-100 text-blue-600" : "bg-zinc-100 text-zinc-400")}>
                            {m.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {m.steps.map((step, si) => (
                            <div key={si} className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                              <div className={cn("w-1.5 h-1.5 rounded-full", m.status === 'completed' ? "bg-emerald-500" : m.status === 'current' ? "bg-blue-500" : "bg-zinc-300")} />
                              {step}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Performance Subdivisions (Athlete Mode) */}
              {profile.mode === 'ATHLETE' && (
                <section className={cn("p-8 border space-y-8", modeStyles.card)}>
                  <div>
                    <h3 className="text-2xl font-black tracking-tighter uppercase italic">Performance Subdivisions</h3>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Specific metrics for {profile.sport}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Endurance', value: 85, icon: <Activity className="text-blue-500" /> },
                      { label: 'Power', value: 72, icon: <Flame className="text-red-500" /> },
                      { label: 'Agility', value: 64, icon: <Wind className="text-cyan-500" /> },
                      { label: 'Recovery', value: 91, icon: <Sparkles className="text-purple-500" /> }
                    ].map(sub => (
                      <div key={sub.label} className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 space-y-4">
                        <div className="flex justify-between items-center">
                          <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 flex items-center justify-center shadow-sm">
                            {sub.icon}
                          </div>
                          <span className="text-xl font-black italic">{sub.value}%</span>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{sub.label}</p>
                          <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-2">
                            <div className="h-full bg-zinc-900 dark:bg-white" style={{ width: `${sub.value}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {/* Intelligent Insights */}
              {allLogs.length > 0 && (
                <section className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800/50">
                  <h4 className="font-bold text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-2">
                    <Sparkles size={18} />
                    Insights
                  </h4>
                  <div className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                    {advice ? advice.split('\n').slice(0, 3).map((line, i) => <p key={i}>• {line}</p>) : <p>Analyzing patterns...</p>}
                  </div>
                  {!advice && (
                    <button 
                      onClick={async () => {
                        const res = await getNutritionAdvice(allLogs, profile.dailyCalorieTarget, profile.sleepQuality || 3, profile.recoveryLevel || 3);
                        setAdvice(res);
                      }}
                      className="mt-4 text-xs font-bold text-blue-600 underline"
                    >
                      Get Advice
                    </button>
                  )}
                </section>
              )}
            </motion.div>
          )}

          {activeTab === 'metrics' && (
            <motion.div
              key="metrics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 pb-32"
            >
              <header className="flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic">{t.metrics}</h1>
                  <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">{t.recoveryPerformance}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Current Streak</p>
                  <div className="flex items-center gap-2 justify-end">
                    <Flame size={20} className="text-orange-500" />
                    <span className="text-2xl font-black">{profile.streak} Days</span>
                  </div>
                </div>
              </header>

              {/* Unlockable Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { id: 'hydration', label: t.hydration, icon: <Droplets />, level: 1, current: profile.waterIntake || 0, target: getWaterTarget(profile), unit: 'ml' },
                  { id: 'steps', label: t.steps, icon: <Activity />, level: 2, current: profile.steps || 0, target: 10000, unit: 'steps' },
                  { id: 'workout', label: t.workout, icon: <Flame />, level: 3, current: profile.workoutHistory?.length || 0, target: 5, unit: 'sessions' }
                ].map(feature => {
                  const isLocked = profile.level < feature.level;
                  return (
                    <div 
                      key={feature.id}
                      className={cn(
                        "p-6 rounded-[2.5rem] border transition-all relative overflow-hidden group",
                        isLocked ? "bg-zinc-100 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 grayscale" : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 shadow-sm"
                      )}
                    >
                      {isLocked && (
                        <div className="absolute inset-0 z-10 bg-black/5 flex flex-col items-center justify-center backdrop-blur-[2px]">
                          <div className="bg-zinc-900 text-white p-2 rounded-xl mb-2">
                            <Sparkles size={16} />
                          </div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-zinc-900 dark:text-white">
                            Level {feature.level} Required
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-start mb-4">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", isLocked ? "text-zinc-400" : "text-blue-600 bg-blue-50 dark:bg-blue-900/20")}>
                          {feature.icon}
                        </div>
                        {!isLocked && (
                          <div className="flex gap-1">
                            <button 
                              onClick={() => {
                                if (feature.id === 'hydration') setProfile(p => ({ ...p, waterIntake: (p.waterIntake || 0) + 250 }));
                                if (feature.id === 'steps') setProfile(p => ({ ...p, steps: (p.steps || 0) + 1000 }));
                              }}
                              className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{feature.label}</p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black tracking-tighter">{feature.current}</span>
                          <span className="text-[10px] font-bold text-zinc-400">/ {feature.target} {feature.unit}</span>
                        </div>
                      </div>
                      <div className="mt-4 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((feature.current / feature.target) * 100, 100)}%` }}
                          className={cn("h-full", isLocked ? "bg-zinc-300" : "bg-blue-600")}
                        />
                      </div>
                      {!isLocked && (
                        <p className="mt-3 text-[8px] font-bold text-blue-500 uppercase tracking-widest animate-pulse">
                          Recommendation: {feature.id === 'hydration' ? 'Drink 250ml every 2 hours' : 'Take a 10min walk now'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Sport Switcher */}
              <section className={cn("p-6 border flex items-center justify-between", modeStyles.card)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                    <Activity size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Active Sports</p>
                    <p className="text-sm font-black uppercase italic tracking-tighter">
                      {(profile.selectedSports || []).join(' & ')}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setStep('onboarding_sports')}
                  className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                >
                  Change Sports
                </button>
              </section>

              {/* Volume per Muscle */}
              <section className={cn("p-6 border space-y-6", modeStyles.card)}>
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-black uppercase tracking-widest">Volume per Muscle</h3>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setMuscleCategory('upper')}
                      className={cn("text-[10px] font-black uppercase tracking-widest transition-all", muscleCategory === 'upper' ? "text-blue-500 underline" : "text-zinc-400")}
                    >
                      Upper Body
                    </button>
                    <button 
                      onClick={() => setMuscleCategory('lower')}
                      className={cn("text-[10px] font-black uppercase tracking-widest transition-all", muscleCategory === 'lower' ? "text-blue-500 underline" : "text-zinc-400")}
                    >
                      Lower Body
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(muscleCategory === 'upper' 
                    ? ['chest', 'back', 'shoulders', 'biceps', 'triceps'] 
                    : ['quads', 'hamstrings', 'glutes', 'calves']
                  ).map(muscle => {
                    const current = profile.bodyMetrics?.[muscle as keyof typeof profile.bodyMetrics] || 0;
                    const target = profile.targetBodyMetrics?.[muscle as keyof typeof profile.targetBodyMetrics] || 0;
                    const progress = target > 0 ? (current / target) * 100 : 0;
                    
                    return (
                      <div 
                        key={muscle} 
                        onClick={() => setSelectedMuscle(muscle)}
                        className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 space-y-3 cursor-pointer hover:border-blue-500/50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase tracking-widest">{muscle}</span>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-black text-blue-500">{current}</span>
                              <span className="text-[10px] font-bold text-zinc-400">/</span>
                              <span className="text-[10px] font-black text-emerald-500">{target}</span>
                            </div>
                            <span className="text-[10px] font-bold text-zinc-400">cm</span>
                          </div>
                        </div>
                        <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(progress, 100)}%` }}
                            className="h-full bg-blue-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="h-48 w-full mt-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { day: 'M', chest: 40, back: 30 },
                      { day: 'T', chest: 30, back: 45 },
                      { day: 'W', chest: 55, back: 20 },
                      { day: 'T', chest: 20, back: 60 },
                      { day: 'F', chest: 45, back: 40 },
                      { day: 'S', chest: 60, back: 30 },
                      { day: 'S', chest: 30, back: 20 },
                    ]}>
                      <Area type="monotone" dataKey="chest" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
                      <Area type="monotone" dataKey="back" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Sport Specific Metrics */}
              <section className="space-y-4">
                <h3 className="text-2xl font-black tracking-tighter uppercase italic">Performance Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  {(() => {
                    let goals = (profile.selectedSports || ['RUNNING']).flatMap(sport => (SPORT_GOALS[sport] || []).slice(0, 3));
                    if (profile.mode === 'WELLBEING') {
                      goals = [
                        { name: 'Core Strength', unit: 'min', img: 'https://images.unsplash.com/photo-1518611012118-2969c6360207?auto=format&fit=crop&w=400&q=80', icon: <Activity size={16} /> },
                        { name: 'Flexibility', unit: '%', img: 'https://images.unsplash.com/photo-1552196564-972b49932d4e?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
                        { name: 'Balance', unit: 'sec', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80', icon: <Timer size={16} /> },
                        { name: 'Breath Control', unit: 'min', img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=400&q=80', icon: <Wind size={16} /> },
                      ];
                    } else if (profile.mode === 'FITNESS') {
                      goals = [
                        { name: 'Bench Press', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
                        { name: 'Squat', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
                        { name: 'Deadlift', unit: 'kg', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', icon: <Beef size={16} /> },
                        { name: 'Body Fat %', unit: '%', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80', icon: <TrendingUp size={16} /> },
                      ];
                    }
                    return goals.map((metric, idx) => (
                      <div key={idx} className={cn("p-5 border space-y-4 group overflow-hidden relative", modeStyles.card)}>
                        <img src={metric.img} className="absolute inset-0 w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-opacity" alt="" />
                        <div className="relative z-10 space-y-2">
                          <div className="flex justify-between items-start">
                            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{metric.name}</p>
                            <div className="w-8 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                              {metric.icon}
                            </div>
                          </div>
                          <div className="flex items-end gap-2">
                            <input 
                              type="number"
                              defaultValue={0}
                              className="text-2xl font-black bg-transparent outline-none w-20"
                            />
                            <span className="text-xs font-bold text-zinc-500 mb-1">{metric.unit}</span>
                          </div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </section>

              {/* Sleep & Recovery */}
              <section className="space-y-6">
                <div className={cn("p-6 border space-y-4 relative overflow-hidden", modeStyles.card)}>
                  <img src="https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80" className="absolute inset-0 w-full h-full object-cover opacity-5" alt="" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 font-bold mb-4">
                      <Moon size={20} className="text-indigo-500" />
                      {t.sleepQuality}
                    </div>
                    <div className="flex justify-between gap-2">
                      {[1, 2, 3, 4, 5].map(val => (
                        <button 
                          key={val}
                          onClick={() => setProfile(p => ({ ...p, sleepQuality: val }))}
                          className={cn(
                            "flex-1 py-3 rounded-xl font-bold transition-all relative overflow-hidden",
                            profile.sleepQuality === val ? "bg-indigo-500 text-white" : "bg-zinc-50/80 dark:bg-zinc-800/80 backdrop-blur-sm"
                          )}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={cn("p-6 border space-y-4 relative overflow-hidden", modeStyles.card)}>
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80" className="absolute inset-0 w-full h-full object-cover opacity-5" alt="" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 font-bold mb-4">
                      <Activity size={20} className="text-emerald-500" />
                      {t.recoveryLevel}
                    </div>
                    <div className="flex justify-between gap-2">
                      {[1, 2, 3, 4, 5].map(val => (
                        <button 
                          key={val}
                          onClick={() => setProfile(p => ({ ...p, recoveryLevel: val }))}
                          className={cn(
                            "flex-1 py-3 rounded-xl font-bold transition-all relative overflow-hidden",
                            profile.recoveryLevel === val ? "bg-emerald-500 text-white" : "bg-zinc-50/80 dark:bg-zinc-800/80 backdrop-blur-sm"
                          )}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Recommendations */}
              {(profile.sleepQuality || profile.recoveryLevel) && (
                <section className="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-3xl border border-amber-100 dark:border-amber-800/50">
                  <h4 className="font-bold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-2">
                    <Timer size={18} />
                    {t.recoveryProtocol}
                  </h4>
                  <p className="text-sm text-amber-800 dark:text-amber-300">
                    {(() => {
                      const score = (profile.sleepQuality || 5) + (profile.recoveryLevel || 5);
                      if (score <= 4) return t.criticalRecovery;
                      if (score <= 6) return t.deloadRecommended;
                      return t.optimalState;
                    })()}
                  </p>
                </section>
              )}

              {/* Steps & Water */}
              <section className="grid grid-cols-2 gap-4">
                <div className={cn("p-6 border space-y-2", modeStyles.card)}>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{t.steps}</p>
                  <div className="flex items-center justify-between">
                    <input 
                      type="number"
                      value={profile.steps || 0}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setProfile(p => ({ ...p, steps: val }));
                      }}
                      className="text-2xl font-black bg-transparent outline-none w-full"
                    />
                    <div className="flex gap-1">
                      <button onClick={() => setProfile(p => ({ ...p, steps: (p.steps || 0) + 500 }))} className="p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg"><Plus size={14} /></button>
                    </div>
                  </div>
                  <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${Math.min(((profile.steps || 0) / 10000) * 100, 100)}%` }} />
                  </div>
                </div>
                <div className={cn("p-6 border space-y-2", modeStyles.card)}>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{t.water} (ml)</p>
                  <div className="flex items-center justify-between">
                    <input 
                      type="number"
                      value={profile.waterIntake || 0}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setProfile(p => ({ ...p, waterIntake: val }));
                      }}
                      className="text-2xl font-black bg-transparent outline-none w-full"
                    />
                    <div className="flex gap-1">
                      <button onClick={() => setProfile(p => ({ ...p, waterIntake: (p.waterIntake || 0) + 250 }))} className="p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg"><Plus size={14} /></button>
                    </div>
                  </div>
                  <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-400" style={{ width: `${Math.min(((profile.waterIntake || 0) / getWaterTarget(profile)) * 100, 100)}%` }} />
                  </div>
                  <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest">Target: {getWaterTarget(profile)}ml</p>
                </div>
              </section>

              {/* Athlete Mode Specific Metrics (Image 2 style) */}
              {profile.mode === 'ATHLETE' && (
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest">Sport Specific Metrics</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { label: '5K TIME', value: '18:45', unit: 'MIN', icon: <Timer size={18} /> },
                      { label: 'VO2 MAX', value: '54', unit: 'ML/KG', icon: <Activity size={18} /> },
                      { label: 'RESTING HR', value: '48', unit: 'BPM', icon: <Heart size={18} /> },
                    ].map(metric => (
                      <div key={metric.label} className={cn("p-6 border flex justify-between items-center", modeStyles.card)}>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-orange-500">
                            {metric.icon}
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{metric.label}</p>
                            <div className="flex items-baseline gap-1">
                              <span className="text-2xl font-black tracking-tighter">{metric.value}</span>
                              <span className="text-[10px] font-bold text-zinc-400">{metric.unit}</span>
                            </div>
                          </div>
                        </div>
                        <button className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all">
                          <Plus size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </motion.div>
          )}

          {activeTab === 'future' && profile.mode !== 'ATHLETE' && (
            <motion.div
              key="future"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-3xl font-bold tracking-tight">{t.futureSelf}</h1>
                <p className="text-zinc-500">Visualize your transformation</p>
              </header>

              <div className="relative aspect-[3/4] bg-zinc-200 dark:bg-zinc-800 rounded-3xl overflow-hidden shadow-inner">
                {!capturedImage ? (
                  <>
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      onClick={capturePhoto}
                      className="absolute bottom-8 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-zinc-300 flex items-center justify-center shadow-xl active:scale-95 transition-transform"
                    >
                      <div className="w-12 h-12 bg-zinc-100 rounded-full border-2 border-zinc-200" />
                    </button>
                  </>
                ) : (
                  <img src={capturedImage} className="w-full h-full object-cover" alt="Captured" />
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {capturedImage && !futureGoal && (
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => handleVisualize('HEALTH')}
                    className={cn("p-6 rounded-3xl text-left transition-all border flex items-center gap-4", modeStyles.card, "hover:border-emerald-500")}
                  >
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center">
                      <Sparkles size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{t.health}</p>
                      <p className="text-sm text-zinc-500">{t.healthDesc}</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setFutureGoal('FAT_LOSS')}
                    className={cn("p-6 rounded-3xl text-left transition-all border flex items-center gap-4", modeStyles.card, "hover:border-blue-500")}
                  >
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center">
                      <Activity size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{t.physique}</p>
                      <p className="text-sm text-zinc-500">{t.physiqueDesc}</p>
                    </div>
                  </button>
                </div>
              )}

              {capturedImage && futureGoal && !futureImage && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("p-6 border space-y-6", modeStyles.card)}
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-xl">{futureGoal === 'HEALTH' ? t.health : t.physique}</h3>
                    <button onClick={() => setFutureGoal(null)} className="text-zinc-400"><Trash2 size={18} /></button>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setFutureGoal('FAT_LOSS')}
                      className={cn("flex-1 py-3 rounded-xl border font-bold transition-all", futureGoal === 'FAT_LOSS' ? "bg-blue-500 text-white border-blue-500" : "bg-zinc-50 dark:bg-zinc-800")}
                    >{t.fatLoss}</button>
                    <button 
                      onClick={() => setFutureGoal('MUSCLE_GAIN')}
                      className={cn("flex-1 py-3 rounded-xl border font-bold transition-all", futureGoal === 'MUSCLE_GAIN' ? "bg-emerald-500 text-white border-emerald-500" : "bg-zinc-50 dark:bg-zinc-800")}
                    >{t.muscleGain}</button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-zinc-500">{t.timeframe}</label>
                    <input 
                      type="text" 
                      value={futureDuration}
                      onChange={(e) => setFutureDuration(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.durationPlaceholder || "e.g. 6 months"}
                    />
                  </div>

                  <button 
                    onClick={() => handleVisualize(futureGoal)}
                    className={cn("w-full py-4 rounded-2xl font-bold shadow-lg transition-all active:scale-95", modeStyles.button)}
                  >
                    {t.generateTransformation}
                  </button>
                </motion.div>
              )}

              <AnimatePresence>
                {isVisualizing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
                  >
                    <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl max-w-sm w-full text-center space-y-4">
                      <Loader2 className="animate-spin mx-auto text-blue-500" size={48} />
                      <h3 className="text-xl font-bold">{t.generating}</h3>
                      <p className="text-zinc-500">{t.analyzingPatterns}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {futureImage && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <div className={cn("p-8 border relative overflow-hidden", modeStyles.card)}>
                    <div className="absolute top-0 right-0 p-4">
                      <div className="bg-blue-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse">
                        {t.aiGenerated}
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-6">
                      <div className="relative group w-full max-w-xs">
                        <img 
                          src={futureImage} 
                          alt="Future Self" 
                          className="w-full aspect-[3/4] object-cover rounded-3xl shadow-2xl transition-all duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-3xl flex items-end p-6">
                          <p className="text-white font-black text-xl tracking-tighter">
                            {futureGoal === 'HEALTH' ? t.vibrant : t.peak}
                          </p>
                        </div>
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">{t.estimatedArrival}</p>
                        <p className="text-3xl font-black tracking-tighter">
                          {(() => {
                            const weightDiff = Math.abs(profile.targetWeight - profile.currentWeight);
                            if (weightDiff < 0.5) return "Goal Reached!";
                            
                            // Estimate maintenance (very rough)
                            const maintenance = profile.gender === 'MALE' ? 2500 : 2000;
                            const dailyDeficit = Math.abs(profile.dailyCalorieTarget - maintenance);
                            
                            if (dailyDeficit < 100) return "12+ Weeks";
                            
                            // 7700 kcal per kg
                            const totalKcal = weightDiff * 7700;
                            const days = totalKcal / dailyDeficit;
                            const weeks = Math.ceil(days / 7);
                            
                            return `${weeks} Weeks`;
                          })()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Roadmap */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-black tracking-tight">{t.roadmap}</h3>
                    <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800">
                      {[
                        { week: 'Week 1-4', label: 'Metabolic Adaptation', icon: <Activity size={14} />, color: 'bg-blue-500' },
                        { week: 'Week 5-8', label: 'Structural Changes', icon: <Flame size={14} />, color: 'bg-orange-500' },
                        { week: 'Week 9-12', label: 'Peak Optimization', icon: <Trophy size={14} />, color: 'bg-emerald-500' }
                      ].map((step, i) => (
                        <div key={i} className="relative">
                          <div className={cn(
                            "absolute -left-8 w-6 h-6 rounded-full border-4 border-white dark:border-zinc-950 flex items-center justify-center text-white z-10",
                            i === 0 ? step.color : "bg-zinc-200 dark:bg-zinc-800"
                          )}>
                            {i === 0 ? step.icon : null}
                          </div>
                          <div className={cn("p-4 border rounded-2xl", modeStyles.card)}>
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{step.week}</p>
                            <p className="font-bold">{step.label}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => { setCapturedImage(null); setFutureImage(null); startCamera(); }}
                    className="w-full py-4 bg-zinc-200 dark:bg-zinc-800 rounded-2xl font-bold transition-all active:scale-95"
                  >
                    {t.retake}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'future' && profile.mode === 'ATHLETE' && (
            <motion.div
              key="athlete_metrics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-3xl font-bold tracking-tight">{t.sport} {t.goals}</h1>
                <p className="text-zinc-500">{t.trackPerformance}</p>
              </header>

              {(!profile.sport && (!profile.selectedSports || profile.selectedSports.length === 0)) ? (
                <div className={cn("p-8 border space-y-6", modeStyles.card)}>
                  <div className="space-y-2">
                    <h3 className="font-black text-3xl tracking-tight">{t.selectSport}</h3>
                    <p className="text-zinc-500">{t.tailorMetrics}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {([
                      { id: 'RUNNING', label: t.running || 'Running', icon: <Activity /> },
                      { id: 'CYCLING', label: t.cycling || 'Cycling', icon: <Activity /> },
                      { id: 'SWIMMING', label: t.swimming || 'Swimming', icon: <Droplets /> },
                      { id: 'WEIGHTLIFTING', label: t.weightlifting || 'Weightlifting', icon: <Beef /> },
                      { id: 'CROSSFIT', label: t.crossfit || 'CrossFit', icon: <Trophy /> },
                      { id: 'CALISTHENICS', label: t.calisthenics || 'Calisthenics', icon: <Activity /> },
                    ] as { id: Sport, label: string, icon: React.ReactNode }[]).map(s => (
                      <button 
                        key={s.id}
                        onClick={() => setProfile(p => ({ ...p, sport: s.id, selectedSports: [s.id], sportMetrics: [] }))}
                        className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-bold hover:border-orange-500 transition-all flex items-center gap-4 group"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 flex items-center justify-center group-hover:scale-110 transition-transform">
                          {s.icon}
                        </div>
                        <span className="text-xl">{s.label}</span>
                        <ChevronRight className="ml-auto text-zinc-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {profile.selectedSports && profile.selectedSports.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                      {profile.selectedSports.map(s => (
                        <button 
                          key={s}
                          onClick={() => setProfile(p => ({ ...p, sport: s }))}
                          className={cn(
                            "px-6 py-3 rounded-2xl font-bold border transition-all whitespace-nowrap",
                            profile.sport === s ? "bg-orange-500 border-orange-500 text-white" : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className={cn("p-6 border flex justify-between items-center", modeStyles.card)}>
                    <div className="flex items-center gap-3">
                      <Trophy className="text-orange-500" />
                      <span className="text-xl font-black">{profile.sport || profile.selectedSports?.[0]}</span>
                    </div>
                    <button onClick={() => setProfile(p => ({ ...p, sport: undefined, selectedSports: [] }))} className="text-xs font-bold text-zinc-400">{t.change}</button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-xl">{t.goals}</h3>
                      <button 
                        onClick={() => setShowGoalOptions(true)}
                        className="w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-all"
                      >
                        <Plus size={20} />
                      </button>
                    </div>

                    <div className="space-y-3">
                      {profile.sportMetrics?.map((m, index) => (
                        <div key={m.name} className={cn("p-6 border space-y-4", modeStyles.card)}>
                          <div className="flex justify-between items-center">
                            <span className="font-bold">{m.name}</span>
                            <span className="text-xs text-zinc-500">{t.goal}: {m.goal} {m.unit}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <input 
                              type="range" 
                              min="0" 
                              max={m.goal * 1.2} 
                              value={m.value}
                              onChange={(e) => {
                                const newMetrics = [...(profile.sportMetrics || [])];
                                newMetrics[index].value = parseFloat(e.target.value);
                                setProfile(p => ({ ...p, sportMetrics: newMetrics }));
                              }}
                              className="flex-1 h-2 bg-zinc-100 rounded-full appearance-none accent-orange-500"
                            />
                            <span className="font-mono font-bold w-20 text-right">{m.value} {m.unit}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Food Library Modal */}
          <AnimatePresence>
            {showFoodLibrary && (
              <motion.div 
                key="food-library-modal"
                initial={{ opacity: 0, y: '100%' }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: '100%' }}
                className="fixed inset-0 z-[100] bg-white dark:bg-zinc-950 flex flex-col"
              >
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                  <h2 className="text-2xl font-black tracking-tighter">{t.foodLibrary}</h2>
                  <button onClick={() => setShowFoodLibrary(false)} className="w-10 h-10 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center">
                    <ChevronRight className="rotate-90" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                      <input 
                        type="text" 
                        placeholder={t.searchFoods}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <button 
                      onClick={() => setShowMealCreator(true)}
                      className="px-6 bg-blue-600 text-white rounded-2xl font-bold flex items-center gap-2"
                    >
                      <Plus size={20} />
                      {t.createMeal}
                    </button>
                  </div>

                  <div className="space-y-6">
                    {meals.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="font-bold text-lg">Your Meals</h3>
                        <div className="grid grid-cols-1 gap-3">
                          {meals.map(meal => (
                            <button 
                              key={meal.id}
                              onClick={() => {
                                const hour = new Date().getHours();
                                let mealType: 'breakfast' | 'lunch' | 'snack' = 'snack';
                                if (hour >= 5 && hour < 11) mealType = 'breakfast';
                                else if (hour >= 11 && hour < 16) mealType = 'lunch';

                                const newItems = meal.items.map(item => ({ ...item, id: Math.random().toString(36).substr(2, 9), timestamp: Date.now() }));
                                
                                setProfile(p => ({
                                  ...p,
                                  xp: p.xp + (newItems.length * 50),
                                  foodLog: {
                                    ...p.foodLog,
                                    [mealType]: [...p.foodLog[mealType], ...newItems]
                                  }
                                }));
                                setShowFoodLibrary(false);
                              }}
                              className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-left flex justify-between items-center"
                            >
                              <div>
                                <p className="font-bold">{meal.name}</p>
                                <p className="text-xs text-zinc-500">{meal.items.length} items • {meal.totalMacros.calories} kcal</p>
                              </div>
                              <ChevronRight size={18} className="text-blue-500" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <h3 className="font-bold text-lg">All Foods</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(FOOD_MATRIX).map(([code, food]) => (
                          <button 
                            key={code}
                            onClick={async () => {
                              const result = await parseCommand(`+${food.name}100`);
                              const newItem: FoodItem = {
                                id: Math.random().toString(36).substr(2, 9),
                                name: result.foodName,
                                amount: result.amount,
                                macros: result.macros,
                                micros: result.micros,
                                blocks: result.blocks,
                                healthScore: result.healthScore,
                                timestamp: Date.now()
                              };
                              
                              const hour = new Date().getHours();
                              let mealType: 'breakfast' | 'lunch' | 'snack' = 'snack';
                              if (hour >= 5 && hour < 11) mealType = 'breakfast';
                              else if (hour >= 11 && hour < 16) mealType = 'lunch';

                              setProfile(p => ({
                                ...p,
                                xp: p.xp + 50,
                                foodLog: {
                                  ...p.foodLog,
                                  [mealType]: [...p.foodLog[mealType], newItem]
                                }
                              }));
                              setShowFoodLibrary(false);
                            }}
                            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left hover:border-blue-500 transition-colors"
                          >
                            <p className="font-bold">{food.name}</p>
                            <p className="text-xs text-zinc-500">{food.per100g.calories} kcal / 100g</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Meal Creator Modal */}
          <AnimatePresence>
            {showMealCreator && (
              <motion.div 
                key="meal-creator-modal"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
              >
                <div className="bg-white dark:bg-zinc-900 w-full max-w-xs rounded-[2.5rem] overflow-hidden flex flex-col max-h-[70vh]">
                  <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                    <h3 className="text-xl font-bold">{t.createMeal}</h3>
                    <button onClick={() => setShowMealCreator(false)} className="text-zinc-400"><Trash2 size={20} /></button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-zinc-500">{t.mealName}</label>
                      <input 
                        type="text" 
                        value={newMealName}
                        onChange={(e) => setNewMealName(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-800 border rounded-xl p-3 outline-none"
                        placeholder={t.mealPlaceholder || "e.g. Post-Workout Shake"}
                      />
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase text-zinc-500">{t.selectIngredients}</p>
                      <div className="grid grid-cols-1 gap-2">
                        {Object.entries(FOOD_MATRIX).map(([code, food]) => {
                          const isSelected = selectedMealItems.some(i => i.name === food.name);
                          return (
                            <button 
                              key={code}
                              onClick={async () => {
                                if (isSelected) {
                                  setSelectedMealItems(prev => prev.filter(i => i.name !== food.name));
                                } else {
                                  const result = await parseCommand(`+${food.name}100`);
                                  setSelectedMealItems(prev => [...prev, {
                                    id: Math.random().toString(36).substr(2, 9),
                                    name: result.foodName,
                                    amount: result.amount,
                                    macros: result.macros,
                                    micros: result.micros,
                                    blocks: result.blocks,
                                    healthScore: result.healthScore,
                                    timestamp: Date.now()
                                  }]);
                                }
                              }}
                              className={cn(
                                "p-3 rounded-xl border text-left flex justify-between items-center transition-all",
                                isSelected ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-zinc-50 dark:bg-zinc-800"
                              )}
                            >
                              <span className="font-medium">{food.name}</span>
                              {isSelected && <Plus className="rotate-45" size={16} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50">
                    <button 
                      disabled={!newMealName || selectedMealItems.length === 0}
                      onClick={() => {
                        const totalMacros = selectedMealItems.reduce((acc, item) => ({
                          calories: acc.calories + item.macros.calories,
                          protein: acc.protein + item.macros.protein,
                          carbs: acc.carbs + item.macros.carbs,
                          fat: acc.fat + item.macros.fat,
                        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
                        
                        const totalBlocks = selectedMealItems.reduce((acc, item) => ({
                          p: acc.p + item.blocks.p,
                          c: acc.c + item.blocks.c,
                          f: acc.f + item.blocks.f,
                        }), { p: 0, c: 0, f: 0 });

                        setMeals(prev => [...prev, {
                          id: Math.random().toString(36).substr(2, 9),
                          name: newMealName,
                          items: selectedMealItems,
                          totalMacros,
                          totalBlocks
                        }]);
                        setNewMealName('');
                        setSelectedMealItems([]);
                        setShowMealCreator(false);
                      }}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg disabled:opacity-50"
                    >
                      {t.saveMeal}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FAB */}
          <motion.div 
            drag={isFABDraggable}
            dragMomentum={false}
            onDragEnd={(_, info) => setFabPosition(prev => ({ x: prev.x + info.offset.x, y: prev.y + info.offset.y }))}
            style={{ x: fabPosition.x, y: fabPosition.y }}
            className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3"
          >
            <AnimatePresence>
              {showFABMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.8 }}
                  className="flex flex-col gap-2 mb-2"
                >
                  {[
                    { id: 'voice', icon: <Mic size={16} />, label: t.voice, color: 'bg-blue-600' },
                    { id: 'scan', icon: <Camera size={16} />, label: t.scanMeal, color: 'bg-emerald-600' },
                    { id: 'add', icon: <Plus size={16} />, label: t.addFood, color: 'bg-zinc-900' }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.id === 'voice') startRecording();
                        if (item.id === 'scan') { setIsScanning(true); startCamera(); }
                        if (item.id === 'add') setActiveTab('foodlog');
                        setShowFABMenu(false);
                      }}
                      className="flex items-center gap-3 group"
                    >
                      <span className="bg-white dark:bg-zinc-900 px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.label}
                      </span>
                      <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xl transition-transform active:scale-90", item.color)}>
                        {item.icon}
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            
            <button
              onClick={() => setShowFABMenu(!showFABMenu)}
              onDoubleClick={() => setIsFABDraggable(!isFABDraggable)}
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-2xl transition-all active:scale-90 border-2",
                showFABMenu ? "bg-zinc-900 rotate-45 border-orange-500" : "bg-zinc-900 border-orange-500",
                isFABDraggable && "ring-4 ring-orange-500 ring-offset-2 dark:ring-offset-zinc-950"
              )}
            >
              <Plus size={20} />
            </button>
            {isFABDraggable && (
              <span className="text-[8px] font-black uppercase tracking-widest text-orange-500 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-full shadow-sm">Draggable</span>
            )}
          </motion.div>

      {/* Muscle Detail Modal */}
      <AnimatePresence>
        {selectedMuscle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-zinc-950 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="p-8 space-y-8">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">{selectedMuscle}</h2>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-2">Volume & Measurement Evolution</p>
                  </div>
                  <button 
                    onClick={() => setSelectedMuscle(null)}
                    className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Current Measurement</span>
                    <div className="flex items-baseline gap-2">
                      <input 
                        type="number"
                        value={profile.bodyMetrics?.[selectedMuscle as keyof typeof profile.bodyMetrics] || 0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setProfile(p => ({
                            ...p,
                            bodyMetrics: { ...p.bodyMetrics, [selectedMuscle]: val }
                          }));
                        }}
                        className="bg-transparent text-4xl font-black tracking-tighter w-24 outline-none text-blue-600"
                      />
                      <span className="text-xl font-black text-blue-500/50 italic uppercase">cm</span>
                    </div>
                  </div>
                  <div className="p-6 rounded-3xl bg-purple-500/5 border border-purple-500/10 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-purple-500">Target Measurement</span>
                    <div className="flex items-baseline gap-2">
                      <input 
                        type="number"
                        value={profile.targetBodyMetrics?.[selectedMuscle as keyof typeof profile.targetBodyMetrics] || 0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setProfile(p => ({
                            ...p,
                            targetBodyMetrics: { ...p.targetBodyMetrics, [selectedMuscle]: val }
                          }));
                        }}
                        className="bg-transparent text-4xl font-black tracking-tighter w-24 outline-none text-purple-600"
                      />
                      <span className="text-xl font-black text-purple-500/50 italic uppercase">cm</span>
                    </div>
                  </div>
                </div>

                <div className="h-64 w-full bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl p-4 border border-zinc-100 dark:border-zinc-800">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { name: 'Jan', current: 32, target: 35 },
                      { name: 'Feb', current: 32.5, target: 35 },
                      { name: 'Mar', current: 33.2, target: 35 },
                      { name: 'Apr', current: 33.8, target: 35 },
                      { name: 'May', current: 34.1, target: 35 },
                      { name: 'Jun', current: 34.5, target: 35 },
                    ]}>
                      <defs>
                        <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888888" opacity={0.1} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#000', border: 'none', borderRadius: '12px', fontSize: '10px', fontWeight: '900' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="current" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorCurrent)" />
                      <Area type="monotone" dataKey="target" stroke="#a855f7" strokeWidth={4} fillOpacity={1} fill="url(#colorTarget)" strokeDasharray="5 5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-100 dark:border-zinc-800">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4">Recommendation</h4>
                  <p className="text-sm font-medium leading-relaxed">
                    To reach your target of <span className="text-purple-500 font-bold">{profile.targetBodyMetrics?.[selectedMuscle as keyof typeof profile.targetBodyMetrics] || 0}cm</span>, 
                    focus on high-volume hypertrophy training (8-12 reps) and ensure a protein intake of at least 2g per kg of body weight.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scan Meal Modal */}
      <AnimatePresence>
        {isScanning && (
              <motion.div 
                key="scan-meal-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black flex flex-col"
              >
                <div className="flex-1 relative">
                  {!capturedImage ? (
                    <>
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                      <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                        <div className="w-full h-full border-2 border-white/50 rounded-3xl" />
                      </div>
                      <button 
                        onClick={capturePhoto}
                        className="absolute bottom-12 left-1/2 -translate-x-1/2 w-20 h-20 bg-white rounded-full border-8 border-white/30 flex items-center justify-center"
                      >
                        <div className="w-12 h-12 bg-white rounded-full border-2 border-zinc-200" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full relative">
                      <img src={capturedImage} className="w-full h-full object-cover" alt="" />
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-8 text-center text-white space-y-4">
                        <Utensils size={48} className="animate-bounce" />
                        <h3 className="text-2xl font-bold">{t.readyToAnalyze}</h3>
                        <p className="text-zinc-300">{t.aiIdentifyFood}</p>
                        <div className="flex gap-4 w-full pt-8">
                          <button onClick={() => setCapturedImage(null)} className="flex-1 py-4 bg-white/20 backdrop-blur-md rounded-2xl font-bold">{t.retake}</button>
                          <button onClick={handleScanMeal} className="flex-1 py-4 bg-blue-600 rounded-2xl font-bold">{t.analyze}</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button onClick={() => setIsScanning(false)} className="absolute top-8 right-8 text-white bg-black/40 p-2 rounded-full backdrop-blur-md">
                  <ChevronRight className="rotate-90" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          {activeTab === 'progress' && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex items-center gap-3">
                <Logo className="w-10 h-10" />
                <div>
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic">{t.progress}</h1>
                  <p className="text-zinc-500">Track your evolution and metrics</p>
                </div>
              </header>

              {/* Weight History Chart */}
              <section className={cn("p-8 border space-y-6", modeStyles.card)}>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-black tracking-tighter uppercase italic">Weight Evolution</h3>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Track your progress</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-right">
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Current</p>
                      <div className="flex items-center justify-end gap-1">
                        <input 
                          type="number"
                          value={profile.unitSystem === 'IMPERIAL' ? Math.round(profile.currentWeight * 2.20462) : Math.round(profile.currentWeight)}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            const kg = profile.unitSystem === 'IMPERIAL' ? val / 2.20462 : val;
                            setProfile(p => ({ 
                              ...p, 
                              currentWeight: kg,
                              weightHistory: [...p.weightHistory, { date: new Date().toLocaleDateString(), weight: kg }]
                            }));
                          }}
                          className="w-16 bg-transparent text-lg font-black text-blue-500 outline-none text-right"
                        />
                        <span className="text-[10px] font-bold text-zinc-400">{profile.unitSystem === 'IMPERIAL' ? 'lb' : 'kg'}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Target</p>
                      <div className="flex items-center justify-end gap-1">
                        <input 
                          type="number"
                          value={profile.unitSystem === 'IMPERIAL' ? Math.round(profile.targetWeight * 2.20462) : Math.round(profile.targetWeight)}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            const kg = profile.unitSystem === 'IMPERIAL' ? val / 2.20462 : val;
                            setProfile(p => ({ ...p, targetWeight: kg }))
                          }}
                          className="w-16 bg-transparent text-lg font-black text-emerald-500 outline-none text-right"
                        />
                        <span className="text-[10px] font-bold text-zinc-400">{profile.unitSystem === 'IMPERIAL' ? 'lb' : 'kg'}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={(profile.weightHistory.length > 0 ? profile.weightHistory : [{ date: 'Start', weight: profile.currentWeight }]).map(entry => ({
                      ...entry,
                      weight: profile.unitSystem === 'IMPERIAL' ? Math.round(entry.weight * 2.20462) : Math.round(entry.weight)
                    }))}>
                      <defs>
                        <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                      <Tooltip />
                      <Area type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorWeight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Micronutrients */}
              <section className="space-y-4">
                <h3 className="text-2xl font-black tracking-tighter uppercase italic">{t.micros}</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Vitamin D', current: 400, target: 600, unit: 'IU', color: 'bg-amber-500' },
                    { label: 'Magnesium', current: 320, target: 400, unit: 'mg', color: 'bg-purple-500' },
                    { label: 'Zinc', current: 8, target: 11, unit: 'mg', color: 'bg-blue-500' },
                    { label: 'Iron', current: 15, target: 18, unit: 'mg', color: 'bg-red-500' },
                  ].map(m => (
                    <div key={m.label} className={cn("p-5 border space-y-3", modeStyles.card)}>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm">{m.label}</span>
                        <span className="text-[10px] text-zinc-500">{m.current}/{m.target}{m.unit}</span>
                      </div>
                      <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(m.current / m.target) * 100}%` }}
                          className={cn("h-full", m.color)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              {/* Body Measurements */}
              <section className={cn("p-8 border space-y-6", modeStyles.card)}>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-black tracking-tight uppercase italic">Body Metrics</h3>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Measurement Tracking & Recommendations</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { id: 'chest', label: 'Chest', rec: 'Focus on incline movements for upper chest development.' },
                    { id: 'waist', label: 'Waist', rec: 'Maintain current deficit to reveal abdominal definition.' },
                    { id: 'hips', label: 'Hips', rec: 'Incorporate glute-focused movements for better proportions.' },
                    { id: 'arms', label: 'Arms', rec: 'Increase tricep volume to reach target measurement.' },
                    { id: 'legs', label: 'Legs', rec: 'Incorporate heavy squats to build lower body mass.' }
                  ].map((metric) => (
                    <div key={metric.id} className="p-6 rounded-[2.5rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">{metric.label}</label>
                        <div className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full">
                          <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest italic">Rec: {metric.rec}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Current</p>
                          <div className="flex items-center gap-2">
                            <input 
                              type="number"
                              value={profile.bodyMetrics?.[metric.id as keyof typeof profile.bodyMetrics] || 0}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setProfile(p => ({
                                  ...p,
                                  bodyMetrics: { ...p.bodyMetrics, [metric.id]: val }
                                }));
                              }}
                              className="w-full bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-2xl p-3 font-black text-lg outline-none text-blue-500 focus:border-blue-500 transition-all"
                            />
                            <span className="text-[10px] font-black text-zinc-400">CM</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Future Goal</p>
                          <div className="flex items-center gap-2">
                            <input 
                              type="number"
                              value={profile.targetBodyMetrics?.[metric.id as keyof typeof profile.targetBodyMetrics] || 0}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setProfile(p => ({
                                  ...p,
                                  targetBodyMetrics: { ...p.targetBodyMetrics, [metric.id]: val }
                                }));
                              }}
                              className="w-full bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-2xl p-3 font-black text-lg outline-none text-emerald-500 focus:border-emerald-500 transition-all"
                            />
                            <span className="text-[10px] font-black text-zinc-400">CM</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'foodlog' && (
            <motion.div
              key="foodlog"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <Logo className="w-12 h-12" />
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tighter uppercase italic leading-none">{t.foodLog}</h1>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Subdivided by meal type</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMealCreator(true)}
                  className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                >
                  <Plus size={20} />
                  Create Meal
                </button>
              </header>

              {/* Search Bar */}
              <div className="bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <div className="w-full relative flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 rounded-2xl px-4 py-1">
                  <button 
                    onClick={(e) => handleCommand(e as any)}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCommand(e);
                    }} 
                    className="flex-1"
                  >
                    <input 
                      type="text"
                      value={command}
                      onChange={(e) => setCommand(e.target.value)}
                      placeholder="What did you have to eat? (e.g. +ch...)"
                      className="w-full bg-transparent border-none py-4 outline-none font-medium text-base"
                    />
                  </form>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setIsScanning(true); startCamera(); }} className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Camera size={20} />
                        <Plus size={12} />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider">Scan</span>
                    </button>
                    <button onMouseDown={startRecording} onMouseUp={stopRecording} className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors">
                      <Mic size={20} />
                    </button>
                  </div>
                </div>
              </div>

              {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map(mealType => (
                <section key={mealType} className="space-y-4">
                  <button 
                    onClick={() => setActiveMealSection(activeMealSection === mealType ? null : mealType)}
                    className="w-full flex justify-between items-center group"
                  >
                    <h3 className="text-xl font-black tracking-tight uppercase italic flex items-center gap-2">
                      {mealType === 'breakfast' && <Coffee size={18} className="text-amber-500" />}
                      {mealType === 'lunch' && <Beef size={18} className="text-red-500" />}
                      {mealType === 'dinner' && <Utensils size={18} className="text-blue-500" />}
                      {mealType === 'snack' && <Apple size={18} className="text-emerald-500" />}
                      {t[mealType]}
                      <ChevronRight size={16} className={cn("transition-transform", activeMealSection === mealType ? "rotate-90" : "")} />
                    </h3>
                    <span className="text-xs font-bold text-zinc-500">
                      {profile.foodLog[mealType].reduce((acc, f) => acc + f.macros.calories, 0)} kcal
                    </span>
                  </button>

                  <AnimatePresence>
                    {activeMealSection === mealType && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-4"
                      >
                        <div className="flex gap-3 bg-white dark:bg-zinc-900 p-2 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-lg">
                          <button 
                            onClick={() => setShowFoodLibrary(true)}
                            className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all"
                          >
                            <Plus size={24} />
                          </button>
                          <form 
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleCommand(e);
                            }} 
                            className="flex-1 relative"
                          >
                            <input 
                              type="text" 
                              value={command}
                              onChange={(e) => setCommand(e.target.value)}
                              placeholder={t.addFood}
                              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl py-3 pl-5 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button 
                              type="submit"
                              disabled={isProcessing}
                              className={cn("absolute right-1.5 top-1.5 w-9 h-9 rounded-xl flex items-center justify-center text-white transition-all", modeStyles.button)}
                            >
                              {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                            </button>
                          </form>
                          <button 
                            onClick={() => { setIsScanning(true); startCamera(); }}
                            className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                          >
                            <Camera size={20} className={modeStyles.accent} />
                          </button>
                          <button 
                            onMouseDown={startRecording}
                            onMouseUp={stopRecording}
                            onTouchStart={startRecording}
                            onTouchEnd={stopRecording}
                            className={cn(
                              "w-12 h-12 border border-zinc-200 dark:border-zinc-700 rounded-2xl flex items-center justify-center shadow-sm transition-all",
                              isRecording ? "bg-red-500 text-white animate-pulse" : "bg-zinc-50 dark:bg-zinc-800"
                            )}
                          >
                            <Mic size={20} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                    <div className="space-y-3">
                      {profile.foodLog[mealType].length === 0 ? (
                        <div className="p-8 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-zinc-400 text-sm italic">
                          No items logged for {mealType}
                        </div>
                      ) : (
                        profile.foodLog[mealType].map(item => (
                          <div key={item.id} className={cn("p-6 border space-y-4", modeStyles.card)}>
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-sm">
                                  {item.image ? (
                                    <img src={item.image} className="w-full h-full object-cover" alt="" />
                                  ) : (
                                    <div className="text-3xl">
                                      {item.name.toLowerCase().includes('chicken') ? '🍗' : item.name.toLowerCase().includes('rice') ? '🍚' : '🥗'}
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{mealType}</p>
                                  <h4 className="text-lg font-black tracking-tight leading-tight">{item.name}</h4>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800 p-2 rounded-xl border border-zinc-100 dark:border-zinc-700">
                                <button className="p-1 text-zinc-400 hover:text-zinc-600"><Minus size={14} /></button>
                                <span className="text-sm font-black w-8 text-center">{Math.round(item.amount / 100)}</span>
                                <button className="p-1 text-zinc-400 hover:text-zinc-600"><Plus size={14} /></button>
                              </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                              {[
                                { label: 'Calories', value: Math.round(item.macros.calories), icon: <Flame size={12} className="text-orange-500" /> },
                                { label: 'Carbs', value: Math.round(item.macros.carbs) + 'g', icon: <Wheat size={12} className="text-emerald-500" /> },
                                { label: 'Protein', value: Math.round(item.macros.protein) + 'g', icon: <Beef size={12} className="text-blue-500" /> },
                                { label: 'Fats', value: Math.round(item.macros.fat) + 'g', icon: <Droplets size={12} className="text-amber-500" /> },
                              ].map(m => (
                                <div key={m.label} className="bg-zinc-50 dark:bg-zinc-800/50 p-2 rounded-xl border border-zinc-100 dark:border-zinc-800 flex flex-col items-center justify-center gap-1">
                                  {m.icon}
                                  <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">{m.label}</p>
                                  <p className="text-[10px] font-black">{m.value}</p>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                                    <Sparkles size={8} className="text-white" />
                                  </div>
                                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Health score</span>
                                </div>
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Great</span>
                              </div>
                              <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(item.healthScore || 5) * 20}%` }}
                                  className="h-full bg-emerald-500"
                                />
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setProfile(p => ({
                                  ...p,
                                  foodLog: {
                                    ...p.foodLog,
                                    [mealType]: p.foodLog[mealType].filter(i => i.id !== item.id)
                                  }
                                }));
                              }}
                              className="w-full py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                            >
                              Remove Item
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                </section>
              ))}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <header className="flex items-center gap-3">
                <Logo className="w-10 h-10" />
                <h1 className="text-3xl font-bold tracking-tight">{t.settings}</h1>
              </header>

              <section className="space-y-6">
                <div className={cn("p-6 border space-y-6", modeStyles.card)}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                        {profile.theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                      </div>
                      <span className="font-semibold">{t.theme}</span>
                    </div>
                    <button 
                      onClick={() => setProfile(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
                      className="w-14 h-8 bg-zinc-200 dark:bg-zinc-800 rounded-full relative transition-colors"
                    >
                      <motion.div 
                        animate={{ x: profile.theme === 'dark' ? 24 : 4 }}
                        className="absolute top-1 w-6 h-6 bg-white dark:bg-blue-500 rounded-full shadow-sm"
                      />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium text-zinc-500">{t.language}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['en', 'es', 'fr', 'hi', 'pt'] as Language[]).map(lang => (
                        <button 
                          key={lang}
                          onClick={() => setProfile(p => ({ ...p, language: lang }))}
                          className={cn(
                            "py-2 rounded-xl text-sm font-bold border transition-all",
                            profile.language === lang 
                              ? "bg-blue-500 border-blue-500 text-white" 
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                          )}
                        >
                          {lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium text-zinc-500">{t.mode}</p>
                    <div className="space-y-2">
                      {(['WELLBEING', 'FITNESS', 'ATHLETE'] as MacroMode[]).map(mode => (
                        <button 
                          key={mode}
                          onClick={() => setProfile(p => ({ ...p, mode }))}
                          className={cn(
                            "w-full p-4 rounded-2xl text-left border flex justify-between items-center transition-all",
                            profile.mode === mode 
                              ? "bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-700 dark:text-blue-400" 
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                          )}
                        >
                          <span className="font-bold">{t[`${mode.toLowerCase()}Mode` as keyof typeof t] || mode}</span>
                          {profile.mode === mode && <ChevronRight size={18} />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Micros Modal */}
        <AnimatePresence>
          {showGoalOptions && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
            >
              <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="p-8 space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-3xl font-black tracking-tighter uppercase italic">Add Sport Goal</h3>
                      <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">Select a metric for {profile.sport}</p>
                    </div>
                    <button onClick={() => setShowGoalOptions(false)} className="text-zinc-400"><X size={24} /></button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 max-h-[50vh] overflow-y-auto pr-2">
                    {SPORT_GOALS[profile.sport].map((goal) => (
                      <button
                        key={goal.name}
                        onClick={() => {
                          const target = parseFloat(prompt(`Enter target ${goal.name} (${goal.unit}):`) || "0");
                          if (target > 0) {
                            setProfile(p => ({
                              ...p,
                              sportMetrics: [...(p.sportMetrics || []), { name: goal.name, value: 0, unit: goal.unit, goal: target }]
                            }));
                            setShowGoalOptions(false);
                          }
                        }}
                        className="p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl text-left hover:border-orange-500 transition-all group flex items-center gap-4"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-200 dark:border-zinc-700">
                          <img src={goal.img} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div className="flex-1">
                          <p className="font-black uppercase italic tracking-tight">{goal.name}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Unit: {goal.unit}</p>
                        </div>
                        <Plus size={18} className="text-zinc-300 group-hover:text-orange-500 transition-colors" />
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        const name = prompt("Metric name?");
                        const unit = prompt("Unit?");
                        const target = parseFloat(prompt("Goal value?") || "0");
                        if (name && unit && target) {
                          setProfile(p => ({
                            ...p,
                            sportMetrics: [...(p.sportMetrics || []), { name, value: 0, unit, goal: target }]
                          }));
                          setShowGoalOptions(false);
                        }
                      }}
                      className="p-4 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-zinc-500 font-bold uppercase text-xs tracking-widest hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      + Custom Metric
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showMicros && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
            >
              <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="p-8 space-y-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-3xl font-black tracking-tighter uppercase italic">{t.micros}</h3>
                      <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">Daily Micronutrient Tracking</p>
                    </div>
                    <button onClick={() => setShowMicros(false)} className="text-zinc-400"><X size={24} /></button>
                  </div>

                  <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                    {Object.entries(totals.micros).map(([key, val]) => {
                      const target = MICRO_TARGETS[key as keyof typeof MICRO_TARGETS] || 100;
                      const progress = Math.min((val / target) * 100, 100);
                      const isComplete = progress >= 100;
                      return (
                        <div key={key} className="space-y-2">
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-sm font-black tracking-tight uppercase italic">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                                {val.toFixed(1)} / {target} {key.includes('vitamin') ? 'mg' : 'mg'}
                              </p>
                            </div>
                            <span className={cn("text-sm font-black", isComplete ? "text-emerald-500" : "text-zinc-400")}>
                              {Math.round(progress)}%
                            </span>
                          </div>
                          <div className="w-full h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-700">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              className={cn("h-full transition-all duration-1000", isComplete ? "bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-600")}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {previewFood && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
            >
              <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black tracking-tight uppercase italic">{t.preview}</h3>
                      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Confirm Nutrition</p>
                    </div>
                  </div>
                  <button onClick={() => setPreviewFood(null)} className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <X size={16} />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xl font-black">{previewFood.name}</span>
                      <div className="flex gap-2 mt-2">
                        <button 
                          onClick={() => setPreviewFood(f => f ? ({ ...f, state: 'RAW' }) : null)}
                          className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all", previewFood.state === 'RAW' ? "bg-blue-500 text-white" : "bg-zinc-100 dark:bg-zinc-800")}
                        >{t.raw}</button>
                        <button 
                          onClick={() => setPreviewFood(f => f ? ({ ...f, state: 'COOKED' }) : null)}
                          className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all", previewFood.state === 'COOKED' ? "bg-blue-500 text-white" : "bg-zinc-100 dark:bg-zinc-800")}
                        >{t.cooked}</button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Amount</label>
                      <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                        <input 
                          type="number" 
                          value={previewFood.amount}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setPreviewFood(f => f ? ({ ...f, amount: val }) : null);
                          }}
                          className="w-full bg-transparent font-black outline-none"
                        />
                        <select 
                          value={previewFood.unit || 'G'}
                          onChange={(e) => {
                            const val = e.target.value as Unit;
                            setPreviewFood(f => f ? ({ ...f, unit: val }) : null);
                          }}
                          className="bg-transparent font-black text-xs outline-none"
                        >
                          <optgroup label={t.weightUnits}>
                            <option value="G">G</option>
                            <option value="KG">KG</option>
                            <option value="OZ">OZ</option>
                            <option value="LB">LB</option>
                          </optgroup>
                          <optgroup label={t.volumeUnits}>
                            <option value="ML">ML</option>
                            <option value="L">L</option>
                            <option value="CUP">CUP</option>
                            <option value="TBSP">TBSP</option>
                          </optgroup>
                          <optgroup label={t.portionUnits}>
                            <option value="SERVING">SERVING</option>
                            <option value="PIECE">PIECE</option>
                            <option value="UNIT">UNIT</option>
                          </optgroup>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Meal Type</label>
                      <select 
                        id="meal-type-select"
                        className="w-full bg-zinc-50 dark:bg-zinc-800 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-700 font-black text-xs outline-none"
                        defaultValue={activeMealSection || "breakfast"}
                      >
                        <option value="breakfast">{t.breakfast}</option>
                        <option value="lunch">{t.lunch}</option>
                        <option value="dinner">{t.dinner}</option>
                        <option value="snack">{t.snack}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {(() => {
                      const grams = convertToGrams(previewFood.amount, previewFood.unit || 'G');
                      const calories = Math.round(previewFood.macros.calories * (grams / 100));
                      return (
                        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 text-center">
                          <p className="text-[8px] font-black text-zinc-400 uppercase">Kcal</p>
                          <p className="text-sm font-black">{calories}</p>
                        </div>
                      );
                    })()}
                    <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 text-center">
                      <p className="text-[8px] font-black text-zinc-400 uppercase">P</p>
                      <p className="text-sm font-black">{Math.round(previewFood.macros.protein)}g</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 text-center">
                      <p className="text-[8px] font-black text-zinc-400 uppercase">C</p>
                      <p className="text-sm font-black">{Math.round(previewFood.macros.carbs)}g</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 text-center">
                      <p className="text-[8px] font-black text-zinc-400 uppercase">F</p>
                      <p className="text-sm font-black">{Math.round(previewFood.macros.fat)}g</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50">
                  <button 
                    onClick={() => {
                      const grams = convertToGrams(previewFood.amount, previewFood.unit || 'G');
                      const mealType = (document.getElementById('meal-type-select') as HTMLSelectElement)?.value as keyof typeof profile.foodLog || 'breakfast';
                      const finalItem = {
                        ...previewFood,
                        macros: {
                          calories: Math.round(previewFood.macros.calories * (grams / 100)),
                          protein: Math.round(previewFood.macros.protein * (grams / 100)),
                          carbs: Math.round(previewFood.macros.carbs * (grams / 100)),
                          fat: Math.round(previewFood.macros.fat * (grams / 100)),
                        },
                        blocks: {
                          p: Math.round(previewFood.blocks.p * (grams / 100)),
                          c: Math.round(previewFood.blocks.c * (grams / 100)),
                          f: Math.round(previewFood.blocks.f * (grams / 100)),
                        }
                      };
                      setProfile(p => ({
                        ...p,
                        foodLog: {
                          ...p.foodLog,
                          [mealType]: [...p.foodLog[mealType], finalItem]
                        }
                      }));
                      addXP(50);
                      setPreviewFood(null);
                    }}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                  >
                    Add to Log
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FAB Menu */}
      <AnimatePresence>
        {showFabMenu && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-end justify-center p-6 pb-32"
            onClick={() => setShowFabMenu(false)}
          >
            <div className="grid grid-cols-2 gap-4 w-full max-w-md" onClick={e => e.stopPropagation()}>
              {[
                { id: 'voice', label: 'Voice Command', icon: <Mic size={24} />, color: 'bg-blue-500' },
                { id: 'camera', label: 'Scan Food', icon: <Camera size={24} />, color: 'bg-emerald-500' },
                { id: 'barcode', label: 'Barcode', icon: <Barcode size={24} />, color: 'bg-amber-500' },
                { id: 'manual', label: 'Manual Log', icon: <Plus size={24} />, color: 'bg-zinc-500' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'voice') setIsRecording(true);
                    if (item.id === 'camera') setIsScanning(true);
                    if (item.id === 'manual') setShowFoodLibrary(true);
                    setShowFabMenu(false);
                  }}
                  className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-100 dark:border-zinc-800 group hover:scale-105 transition-all"
                >
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg", item.color)}>
                    {item.icon}
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-200 dark:border-zinc-800 z-[110] px-6 py-4">
        <div className="max-w-md mx-auto flex justify-between items-center relative">
          <div className="flex flex-1 justify-around">
            <NavButton 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              icon={<LayoutDashboard size={24} />} 
              label={t.dashboard}
              accent={modeStyles.accent}
            />
            <NavButton 
              active={activeTab === 'foodlog'} 
              onClick={() => setActiveTab('foodlog')} 
              icon={<Utensils size={24} />} 
              label={t.foodLog}
              accent={modeStyles.accent}
            />
          </div>

          <div className="relative -top-8">
            <button 
              onClick={() => setShowFabMenu(!showFabMenu)}
              className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center text-white shadow-2xl transition-all active:scale-90",
                showFabMenu ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rotate-45" : "bg-blue-600 shadow-blue-600/40"
              )}
            >
              <Plus size={32} />
            </button>
          </div>

          <div className="flex flex-1 justify-around">
            <NavButton 
              active={activeTab === 'metrics'} 
              onClick={() => setActiveTab('metrics')} 
              icon={<Activity size={24} />} 
              label={t.metrics}
              accent={modeStyles.accent}
            />
            <NavButton 
              active={activeTab === 'future'} 
              onClick={() => setActiveTab('future')} 
              icon={<Sparkles size={24} />} 
              label={t.futureSelf}
              accent={modeStyles.accent}
            />
          </div>
        </div>
      </nav>
    </div>
  );
}

function SocialButton({ icon, label, onClick }: { icon: 'google' | 'apple' | 'facebook', label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3 py-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-semibold shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all active:scale-95"
    >
      <img src={`https://www.google.com/s2/favicons?sz=64&domain=${icon === 'google' ? 'google.com' : icon === 'apple' ? 'apple.com' : 'facebook.com'}`} className="w-5 h-5" alt="" />
      {label}
    </button>
  );
}

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 800);
          return 100;
        }
        return p + 1.5;
      });
      setFrame(f => (f + 1) % 9);
    }, 60);
    return () => clearInterval(timer);
  }, [onComplete]);

  const row = Math.floor(frame / 3);
  const col = frame % 3;

  return (
    <div className="fixed inset-0 bg-zinc-950 z-[100] flex flex-col items-center justify-center p-8 overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] animate-pulse" />
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 space-y-12 text-center"
      >
        <div className="relative inline-block">
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              rotate: [0, 2, -2, 0]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-48 h-48 rounded-[3rem] bg-zinc-900 border-4 border-white/10 flex items-center justify-center overflow-hidden shadow-2xl"
          >
            <Logo className="w-32 h-32" />
          </motion.div>
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -inset-4 border-2 border-blue-500/30 rounded-[4rem] blur-sm"
          />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tighter text-white italic uppercase">Vita-Ai</h1>
          <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto">
            <motion.div 
              className="h-full bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest animate-pulse">
            {progress < 30 ? 'Initializing Core...' : progress < 60 ? 'Analyzing Metabolism...' : 'Optimizing Future...'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function CircularProgress({ current, target, label, color }: { current: number, target: number, label: string, color: string }) {
  const percentage = Math.min((current / target) * 100, 100);
  const isOver = current > target + 50;
  const isNear = current >= target - 50 && current <= target + 50;
  const left = Math.max(target - current, 0);
  
  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="absolute -top-12 text-center">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Calories Consumed</span>
      </div>
      
      <svg className="w-48 h-48 transform -rotate-90">
        <circle
          cx="96"
          cy="96"
          r="88"
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          className="text-zinc-100 dark:text-zinc-800"
        />
        <motion.circle
          cx="96"
          cy="96"
          r="88"
          stroke={isOver ? '#ef4444' : isNear ? '#10b981' : color}
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={552.9}
          initial={{ strokeDashoffset: 552.9 }}
          animate={{ strokeDashoffset: 552.9 - (552.9 * percentage) / 100 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black tracking-tighter">{Math.round(current)}</span>
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{label}</span>
      </div>

      <div className="absolute -bottom-12 text-center">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Calories Left</span>
        <p className="text-lg font-black text-blue-500">{Math.round(left)}</p>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', placeholder, required }: { label: string, value: string, onChange: (v: string) => void, type?: string, placeholder?: string, required?: boolean }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">{label}</label>
      <input 
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
      />
    </div>
  );
}

function GoalCard({ title, image, description, onClick }: { title: string, image: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="group relative h-80 rounded-3xl overflow-hidden shadow-xl transition-all hover:scale-[1.02] active:scale-95"
    >
      <img src={image} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-sm text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{description}</p>
      </div>
    </button>
  );
}

function NavButton({ active, onClick, icon, label, accent, onPlay }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, accent: string, onPlay?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all relative group",
        active ? cn(accent, "scale-110") : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
      )}
    >
      <div className={cn(
        "p-2 rounded-xl transition-all",
        active ? "bg-current/10" : "group-hover:bg-zinc-100 dark:group-hover:bg-zinc-800"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      {onPlay && (
        <button 
          onClick={(e) => { e.stopPropagation(); onPlay(); }}
          className="absolute -top-1 -right-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Volume2 size={10} className="text-zinc-500" />
        </button>
      )}
    </button>
  );
}

function BlockBar({ label, value, color }: { label: string, value: number, color: string }) {
  const height = Math.min(value * 10, 100);
  return (
    <div className="flex flex-col items-center gap-2 h-full justify-end">
      <div className="relative w-8 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden h-full">
        <motion.div 
          initial={{ height: 0 }}
          animate={{ height: `${height}%` }}
          className={cn("absolute bottom-0 w-full", color)}
        />
      </div>
      <span className="text-xs font-bold">{label}</span>
      <span className="text-[10px] text-zinc-500">{value.toFixed(1)}</span>
    </div>
  );
}

function XPPopup({ amount, t }: { amount: number; t: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.5 }}
      animate={{ opacity: 1, y: -100, scale: 1.5 }}
      exit={{ opacity: 0, scale: 2 }}
      className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] pointer-events-none flex flex-col items-center gap-2"
    >
      <span className="text-sm font-black text-yellow-400 uppercase tracking-widest drop-shadow-lg">{t.greatJob}</span>
      <div className="bg-yellow-400 text-black font-black px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-2">
        <Sparkles size={20} />
        +{amount} XP
      </div>
    </motion.div>
  );
}

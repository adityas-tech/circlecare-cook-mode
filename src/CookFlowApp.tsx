// @ts-nocheck
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Flame,
  Clock,
  ChefHat,
  CheckCircle2,
  Circle,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  X,
  Sparkles,
  AlertTriangle,
  Eye,
  Sun,
  BellOff,
  Utensils,
  Layers,
  FastForward,
  Clipboard,
  Plus,
  Link2,
  FileText,
  ArrowRight,
  Loader2,
  Check
} from 'lucide-react';

function Youtube({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z" />
    </svg>
  );
}

function Instagram({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ============================================================================
// 1. SAMPLE RECIPE DATA (3 Rich 4-Mode Video-to-Kitchen Recipes)
// ============================================================================
const RECIPES = [
  {
    id: 'chole-masala',
    title: 'Punjabi Chole Masala',
    sourceType: 'youtube',
    sourceLabel: 'YouTube • 12m video',
    demoTag: '8h soak warning',
    sourceUrl: 'https://www.youtube.com/watch?v=chole-masala-demo',
    servingsBase: 4,
    realPrepMins: 25,
    realCookMins: 40,
    utensils: ['Pressure Cooker', 'Heavy Kadhai', 'Blender'],
    prerequisites: {
      longTerm: [
        {
          id: 'lt-1',
          task: 'Soak 1 cup raw white chickpeas (chole) in plenty of water overnight',
          durationLabel: '8–10 hrs'
        }
      ],
      shortTerm: [
        {
          id: 'st-1',
          task: 'Boil soaked chickpeas with 1 tea bag, 1 black cardamom & salt (4 whistles)',
          durationLabel: '20 mins'
        },
        {
          id: 'st-2',
          task: 'Reserve the dark boiled chickpea water — do not drain it away!',
          durationLabel: '2 mins'
        }
      ]
    },
    ingredients: [
      { id: 'i1', stage: 'Whole Spices & Base', name: 'Mustard or Vegetable Oil', qty: 3, unit: 'tbsp', isEstimated: false },
      { id: 'i2', stage: 'Whole Spices & Base', name: 'Cumin Seeds (Jeera)', qty: 1, unit: 'tsp', isEstimated: false },
      { id: 'i3', stage: 'Whole Spices & Base', name: 'Red Onions, finely chopped', qty: 2, unit: 'medium', isEstimated: false },
      { id: 'i4', stage: 'Whole Spices & Base', name: 'Ginger-Garlic Paste', qty: 1.5, unit: 'tbsp', isEstimated: false },
      { id: 'i5', stage: 'For Gravy Base', name: 'Ripe Tomatoes (for puree)', qty: 3, unit: 'medium', isEstimated: false },
      { id: 'i6', stage: 'For Gravy Base', name: 'Green Chilies', qty: 2, unit: 'whole', isEstimated: true },
      { id: 'i7', stage: 'For Gravy Base', name: 'Chole Masala Powder', qty: 2, unit: 'tbsp', isEstimated: false },
      { id: 'i8', stage: 'For Gravy Base', name: 'Kashmiri Red Chili Powder', qty: 1, unit: 'tsp', isEstimated: false },
      { id: 'i9', stage: 'Finish', name: 'Boiled Chickpeas (with water)', qty: 2, unit: 'cups', isEstimated: false },
      { id: 'i10', stage: 'Finish', name: 'Amchur (Dry Mango Powder)', qty: 1, unit: 'tsp', isEstimated: false }
    ],
    steps: [
      {
        stepNumber: 1,
        vessel: 'Heavy Kadhai',
        timestamp: '01:14',
        instruction: 'Heat {{3|tbsp|oil}} until shimmering. Add {{1|tsp|cumin seeds}} and let them crackle and turn fragrant.',
        heat: {
          gas: 'Medium Flame',
          induction: '1000W',
          oven: '180°C (Stovetop)',
          airfryer: '180°C (Stovetop)'
        },
        timerSeconds: 45,
        donenessCue: 'Cumin seeds sizzle immediately and darken slightly without burning.',
        visualTheme: 'oil-sizzle',
        parallelTask: null,
        helpTips: [
          { q: 'Oil started smoking?', a: 'Turn heat off for 30 seconds before adding cumin so the spices do not burn.' },
          { q: 'No cumin seeds?', a: 'Use 0.5 tsp roasted cumin powder later with the dry spices.' }
        ]
      },
      {
        stepNumber: 2,
        vessel: 'Heavy Kadhai',
        timestamp: '02:22',
        instruction: 'Add {{2|medium|finely chopped red onions}} with a pinch of salt. Sauté steadily until deep caramel brown.',
        heat: {
          gas: 'Medium-High Flame',
          induction: '1200W',
          oven: '190°C Sauté',
          airfryer: '190°C Sauté'
        },
        timerSeconds: 480,
        donenessCue: 'Onions shrink by half and turn deep caramel brown at the edges.',
        visualTheme: 'onion-caramel',
        parallelTask: 'Blend {{3|medium|tomatoes}} and {{2|whole|green chilies|true}} into a smooth puree.',
        helpTips: [
          { q: 'Onions sticking to pan?', a: 'Splash 1 tbsp of warm water and scrape the browned bits — that adds flavor!' },
          { q: 'How brown is too brown?', a: 'Stop at deep caramel; dark black edges will make the gravy bitter.' }
        ]
      },
      {
        stepNumber: 3,
        vessel: 'Heavy Kadhai',
        timestamp: '04:08',
        instruction: 'Lower heat and stir in {{1.5|tbsp|ginger-garlic paste}}. Cook until the raw pungency completely disappears.',
        heat: {
          gas: 'Low-Medium Flame',
          induction: '600W',
          oven: '150°C',
          airfryer: '150°C'
        },
        timerSeconds: 90,
        donenessCue: 'Aroma shifts from sharp raw garlic to warm and nutty; paste stops sticking.',
        visualTheme: 'paste-cook',
        parallelTask: null,
        helpTips: [
          { q: 'No ginger-garlic paste?', a: 'Finely grate 1 inch fresh ginger and 5 cloves of garlic.' }
        ]
      },
      {
        stepNumber: 4,
        vessel: 'Heavy Kadhai',
        timestamp: '05:45',
        instruction: 'Pour in the fresh tomato puree, {{2|tbsp|chole masala}}, and {{1|tsp|Kashmiri chili powder}}. Cook covered until oil separates.',
        heat: {
          gas: 'Medium-Low Flame',
          induction: '800W',
          oven: '165°C',
          airfryer: '165°C'
        },
        timerSeconds: 420,
        donenessCue: 'Glossy red oil beads visibly separate along the edges of the thick masala.',
        visualTheme: 'oil-separate',
        parallelTask: 'Lightly mash 2 tbsp of the boiled chickpeas with a spoon to thicken the gravy later.',
        helpTips: [
          { q: 'Gravy looks dry?', a: 'Add 2 tbsp of the reserved dark chickpea boiling water to prevent scorching.' },
          { q: 'No Kashmiri chili?', a: 'Use 0.5 tsp paprika + a pinch of cayenne for color without excess heat.' }
        ]
      },
      {
        stepNumber: 5,
        vessel: 'Heavy Kadhai',
        timestamp: '08:30',
        instruction: 'Add {{2|cups|boiled chickpeas}} along with their dark cooking liquid and the mashed chickpeas. Simmer gently.',
        heat: {
          gas: 'Low Flame (Covered)',
          induction: '500W',
          oven: '150°C Covered',
          airfryer: '140°C Simmer'
        },
        timerSeconds: 600,
        donenessCue: 'Gravy thickens enough to coat the back of a spoon; chickpeas are tender.',
        visualTheme: 'simmer-gravy',
        parallelTask: 'Chop fresh cilantro and slice onion rings for garnish.',
        helpTips: [
          { q: 'Gravy is too watery?', a: 'Remove the lid, raise heat to Medium (1200W), and boil uncovered for 3 minutes.' },
          { q: 'Chickpeas still firm?', a: 'Transfer to pressure cooker and give 2 extra whistles on medium flame.' }
        ]
      },
      {
        stepNumber: 6,
        vessel: 'Heavy Kadhai',
        timestamp: '10:50',
        instruction: 'Switch off the heat. Stir in {{1|tsp|amchur powder}} and let it rest covered for 2 minutes before serving.',
        heat: {
          gas: 'Heat OFF',
          induction: 'OFF (0W)',
          oven: 'OFF',
          airfryer: 'OFF'
        },
        timerSeconds: 120,
        donenessCue: 'Rich dark-amber sheen on top; tangy, spiced aroma.',
        visualTheme: 'finish-dish',
        parallelTask: null,
        helpTips: [
          { q: 'No amchur (dry mango powder)?', a: 'Squeeze 1.5 tsp fresh lemon juice right before serving.' }
        ]
      }
    ]
  },
  {
    id: 'chili-garlic-noodles',
    title: '10-Min Chili Garlic Noodles',
    sourceType: 'instagram',
    sourceLabel: 'IG Reel • 45s',
    demoTag: 'Fast wok cook',
    sourceUrl: 'https://www.instagram.com/reel/chili-garlic-noodles-demo/',
    servingsBase: 2,
    realPrepMins: 10,
    realCookMins: 8,
    utensils: ['Large Pot', 'Wok or Wide Pan'],
    prerequisites: {
      longTerm: [],
      shortTerm: [
        {
          id: 'n-st-1',
          task: 'Bring a pot of salted water to a rolling boil for the noodles',
          durationLabel: '6 mins'
        }
      ]
    },
    ingredients: [
      { id: 'ni1', stage: 'Noodles', name: 'Ramen or Hakka Noodles', qty: 200, unit: 'g', isEstimated: false },
      { id: 'ni2', stage: 'For Tadka & Aromatics', name: 'Neutral Oil', qty: 2, unit: 'tbsp', isEstimated: true },
      { id: 'ni3', stage: 'For Tadka & Aromatics', name: 'Garlic Cloves, finely minced', qty: 6, unit: 'cloves', isEstimated: false },
      { id: 'ni4', stage: 'For Tadka & Aromatics', name: 'Red Chili Flakes', qty: 1.5, unit: 'tsp', isEstimated: true },
      { id: 'ni5', stage: 'Sauce Mix', name: 'Dark Soy Sauce', qty: 1.5, unit: 'tbsp', isEstimated: false },
      { id: 'ni6', stage: 'Sauce Mix', name: 'Rice Vinegar', qty: 1, unit: 'tsp', isEstimated: true },
      { id: 'ni7', stage: 'Sauce Mix', name: 'Spring Onions, sliced', qty: 3, unit: 'stalks', isEstimated: true }
    ],
    steps: [
      {
        stepNumber: 1,
        vessel: 'Large Pot',
        timestamp: '00:08',
        instruction: 'Boil {{200|g|noodles}} until just al dente (1 min less than package). Reserve 0.5 cup noodle water before draining.',
        heat: {
          gas: 'High Flame',
          induction: '1800W',
          oven: 'Stovetop Req.',
          airfryer: 'Stovetop Req.'
        },
        timerSeconds: 210,
        donenessCue: 'Noodles have a slight chew in the center — not mushy.',
        visualTheme: 'simmer-gravy',
        parallelTask: 'Mix {{1.5|tbsp|soy sauce}} and {{1|tsp|rice vinegar|true}} in a small bowl.',
        helpTips: [
          { q: 'Forgot to save noodle water?', a: 'Use warm tap water with a tiny pinch of cornstarch or plain warm water.' }
        ]
      },
      {
        stepNumber: 2,
        vessel: 'Wok or Wide Pan',
        timestamp: '00:21',
        instruction: 'Heat {{2|tbsp|neutral oil|true}} until very hot. Add {{6|cloves|minced garlic}} and {{1.5|tsp|chili flakes|true}} and toss rapidly.',
        heat: {
          gas: 'High Flame',
          induction: '1600W',
          oven: '200°C',
          airfryer: '200°C'
        },
        timerSeconds: 35,
        donenessCue: 'Oil turns vibrant red and garlic smells toasted — stop BEFORE garlic turns brown!',
        visualTheme: 'oil-sizzle',
        parallelTask: null,
        helpTips: [
          { q: 'Garlic browning too fast?', a: 'Immediately dump in the noodles and 2 tbsp noodle water to halt cooking.' }
        ]
      },
      {
        stepNumber: 3,
        vessel: 'Wok or Wide Pan',
        timestamp: '00:34',
        instruction: 'Toss in drained noodles, the soy-vinegar mix, and a splash of noodle water. Stir-fry aggressively until glossy.',
        heat: {
          gas: 'High Flame',
          induction: '1800W',
          oven: '200°C',
          airfryer: '200°C'
        },
        timerSeconds: 90,
        donenessCue: 'Every strand is evenly coated in a shiny, reddish-brown glaze with no pooling liquid.',
        visualTheme: 'finish-dish',
        parallelTask: null,
        helpTips: [
          { q: 'Too spicy?', a: 'Stir in 1 tsp peanut butter or 0.5 tsp honey to balance the chili heat.' }
        ]
      }
    ]
  },
  {
    id: 'garlic-butter-paneer',
    title: 'Crispy Garlic Butter Paneer',
    sourceType: 'instagram',
    sourceLabel: 'IG Reel • 55s',
    demoTag: 'Induction/Gas friendly',
    sourceUrl: 'https://www.instagram.com/reel/crispy-garlic-butter-paneer/',
    servingsBase: 2,
    realPrepMins: 12,
    realCookMins: 15,
    utensils: ['Non-stick Skillet', 'Mixing Bowl'],
    prerequisites: {
      longTerm: [],
      shortTerm: [
        {
          id: 'p-st-1',
          task: 'Pat paneer cubes completely dry with a kitchen towel so they crisp up',
          durationLabel: '3 mins'
        },
        {
          id: 'p-st-2',
          task: 'Bring butter to room temperature for smooth tossing',
          durationLabel: '10 mins'
        }
      ]
    },
    ingredients: [
      { id: 'pi1', stage: 'Paneer Coating', name: 'Paneer Cubes (1-inch)', qty: 250, unit: 'g', isEstimated: false },
      { id: 'pi2', stage: 'Paneer Coating', name: 'Cornstarch (Cornflour)', qty: 2, unit: 'tbsp', isEstimated: false },
      { id: 'pi3', stage: 'Paneer Coating', name: 'Black Pepper & Salt', qty: 0.5, unit: 'tsp', isEstimated: true },
      { id: 'pi4', stage: 'Garlic Butter Glaze', name: 'Salted Butter', qty: 2, unit: 'tbsp', isEstimated: false },
      { id: 'pi5', stage: 'Garlic Butter Glaze', name: 'Garlic Cloves, finely chopped', qty: 5, unit: 'cloves', isEstimated: false },
      { id: 'pi6', stage: 'Garlic Butter Glaze', name: 'Chili Flakes & Oregano', qty: 1, unit: 'tsp', isEstimated: true },
      { id: 'pi7', stage: 'Garlic Butter Glaze', name: 'Fresh Coriander, chopped', qty: 2, unit: 'tbsp', isEstimated: true }
    ],
    steps: [
      {
        stepNumber: 1,
        vessel: 'Mixing Bowl',
        timestamp: '00:11',
        instruction: 'Toss dry {{250|g|paneer cubes}} with {{2|tbsp|cornstarch}} and {{0.5|tsp|pepper & salt|true}} until every cube has a light dusty coat.',
        heat: {
          gas: 'No Heat (Prep)',
          induction: 'OFF (0W)',
          oven: 'Preheat 200°C',
          airfryer: 'Preheat 190°C'
        },
        timerSeconds: null,
        donenessCue: 'Paneer looks evenly matte white with no wet clumps.',
        visualTheme: 'paste-cook',
        parallelTask: null,
        helpTips: [
          { q: 'No cornstarch?', a: 'Use rice flour or all-purpose flour (maida) for a similar crisp crust.' }
        ]
      },
      {
        stepNumber: 2,
        vessel: 'Non-stick Skillet',
        timestamp: '00:26',
        instruction: 'Pan-sear coated paneer in 1 tbsp oil (or Air Fry) undisturbed until golden-crisp on all sides.',
        heat: {
          gas: 'Medium-High Flame',
          induction: '1200W',
          oven: '200°C (12 mins)',
          airfryer: '190°C (8 mins)'
        },
        timerSeconds: 240,
        donenessCue: 'Crisp golden-brown crust on edges; paneer springs back softly inside.',
        visualTheme: 'onion-caramel',
        parallelTask: 'Finely chop {{5|cloves|garlic}} and {{2|tbsp|fresh coriander|true}}.',
        helpTips: [
          { q: 'Paneer sticking to pan?', a: 'Wait 90 seconds before flipping — it releases naturally once a crust forms.' }
        ]
      },
      {
        stepNumber: 3,
        vessel: 'Non-stick Skillet',
        timestamp: '00:44',
        instruction: 'Lower heat, melt {{2|tbsp|butter}}, and sauté {{5|cloves|chopped garlic}} with {{1|tsp|chili flakes & oregano|true}}. Toss in crispy paneer & {{2|tbsp|coriander|true}}.',
        heat: {
          gas: 'Low Flame',
          induction: '500W',
          oven: '150°C',
          airfryer: 'Toss in Bowl'
        },
        timerSeconds: 60,
        donenessCue: 'Butter foams gently, garlic turns fragrant pale gold, and paneer is glossy.',
        visualTheme: 'finish-dish',
        parallelTask: null,
        helpTips: [
          { q: 'Butter browning too quickly?', a: 'Add 1 tsp neutral oil alongside the butter to raise its smoke point.' }
        ]
      }
    ]
  }
];

const PIPELINE_STEPS = [
  'Fetching video stream & caption...',
  'Scanning audio & on-screen text for quantities...',
  'Detecting hidden prep & soaking times...',
  'Mapping Gas / Induction heat & building hands-free steps...'
];

// ============================================================================
// 2. UTILITY FUNCTIONS (Quantity Scaling, Time Formatting, Web Audio Chimes)
// ============================================================================
function formatQuantity(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = rounded - whole;

  const fracMap = [
    { val: 0.25, str: '¼' },
    { val: 0.33, str: '⅓' },
    { val: 0.5, str: '½' },
    { val: 0.67, str: '⅔' },
    { val: 0.75, str: '¾' }
  ];

  for (const f of fracMap) {
    if (Math.abs(frac - f.val) < 0.06) {
      return whole > 0 ? `${whole}${f.str}` : f.str;
    }
  }
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded}`;
}

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function hostedWithoutServer() {
  return typeof location !== 'undefined' && location.hostname.endsWith('github.io');
}

const STATIC_HOST_MESSAGE =
  'This public page can open the sample dishes below. It cannot read a new link. GitHub only hosts the screen, and it refuses that request with 405. Run pnpm dev on your computer to paste a real video.';

async function postJson(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      response.status === 405
        ? STATIC_HOST_MESSAGE
        : data?.error || 'Could not read that link.',
    );
    error.needsCaption = data?.needsCaption === true;
    throw error;
  }
  return data;
}

function isThinSource(source) {
  const text = `${source?.description || ''} ${source?.captionText || ''}`;
  return text.split(/\s+/).filter(Boolean).length < 80;
}

function toCookFlowRecipe(recipe) {
  const servingsBase = recipe.servings?.count || 2;
  return {
    id: recipe.id,
    title: recipe.dishName,
    sourceType: recipe.source?.platform || 'youtube',
    sourceLabel: recipe.readFrom || 'Video',
    demoTag: recipe.confidence || 'extracted',
    sourceUrl: recipe.source?.url || '',
    live: true,
    servingsBase,
    realPrepMins: recipe.prepMin || recipe.totalTimeMin || 15,
    realCookMins: recipe.cookMin || recipe.totalTimeMin || 20,
    utensils: recipe.utensils?.length ? recipe.utensils : ['Pan'],
    prerequisites: {
      longTerm: (recipe.longPrep || []).map((task) => ({
        id: task.id,
        task: task.task,
        durationLabel: 'Hours ahead',
      })),
      shortTerm: (recipe.shortPrep || []).map((task) => ({
        id: task.id,
        task: task.task,
        durationLabel: 'Before the stove',
      })),
    },
    ingredients: (recipe.ingredients || []).map((item) => ({
      id: item.id,
      stage:
        item.kind === 'estimated'
          ? 'Estimated'
          : item.kind === 'to_taste'
          ? 'To taste'
          : item.kind === 'unspecified'
          ? 'Not specified'
          : 'Measured',
      name: item.preparation ? `${item.name}, ${item.preparation}` : item.name,
      qty: item.quantity ?? 0,
      unit: item.unit || (item.kind === 'to_taste' ? 'to taste' : ''),
      isEstimated: item.kind === 'estimated' || item.kind === 'unspecified',
    })),
    steps: (recipe.steps || []).map((step, index) => ({
      id: step.id || `step-${index + 1}`,
      stepNumber: index + 1,
      vessel: step.vessel || 'Pan',
      timestamp: step.timestampSec != null ? formatTime(step.timestampSec) : '—',
      instruction: step.instruction,
      heat: {
        gas: step.heat?.gas || null,
        induction: step.heat?.induction || null,
        oven: step.heat?.oven || null,
        airfryer: step.heat?.airfryer || null,
      },
      timerSeconds: step.timer?.seconds || null,
      clipAt: step.timestampSec ?? null,
      donenessCue: step.doneness || 'Watch the color and the texture.',
      visualTheme: 'oil-separate',
      parallelTask: step.parallelNote,
      helpTips: (recipe.assumptions || []).slice(0, 2).map((note) => ({
        q: 'Anything guessed?',
        a: note,
      })).concat(
        recipe.assumptions?.length
          ? []
          : [{ q: 'Not sure about an amount?', a: 'If it is marked estimated, taste as you go. Do not treat it as exact.' }],
      ),
    })),
  };
}

const HEAT_PLACEHOLDER = /as shown|stovetop|not mentioned|^off$|n\/a/i;

function namedHeat(step, equipment) {
  const raw = step?.heat?.[equipment];
  if (!raw || HEAT_PLACEHOLDER.test(String(raw))) return null;
  return String(raw);
}

function videoHeat(step) {
  const gas = namedHeat(step, 'gas');
  const induction = namedHeat(step, 'induction');
  const oven = namedHeat(step, 'oven');
  const air = namedHeat(step, 'airfryer');
  if (gas && induction && /w|watt/i.test(induction) && !/watt/i.test(gas)) {
    return { label: 'Gas', text: gas };
  }
  if (gas) return { label: 'Gas', text: gas };
  if (induction) return { label: 'Induction', text: induction };
  if (oven) return { label: 'Oven', text: oven };
  if (air) return { label: 'Air fryer', text: air };
  return null;
}

function recipeHeatLine(recipe) {
  const bySource = new Map();
  for (const step of recipe?.steps || []) {
    const heat = videoHeat(step);
    if (!heat) continue;
    const list = bySource.get(heat.label) || [];
    if (!list.includes(heat.text)) list.push(heat.text);
    bySource.set(heat.label, list);
  }
  if (!bySource.size) return '';
  return [...bySource.entries()].map(([label, texts]) => `${label}: ${texts.join(', ')}`).join(' · ');
}

function statedSeconds(text) {
  const source = String(text || '');
  const hour = source.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/i);
  if (hour) return Math.round(Number(hour[1]) * 3600);
  const min = source.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?)\b/i);
  if (min) return Math.round(Number(min[1]) * 60);
  const sec = source.match(/(\d+)\s*(?:seconds?|secs?)\b/i);
  if (sec) return Number(sec[1]);
  return null;
}

function guideSeconds(text) {
  const line = String(text || '').toLowerCase();
  if (/simmer|boil|pressure|gravy|stew|steam/.test(line)) return 600;
  if (/caramel|brown/.test(line) && /onion/.test(line)) return 480;
  if (/saut[eé]|fry|roast|toast|cook the/.test(line)) return 180;
  if (/rest|cool|set aside/.test(line)) return 120;
  return 90;
}

function stepClock(step) {
  if (step?.timerSeconds) return step.timerSeconds;
  return statedSeconds(step?.instruction) || statedSeconds(step?.donenessCue) || guideSeconds(step?.instruction);
}

function screenFromSpeech(text) {
  const cmd = String(text || '').toLowerCase().replace(/[?.!,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cmd || cmd.split(' ').length > 10) return null;
  if (/\bhow (much|many)\b/.test(cmd)) return null;
  if (/\b(prep check|reality check|go to prep|open prep|show ingredients|ingredient list|ingredients|samaan|cheezein)\b/.test(cmd) || cmd === 'prep') {
    return 'prep';
  }
  if (/\b(cook mode|go to cook|open cook|back to cook|back to cooking|start cooking|hands free)\b/.test(cmd)) {
    return 'cook';
  }
  if (/\b(new link|start over|go home)\b/.test(cmd)) return 'landing';
  return null;
}

function isStopPhrase(text) {
  const cmd = String(text || '').toLowerCase().replace(/[?.!,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cmd || cmd.split(' ').length > 6) return false;
  return /\b(stop|ruko|bas|chup|band karo|stop it|stop talking|stop timer)\b/.test(cmd);
}

function pickSpeakableVoice(voices) {
  const list = voices || [];
  const indian = list.filter((voice) => /^en-IN|^hi/i.test(voice.lang || '') && !/premium/i.test(voice.name || ''));
  return (
    indian.find((voice) => /rishi/i.test(voice.name || '')) ||
    indian.find((voice) => /veena|lekha|heera/i.test(voice.name || '')) ||
    indian.find((voice) => voice.localService) ||
    indian[0] ||
    list.find((voice) => /rishi|veena/i.test(voice.name || '')) ||
    list.find((voice) => voice.localService && voice.name === 'Daniel') ||
    list.find((voice) => voice.localService && /^en/i.test(voice.lang || '') && !/premium/i.test(voice.name || '')) ||
    null
  );
}

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (offset, text) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function downsample(input, inputRate, outputRate) {
  if (outputRate >= inputRate) return input;
  const ratio = inputRate / outputRate;
  const length = Math.floor(input.length / ratio);
  const output = new Float32Array(length);
  for (let i = 0; i < length; i++) output[i] = input[Math.floor(i * ratio)];
  return output;
}

function nudgeSpeech(synth) {
  try {
    synth.pause();
    synth.resume();
  } catch {}
}

function detectPlatform(url) {
  const lower = (url || '').toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('instagram.com/reel') || lower.includes('instagram.com')) return 'instagram';
  return null;
}

function narrateStep(step, scale) {
  const action = instructionToPlainText(step.instruction, scale).replace(/\s+/g, ' ').trim();
  const sentence = /[.!?]$/.test(action) ? action : `${action}.`;
  const openers = ['Okay.', 'Right, next.', 'Stay with this.', 'Here is the part that matters.'];
  const opener = openers[(step.stepNumber - 1) % openers.length];
  const parts = [opener, sentence];
  const heat = videoHeat(step);
  if (heat) parts.push(`The video uses ${heat.label.toLowerCase()}, ${heat.text}.`);
  if (step.donenessCue && !/watch the color/i.test(step.donenessCue)) {
    const cue = step.donenessCue.replace(/\.$/, '');
    parts.push(`You are done when ${cue.charAt(0).toLowerCase()}${cue.slice(1)}.`);
  }
  if (step.parallelTask && step.timerSeconds > 180) {
    const side = instructionToPlainText(step.parallelTask, scale).replace(/\s+/g, ' ').trim();
    parts.push(`While that cooks, ${side.charAt(0).toLowerCase()}${side.slice(1)}`);
  }
  return parts.join(' ');
}

function timestampToSeconds(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.floor(value));
  if (!value || value === '—') return 0;
  const parts = String(value).split(':').map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0] || 0;
}

function instructionToPlainText(template, scale) {
  return template.replace(/\{\{([^}]+)\}\}/g, (_, token) => {
    const [rawQty, unit, name] = token.split('|');
    const scaled = parseFloat(rawQty) * scale;
    return `${formatQuantity(scaled)} ${unit} ${name}`;
  });
}

function renderScaledInstruction(template, scale) {
  const parts = template.split(/(\{\{[^}]+\}\})/g);
  return parts.map((part, idx) => {
    if (part.startsWith('{{') && part.endsWith('}}')) {
      const inner = part.slice(2, -2);
      const [rawQty, unit, name, estFlag] = inner.split('|');
      const scaled = parseFloat(rawQty) * scale;
      const isEst = estFlag === 'true';
      return (
        <span
          key={idx}
          className="inline-flex items-baseline gap-1 px-2 py-0.5 mx-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold whitespace-nowrap"
        >
          <span>
            {isEst ? '~' : ''}
            {formatQuantity(scaled)} {unit}
          </span>
          <span className="text-amber-50 font-semibold">{name}</span>
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function playKitchenChime(type = 'tap') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const playTone = (freq, startOffset, duration, vol = 0.25, wave = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration);
    };

    if (type === 'amber') {
      playTone(587.33, 0, 0.35, 0.2, 'sine');
      playTone(880, 0.18, 0.45, 0.18, 'sine');
    } else if (type === 'red') {
      playTone(880, 0, 0.18, 0.28, 'triangle');
      playTone(880, 0.22, 0.18, 0.28, 'triangle');
      playTone(1046.5, 0.46, 0.25, 0.3, 'triangle');
    } else if (type === 'done') {
      playTone(523.25, 0, 0.25, 0.25, 'sine');
      playTone(659.25, 0.15, 0.25, 0.25, 'sine');
      playTone(783.99, 0.3, 0.5, 0.3, 'sine');
    } else {
      playTone(660, 0, 0.12, 0.12, 'sine');
    }
  } catch {
    // Ignore autoplay blocks
  }
}

// ============================================================================
// 3. VISUAL DONENESS PREVIEW SVG COMPONENT
// ============================================================================
function VisualDonenessPreview({ theme, isPlaying }) {
  const palettes = {
    'oil-sizzle': { bg: '#291d12', ring: '#f59e0b', core: '#fbbf24' },
    'onion-caramel': { bg: '#2b190d', ring: '#b45309', core: '#d97706' },
    'paste-cook': { bg: '#261e12', ring: '#ca8a04', core: '#eab308' },
    'oil-separate': { bg: '#301410', ring: '#dc2626', core: '#ea580c' },
    'simmer-gravy': { bg: '#29150d', ring: '#c2410c', core: '#f97316' },
    'finish-dish': { bg: '#26170c', ring: '#d97706', core: '#16a34a' }
  };
  const p = palettes[theme] || palettes['oil-separate'];

  return (
    <div
      className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/15 flex items-center justify-center"
      style={{ backgroundColor: p.bg }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="32" r="24" fill={p.ring} opacity="0.3" />
        <circle
          cx="32"
          cy="32"
          r={isPlaying ? '19' : '16'}
          fill={p.core}
          opacity="0.85"
          className={isPlaying ? 'animate-pulse' : ''}
        />
        <circle cx="22" cy="24" r="3" fill="#fef3c7" className={isPlaying ? 'animate-bounce' : ''} />
        <circle cx="42" cy="28" r="2.5" fill="#fde68a" className={isPlaying ? 'animate-ping' : ''} />
        <circle cx="34" cy="42" r="3.5" fill="#fed7aa" className={isPlaying ? 'animate-pulse' : ''} />
      </svg>
      {isPlaying && (
        <span className="absolute bottom-0.5 inset-x-0 text-[8px] text-center font-bold uppercase tracking-wider bg-black/75 text-amber-300 py-0.5">
          4s Loop
        </span>
      )}
    </div>
  );
}

// ============================================================================
// 4. MAIN APP COMPONENT
// ============================================================================
export default function App() {
  // Navigation Screen State: 'landing' | 'prep' | 'cook'
  const [screen, setScreen] = useState('landing');

  // Screen 1: URL Input & Extraction Loader State
  const [urlInput, setUrlInput] = useState('');
  const [showCaptionFallback, setShowCaptionFallback] = useState(false);
  const [captionInput, setCaptionInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStage, setExtractionStage] = useState(0);

  // Active Recipe State
  const [activeRecipe, setActiveRecipe] = useState(RECIPES[0]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Kitchen Preferences
  const [scale, setScale] = useState(1); // 0.5 | 1 | 2

  // Prep Checklists State
  const [checkedItems, setCheckedItems] = useState({});
  const [longPrepExpanded, setLongPrepExpanded] = useState(true);

  // Cook Mode State
  const [timers, setTimers] = useState({});
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [showClipPreview, setShowClipPreview] = useState(false);
  const [clipStatus, setClipStatus] = useState('idle');
  const [moments, setMoments] = useState({});
  const [momentsStatus, setMomentsStatus] = useState('idle');
  const [helpOpen, setHelpOpen] = useState(false);

  // Voice & Audio State
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.getVoices();
    const load = () => synth.getVoices();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, []);

  useEffect(() => {
    if (!activeRecipe?.live || !activeRecipe.sourceUrl) {
      setMoments({});
      setMomentsStatus('idle');
      return;
    }
    let cancelled = false;
    setMoments({});
    setMomentsStatus('loading');
    postJson('/api/moments', {
      url: activeRecipe.sourceUrl,
      steps: (activeRecipe.steps || []).map((item) => ({
        id: item.id || String(item.stepNumber),
        instruction: item.instruction,
        hintSec: item.clipAt ?? null,
      })),
    })
      .then((data) => {
        if (cancelled) return;
        setMoments(data?.moments || {});
        setMomentsStatus(data?.aligned === false ? 'error' : 'ready');
      })
      .catch(() => {
        if (!cancelled) setMomentsStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [activeRecipe]);

  const detectedPlatform = detectPlatform(urlInput);
  const step = activeRecipe.steps[currentStepIdx] || activeRecipe.steps[0];
  const activeStepTimer = timers[step.stepNumber];

  // ==========================================================================
  // SCREEN 1 ACTIONS: CLIPBOARD PASTE & 4-STEP EXTRACTION PIPELINE
  // ==========================================================================
  const handlePasteFromClipboard = async () => {
    setInputError('');
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrlInput(text.trim());
          return;
        }
      }
      // Graceful fallback if clipboard is empty or permission denied
      setUrlInput('https://www.instagram.com/reel/chili-garlic-noodles-demo/');
    } catch {
      setUrlInput('https://www.youtube.com/watch?v=chole-masala-demo');
    }
  };

  const runExtractionPipeline = (targetRecipe, customSourceUrl = null) => {
    setInputError('');
    setIsExtracting(true);
    setExtractionStage(0);

    const finalRecipe = customSourceUrl
      ? {
          ...targetRecipe,
          sourceUrl: customSourceUrl,
          sourceType: detectPlatform(customSourceUrl) || targetRecipe.sourceType,
          sourceLabel:
            detectPlatform(customSourceUrl) === 'youtube'
              ? 'YouTube Video'
              : detectPlatform(customSourceUrl) === 'instagram'
              ? 'Instagram Reel'
              : 'Custom Recipe'
        }
      : targetRecipe;

    // 4-step animated pipeline (~2.8s total)
    const t1 = setTimeout(() => setExtractionStage(1), 650);
    const t2 = setTimeout(() => setExtractionStage(2), 1350);
    const t3 = setTimeout(() => setExtractionStage(3), 2050);
    const t4 = setTimeout(() => {
      setActiveRecipe(finalRecipe);
      setCurrentStepIdx(0);
      setTimers({});
      setCheckedItems({});
      setShowClipPreview(false);
      setHelpOpen(false);
      setIsExtracting(false);
      setScreen('prep');
    }, 2800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  };

  const handleSubmitUrl = async (e) => {
    e.preventDefault();
    const trimmedUrl = urlInput.trim();
    const trimmedCaption = captionInput.trim();

    if (!trimmedUrl && !trimmedCaption) {
      setInputError('Paste a YouTube or Instagram Reel link (or tap a demo below).');
      return;
    }

    if (!trimmedUrl) {
      setInputError('Paste the video link too, then the caption if the reel is blocked.');
      return;
    }

    if (hostedWithoutServer()) {
      setInputError(STATIC_HOST_MESSAGE);
      return;
    }

    setInputError('');
    setIsExtracting(true);
    setExtractionStage(0);

    try {
      if (trimmedCaption.split(/\s+/).filter(Boolean).length >= 20) {
        setExtractionStage(2);
        const cooked = await postJson('/api/caption', { url: trimmedUrl, caption: trimmedCaption });
        setExtractionStage(3);
        applyExtracted(cooked.recipe);
        return;
      }

      const first = await postJson('/api/source', { url: trimmedUrl });
      if (first.cached && first.recipe) {
        setExtractionStage(3);
        applyExtracted(first.recipe);
        return;
      }

      let source = first.source;
      setExtractionStage(1);
      if (isThinSource(source)) {
        const heard = await postJson('/api/transcribe', { source });
        source = heard.source;
        setExtractionStage(2);
        if (isThinSource(source)) {
          const seen = await postJson('/api/frames', { source });
          source = seen.source;
        }
      }
      setExtractionStage(3);
      const cooked = await postJson('/api/structure', { source });
      applyExtracted(cooked.recipe);
    } catch (err) {
      setIsExtracting(false);
      const blocked = /sign in to confirm|not a bot/i.test(err.message || '');
      if (blocked) {
        err.needsCaption = true;
        err.message =
          'YouTube blocked this server from reading that video. You do not need to sign in. Paste the description below.';
      }
      if (err.needsCaption) setShowCaptionFallback(true);
      setInputError(err.message || 'Could not read that link.');
    }
  };

  const applyExtracted = (recipe) => {
    setActiveRecipe(toCookFlowRecipe(recipe));
    setCurrentStepIdx(0);
    setTimers({});
    setCheckedItems({});
    setShowClipPreview(false);
    setHelpOpen(false);
    setIsExtracting(false);
    setScreen('prep');
  };

  const handleSelectDemo = (demoRecipe) => {
    setUrlInput(demoRecipe.sourceUrl);
    runExtractionPipeline(demoRecipe);
  };

  const handleReturnToLanding = () => {
    setMicEnabled(false);
    setHelpOpen(false);
    setScreen('landing');
  };

  // ==========================================================================
  // SCREEN WAKE LOCK API (Active in Cook Mode)
  // ==========================================================================
  useEffect(() => {
    let active = true;
    const manageWakeLock = async () => {
      if (screen !== 'cook') {
        if (wakeLockRef.current) {
          try {
            await wakeLockRef.current.release();
          } catch {}
          wakeLockRef.current = null;
        }
        setWakeLockActive(false);
        return;
      }
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          if (active) setWakeLockActive(true);
        } else {
          if (active) setWakeLockActive(true);
        }
      } catch {
        if (active) setWakeLockActive(true);
      }
    };

    manageWakeLock();
    return () => {
      active = false;
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, [screen]);

  // ==========================================================================
  // PERSISTENT MULTI-TIMER ENGINE + AMBER/RED AUDIO TRIGGERS
  // ==========================================================================
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        let changed = false;
        const next = { ...prev };

        Object.keys(next).forEach((key) => {
          const t = next[key];
          if (t.isRunning && t.remaining > 0) {
            changed = true;
            const newRem = t.remaining - 1;
            let firedAmber = t.firedAmber;
            let firedRed = t.firedRed;
            let firedDone = t.firedDone;

            if (newRem <= 60 && newRem > 30 && !firedAmber) {
              firedAmber = true;
              playKitchenChime('amber');
            }
            if (newRem <= 30 && newRem > 0 && !firedRed) {
              firedRed = true;
              playKitchenChime('red');
            }
            if (newRem === 0 && !firedDone) {
              firedDone = true;
              playKitchenChime('done');
            }

            next[key] = {
              ...t,
              remaining: newRem,
              isRunning: newRem > 0,
              firedAmber,
              firedRed,
              firedDone
            };
          }
        });

        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const activeTimerList = Object.entries(timers).map(([stepNum, data]) => ({
    stepNumber: Number(stepNum),
    ...data
  }));

  let alertLevel = 'none';
  for (const t of activeTimerList) {
    if (t.alertDismissed) continue;
    if (t.remaining === 0 && t.firedDone) {
      alertLevel = 'done';
      break;
    }
    if (t.isRunning && t.remaining <= 30 && t.remaining > 0) {
      alertLevel = 'red';
      break;
    }
    if (t.isRunning && t.remaining <= 60 && t.remaining > 30 && alertLevel === 'none') {
      alertLevel = 'amber';
    }
  }

  // Timer Controls
  const startOrResumeTimer = useCallback(
    (stepNum = step.stepNumber, totalSecs = step.timerSeconds) => {
      if (!totalSecs) return;
      playKitchenChime('tap');
      setTimers((prev) => {
        const existing = prev[stepNum];
        if (existing && existing.remaining > 0) {
          return {
            ...prev,
            [stepNum]: { ...existing, isRunning: true, alertDismissed: false }
          };
        }
        return {
          ...prev,
          [stepNum]: {
            remaining: totalSecs,
            total: totalSecs,
            isRunning: true,
            alertDismissed: false,
            firedAmber: totalSecs <= 60,
            firedRed: totalSecs <= 30,
            firedDone: false
          }
        };
      });
    },
    [step.stepNumber, step.timerSeconds]
  );

  const pauseTimer = useCallback(
    (stepNum = step.stepNumber) => {
      setTimers((prev) => {
        if (!prev[stepNum]) return prev;
        return {
          ...prev,
          [stepNum]: { ...prev[stepNum], isRunning: false }
        };
      });
    },
    [step.stepNumber]
  );

  const resetTimer = useCallback((stepNum) => {
    setTimers((prev) => {
      const copy = { ...prev };
      delete copy[stepNum];
      return copy;
    });
  }, []);

  const skipTimerTo = (stepNum, targetSeconds) => {
    setTimers((prev) => {
      const existing = prev[stepNum] || { total: step.timerSeconds || 120 };
      return {
        ...prev,
        [stepNum]: {
          ...existing,
          remaining: targetSeconds,
          isRunning: true,
          alertDismissed: false,
          firedAmber: targetSeconds < 60,
          firedRed: targetSeconds < 30,
          firedDone: false
        }
      };
    });
  };

  const dismissAllAlerts = useCallback(() => {
    setTimers((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        next[k] = { ...next[k], alertDismissed: true };
      });
      return next;
    });
  }, []);

  // ==========================================================================
  // SPEECH SYNTHESIS & VOICE COMMANDS
  // ==========================================================================
  const speakToken = useRef(0);
  const speakTimers = useRef([]);
  const speakingRef = useRef(false);
  const lastSpokenRef = useRef('');

  const speak = useCallback((text) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      setVoiceFeedback('This browser cannot read aloud.');
      return;
    }
    speakTimers.current.forEach((id) => window.clearTimeout(id));
    speakTimers.current = [];
    const token = speakToken.current + 1;
    speakToken.current = token;
    const line = String(text || '').replace(/\s+/g, ' ').trim();
    if (!line) return;

    speakingRef.current = true;
    lastSpokenRef.current = line;
    try {
      synth.pause();
      synth.cancel();
    } catch {}

    const utter = new SpeechSynthesisUtterance(line);
    utter.rate = 0.92;
    utter.volume = 1;
    utter.lang = 'en-IN';
    const voice = pickSpeakableVoice(synth.getVoices());
    if (voice) utter.voice = voice;
    let started = false;
    const releaseMic = () => {
      if (token !== speakToken.current) return;
      speakingRef.current = false;
      if (micEnabled && screen !== 'landing') {
        try {
          recognitionRef.current?.start();
        } catch {}
      }
    };
    utter.onstart = () => {
      started = true;
    };
    utter.onerror = (event) => {
      if (token !== speakToken.current) return;
      const code = event?.error;
      if (code === 'interrupted' || code === 'canceled' || code === 'aborted') return;
      releaseMic();
      if (code === 'not-allowed') {
        setVoiceFeedback('Chrome blocked the voice. Tap the speaker. If it stays quiet, click the lock by the address bar and set Sound to Allow.');
        return;
      }
      setVoiceFeedback('Chrome blocked the voice. Tap the speaker button once.');
    };
    utter.onend = releaseMic;

    const later = (fn, ms) => {
      const id = window.setTimeout(fn, ms);
      speakTimers.current.push(id);
    };
    const start = () => {
      if (token !== speakToken.current) return;
      try {
        synth.cancel();
      } catch {}
      synth.resume();
      synth.speak(utter);
      // Chrome on Mac keeps the old line going unless the engine is cut, then nudged.
      later(() => {
        if (token !== speakToken.current) return;
        nudgeSpeech(synth);
      }, 50);
      later(() => {
        if (token !== speakToken.current || started) return;
        nudgeSpeech(synth);
      }, 250);
      later(() => {
        if (token !== speakToken.current || started) return;
        releaseMic();
      }, 900);
    };
    const keepAlive = window.setInterval(() => {
      if (token !== speakToken.current || !synth.speaking) {
        window.clearInterval(keepAlive);
        return;
      }
      nudgeSpeech(synth);
    }, 10000);
    later(start, 70);
  }, [micEnabled, screen]);

  const speakStep = useCallback((stepObj) => {
    speak(narrateStep(stepObj, scale));
  }, [scale, speak]);

  const goNextStep = useCallback(() => {
    const next = Math.min(activeRecipe.steps.length - 1, currentStepIdx + 1);
    setShowClipPreview(false);
    setClipStatus('idle');
    setCurrentStepIdx(next);
    if (readAloudEnabled) speakStep(activeRecipe.steps[next]);
  }, [activeRecipe.steps, currentStepIdx, readAloudEnabled, speakStep]);

  const goPrevStep = useCallback(() => {
    const next = Math.max(0, currentStepIdx - 1);
    setShowClipPreview(false);
    setClipStatus('idle');
    setCurrentStepIdx(next);
    if (readAloudEnabled) speakStep(activeRecipe.steps[next]);
  }, [activeRecipe.steps, currentStepIdx, readAloudEnabled, speakStep]);

  const answerQuestion = useCallback(
    async (question) => {
      const heat = videoHeat(step);
      const amount = question.match(/how (?:much|many)\s+(.+)/);
      if (amount) {
        const needle = amount[1].replace(/[?.]/g, '').trim();
        const found = (activeRecipe.ingredients || []).find((item) => {
          const name = item.name.toLowerCase();
          return needle.includes(name) || name.includes(needle);
        });
        const reply = found
          ? `The video uses ${formatQuantity(found.qty * scale)} ${found.unit} ${found.name}.`
          : "I'm not sure. The video didn't name that amount. Check the original recipe.";
        setVoiceFeedback(reply);
        speak(reply);
        return;
      }
      if (/\b(heat|flame|how hot|temperature|watt)\b/.test(question)) {
        const reply = heat
          ? `The video uses ${heat.label.toLowerCase()}, ${heat.text}.`
          : "The video didn't name a heat for this step. Check the original recipe.";
        setVoiceFeedback(reply);
        speak(reply);
        return;
      }
      if (/\b(done|doneness|how do i know|is it ready)\b/.test(question) && step.donenessCue) {
        const reply = `You're done when ${step.donenessCue.charAt(0).toLowerCase()}${step.donenessCue.slice(1)}`;
        setVoiceFeedback(reply);
        speak(reply);
        return;
      }

      setVoiceFeedback('Checking the recipe…');
      speak('Let me check the recipe.');
      try {
        const data = await postJson('/api/ask', {
          question,
          dish: activeRecipe.title,
          step: instructionToPlainText(step.instruction, scale),
          heat: heat ? `${heat.label}, ${heat.text}` : '',
          doneness: step.donenessCue || '',
          ingredients: (activeRecipe.ingredients || []).map(
            (item) => `${formatQuantity(item.qty)} ${item.unit} ${item.name}`
          ),
          steps: (activeRecipe.steps || []).map((item) => instructionToPlainText(item.instruction, 1)),
        });
        const reply = data?.answer || "I'm not sure. The video didn't cover that. Check the original recipe.";
        setVoiceFeedback(reply);
        speak(reply);
      } catch {
        const reply = "I'm not sure. The video didn't cover that. Check the original recipe.";
        setVoiceFeedback(reply);
        speak(reply);
      }
    },
    [activeRecipe, scale, speak, step]
  );

  const handleVoiceCommand = useCallback(
    (rawTranscript) => {
      const cmd = rawTranscript.toLowerCase().replace(/[?.!]/g, '').trim();
      setVoiceFeedback(`Heard: "${cmd}"`);
      const screenTarget = screenFromSpeech(cmd);
      if (screenTarget === 'prep') {
        setScreen('prep');
        speak('Opening prep check. Your ingredients are on this screen.');
        return;
      }
      if (screenTarget === 'cook') {
        setScreen('cook');
        speakStep(step);
        return;
      }
      if (screenTarget === 'landing') {
        setMicEnabled(false);
        setScreen('landing');
        return;
      }

      if (/^(next|go next|next step|forward)$/.test(cmd) || cmd === 'done with this') {
        playKitchenChime('tap');
        goNextStep();
      } else if (/^(back|go back|previous|previous step)$/.test(cmd)) {
        playKitchenChime('tap');
        goPrevStep();
      } else if (/\b(repeat|say that again|say it again|read that|read it|what did you say)\b/.test(cmd)) {
        speakStep(step);
      } else if (/\b(start timer|start the timer|timer)\b/.test(cmd) && !isStopPhrase(cmd)) {
        const seconds = stepClock(step);
        startOrResumeTimer(step.stepNumber, seconds);
        speak(`Timer started for ${formatTime(seconds)}.`);
      } else if (/^pause$/.test(cmd) || cmd === 'pause timer') {
        pauseTimer(step.stepNumber);
        speak('Paused.');
      } else if (isStopPhrase(cmd)) {
        speakToken.current += 1;
        speakingRef.current = false;
        lastSpokenRef.current = '';
        try {
          window.speechSynthesis.cancel();
        } catch {}
        dismissAllAlerts();
        setTimers((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((key) => {
            next[key] = { ...next[key], isRunning: false, alertDismissed: true };
          });
          return next;
        });
        setVoiceFeedback('Stopped.');
      } else {
        void answerQuestion(cmd);
      }
    },
    [goNextStep, goPrevStep, speakStep, step, startOrResumeTimer, pauseTimer, dismissAllAlerts, answerQuestion, speak]
  );

  const commandRef = useRef(handleVoiceCommand);
  commandRef.current = handleVoiceCommand;
  const cookContextRef = useRef({});
  cookContextRef.current = { activeRecipe, scale, step };
  const heardRef = useRef(() => {});
  heardRef.current = (heard) => {
    const action = heard?.action;
    const target = screenFromSpeech(heard?.transcript) || (action === 'prep' || action === 'cook' ? action : null);
    if (target) {
      if (heard?.transcript) setVoiceFeedback(`Heard: ${heard.transcript}`);
      commandRef.current(target === 'prep' ? 'prep check' : target === 'cook' ? 'cook mode' : heard?.transcript || '');
      return;
    }
    if (!action || action === 'ignore') return;
    if (heard.transcript) setVoiceFeedback(`Heard: ${heard.transcript}`);
    if (action === 'next') {
      playKitchenChime('tap');
      goNextStep();
    } else if (action === 'back') {
      playKitchenChime('tap');
      goPrevStep();
    } else if (action === 'repeat') {
      speakStep(step);
    } else if (action === 'timer') {
      const seconds = stepClock(step);
      startOrResumeTimer(step.stepNumber, seconds);
      speak(`Timer started for ${formatTime(seconds)}.`);
    } else if (action === 'pause') {
      pauseTimer(step.stepNumber);
      speak('Paused.');
    } else if (action === 'stop') {
      commandRef.current('stop');
    } else if (action === 'answer') {
      const reply = heard.say || "I'm not sure. The video didn't cover that. Check the original recipe.";
      setVoiceFeedback(reply);
      speak(reply);
    } else if (heard.transcript) {
      commandRef.current(heard.transcript);
    }
  };

  const turnMicOn = async () => {
    speak('Listening. Ask me to repeat, or ask about this step.');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      setMicEnabled(false);
      setVoiceFeedback('Listening needs Chrome or Edge. The Next and Timer buttons still work.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch {
      setMicEnabled(false);
      setVoiceFeedback('Allow the microphone for this site, then tap Voice again.');
      return;
    }
    setSpeechSupported(true);
    setMicEnabled(true);
    setVoiceFeedback('Listening. You can ask me to repeat, or ask a question.');
  };

  useEffect(() => {
    if (!micEnabled || screen === 'landing') {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {}
        recognitionRef.current = null;
      }
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    let stopped = false;
    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';
    recognition.maxAlternatives = 3;
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (!last) return;
      for (let i = 0; i < last.length; i++) {
        const line = last[i].transcript;
        if (isStopPhrase(line)) {
          commandRef.current('stop');
          return;
        }
        const target = screenFromSpeech(line);
        if (target && last.isFinal) {
          commandRef.current(target === 'prep' ? 'go to prep check' : target === 'cook' ? 'go to cook mode' : 'new link');
          return;
        }
      }
    };
    recognition.onerror = (event) => {
      const code = event?.error;
      if (code === 'no-speech' || code === 'aborted') return;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setVoiceFeedback('Microphone blocked. Allow it in the browser, then tap Voice again.');
        setMicEnabled(false);
        return;
      }
      setVoiceFeedback(`Mic hiccup (${code || 'unknown'}). Still listening.`);
    };
    recognition.onend = () => {
      if (stopped) return;
      window.setTimeout(() => {
        if (stopped) return;
        try {
          recognition.start();
        } catch {}
      }, 250);
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setVoiceFeedback('Could not start listening. Tap Voice again.');
      setMicEnabled(false);
    }

    return () => {
      stopped = true;
      recognition.onend = null;
      try {
        recognition.stop();
      } catch {}
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
  }, [micEnabled, screen]);

  useEffect(() => {
    if (!micEnabled || screen === 'landing') return;
    let stopped = false;
    let hearing = false;
    let audioContext;
    let processor;
    let stream;
    const chunks = [];
    let speechMs = 0;
    let silenceMs = 0;
    let noise = 0.012;

    const flush = async () => {
      if (stopped || hearing || chunks.length < 4) return;
      const taken = chunks.splice(0, chunks.length);
      const merged = new Float32Array(taken.reduce((sum, chunk) => sum + chunk.length, 0));
      let offset = 0;
      for (const chunk of taken) {
        merged.set(chunk, offset);
        offset += chunk.length;
      }
      const samples = downsample(merged, audioContext.sampleRate, 16000);
      if (samples.length < 16000 * 0.35) return;
      hearing = true;
      setVoiceFeedback('Hearing you…');
      try {
        const current = cookContextRef.current;
        const heat = videoHeat(current.step);
        const data = await postJson('/api/hear', {
          audio: encodeWav(samples, 16000),
          dish: current.activeRecipe.title,
          step: instructionToPlainText(current.step.instruction, current.scale),
          heat: heat ? `${heat.label}, ${heat.text}` : '',
          doneness: current.step.donenessCue || '',
          ingredients: (current.activeRecipe.ingredients || []).map(
            (item) => `${formatQuantity(item.qty)} ${item.unit} ${item.name}`
          ),
          steps: (current.activeRecipe.steps || []).map((item) => instructionToPlainText(item.instruction, 1)),
          justSaid: lastSpokenRef.current,
        });
        if (!stopped) heardRef.current(data);
      } catch {
        if (!stopped) setVoiceFeedback("I didn't catch that. Say it once more.");
      } finally {
        hearing = false;
      }
    };

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
        });
      } catch {
        setVoiceFeedback('Allow the microphone for this site, then tap Voice again.');
        setMicEnabled(false);
        return;
      }
      if (stopped) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      audioContext = new AudioContext();
      if (audioContext.state === 'suspended') await audioContext.resume();
      const source = audioContext.createMediaStreamSource(stream);
      processor = audioContext.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (event) => {
        const input = event.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
        const level = Math.sqrt(sum / input.length);
        const sliceMs = (input.length / audioContext.sampleRate) * 1000;
        if (speechMs === 0) noise = noise * 0.95 + level * 0.05;
        const talking = level > Math.max(0.015, noise * 3.5);
        if (talking) {
          speechMs += sliceMs;
          silenceMs = 0;
          chunks.push(new Float32Array(input));
        } else if (speechMs > 0) {
          silenceMs += sliceMs;
          chunks.push(new Float32Array(input));
          if (silenceMs > 650 || speechMs > 6000) {
            speechMs = 0;
            silenceMs = 0;
            void flush();
          }
        }
      };
      const silent = audioContext.createGain();
      silent.gain.value = 0;
      source.connect(processor);
      processor.connect(silent);
      silent.connect(audioContext.destination);
    };
    void start();

    return () => {
      stopped = true;
      try {
        processor?.disconnect();
      } catch {}
      try {
        audioContext?.close();
      } catch {}
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [micEnabled, screen]);

  const toggleCheck = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const heatNow = videoHeat(step);
  const heatLine = recipeHeatLine(activeRecipe);

  const ingredientStages = activeRecipe.ingredients.reduce((acc, ing) => {
    if (!acc[ing.stage]) acc[ing.stage] = [];
    acc[ing.stage].push(ing);
    return acc;
  }, {});

  const ambientWrapperClass =
    alertLevel === 'red' || alertLevel === 'done'
      ? 'ring-4 ring-red-500 shadow-[inset_0_0_95px_rgba(239,68,68,0.45)] animate-pulse'
      : alertLevel === 'amber'
      ? 'ring-4 ring-amber-400 shadow-[inset_0_0_75px_rgba(245,158,11,0.35)]'
      : 'ring-1 ring-slate-800';

  return (
    <div className="h-dvh max-h-dvh w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden font-sans selection:bg-amber-500/30">
      {/* ====================================================================
          TOP NAVIGATION BAR (Visible on Screens 2 & 3)
      ==================================================================== */}
      {screen !== 'landing' && (
        <div className="w-full max-w-md mx-auto px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2 bg-slate-950 shrink-0 z-20">
          {/* Left: + New Link */}
          <button
            onClick={handleReturnToLanding}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-bold transition-all shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            New Link
          </button>

          {/* Center: Mode Tabs */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setScreen('prep')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                screen === 'prep'
                  ? 'bg-slate-100 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Prep Check
            </button>
            <button
              onClick={() => {
                setScreen('cook');
                if (readAloudEnabled) speakStep(activeRecipe.steps[currentStepIdx] || activeRecipe.steps[0]);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                screen === 'cook'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Cook Mode
            </button>
          </div>

          {/* Right: Source Badge + Quick Scale & Equipment */}
          <div className="flex items-center gap-1 shrink-0">
            <span
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              title={activeRecipe.sourceLabel}
            >
              {activeRecipe.sourceType === 'youtube' ? (
                <Youtube className="w-3.5 h-3.5 text-red-500" />
              ) : (
                <Instagram className="w-3.5 h-3.5 text-pink-500" />
              )}
            </span>
            <button
              onClick={() => setScale((s) => (s === 0.5 ? 1 : s === 1 ? 2 : 0.5))}
              className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 font-extrabold text-[11px] hover:bg-slate-800"
              title="Tap to cycle servings"
            >
              {scale}x
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN MOBILE-FIRST APPLICATION SHELL
      ==================================================================== */}
      <div
        className={`w-full max-w-md mx-auto flex-1 min-h-0 overflow-hidden flex flex-col relative transition-all duration-300 ${
          screen === 'cook'
            ? `bg-[#0d1117] text-slate-100 ${ambientWrapperClass}`
            : screen === 'prep'
            ? 'bg-[#faf8f5] text-slate-900 ring-1 ring-slate-800'
            : 'bg-slate-950 sm:bg-slate-900/70 text-slate-100 sm:ring-1 sm:ring-slate-800'
        }`}
      >
        {/* ==================================================================
            SCREEN 1: LANDING & URL INPUT (DEFAULT INITIAL VIEW)
        ================================================================== */}
        {screen === 'landing' && (
          <div className="flex flex-col flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] justify-between">
            {/* Header */}
            <div className="space-y-6 pt-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <ChefHat className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-white leading-none">
                    CookFlow
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Paste a Reel or YouTube link. Cook hands-free.
                  </p>
                </div>
              </div>

              {/* LIVE EXTRACTION LOADER STATE */}
              {isExtracting ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl mt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-white">
                        Building Your Kitchen Plan
                      </h2>
                      <p className="text-xs text-slate-400 truncate max-w-[230px]">
                        {urlInput || 'Analyzing pasted recipe caption...'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {PIPELINE_STEPS.map((label, idx) => {
                      const isDone = idx < extractionStage;
                      const isCurrent = idx === extractionStage;
                      return (
                        <div
                          key={label}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 ${
                            isDone
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : isCurrent
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                              : 'bg-slate-950/50 border-slate-800/80 text-slate-500'
                          }`}
                        >
                          <div className="shrink-0">
                            {isDone ? (
                              <Check className="w-4 h-4 text-emerald-400" />
                            ) : isCurrent ? (
                              <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-600" />
                            )}
                          </div>
                          <span className="text-xs font-semibold leading-snug">{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <>
                  {/* PRIMARY URL INPUT CARD */}
                  <form
                    onSubmit={handleSubmitUrl}
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3.5 shadow-xl"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Link2 className="w-3.5 h-3.5 text-amber-400" /> Recipe Video Link
                      </span>

                      {/* Dynamic Platform Detection Badge */}
                      {detectedPlatform === 'youtube' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/40 text-red-400 text-[11px] font-bold">
                          <Youtube className="w-3.5 h-3.5" /> YouTube Detected
                        </span>
                      )}
                      {detectedPlatform === 'instagram' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-500/15 border border-pink-500/40 text-pink-400 text-[11px] font-bold">
                          <Instagram className="w-3.5 h-3.5" /> IG Reel Detected
                        </span>
                      )}
                    </div>

                    {/* Input + One-Tap Paste Button */}
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => {
                          setUrlInput(e.target.value);
                          setInputError('');
                        }}
                        placeholder="Paste Instagram Reel or YouTube URL..."
                        className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-2xl pl-4 pr-20 py-4 text-base text-white placeholder:text-slate-500 outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={handlePasteFromClipboard}
                        className="absolute right-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 text-xs font-bold flex items-center gap-1 border border-slate-700 transition-all"
                      >
                        <Clipboard className="w-3.5 h-3.5" /> Paste
                      </button>
                    </div>

                    {inputError && (
                      <p className="text-xs text-red-400 font-medium px-1">{inputError}</p>
                    )}

                    {/* Prominent CTA Button */}
                    {hostedWithoutServer() && (
                      <p className="text-xs text-slate-400 font-medium px-1">
                        Sample dishes work here. A pasted link does not. This page has no recipe server, so GitHub answers that call with 405.
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.99] text-slate-950 font-black text-base shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
                    >
                      Turn into Recipe
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    {/* Collapsible Caption Fallback */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setShowCaptionFallback((v) => !v)}
                        className="w-full text-center text-xs font-semibold text-slate-400 hover:text-amber-300 transition-colors flex items-center justify-center gap-1.5 py-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {showCaptionFallback
                          ? 'Hide caption box'
                          : 'Link blocked or private? Paste recipe caption instead'}
                      </button>

                      {showCaptionFallback && (
                        <div className="mt-2.5">
                          <textarea
                            rows={3}
                            value={captionInput}
                            onChange={(e) => {
                              setCaptionInput(e.target.value);
                              setInputError('');
                            }}
                            placeholder="Paste the Instagram caption or ingredient text here..."
                            className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-xs text-slate-200 placeholder:text-slate-500 outline-none resize-none"
                          />
                        </div>
                      )}
                    </div>
                  </form>

                  {/* INSTANT DEMO CHIPS */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Or Try an Instant Demo
                      </span>
                      <span className="text-[11px] text-slate-500">1-tap load</span>
                    </div>

                    <div className="space-y-2">
                      {RECIPES.map((demo) => (
                        <button
                          key={demo.id}
                          onClick={() => handleSelectDemo(demo)}
                          className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 active:scale-[0.99] border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                                demo.sourceType === 'youtube'
                                  ? 'bg-red-500/10 border-red-500/25 text-red-400'
                                  : 'bg-pink-500/10 border-pink-500/25 text-pink-400'
                              }`}
                            >
                              {demo.sourceType === 'youtube' ? (
                                <Youtube className="w-5 h-5" />
                              ) : (
                                <Instagram className="w-5 h-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate group-hover:text-amber-300 transition-colors">
                                {demo.title}
                              </div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span>{demo.sourceLabel}</span>
                                <span>•</span>
                                <span className="text-amber-400/90 font-semibold">
                                  {demo.demoTag}
                                </span>
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer note */}
            <div className="pt-6 pb-1 text-center text-[11px] text-slate-500">
              No login required • Keeps screen awake • Voice & greasy-hand ready
            </div>
          </div>
        )}

        {/* ==================================================================
            SCREEN 2: REALITY CHECK & PREP TIMELINE
        ================================================================== */}
        {screen === 'prep' && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="p-5 space-y-5 overflow-y-auto overscroll-y-contain flex-1 min-h-0">
              {/* Dish Summary Card */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      Reality Check
                    </span>
                    <span className="text-[11px] text-slate-400 truncate max-w-[200px]">
                      {activeRecipe.sourceUrl}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 leading-tight">
                    {activeRecipe.title}
                  </h2>
                </div>

                {/* Real Times */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/60">
                    <div className="text-[11px] text-slate-500 font-medium">Real Prep Time</div>
                    <div className="text-base font-bold text-slate-900">
                      {activeRecipe.realPrepMins} mins
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/60">
                    <div className="text-[11px] text-slate-500 font-medium">Real Cook Time</div>
                    <div className="text-base font-bold text-slate-900">
                      {activeRecipe.realCookMins} mins
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Heat in this video
                  </div>
                  <p className="text-sm font-bold text-slate-800 leading-snug">
                    {heatLine || "This video didn't name a heat."}
                  </p>
                </div>
              </div>

              {/* Bucket 1: Long-Term Prerequisites (8h+) */}
              {activeRecipe.prerequisites.longTerm.length > 0 && (
                <div className="bg-amber-50 border border-amber-300/90 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setLongPrepExpanded(!longPrepExpanded)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                        Long Prep Required (8h+)
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-amber-700">
                      {longPrepExpanded ? 'Hide' : 'Show'}
                    </span>
                  </button>
                  {longPrepExpanded && (
                    <div className="px-4 pb-3 space-y-2">
                      {activeRecipe.prerequisites.longTerm.map((item) => {
                        const done = !!checkedItems[item.id];
                        return (
                          <button
                            key={item.id}
                            onClick={() => toggleCheck(item.id)}
                            className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                              done
                                ? 'bg-amber-100/50 border-amber-200 text-slate-500 line-through'
                                : 'bg-white border-amber-200 text-slate-800'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <div className="text-sm font-medium leading-snug">{item.task}</div>
                              <div className="text-[11px] font-bold text-amber-700 mt-0.5">
                                {done ? 'Already Done ✓' : `Needs ${item.durationLabel} • Tap when done`}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Bucket 2: Short-Term Prerequisites (15m-2h) */}
              {activeRecipe.prerequisites.shortTerm.length > 0 && (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-500" /> Short Prep (Before Stove)
                  </div>
                  {activeRecipe.prerequisites.shortTerm.map((item) => {
                    const done = !!checkedItems[item.id];
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleCheck(item.id)}
                        className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          done
                            ? 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                            : 'bg-slate-50/70 border-slate-200/80 text-slate-800'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="text-sm font-medium leading-snug">{item.task}</div>
                          <div className="text-[11px] font-semibold text-orange-600 mt-0.5">
                            {item.durationLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Bucket 3: Utensils & Stage-Grouped Ingredients */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-4">
                {/* Utensils */}
                <div>
                  <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Utensils className="w-3.5 h-3.5 text-slate-400" /> Utensils Needed
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeRecipe.utensils.map((u) => (
                      <span
                        key={u}
                        className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200"
                      >
                        {u}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Serving Scaler */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-600" /> Ingredients
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Serves {Math.round(activeRecipe.servingsBase * scale)} people
                    </div>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                    {[0.5, 1, 2].map((s) => (
                      <button
                        key={s}
                        onClick={() => setScale(s)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          scale === s
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stage-Grouped Checklist */}
                {Object.entries(ingredientStages).map(([stageName, items]) => (
                  <div key={stageName} className="space-y-1.5">
                    <div className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg inline-block">
                      {stageName}
                    </div>
                    <div className="space-y-1">
                      {items.map((ing) => {
                        const done = !!checkedItems[ing.id];
                        return (
                          <button
                            key={ing.id}
                            onClick={() => toggleCheck(ing.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all ${
                              done ? 'opacity-45 line-through bg-slate-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                              )}
                              <span className="text-sm font-medium text-slate-800">
                                {ing.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {ing.isEstimated && (
                                <span
                                  title="Estimated from video visuals"
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-600"
                                >
                                  (est.)
                                </span>
                              )}
                              <span className="text-sm font-bold text-slate-900">
                                {formatQuantity(ing.qty * scale)} {ing.unit}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Bottom CTA */}
            <div className="shrink-0 sticky bottom-0 z-20 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#faf8f5] border-t border-slate-200">
              <button
                onClick={() => {
                  setScreen('cook');
                  if (readAloudEnabled) speakStep(activeRecipe.steps[0]);
                }}
                className="w-full py-4 px-5 rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-[0.99] text-amber-400 font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition-all"
              >
                Start Hands-Free Cook Mode
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================
            SCREEN 3: HANDS-FREE COOK MODE
        ================================================================== */}
        {screen === 'cook' && (
          <div className="flex flex-col flex-1 min-h-0 relative">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-4 space-y-3">
            {/* FIXED TOP HUD */}
            <div className="space-y-2.5 z-10">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-amber-400 tracking-wide">
                    STEP {step.stepNumber} OF {activeRecipe.steps.length}
                  </span>
                  {wakeLockActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold">
                      <Sun className="w-3 h-3" /> Awake ON
                    </span>
                  )}
                </div>

                <span className="text-[11px] font-semibold text-slate-400">
                  {heatNow ? heatNow.label : 'Heat as shown'} • {scale}x
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
                  style={{
                    width: `${((currentStepIdx + 1) / activeRecipe.steps.length) * 100}%`
                  }}
                />
              </div>

              {/* Persistent Active Timer Pills */}
              {activeTimerList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {activeTimerList.map((t) => {
                    const isRed = t.remaining <= 30 && t.remaining > 0;
                    const isAmber = t.remaining <= 60 && t.remaining > 30;
                    const isDone = t.remaining === 0;
                    return (
                      <button
                        key={t.stepNumber}
                        onClick={() => setCurrentStepIdx(t.stepNumber - 1)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border transition-all ${
                          isDone
                            ? 'bg-red-600 text-white border-red-400 animate-bounce'
                            : isRed
                            ? 'bg-red-500/25 text-red-200 border-red-500 animate-pulse'
                            : isAmber
                            ? 'bg-amber-500/25 text-amber-200 border-amber-400'
                            : 'bg-slate-800 text-slate-200 border-slate-700'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          S{t.stepNumber}: {isDone ? 'DONE!' : formatTime(t.remaining)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Ambient Alert Banner */}
              {alertLevel !== 'none' && (
                <div
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold ${
                    alertLevel === 'red' || alertLevel === 'done'
                      ? 'bg-red-600 border-red-400 text-white shadow-lg'
                      : 'bg-amber-500/20 border-amber-400 text-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {alertLevel === 'done'
                      ? 'Timer Finished! Check your stove.'
                      : alertLevel === 'red'
                      ? 'Under 30s left! Get ready.'
                      : '1 minute remaining on timer.'}
                  </span>
                  <button
                    onClick={dismissAllAlerts}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-white"
                  >
                    <BellOff className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* ==============================================================
                CENTER ACTION CARD + GREASY-HAND EDGE TAP ZONES
            ============================================================== */}
            <div className="flex-1 flex flex-col justify-center space-y-4 py-1 relative">
              {/* Subtle Left/Right Edge Knuckle Tap Zones */}
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-600 select-none">
                <button
                  onClick={goPrevStep}
                  disabled={currentStepIdx === 0}
                  className="px-2 py-1 rounded-lg hover:bg-slate-800/60 hover:text-slate-300 disabled:opacity-25 transition-colors"
                >
                  ← Prev
                </button>
                <button
                  onClick={goNextStep}
                  disabled={currentStepIdx === activeRecipe.steps.length - 1}
                  className="px-2 py-1 rounded-lg hover:bg-slate-800/60 hover:text-slate-300 disabled:opacity-25 transition-colors"
                >
                  Next →
                </button>
              </div>

              {/* Heat & Vessel Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-extrabold">
                  <Flame className="w-4 h-4" />
                  {heatNow ? `${heatNow.label} · ${heatNow.text}` : 'Heat as shown'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-300 text-xs font-bold">
                  <Utensils className="w-3.5 h-3.5 text-slate-400" />
                  {step.vessel}
                </span>
              </div>

              {/* MAIN STEP INSTRUCTION (24px–28px High Contrast) */}
              <div className="text-[24px] sm:text-[26px] font-bold leading-[1.35] tracking-tight text-white">
                {renderScaledInstruction(step.instruction, scale)}
              </div>

              {/* TARGET LOOK / DONENESS CUE STRIP */}
              {(() => {
                const momentKey = step.id || String(step.stepNumber);
                const matched = moments[momentKey];
                const clipSecond = Number.isFinite(matched) ? matched : null;
                const showVideo = Boolean(activeRecipe.live && activeRecipe.sourceUrl?.startsWith('http') && clipSecond != null);
                return (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden">
                {showVideo ? (
                  <video
                    key={`${activeRecipe.sourceUrl}-${momentKey}-${clipSecond}`}
                    src={`/api/clip?url=${encodeURIComponent(activeRecipe.sourceUrl)}&t=${clipSecond}`}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onLoadStart={() => setClipStatus('loading')}
                    onCanPlay={(event) => {
                      setClipStatus('ready');
                      event.currentTarget.play().catch(() => {});
                    }}
                    onError={() => setClipStatus('error')}
                    onClick={(event) => event.currentTarget.play().catch(() => {})}
                    className="w-full aspect-video bg-black object-cover"
                  />
                ) : activeRecipe.live ? (
                  <div className="w-full aspect-video bg-black flex flex-col items-center justify-center gap-2 text-slate-400">
                    {momentsStatus === 'loading' || clipStatus === 'loading' ? (
                      <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                    <span className="text-xs font-semibold px-4 text-center">
                      {momentsStatus === 'loading'
                        ? 'Finding this moment in the video…'
                        : 'No clear shot of this step'}
                    </span>
                  </div>
                ) : (
                  <div className="p-3 flex items-center gap-3">
                    <VisualDonenessPreview theme={step.visualTheme} isPlaying={false} />
                    <p className="text-xs text-slate-300 leading-snug flex-1">{step.donenessCue}</p>
                  </div>
                )}
                {activeRecipe.live ? (
                  <div className="px-3 py-2.5 flex items-start justify-between gap-2">
                    <p className="text-xs text-slate-300 leading-snug">{step.donenessCue}</p>
                    {showVideo ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 shrink-0">
                        {clipStatus === 'loading' ? 'Loading' : 'From the video'}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
                );
              })()}

              {step.parallelTask && step.timerSeconds > 180 && (
                <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-2xl p-3">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5" /> While This Cooks...
                  </div>
                  <div className="text-sm text-indigo-100 leading-snug">
                    {renderScaledInstruction(step.parallelTask, scale)}
                  </div>
                </div>
              )}

              
            </div>

            </div>

            {/* ==============================================================
                BOTTOM CONTROL ZONE
            ============================================================== */}
            <div className="shrink-0 sticky bottom-0 z-20 space-y-2.5 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#0d1117] border-t border-slate-800">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900 border border-slate-800 px-3 py-2.5">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Step timer</div>
                  <div className="text-2xl font-black tabular-nums text-white leading-none">
                    {activeStepTimer ? formatTime(activeStepTimer.remaining) : formatTime(stepClock(step))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!activeStepTimer || !activeStepTimer.isRunning ? (
                    <button
                      onClick={() => startOrResumeTimer(step.stepNumber, stepClock(step))}
                      className="px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-sm flex items-center gap-1.5"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {activeStepTimer && activeStepTimer.remaining < stepClock(step) ? 'Resume' : `Start ${formatTime(stepClock(step))}`}
                    </button>
                  ) : (
                    <button
                      onClick={() => pauseTimer(step.stepNumber)}
                      className="px-4 py-3 rounded-xl bg-slate-700 text-white font-extrabold text-sm flex items-center gap-1.5"
                    >
                      <Pause className="w-4 h-4 fill-current" /> Pause
                    </button>
                  )}
                  {activeStepTimer ? (
                    <button
                      onClick={() => resetTimer(step.stepNumber)}
                      className="p-3 rounded-xl bg-slate-800 text-slate-300 border border-slate-700"
                      title="Reset timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>
              {voiceFeedback && (
                <div className="text-center text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 rounded-lg py-1 px-3">
                  🎙️ {voiceFeedback}
                </div>
              )}

              {/* Voice + Read-Aloud + Swap/Help Bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      if (micEnabled) {
                        setMicEnabled(false);
                        setVoiceFeedback('');
                        return;
                      }
                      void turnMicOn();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                      micEnabled
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    {micEnabled ? 'Listening...' : 'Voice OFF'}
                  </button>

                  <button
                    onClick={() => {
                      setReadAloudEnabled(true);
                      speakStep(step);
                    }}
                    onDoubleClick={() => {
                      setReadAloudEnabled(false);
                      window.speechSynthesis?.cancel();
                      setVoiceFeedback('Voice muted. Tap the speaker to hear the step.');
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      readAloudEnabled
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                    title="Tap to hear this step. Chrome needs this tap. Double-tap to mute."
                  >
                    {readAloudEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <button
                  onClick={() => setHelpOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold"
                >
                  <HelpCircle className="w-4 h-4" />
                  Swap / Help
                </button>
              </div>

              {/* 1-Click Simulate Voice Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                  {speechSupported ? 'Simulate:' : 'Voice Sim:'}
                </span>
                {['Next', 'Repeat', 'Timer', 'Stop'].map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => handleVoiceCommand(cmd)}
                    className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-400 hover:text-slate-200 shrink-0"
                  >
                    "{cmd}"
                  </button>
                ))}
              </div>

              {/* Oversized Knuckle / Elbow Tap Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={goPrevStep}
                  disabled={currentStepIdx === 0}
                  className="h-16 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] disabled:opacity-35 border border-slate-700 text-slate-200 font-extrabold text-base flex items-center justify-center gap-2 transition-all"
                >
                  <ChevronLeft className="w-6 h-6" /> Back
                </button>
                <button
                  onClick={goNextStep}
                  disabled={currentStepIdx === activeRecipe.steps.length - 1}
                  className="h-16 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] disabled:opacity-35 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  {currentStepIdx === activeRecipe.steps.length - 1 ? 'Finished!' : 'Next Step'}
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* ==============================================================
                MID-COOK "SWAP / HELP" DRAWER
            ============================================================== */}
            {helpOpen && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-30 flex items-end">
                <div className="w-full bg-slate-900 border-t border-slate-700 rounded-t-3xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                        Step {step.stepNumber} Kitchen Rescue
                      </span>
                      <h3 className="text-lg font-bold text-white">Swaps & Troubleshooting</h3>
                    </div>
                    <button
                      onClick={() => setHelpOpen(false)}
                      className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {step.helpTips.map((tip, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1"
                      >
                        <div className="text-xs font-extrabold text-amber-300">{tip.q}</div>
                        <div className="text-sm text-slate-200 leading-snug">{tip.a}</div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setHelpOpen(false)}
                    className="w-full py-3.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-sm"
                  >
                    Back to Cooking
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
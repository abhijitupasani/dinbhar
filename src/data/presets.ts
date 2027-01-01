import type { Quote } from '../types/dinbhar';

export interface FoodPreset {
  name: string;
  kcal: number;
  emoji: string;
}

export const FOOD_PRESETS: FoodPreset[] = [
  { name: 'Roti', kcal: 100, emoji: '🫓' },
  { name: 'Rice', kcal: 200, emoji: '🍚' },
  { name: 'Dal', kcal: 150, emoji: '🥣' },
  { name: 'Sabzi', kcal: 140, emoji: '🥬' },
  { name: 'Poha', kcal: 250, emoji: '🍲' },
  { name: 'Idli', kcal: 120, emoji: '⚪' },
  { name: 'Chai', kcal: 90, emoji: '☕' },
  { name: 'Paneer', kcal: 260, emoji: '🧀' },
  { name: 'Misal pav', kcal: 380, emoji: '🌶️' },
];

export const PUBLIC_DOMAIN_QUOTES: Quote[] = [
  {
    id: 'aurelius-1',
    text: 'The soul becomes dyed with the colour of its thoughts.',
    author: 'Marcus Aurelius',
  },
  {
    id: 'tagore-1',
    text: 'Faith is the bird that feels the light when the dawn is still dark.',
    author: 'Rabindranath Tagore',
  },
  {
    id: 'seneca-1',
    text: 'Begin at once to live, and count each separate day as a separate life.',
    author: 'Seneca',
  },
  {
    id: 'thoreau-1',
    text: 'It is not enough to be busy; so are the ants. The question is: what are we busy about?',
    author: 'Henry David Thoreau',
  },
  {
    id: 'laotzu-1',
    text: 'Nature does not hurry, yet everything is accomplished.',
    author: 'Lao Tzu',
  },
  {
    id: 'dickinson-1',
    text: 'Hope is the thing with feathers that perches in the soul.',
    author: 'Emily Dickinson',
  },
  {
    id: 'emerson-1',
    text: 'Write it on your heart that every day is the best day in the year.',
    author: 'Ralph Waldo Emerson',
  },
  {
    id: 'epictetus-1',
    text: 'First say to yourself what you would be; and then do what you have to do.',
    author: 'Epictetus',
  },
  {
    id: 'whitman-1',
    text: 'Keep your face always toward the sunshine—and shadows will fall behind you.',
    author: 'Walt Whitman',
  },
  {
    id: 'vivekananda-1',
    text: 'Arise, awake, and stop not until the goal is reached.',
    author: 'Swami Vivekananda',
  },
];

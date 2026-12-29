import { valentineArt } from '@/lib/art';
import type { Occasion } from './types';

// Everything that belongs to the Valentine occasion: words, colours and designs.
export const valentine: Occasion = {
  label: 'Valentine', title: 'Valentine wishes', thing: 'Valentine', cover: 'love-letter',
  line: 'For the person you love, or the one you have been meaning to tell.',
  // 3D designs are listed in scenes/index.ts, 2D ones in lib/art.ts. The first is used when a link names none.
  // theme is the colour picked with it; caption puts the greeting in the middle of the design.
  designs: {
    'flower-heart': { label: 'Flowers', theme: 'crimson' },
    balloons: { label: 'Balloons', theme: 'crimson' },
    'heart-ring': { label: 'Heart ring', theme: 'rose', caption: true },
    'gift-box': { label: 'Gift box', theme: 'rose' },
    couple: { label: 'Couple', theme: 'coral' },
    'popup-card': { label: 'Pop-up card', theme: 'rose' },
    ...valentineArt
  },
  sample: {
    to: 'Nethmi', from: 'Kasun', lang: 'en', theme: 'crimson', design: 'flower-heart', motion: 'bounce',
    message: 'You make ordinary days feel like a holiday. Happy Valentine’s Day. Save me the seat beside you.'
  },
  // {from} and {to} are replaced with the names.
  words: {
    en: {
      label: 'English', greeting: 'Happy Valentine’s Day', sent: '{from} sent you a Valentine', open: 'Open it',
      sign: 'With love, {from}', reply: 'Reply on WhatsApp', make: 'Make one for someone',
      replyText: 'Thank you for the Valentine, {from} ❤️',
      share: '{to}, I made you a Valentine. Open it here:',
      starters: {
        Sweet: 'You make ordinary days feel like a holiday. Happy Valentine’s Day. Save me the seat beside you.',
        'Far away': 'The distance is only on the map. Until I see you again, keep this close. Happy Valentine’s Day.',
        Asking: 'I have been trying to say this for weeks, so here it is. Will you be my Valentine?'
      }
    },
    si: {
      label: 'සිංහල', greeting: 'සුභ ආදරවන්තයින්ගේ දිනයක් වේවා', sent: '{from} ඔයාට ආදර තෑග්ගක් එවලා', open: 'විවෘත කරන්න',
      sign: 'ආදරයෙන්, {from}', reply: 'WhatsApp එකෙන් පිළිතුරක්', make: 'ඔයත් එකක් හදන්න',
      replyText: 'තෑග්ගට ස්තූතියි, {from} ❤️',
      share: '{to}, මම ඔයාට ආදර තෑග්ගක් එව්වා. මෙතනින් බලන්න:',
      starters: {
        Sweet: 'ඔයා ළඟ ඉන්නකොට හැම දවසක්ම ලස්සනයි. සුභ ආදරවන්තයින්ගේ දිනයක් වේවා!',
        'Far away': 'දුර තියෙන්නේ සිතියමේ විතරයි. ආයෙත් හමුවෙනකල් මේක ළඟ තියාගන්න.',
        Asking: 'මේක කියන්න හුඟක් දවසක් හිතුවා. ඔයා මගේ වැලන්ටයින් වෙනවද?'
      }
    },
    ta: {
      label: 'தமிழ்', greeting: 'இனிய காதலர் தின வாழ்த்துகள்', sent: '{from} உங்களுக்கு ஒரு காதல் பரிசு அனுப்பியுள்ளார்', open: 'திறக்கவும்',
      sign: 'அன்புடன், {from}', reply: 'WhatsApp இல் பதில்', make: 'நீங்களும் ஒன்றை உருவாக்குங்கள்',
      replyText: 'பரிசுக்கு நன்றி, {from} ❤️',
      share: '{to}, உங்களுக்கு ஒரு காதல் பரிசு அனுப்பியுள்ளேன். இங்கே பாருங்கள்:',
      starters: {
        Sweet: 'நீ அருகில் இருந்தால் ஒவ்வொரு நாளும் அழகாகிறது. இனிய காதலர் தின வாழ்த்துகள்!',
        'Far away': 'தூரம் வரைபடத்தில் மட்டுமே. மீண்டும் சந்திக்கும் வரை இதை அருகில் வைத்திரு.',
        Asking: 'இதைச் சொல்ல பல நாட்கள் யோசித்தேன். என் காதலராக இருப்பாயா?'
      }
    }
  },
  // Page colours are CSS. Petal colours are for the flower heart.
  themes: {
    crimson: {
      label: 'Crimson', bg: '#b5122f', glow: '#d3283f', ink: '#fff1ec', button: '#d99b26', buttonInk: '#4a0716',
      petal: '#fffaf2', core: '#ffb914', blush: '#ff9fae', shade: '#c9546a', inner: '#6d0a20'
    },
    rose: {
      label: 'Pink', bg: '#f8b9b8', glow: '#ffd2cd', ink: '#560a1f', button: '#b5122f', buttonInk: '#fff1ec',
      petal: '#d9163c', core: '#ffae2b', blush: '#ff5f74', shade: '#7c0b2c', inner: '#7c0b2c'
    },
    coral: {
      label: 'Coral', bg: '#e8586b', glow: '#ff8f7f', ink: '#48081c', button: '#7d0f35', buttonInk: '#fff1ec',
      petal: '#fff3ee', core: '#ffb914', blush: '#ff8b92', shade: '#b5405c', inner: '#8a1237'
    },
    dusk: {
      label: 'Plum', bg: '#3b0b30', glow: '#5c1747', ink: '#ffe6e2', button: '#ff8d8a', buttonInk: '#3b0b30',
      petal: '#ffb3bd', core: '#ffc23d', blush: '#f0457a', shade: '#7a1c58', inner: '#240519'
    }
  }
};

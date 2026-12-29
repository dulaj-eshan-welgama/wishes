import { birthdayArt } from '@/lib/art';
import type { Occasion } from './types';

export const birthday: Occasion = {
  label: 'Birthday', title: 'Birthday wishes', thing: 'birthday wish', cover: 'party-cat',
  line: 'Light the candles for them, even when you can’t be at the party.',
  designs: {
    'birthday-cake': { label: 'Cake and candles', theme: 'sky' },
    'party-balloons': { label: 'Party balloons', theme: 'sunny' },
    'birthday-gift': { label: 'Surprise box', theme: 'mint' },
    ...birthdayArt
  },
  sample: {
    to: 'Dilini', from: 'Ruwan', lang: 'en', theme: 'sky', design: 'birthday-cake', motion: 'bounce',
    message: 'Happy birthday! I hope today brings good food, loud laughter and no work at all. Keep a slice of cake for me.'
  },
  words: {
    en: {
      label: 'English', greeting: 'Happy birthday', sent: '{from} sent you a birthday wish', open: 'Open it',
      sign: 'With love, {from}', reply: 'Reply on WhatsApp', make: 'Make one for someone',
      replyText: 'Thank you for the birthday wish, {from} 🎂',
      share: '{to}, I made you a birthday wish. Open it here:',
      starters: {
        Friend: 'Happy birthday! I hope today brings good food, loud laughter and no work at all. Keep a slice of cake for me.',
        Family: 'Happy birthday from all of us at home. We are proud of you every day, and today we get to say it out loud.',
        'Far away': 'Happy birthday! I wish I could be there when you blow out the candles. We will celebrate properly when I see you.'
      }
    },
    si: {
      label: 'සිංහල', greeting: 'සුභ උපන්දිනයක් වේවා', sent: '{from} ඔයාට උපන්දින සුබපැතුමක් එවලා', open: 'විවෘත කරන්න',
      sign: 'ආදරයෙන්, {from}', reply: 'WhatsApp එකෙන් පිළිතුරක්', make: 'ඔයත් එකක් හදන්න',
      replyText: 'උපන්දින සුබපැතුමට ස්තූතියි, {from} 🎂',
      share: '{to}, මම ඔයාට උපන්දින සුබපැතුමක් එව්වා. මෙතනින් බලන්න:',
      starters: {
        Friend: 'සුභ උපන්දිනයක් වේවා! අද දවස සතුටින්, හිනාවෙලා ගෙවන්න. මට කේක් කෑල්ලක් තියන්න අමතක කරන්න එපා.',
        Family: 'ගෙදර අපි හැමෝගෙන්ම ඔයාට සුභ උපන්දිනයක් වේවා! අපි හැමදාම ඔයා ගැන ආඩම්බරයි.',
        'Far away': 'සුභ උපන්දිනයක් වේවා! අද ඔයා ළඟ ඉන්න තිබුණා නම් හොඳයි. හමුවුණු දවසට අපි එකට සමරමු.'
      }
    },
    ta: {
      label: 'தமிழ்', greeting: 'இனிய பிறந்தநாள் வாழ்த்துகள்', sent: '{from} உங்களுக்கு பிறந்தநாள் வாழ்த்து அனுப்பியுள்ளார்', open: 'திறக்கவும்',
      sign: 'அன்புடன், {from}', reply: 'WhatsApp இல் பதில்', make: 'நீங்களும் ஒன்றை உருவாக்குங்கள்',
      replyText: 'பிறந்தநாள் வாழ்த்துக்கு நன்றி, {from} 🎂',
      share: '{to}, உங்களுக்கு ஒரு பிறந்தநாள் வாழ்த்து அனுப்பியுள்ளேன். இங்கே பாருங்கள்:',
      starters: {
        Friend: 'இனிய பிறந்தநாள் வாழ்த்துகள்! இன்று முழுவதும் சிரிப்பும் மகிழ்ச்சியும் நிறையட்டும். எனக்கும் ஒரு கேக் துண்டு எடுத்து வையுங்கள்.',
        Family: 'வீட்டில் உள்ள அனைவரின் சார்பிலும் இனிய பிறந்தநாள் வாழ்த்துகள். உங்களை நினைத்து எப்போதும் பெருமைப்படுகிறோம்.',
        'Far away': 'இனிய பிறந்தநாள் வாழ்த்துகள்! இன்று உங்கள் அருகில் இருக்க ஆசை. சந்திக்கும் நாளில் சேர்ந்து கொண்டாடுவோம்.'
      }
    }
  },
  themes: {
    sky: { label: 'Sky blue', bg: '#7cc4ea', glow: '#a5daf5', ink: '#0c2c49', button: '#b5122f', buttonInk: '#ffffff', petal: '#ffffff', core: '#ffb914', blush: '#ffb1c1', shade: '#5b93b5', inner: '#1d4a6b' },
    sunny: { label: 'Yellow', bg: '#ffd257', glow: '#ffe28c', ink: '#452705', button: '#b5122f', buttonInk: '#ffffff', petal: '#ffffff', core: '#ff9a1f', blush: '#ffb59a', shade: '#c98f2b', inner: '#6b4207' },
    mint: { label: 'Mint', bg: '#a4dcc3', glow: '#c4ecd9', ink: '#0b3629', button: '#0e6249', buttonInk: '#ffffff', petal: '#ffffff', core: '#ffb914', blush: '#ffc4c4', shade: '#6aa58c', inner: '#1b5241' },
    coral: { label: 'Coral', bg: '#ff917c', glow: '#ffb29c', ink: '#430b16', button: '#7d1230', buttonInk: '#fff1ec', petal: '#fff6f0', core: '#ffb914', blush: '#ffa9a0', shade: '#c45a52', inner: '#7c1d2c' }
  }
};

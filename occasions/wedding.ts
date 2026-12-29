import { artThemes, weddingArt } from '@/lib/art';
import type { Occasion } from './types';

export const wedding: Occasion = {
  label: 'Wedding', title: 'Wedding wishes', thing: 'wedding wish', cover: 'kandyan-couple',
  line: 'Bless the couple, whether you are in the front row or on the other side of the world.',
  toLabel: 'The couple’s names',
  designs: {
    ...weddingArt,
    'wedding-rings': { label: 'Gold rings', theme: 'maroon' },
    'wedding-lamp': { label: 'Oil lamp', theme: 'maroon' },
    'wedding-cake': { label: 'Wedding cake', theme: 'blush' },
    'flower-heart': { label: 'Araliya heart', theme: 'sage' },
    'popup-card': { label: 'Pop-up card', theme: 'blush' },
    'heart-ring': { label: 'Heart ring', theme: 'ivory', caption: true }
  },
  sample: {
    to: 'Nethmi & Kasun', from: 'The Perera family', lang: 'en', theme: 'maroon', design: 'wedding-rings', motion: 'glide',
    message: 'Congratulations on your wedding day. May your home always be full of laughter, good food and people who love you.'
  },
  words: {
    en: {
      label: 'English', greeting: 'Happy wedding day', sent: 'A wedding wish from {from}', open: 'Open it',
      sign: 'With love, {from}', reply: 'Reply on WhatsApp', make: 'Make one for someone',
      replyText: 'Thank you for your wedding wish, {from} 💛',
      share: '{to}, here is a wedding wish for you both. Open it here:',
      starters: {
        Blessing: 'Congratulations on your wedding day. May your home always be full of laughter, good food and people who love you.',
        Friends: 'You two make it look easy. Congratulations! We can’t wait to dance at the reception.',
        'Far away': 'We can’t be there today, but we are celebrating with you from here. Wishing you a long and happy life together.'
      }
    },
    si: {
      label: 'සිංහල', greeting: 'සුභ මංගලම්', sent: '{from} වෙතින් විවාහ සුබපැතුමක්', open: 'විවෘත කරන්න',
      sign: 'ආදරයෙන්, {from}', reply: 'WhatsApp එකෙන් පිළිතුරක්', make: 'ඔයත් එකක් හදන්න',
      replyText: 'විවාහ සුබපැතුමට ස්තූතියි, {from} 💛',
      share: '{to}, ඔබ දෙදෙනාට විවාහ සුබපැතුමක්. මෙතනින් බලන්න:',
      starters: {
        Blessing: 'ඔබ දෙදෙනාට සුභ මංගලම්! ඔබේ නිවස හැමදාම සතුටින් හා ආදරයෙන් පිරේවා.',
        Friends: 'දෙන්නටම සුභ මංගලම්! මේ සතුට හැමදාම මේ විදිහටම තියේවා.',
        'Far away': 'අද එතන ඉන්න බැරි වුණත්, මෙහෙ ඉඳන් අපිත් ඔබ එක්ක සමරනවා. ඔබ දෙදෙනාට දීර්ඝ, සතුටු යුග දිවියක් වේවා!'
      }
    },
    ta: {
      label: 'தமிழ்', greeting: 'இனிய திருமண வாழ்த்துகள்', sent: '{from} அனுப்பிய திருமண வாழ்த்து', open: 'திறக்கவும்',
      sign: 'அன்புடன், {from}', reply: 'WhatsApp இல் பதில்', make: 'நீங்களும் ஒன்றை உருவாக்குங்கள்',
      replyText: 'திருமண வாழ்த்துக்கு நன்றி, {from} 💛',
      share: '{to}, உங்கள் இருவருக்கும் ஒரு திருமண வாழ்த்து. இங்கே பாருங்கள்:',
      starters: {
        Blessing: 'இனிய திருமண வாழ்த்துகள்! உங்கள் இல்லம் என்றும் அன்பாலும் மகிழ்ச்சியாலும் நிறைந்திருக்கட்டும்.',
        Friends: 'உங்கள் இருவருக்கும் மனமார்ந்த திருமண வாழ்த்துகள்! இந்த மகிழ்ச்சி என்றும் தொடரட்டும்.',
        'Far away': 'இன்று அங்கே இருக்க முடியவில்லை, ஆனாலும் இங்கிருந்தே உங்களுடன் கொண்டாடுகிறோம். நீடூழி வாழ்க!'
      }
    }
  },
  themes: {
    ...artThemes,
    maroon: { label: 'Maroon', bg: '#7a1a2c', glow: '#9e3040', ink: '#fff0dc', button: '#d99b26', buttonInk: '#47091a', petal: '#fffaf2', core: '#ffb914', blush: '#ffc0b5', shade: '#bb5a68', inner: '#47091a' },
    blush: { label: 'Blush', bg: '#efc0b5', glow: '#f9d9cf', ink: '#4a1720', button: '#b5122f', buttonInk: '#fff3ec', petal: '#fffaf4', core: '#ffae2b', blush: '#f7a59c', shade: '#c07a72', inner: '#7a2f38' },
    ivory: { label: 'Ivory', bg: '#f4e6cd', glow: '#fdf5e6', ink: '#432a12', button: '#80500f', buttonInk: '#fffaf0', petal: '#ffffff', core: '#f5a51f', blush: '#f8cdb0', shade: '#c7a878', inner: '#6e4b20' },
    sage: { label: 'Sage green', bg: '#8fa885', glow: '#aec4a4', ink: '#14240f', button: '#243d1c', buttonInk: '#ffffff', petal: '#fffdf7', core: '#ffb52e', blush: '#ffd9c9', shade: '#6f8a66', inner: '#2f4a29' }
  }
};

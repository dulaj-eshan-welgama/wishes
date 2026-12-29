import { graduationArt } from '@/lib/art';
import type { Occasion } from './types';

export const graduation: Occasion = {
  label: 'Graduation', title: 'Graduation wishes', thing: 'graduation wish', cover: 'proud-graduate',
  line: 'For the late nights, the exams and the day the cap finally goes up.',
  designs: {
    'graduation-caps': { label: 'Caps in the air', theme: 'green' },
    diploma: { label: 'Certificate', theme: 'burgundy' },
    'graduation-owl': { label: 'Wise owl', theme: 'blue' },
    ...graduationArt
  },
  sample: {
    to: 'Sanduni', from: 'Amma', lang: 'en', theme: 'green', design: 'graduation-caps', motion: 'slide',
    message: 'You did it! Every late night and early bus was worth it. We are so proud of you. Congratulations, graduate.'
  },
  words: {
    en: {
      label: 'English', greeting: 'Congratulations', sent: '{from} sent you a graduation wish', open: 'Open it',
      sign: 'With love, {from}', reply: 'Reply on WhatsApp', make: 'Make one for someone',
      replyText: 'Thank you for the graduation wish, {from} 🎓',
      share: '{to}, congratulations! I made you something. Open it here:',
      starters: {
        Proud: 'You did it! Every late night and early bus was worth it. We are so proud of you. Congratulations, graduate.',
        Friend: 'No more assignments, no more excuses. Congratulations on your graduation! The first treat is on you.',
        'What’s next': 'Congratulations on your graduation. You worked hard to open this door. I can’t wait to see where you go next.'
      }
    },
    si: {
      label: 'සිංහල', greeting: 'සුභ පැතුම්', sent: '{from} ඔයාට උපාධි සුබපැතුමක් එවලා', open: 'විවෘත කරන්න',
      sign: 'ආදරයෙන්, {from}', reply: 'WhatsApp එකෙන් පිළිතුරක්', make: 'ඔයත් එකක් හදන්න',
      replyText: 'සුබපැතුමට ස්තූතියි, {from} 🎓',
      share: '{to}, උපාධියට සුභ පැතුම්! මම ඔයාට දෙයක් හැදුවා. මෙතනින් බලන්න:',
      starters: {
        Proud: 'ඔයා ඒක කළා! මහන්සි වුණු හැම රැයක්ම වටිනවා. අපි හැමෝම ඔයා ගැන ආඩම්බරයි. උපාධියට සුභ පැතුම්!',
        Friend: 'තව assignments නෑ! උපාධියට සුභ පැතුම්. පළවෙනි treat එක ඔයාගෙන්.',
        'What’s next': 'උපාධියට සුභ පැතුම්. මහන්සියෙන් ඇරගත්ත දොරක්. ඉස්සරහ ගමනටත් ජය වේවා!'
      }
    },
    ta: {
      label: 'தமிழ்', greeting: 'வாழ்த்துகள்', sent: '{from} உங்களுக்கு பட்டமளிப்பு வாழ்த்து அனுப்பியுள்ளார்', open: 'திறக்கவும்',
      sign: 'அன்புடன், {from}', reply: 'WhatsApp இல் பதில்', make: 'நீங்களும் ஒன்றை உருவாக்குங்கள்',
      replyText: 'வாழ்த்துக்கு நன்றி, {from} 🎓',
      share: '{to}, பட்டம் பெற்றதற்கு வாழ்த்துகள்! இங்கே பாருங்கள்:',
      starters: {
        Proud: 'சாதித்துவிட்டீர்கள்! உங்கள் உழைப்புக்குக் கிடைத்த வெற்றி இது. உங்களை நினைத்து மிகவும் பெருமைப்படுகிறோம். வாழ்த்துகள்!',
        Friend: 'இனி தேர்வுகள் இல்லை! பட்டம் பெற்றதற்கு வாழ்த்துகள். முதல் விருந்து உங்களுடையது.',
        'What’s next': 'பட்டம் பெற்றதற்கு வாழ்த்துகள். உங்கள் அடுத்த பயணமும் வெற்றியாக அமையட்டும்.'
      }
    }
  },
  themes: {
    green: { label: 'Green', bg: '#1f5c4d', glow: '#2f7a67', ink: '#fdf4dd', button: '#d99b26', buttonInk: '#1f2438', petal: '#fffaf2', core: '#ffb914', blush: '#ffd6b0', shade: '#5f9a88', inner: '#0f352c' },
    burgundy: { label: 'Burgundy', bg: '#6e1c33', glow: '#8f2d47', ink: '#fff0dc', button: '#d99b26', buttonInk: '#3d0a1a', petal: '#fffaf2', core: '#ffb914', blush: '#ffb3b0', shade: '#b0566b', inner: '#3d0a1a' },
    blue: { label: 'Blue', bg: '#2c5a9e', glow: '#3b6cb4', ink: '#ffffff', button: '#d99b26', buttonInk: '#172a4c', petal: '#ffffff', core: '#ffb914', blush: '#ffc9c0', shade: '#6d93cb', inner: '#15305c' },
    cream: { label: 'Cream', bg: '#f1dfba', glow: '#fbf0d8', ink: '#3a2410', button: '#7c1f35', buttonInk: '#fff5e6', petal: '#ffffff', core: '#f5a01c', blush: '#f7c3a4', shade: '#c0a06a', inner: '#6b4a1e' }
  }
};

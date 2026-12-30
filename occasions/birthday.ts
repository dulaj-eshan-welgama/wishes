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
    to: 'Dilini', from: 'Ruwan', lang: 'en', theme: 'sky', design: 'birthday-cake', motion: 'rise',
    message: 'Happy birthday! I hope today brings good food, loud laughter and no work at all. Keep a slice of cake for me.'
  },
  words: {
    en: {
      label: 'English', greeting: 'Happy birthday', sent: '{from} sent you a birthday wish', open: 'Open it',
      sign: 'With love, {from}', reply: 'Reply on WhatsApp', make: 'Make one for someone',
      replyText: 'Thank you for the birthday wish, {from} 🎂',
      share: '{to}, I made you a birthday wish. Open it here:',
      starters: {
        'For my love': 'Happy birthday, my love. The best thing about today is that you were born. The second best is that I get to spend it loving you.',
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
        'For my love': 'මගේ ආදරණීය ඔයාට සුභ උපන්දිනයක් වේවා! ඔයා ඉපදුණු දවස තමයි මගේ ජීවිතේ වාසනාවන්තම දවස. හැමදාම ඔයාට ආදරෙයි!',
        Friend: 'සුභ උපන්දිනයක් වේවා යාළුවේ! හිතන පතන හැමදේම ලැබිලා, හැමදාම මේ වගේම හිනාවෙලා ඉන්න. කේක් කෑල්ල නම් අමතක කරන්න එපා!',
        Family: 'අපේ පවුලේ ආදරණීයම ඔයාට සුභ උපන්දිනයක් වේවා! නිදුක් නිරෝගී සුවෙන්, දීර්ඝායුෂ ලබලා සතුටින් ඉන්න ලැබේවා!',
        'Far away': 'සුභ උපන්දිනයක් වේවා! අද ළඟ නැති වුණාට හිතින් ඉන්නේ ඔයා එක්ක. හම්බවෙන දවසට හොඳට සමරමු!'
      }
    },
    ta: {
      label: 'தமிழ்', greeting: 'இனிய பிறந்தநாள் வாழ்த்துகள்', sent: '{from} உங்களுக்கு பிறந்தநாள் வாழ்த்து அனுப்பியுள்ளார்', open: 'திறக்கவும்',
      sign: 'அன்புடன், {from}', reply: 'WhatsApp இல் பதில்', make: 'நீங்களும் ஒன்றை உருவாக்குங்கள்',
      replyText: 'பிறந்தநாள் வாழ்த்துக்கு நன்றி, {from} 🎂',
      share: '{to}, உங்களுக்கு ஒரு பிறந்தநாள் வாழ்த்து அனுப்பியுள்ளேன். இங்கே பாருங்கள்:',
      starters: {
        'For my love': 'என் உயிரே, இனிய பிறந்தநாள் வாழ்த்துகள்! நீ பிறந்த இந்த நாள்தான் எனக்குக் கிடைத்த மிகப் பெரிய வரம். என்றும் உன்னோடு நான்.',
        Friend: 'பிறந்தநாள் வாழ்த்துகள் நண்பா! நினைத்ததெல்லாம் நடக்க, எப்போதும் இதே சிரிப்போடு இரு. கேக் துண்டை மட்டும் மறந்துவிடாதே!',
        Family: 'நம் வீட்டுச் செல்லத்துக்கு இனிய பிறந்தநாள் வாழ்த்துகள்! நோய் நொடியின்றி, பல்லாண்டு மகிழ்ச்சியாக வாழ வாழ்த்துகிறோம்.',
        'Far away': 'இனிய பிறந்தநாள் வாழ்த்துகள்! தொலைவில் இருந்தாலும் மனம் முழுக்க உன்னோடுதான். நேரில் பார்க்கும்போது சேர்ந்து கொண்டாடலாம்!'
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

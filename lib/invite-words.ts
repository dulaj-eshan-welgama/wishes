// Every word guests see on an invitation. {name}, {date} and {n} are filled in.
const en = {
  label: 'English', locale: 'en-GB',
  dear: 'Dear {name}', invites: 'You are invited', open: 'Open invitation',
  and: 'and', day: 'The day', place: 'The place', map: 'Open the map', calendar: 'Add to calendar', call: 'Call us',
  programme: 'Order of the day', story: 'Our story', photos: 'Photos', dress: 'What to wear',
  days: 'days', hours: 'hours', minutes: 'minutes', today: 'It is today',
  ask: 'Will you come?', by: 'Please reply by {date}.', seats: 'We have kept {n} seats for you.', seat: 'We have kept a seat for you.',
  yes: 'Yes, I will come', no: 'Sorry, I can’t', name: 'Your name', people: 'How many of you?', note: 'Message (optional)', send: 'Send reply',
  sending: 'Sending', thanksYes: 'Thank you. We have you down for {n}.', thanksNo: 'Thank you for letting us know.', change: 'Change my reply',
  closed: 'Replies are closed.', needName: 'Write your name.', needAnswer: 'Choose yes or no.', failed: 'Your reply was not sent. Check your internet and try again.',
  lost: 'This invitation was not found', lostWhy: 'The link may be incomplete, or the invitation was removed. Ask for the link again.'
};
export type InviteWords = typeof en;

export const inviteWords: Record<string, InviteWords> = {
  en,
  si: {
    label: 'සිංහල', locale: 'si-LK',
    dear: '{name} වෙත', invites: 'ඔබට ආදරයෙන් ආරාධනා කරමු', open: 'ආරාධනාව බලන්න',
    and: 'සහ', day: 'දිනය', place: 'ස්ථානය', map: 'සිතියම බලන්න', calendar: 'දින දර්ශනයට එක් කරන්න', call: 'අමතන්න',
    programme: 'වැඩසටහන', story: 'අපේ කතාව', photos: 'ඡායාරූප', dress: 'ඇඳුම්',
    days: 'දින', hours: 'පැය', minutes: 'මිනිත්තු', today: 'ඒ අද දවසයි',
    ask: 'ඔබ එනවාද?', by: '{date} දිනට පෙර දන්වන්න.', seats: 'ඔබ වෙනුවෙන් ආසන {n}ක් වෙන් කර ඇත.', seat: 'ඔබ වෙනුවෙන් ආසනයක් වෙන් කර ඇත.',
    yes: 'ඔව්, එනවා', no: 'එන්න බැහැ', name: 'ඔබේ නම', people: 'කී දෙනෙක් එනවාද?', note: 'පණිවිඩයක් (අවශ්‍ය නම්)', send: 'පිළිතුර යවන්න',
    sending: 'යවමින්', thanksYes: 'ස්තූතියි. පැමිණෙන ගණන {n} ලෙස සටහන් කරගත්තා.', thanksNo: 'දැනුම් දීමට ස්තූතියි.', change: 'පිළිතුර වෙනස් කරන්න',
    closed: 'පිළිතුරු ලබාගැනීම අවසන්.', needName: 'ඔබේ නම ලියන්න.', needAnswer: 'පිළිතුරක් තෝරන්න.', failed: 'පිළිතුර යැවුණේ නැහැ. අන්තර්ජාල සම්බන්ධතාව බලා නැවත උත්සාහ කරන්න.',
    lost: 'ආරාධනාව සොයාගත නොහැක', lostWhy: 'සබැඳිය අසම්පූර්ණ විය හැක. සබැඳිය නැවත ඉල්ලන්න.'
  },
  ta: {
    label: 'தமிழ்', locale: 'ta-LK',
    dear: 'அன்புள்ள {name}', invites: 'உங்களை அன்புடன் அழைக்கிறோம்', open: 'அழைப்பிதழைத் திறக்கவும்',
    and: 'மற்றும்', day: 'நாள்', place: 'இடம்', map: 'வரைபடத்தைத் திறக்கவும்', calendar: 'நாட்காட்டியில் சேர்க்கவும்', call: 'அழைக்கவும்',
    programme: 'நிகழ்ச்சி நிரல்', story: 'எங்கள் கதை', photos: 'புகைப்படங்கள்', dress: 'உடை',
    days: 'நாட்கள்', hours: 'மணி', minutes: 'நிமிடங்கள்', today: 'இன்றுதான் அந்த நாள்',
    ask: 'நீங்கள் வருவீர்களா?', by: '{date} க்குள் பதிலளிக்கவும்.', seats: 'உங்களுக்காக {n} இருக்கைகள் ஒதுக்கப்பட்டுள்ளன.', seat: 'உங்களுக்காக ஒரு இருக்கை ஒதுக்கப்பட்டுள்ளது.',
    yes: 'ஆம், வருகிறேன்', no: 'வர இயலாது', name: 'உங்கள் பெயர்', people: 'எத்தனை பேர் வருவீர்கள்?', note: 'செய்தி (விரும்பினால்)', send: 'பதிலை அனுப்பவும்',
    sending: 'அனுப்பப்படுகிறது', thanksYes: 'நன்றி. {n} பேர் வருவதாகக் குறித்துக்கொண்டோம்.', thanksNo: 'தெரிவித்ததற்கு நன்றி.', change: 'பதிலை மாற்றவும்',
    closed: 'பதிலளிக்கும் காலம் முடிந்தது.', needName: 'உங்கள் பெயரை எழுதவும்.', needAnswer: 'ஒரு பதிலைத் தேர்ந்தெடுக்கவும்.', failed: 'உங்கள் பதில் அனுப்பப்படவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.',
    lost: 'அழைப்பிதழ் கிடைக்கவில்லை', lostWhy: 'இணைப்பு முழுமையற்றதாக இருக்கலாம். இணைப்பை மீண்டும் கேட்கவும்.'
  }
};

export const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (all, k) => String(values[k] ?? all));

// Many phones do not know Sinhala dates, so the names are here.
const MONTHS = ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'];
const DAYS = ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'];

export function sayDate(date: string, lang: string, short = false) {
  if (!date) return '';
  if (lang === 'si') {
    const d = new Date(date), day = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
    return short ? day : `${d.getUTCFullYear()} ${day}, ${DAYS[d.getUTCDay()]}`;
  }
  const look: Intl.DateTimeFormatOptions = short ? { day: 'numeric', month: 'long' } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  return new Intl.DateTimeFormat(inviteWords[lang]?.locale || 'en-GB', { ...look, timeZone: 'UTC' }).format(new Date(date));
}
export function sayTime(time: string, lang: string) {
  if (!time) return '';
  if (lang === 'si') {
    const [h, m] = time.split(':').map(Number);
    return `${h < 12 ? 'පෙ.ව.' : 'ප.ව.'} ${h % 12 || 12}.${String(m).padStart(2, '0')}`;
  }
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : inviteWords[lang]?.locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2020-01-01T' + time + ':00Z'));
}

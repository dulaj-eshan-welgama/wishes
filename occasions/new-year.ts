import { artThemes, newYearArt } from '@/lib/art';
import { ideas, wishes } from './new-year-wishes';
import type { Occasion, Words } from './types';

// One language, in this order:
// its own name, greeting, who sent it, line under the countdown, reply button, "make one" link,
// reply text, WhatsApp text (must start with "{to}, "), line shown after New Year is over.
// The ready-made wishes are in new-year-wishes.ts, under the same language id.
const say = (id: string, label: string, greeting: string, sent: string, wait: string, reply: string, make: string,
  replyText: string, share: string, over: string): Words => ({
  label, greeting, sent, wait, reply, make, replyText, share, over, love: wishes[id][0], open: '', sign: '{from}',
  starters: Object.fromEntries(ideas.map((name, i) => [name, wishes[id][i + 1]]))
});

const words: Record<string, Words> = {
  en: say('en', 'English', 'Happy New Year', '{from} sent you a New Year wish', 'Opens at midnight on 1 January', 'Reply on WhatsApp', 'Send your own New Year wish',
    'Thank you for the New Year wish, {from} 🎆', '{to}, I have a New Year wish for you. It opens at midnight:', 'This New Year wish has ended.'),
  si: say('si', 'සිංහල', 'සුභ නව වසරක් වේවා', '{from} ඔබට නව වසර සුභ පැතුමක් එවා ඇත', 'ජනවාරි 1 මධ්‍යම රාත්‍රියේ විවෘත වේ', 'WhatsApp හි පිළිතුරු දෙන්න', 'ඔබත් සුභ පැතුමක් යවන්න',
    'නව වසර සුභ පැතුමට ස්තූතියි, {from} 🎆', '{to}, ඔබට නව වසර සුභ පැතුමක් එව්වා. එය මධ්‍යම රාත්‍රියේ විවෘත වේ:', 'මෙම නව වසර සුභ පැතුම අවසන් වී ඇත.'),
  ta: say('ta', 'தமிழ்', 'இனிய புத்தாண்டு வாழ்த்துகள்', '{from} உங்களுக்கு புத்தாண்டு வாழ்த்து அனுப்பியுள்ளார்', 'ஜனவரி 1 நள்ளிரவில் திறக்கும்', 'WhatsApp இல் பதில்', 'நீங்களும் வாழ்த்து அனுப்புங்கள்',
    'புத்தாண்டு வாழ்த்துக்கு நன்றி, {from} 🎆', '{to}, உங்களுக்கு ஒரு புத்தாண்டு வாழ்த்து. நள்ளிரவில் திறக்கும்:', 'இந்தப் புத்தாண்டு வாழ்த்து முடிந்துவிட்டது.'),
  hi: say('hi', 'हिन्दी', 'नए साल की शुभकामनाएँ', '{from} ने आपको नए साल की शुभकामना भेजी है', '1 जनवरी की आधी रात को खुलेगा', 'WhatsApp पर जवाब दें', 'आप भी शुभकामना भेजें',
    'नए साल की शुभकामना के लिए धन्यवाद, {from} 🎆', '{to}, आपके लिए नए साल की शुभकामना है। यह आधी रात को खुलेगी:', 'नए साल की यह शुभकामना अब समाप्त हो गई है।'),
  ml: say('ml', 'മലയാളം', 'പുതുവത്സരാശംസകൾ', '{from} നിങ്ങൾക്ക് പുതുവത്സരാശംസ അയച്ചു', 'ജനുവരി 1 അർദ്ധരാത്രിയിൽ തുറക്കും', 'WhatsApp-ൽ മറുപടി നൽകുക', 'നിങ്ങളും ആശംസ അയയ്ക്കൂ',
    'പുതുവത്സരാശംസയ്ക്ക് നന്ദി, {from} 🎆', '{to}, നിങ്ങൾക്കായി ഒരു പുതുവത്സരാശംസ. അർദ്ധരാത്രിയിൽ തുറക്കും:', 'ഈ പുതുവത്സരാശംസ അവസാനിച്ചു.'),
  bn: say('bn', 'বাংলা', 'শুভ নববর্ষ', '{from} আপনাকে নববর্ষের শুভেচ্ছা পাঠিয়েছেন', '১ জানুয়ারি মধ্যরাতে খুলবে', 'WhatsApp-এ উত্তর দিন', 'আপনিও শুভেচ্ছা পাঠান',
    'নববর্ষের শুভেচ্ছার জন্য ধন্যবাদ, {from} 🎆', '{to}, আপনার জন্য নববর্ষের শুভেচ্ছা। মধ্যরাতে খুলবে:', 'এই নববর্ষের শুভেচ্ছার সময় শেষ হয়েছে।'),
  ur: say('ur', 'اردو', 'نیا سال مبارک', '{from} نے آپ کو نئے سال کی مبارکباد بھیجی ہے', 'یکم جنوری کی آدھی رات کو کھلے گا', 'WhatsApp پر جواب دیں', 'آپ بھی مبارکباد بھیجیں',
    'نئے سال کی مبارکباد کا شکریہ، {from} 🎆', '{to}, آپ کے لیے نئے سال کی مبارکباد۔ یہ آدھی رات کو کھلے گی:', 'نئے سال کی یہ مبارکباد ختم ہو چکی ہے۔'),
  ar: say('ar', 'العربية', 'سنة جديدة سعيدة', 'تهنئة بالعام الجديد من {from}', 'تُفتح عند منتصف ليل 1 يناير', 'الرد عبر WhatsApp', 'أرسل تهنئتك أنت أيضًا',
    'شكرًا على تهنئة العام الجديد، {from} 🎆', '{to}, لدي تهنئة لك بالعام الجديد. تُفتح عند منتصف الليل:', 'انتهت تهنئة العام الجديد هذه.'),
  zh: say('zh', '中文', '新年快乐', '{from} 给你送来了新年祝福', '1月1日零点开启', '用 WhatsApp 回复', '你也来送祝福',
    '谢谢你的新年祝福,{from} 🎆', '{to}, 送你一份新年祝福,零点开启:', '这份新年祝福已经结束。'),
  ja: say('ja', '日本語', '明けましておめでとうございます', '{from}さんから新年のメッセージが届きました', '1月1日の午前0時に開きます', 'WhatsAppで返信', '新年のメッセージを送る',
    '新年のメッセージをありがとう、{from}さん 🎆', '{to}, 新年のメッセージを送ります。午前0時に開きます:', 'この新年のメッセージは終了しました。'),
  ko: say('ko', '한국어', '새해 복 많이 받으세요', '{from} 님이 새해 인사를 보냈습니다', '1월 1일 0시에 열립니다', 'WhatsApp으로 답장', '나도 새해 인사 보내기',
    '새해 인사 고마워요, {from} 님 🎆', '{to}, 새해 인사를 보냅니다. 0시에 열려요:', '이 새해 인사는 종료되었습니다.'),
  th: say('th', 'ไทย', 'สวัสดีปีใหม่', '{from} ส่งคำอวยพรปีใหม่ถึงคุณ', 'เปิดเวลาเที่ยงคืน วันที่ 1 มกราคม', 'ตอบกลับทาง WhatsApp', 'ส่งคำอวยพรของคุณ',
    'ขอบคุณสำหรับคำอวยพรปีใหม่ {from} 🎆', '{to}, มีคำอวยพรปีใหม่ถึงคุณ เปิดได้ตอนเที่ยงคืน:', 'คำอวยพรปีใหม่นี้สิ้นสุดแล้ว'),
  vi: say('vi', 'Tiếng Việt', 'Chúc mừng năm mới', '{from} gửi bạn lời chúc năm mới', 'Mở lúc nửa đêm ngày 1 tháng 1', 'Trả lời qua WhatsApp', 'Gửi lời chúc của bạn',
    'Cảm ơn lời chúc năm mới của bạn, {from} 🎆', '{to}, có một lời chúc năm mới dành cho bạn. Mở lúc nửa đêm:', 'Lời chúc năm mới này đã kết thúc.'),
  id: say('id', 'Bahasa Indonesia', 'Selamat Tahun Baru', '{from} mengirimimu ucapan Tahun Baru', 'Terbuka tengah malam, 1 Januari', 'Balas di WhatsApp', 'Kirim ucapanmu sendiri',
    'Terima kasih atas ucapan Tahun Barunya, {from} 🎆', '{to}, ada ucapan Tahun Baru untukmu. Terbuka tengah malam:', 'Ucapan Tahun Baru ini sudah berakhir.'),
  ms: say('ms', 'Bahasa Melayu', 'Selamat Tahun Baharu', '{from} menghantar ucapan Tahun Baharu kepada anda', 'Dibuka pada tengah malam 1 Januari', 'Balas di WhatsApp', 'Hantar ucapan anda sendiri',
    'Terima kasih atas ucapan Tahun Baharu, {from} 🎆', '{to}, ada ucapan Tahun Baharu untuk anda. Dibuka tengah malam:', 'Ucapan Tahun Baharu ini telah tamat.'),
  fil: say('fil', 'Filipino', 'Manigong Bagong Taon', 'May pagbati ng Bagong Taon si {from} para sa iyo', 'Magbubukas sa hatinggabi ng Enero 1', 'Sumagot sa WhatsApp', 'Magpadala rin ng pagbati',
    'Salamat sa pagbati ng Bagong Taon, {from} 🎆', '{to}, may pagbati ako para sa Bagong Taon. Magbubukas ito sa hatinggabi:', 'Tapos na ang pagbating ito para sa Bagong Taon.'),
  fr: say('fr', 'Français', 'Bonne année', '{from} vous envoie ses vœux', 'S’ouvre à minuit le 1er janvier', 'Répondre sur WhatsApp', 'Envoyer vos propres vœux',
    'Merci pour vos vœux, {from} 🎆', '{to}, j’ai des vœux pour vous. Ils s’ouvrent à minuit :', 'Ces vœux de nouvel an sont terminés.'),
  de: say('de', 'Deutsch', 'Frohes neues Jahr', '{from} schickt dir Neujahrsgrüße', 'Öffnet sich am 1. Januar um Mitternacht', 'Auf WhatsApp antworten', 'Eigene Neujahrsgrüße senden',
    'Danke für die Neujahrsgrüße, {from} 🎆', '{to}, hier sind Neujahrsgrüße für dich. Sie öffnen sich um Mitternacht:', 'Diese Neujahrsgrüße sind abgelaufen.'),
  es: say('es', 'Español', 'Feliz Año Nuevo', '{from} te envía un deseo de Año Nuevo', 'Se abre a la medianoche del 1 de enero', 'Responder por WhatsApp', 'Envía tu propio deseo',
    'Gracias por tu deseo de Año Nuevo, {from} 🎆', '{to}, tengo un deseo de Año Nuevo para ti. Se abre a medianoche:', 'Este deseo de Año Nuevo ha terminado.'),
  pt: say('pt', 'Português', 'Feliz Ano Novo', '{from} enviou uma mensagem de Ano Novo', 'Abre à meia-noite de 1 de janeiro', 'Responder no WhatsApp', 'Envie sua mensagem',
    'Obrigado pela mensagem de Ano Novo, {from} 🎆', '{to}, tenho uma mensagem de Ano Novo para você. Ela abre à meia-noite:', 'Esta mensagem de Ano Novo terminou.'),
  it: say('it', 'Italiano', 'Buon anno', '{from} ti manda gli auguri di buon anno', 'Si apre a mezzanotte del 1° gennaio', 'Rispondi su WhatsApp', 'Manda anche tu gli auguri',
    'Grazie per gli auguri di buon anno, {from} 🎆', '{to}, ho degli auguri di buon anno per te. Si aprono a mezzanotte:', 'Questi auguri di buon anno sono terminati.'),
  nl: say('nl', 'Nederlands', 'Gelukkig nieuwjaar', '{from} stuurt je een nieuwjaarswens', 'Opent op 1 januari om middernacht', 'Antwoord via WhatsApp', 'Stuur zelf een nieuwjaarswens',
    'Bedankt voor de nieuwjaarswens, {from} 🎆', '{to}, ik heb een nieuwjaarswens voor je. Hij opent om middernacht:', 'Deze nieuwjaarswens is afgelopen.'),
  sv: say('sv', 'Svenska', 'Gott nytt år', '{from} har skickat en nyårshälsning till dig', 'Öppnas vid midnatt den 1 januari', 'Svara på WhatsApp', 'Skicka en egen nyårshälsning',
    'Tack för nyårshälsningen, {from} 🎆', '{to}, här är en nyårshälsning till dig. Den öppnas vid midnatt:', 'Den här nyårshälsningen har avslutats.'),
  ru: say('ru', 'Русский', 'С Новым годом', '{from} поздравляет вас с Новым годом', 'Откроется в полночь 1 января', 'Ответить в WhatsApp', 'Отправить своё поздравление',
    'Спасибо за новогоднее поздравление, {from} 🎆', '{to}, для вас новогоднее поздравление. Оно откроется в полночь:', 'Это новогоднее поздравление завершено.'),
  pl: say('pl', 'Polski', 'Szczęśliwego Nowego Roku', '{from} przesyła Ci życzenia noworoczne', 'Otworzy się o północy 1 stycznia', 'Odpowiedz na WhatsApp', 'Wyślij własne życzenia',
    'Dziękuję za życzenia noworoczne, {from} 🎆', '{to}, mam dla Ciebie życzenia noworoczne. Otworzą się o północy:', 'Te życzenia noworoczne już się zakończyły.'),
  tr: say('tr', 'Türkçe', 'Mutlu yıllar', '{from} sana bir yeni yıl dileği gönderdi', '1 Ocak gece yarısı açılır', 'WhatsApp’tan yanıtla', 'Sen de bir dilek gönder',
    'Yeni yıl dileğin için teşekkürler, {from} 🎆', '{to}, sana bir yeni yıl dileğim var. Gece yarısı açılacak:', 'Bu yeni yıl dileği sona erdi.'),
  el: say('el', 'Ελληνικά', 'Καλή χρονιά', 'Ευχές για τη νέα χρονιά από: {from}', 'Ανοίγει τα μεσάνυχτα της 1ης Ιανουαρίου', 'Απάντηση στο WhatsApp', 'Στείλε τις δικές σου ευχές',
    'Ευχαριστώ για τις ευχές, {from} 🎆', '{to}, έχω ευχές για σένα για τη νέα χρονιά. Ανοίγουν τα μεσάνυχτα:', 'Αυτές οι ευχές για τη νέα χρονιά έχουν λήξει.'),
  he: say('he', 'עברית', 'שנה אזרחית טובה', 'ברכה לשנה החדשה מאת {from}', 'נפתח בחצות, 1 בינואר', 'תשובה ב-WhatsApp', 'שליחת ברכה משלכם',
    'תודה על הברכה לשנה החדשה, {from} 🎆', '{to}, יש לי ברכה בשבילך לשנה החדשה. היא נפתחת בחצות:', 'הברכה הזו לשנה החדשה הסתיימה.')
};

// Under the countdown: days, hours, minutes, seconds.
export const units: Record<string, string[]> = {
  en: ['Days', 'Hours', 'Minutes', 'Seconds'],
  si: ['දින', 'පැය', 'මිනිත්තු', 'තත්පර'],
  ta: ['நாட்கள்', 'மணி', 'நிமிடம்', 'விநாடி'],
  hi: ['दिन', 'घंटे', 'मिनट', 'सेकंड'],
  ml: ['ദിവസം', 'മണിക്കൂർ', 'മിനിറ്റ്', 'സെക്കൻഡ്'],
  bn: ['দিন', 'ঘণ্টা', 'মিনিট', 'সেকেন্ড'],
  ur: ['دن', 'گھنٹے', 'منٹ', 'سیکنڈ'],
  ar: ['أيام', 'ساعات', 'دقائق', 'ثوانٍ'],
  zh: ['天', '时', '分', '秒'],
  ja: ['日', '時間', '分', '秒'],
  ko: ['일', '시간', '분', '초'],
  th: ['วัน', 'ชั่วโมง', 'นาที', 'วินาที'],
  vi: ['Ngày', 'Giờ', 'Phút', 'Giây'],
  id: ['Hari', 'Jam', 'Menit', 'Detik'],
  ms: ['Hari', 'Jam', 'Minit', 'Saat'],
  fil: ['Araw', 'Oras', 'Minuto', 'Segundo'],
  fr: ['Jours', 'Heures', 'Minutes', 'Secondes'],
  de: ['Tage', 'Stunden', 'Minuten', 'Sekunden'],
  es: ['Días', 'Horas', 'Minutos', 'Segundos'],
  pt: ['Dias', 'Horas', 'Minutos', 'Segundos'],
  it: ['Giorni', 'Ore', 'Minuti', 'Secondi'],
  nl: ['Dagen', 'Uren', 'Minuten', 'Seconden'],
  sv: ['Dagar', 'Timmar', 'Minuter', 'Sekunder'],
  ru: ['Дни', 'Часы', 'Минуты', 'Секунды'],
  pl: ['Dni', 'Godziny', 'Minuty', 'Sekundy'],
  tr: ['Gün', 'Saat', 'Dakika', 'Saniye'],
  el: ['Ημέρες', 'Ώρες', 'Λεπτά', 'Δεύτερα'],
  he: ['ימים', 'שעות', 'דקות', 'שניות']
};

export const newYear: Occasion = {
  label: 'New Year', title: 'New Year wishes', thing: 'New Year wish', cover: 'starry-night', season: true,
  line: 'They see a countdown first. At midnight, where they are, your wish opens.',
  designs: newYearArt,
  sample: {
    to: 'Dilini', from: 'Ruwan', lang: 'en', theme: 'starry', design: 'starry-night', motion: 'bounce',
    message: words.en.starters['Short wish']
  },
  words,
  themes: { starry: artThemes.starry, lotus: artThemes.lotus, rose: artThemes.rose, lanterns: artThemes.lanterns, teal: artThemes.teal, london: artThemes.london, winter: artThemes.winter, japan: artThemes.japan, china: artThemes.china, night: artThemes.night, dusk: artThemes.dusk, party: artThemes.party }
};

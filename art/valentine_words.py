"""The greetings on the 2D Valentine cards, in every language of occasions/valentine-words.ts. | starts a new line.
Each one is written the way people say it in that language, not translated word for word. None of them says whether the sender
or the other person is a man or a woman, because the card does not know."""
NAMES=('day','love','mine','always','all')   # Happy Valentine's Day, I love you, Be my Valentine, Always you and me, You are my everything
V={k:dict(zip(NAMES,v)) for k,v in {
'en':('Happy|Valentine’s|Day','I love|you','Be my|Valentine','Always|you and me','You are my|everything'),
'si':('සුභ|ආදරවන්තයින්ගේ|දිනයක් වේවා','මම ඔයාට|ආදරෙයි','ඔයා මගේ|වෙනවද?','හැමදාම|ඔයයි මමයි','මගේ ලෝකෙම|ඔයයි'),
'ta':('இனிய|காதலர் தின|வாழ்த்துகள்','உன்னை|நேசிக்கிறேன்','என் காதலை|ஏற்பாயா?','என்றும்|நீயும் நானும்','என் உலகமே|நீதான்'),
'hi':('हैप्पी|वैलेंटाइन डे','तुमसे|प्यार है','मेरा दिल|तुम्हारे नाम','हमेशा|तुम और मैं','तुम ही|मेरी दुनिया हो'),
'ml':('പ്രണയദിന|ആശംസകൾ','എനിക്ക് നിന്നെ|ഇഷ്ടമാണ്','എന്റെ സ്വന്തം|ആകുമോ?','എന്നും|നീയും ഞാനും','എന്റെ ലോകം|നീയാണ്'),
'bn':('ভালোবাসা|দিবসের|শুভেচ্ছা','তোমাকে|ভালোবাসি','তুমি কি|আমার হবে?','চিরদিন|তুমি আর আমি','তুমিই|আমার সব'),
'ur':('ویلنٹائن ڈے|مبارک','تم سے|محبت ہے','میرا دل|تمہارے نام','ہمیشہ|تم اور میں','تم ہی|میری دنیا ہو'),
'ar':('عيد حب|سعيد','أحبك|كثيرًا','قلبي|ملكك','أنا وأنت|إلى الأبد','أنت|كل حياتي'),
'zh':('情人节|快乐','我爱你','和我|在一起吧','永远|在一起','你是我的|全世界'),
'ja':('ハッピー|バレンタイン','大好き','ずっと|そばにいて','いつまでも|一緒に','あなたが|いちばん大切'),
'ko':('해피|발렌타인데이','사랑해','내 사랑이|되어 줄래?','언제나|함께','너는 나의|전부야'),
'th':('สุขสันต์|วันวาเลนไทน์','รักเธอ|ที่สุด','เป็นแฟน|กันนะ','อยู่ด้วยกัน|ตลอดไป','เธอคือ|โลกทั้งใบ'),
'vi':('Chúc mừng|ngày Valentine','Yêu|nhiều lắm','Làm người yêu|mình nhé','Mãi|bên nhau','Người thương|của tôi'),
'id':('Selamat|Hari Valentine','Aku cinta|kamu','Jadilah|kekasihku','Selamanya|bersamamu','Kamu|segalanya|bagiku'),
'ms':('Selamat|Hari Kekasih','Saya cinta|awak','Jadilah|kekasihku','Selamanya|bersamamu','Awak|segalanya|bagi saya'),
'fil':('Maligayang|Araw ng|mga Puso','Mahal|kita','Ikaw ang|Valentine ko','Ikaw at ako|habambuhay','Ikaw ang|lahat sa akin'),
'fr':('Joyeuse|Saint-Valentin','Je t’aime','Mon cœur|est à toi','Toi et moi|pour toujours','Tu es tout|pour moi'),
'de':('Alles Liebe|zum|Valentinstag','Ich liebe|dich','Sei mein|Valentinsschatz','Du und ich|für immer','Du bist mein|Ein und Alles'),
'es':('Feliz|San Valentín','Te quiero|mucho','Mi corazón|es tuyo','Tú y yo|para siempre','Lo eres todo|para mí'),
'pt':('Feliz Dia|dos Namorados','Eu te|amo','Meu coração|é seu','Eu e você|para sempre','Você é tudo|para mim'),
'it':('Buon|San Valentino','Ti amo','Il mio cuore|è tuo','Io e te|per sempre','Sei tutto|per me'),
'nl':('Fijne|Valentijnsdag','Ik hou|van jou','Wil jij mijn|Valentijn zijn?','Jij en ik|voor altijd','Jij bent|mijn alles'),
'sv':('Glad|Alla hjärtans|dag','Jag älskar|dig','Vill du|bli min?','Du och jag|för alltid','Du är|mitt allt'),
'ru':('С Днём|святого|Валентина','Я тебя|люблю','Моё сердце|твоё','Ты и я|навсегда','Ты для меня|всё'),
'pl':('Szczęśliwych|Walentynek','Kocham|Cię','Bądź moją|walentynką','Ty i ja|na zawsze','Jesteś dla mnie|wszystkim'),
'tr':('Sevgililer|Günün|kutlu olsun','Seni|seviyorum','Sevgilim|olur musun?','Daima|sen ve ben','Sen benim|her şeyimsin'),
'el':('Χαρούμενη|Ημέρα του Αγίου|Βαλεντίνου','Σ’ αγαπώ|πολύ','Η καρδιά μου|είναι δική σου','Εσύ κι εγώ|για πάντα','Είσαι|τα πάντα|για μένα'),
'he':('ולנטיין|שמח','אהבה|שלי','הלב שלי|שלך','ביחד|לתמיד','אהבת|חיי')}.items()}

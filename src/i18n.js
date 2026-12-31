// 20言語の文言。{n} と {p} は数字に置き換わる。
// left は [1個の時, それ以外]。1つだけなら、いつも同じ文。
// 道の本数の話は、遊ぶ前の文には書かない（遊んだ人が自分で気づくため）。
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-Hant', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
  ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ur', 'اردو'], ['sw', 'Kiswahili'], ['ta', 'தமிழ்'],
];
export const RTL = ['ar', 'ur'];
const KEYS = ['title', 'desc', 'start', 'loading', 'how', 's1', 's2', 's3', 's4', 's5', 'pc', 'close',
  'hTouch', 'hTrace', 'hPull', 'hTurn', 'remain', 'done', 'settings', 'sound', 'pale', 'lang', 'restart', 'home',
  'flesh', 'missed', 'left', 'clean', 'again', 'share', 'shareText', 'copied', 'noGL'];
const T = {
ja: ['パイナップル', '目の並びに隠れたらせんの道を見つけて、くるくる彫る。つながって取れるのが気持ちいい皮むきゲーム。', 'はじめる', '準備しています', '遊び方',
  '茶色い目に触れると、道が光る', '光った道を1本、な\u2060ぞ\u2060っ\u2060て彫る', '彫り終えたら、端を引いてはがす', '速すぎると浅くなり、外れると実が減る', '実の外をなぞると、実が回る', 'マウスで操作。左右の矢印キーかホイールでも、実が回る', '閉じる',
  '茶色い目に触れる', '光った道を、1本なぞる', '端を引いて、はがす', '実の外をなぞると、実が回る', 'のこり {n}', 'できあがり', '設定', '音', '目の色を薄くする', '言語', '最初からむく', 'タイトルへ',
  '残った実', '取り残した目', ['目が{n}つ、まだこちらを見ています'], 'もう、どの目も見ていません', 'もう1個むく', 'シェア', 'パイナップルを、らせんにむきました。残った実 {p}%、取り残した目 {n}。', 'コピーしました', 'この端末では3Dを表示できません'],
en: ['Spiral Pineapple Peeling', 'Find the hidden spiral, carve along it, and lift out the eyes in one long chain. A satisfying pineapple peeling game.', 'Start', 'Getting ready', 'How to play',
  'Touch a brown eye and paths light up', 'Trace one glowing path to carve it', 'When it is carved, pull the end to peel it off', 'Too fast cuts shallow. Off the path wastes fruit', 'Drag outside the fruit to turn it', 'Play with the mouse. The left and right arrow keys or the wheel also turn the fruit', 'Close',
  'Touch a brown eye', 'Trace one glowing path', 'Pull the end to peel', 'Drag outside the fruit to turn it', '{n} left', 'Finish', 'Settings', 'Sound', 'Softer eye color', 'Language', 'Start over', 'Title screen',
  'Fruit left', 'Eyes missed', ['{n} eye is still looking at you', '{n} eyes are still looking at you'], 'No eyes are looking at you anymore', 'Peel another', 'Share', 'I peeled a pineapple in spirals. Fruit left: {p}%. Eyes missed: {n}.', 'Copied', 'This device cannot show 3D graphics'],
es: ['Pelar la piña en espiral', 'Encuentra la espiral escondida, talla siguiéndola y saca los ojos en una larga cadena. Un juego muy satisfactorio de pelar piñas.', 'Empezar', 'Preparando', 'Cómo jugar',
  'Toca un ojo marrón y se iluminan los caminos', 'Sigue un camino iluminado para tallarlo', 'Al terminar, tira del extremo para despegarlo', 'Muy rápido corta poco. Fuera del camino se pierde fruta', 'Arrastra fuera de la piña para girarla', 'Juega con el ratón. Las flechas izquierda y derecha o la rueda también giran la piña', 'Cerrar',
  'Toca un ojo marrón', 'Sigue un camino iluminado', 'Tira del extremo', 'Arrastra fuera de la piña para girarla', 'Quedan: {n}', 'Terminar', 'Ajustes', 'Sonido', 'Ojos de color más suave', 'Idioma', 'Empezar de nuevo', 'Pantalla de título',
  'Fruta conservada', 'Ojos olvidados', ['{n} ojo todavía te está mirando', '{n} ojos todavía te están mirando'], 'Ya no te mira ningún ojo', 'Pelar otra', 'Compartir', 'He pelado una piña en espiral. Fruta conservada: {p}%. Ojos olvidados: {n}.', 'Copiado', 'Este dispositivo no puede mostrar gráficos 3D'],
pt: ['Descascar Abacaxi em Espiral', 'Encontre a espiral escondida, corte ao longo dela e tire os olhos em uma longa corrente. Um jogo relaxante de descascar abacaxi.', 'Começar', 'Preparando', 'Como jogar',
  'Toque em um olho marrom e os caminhos se acendem', 'Siga um caminho aceso para cortar', 'Depois de cortar, puxe a ponta para soltar', 'Rápido demais corta raso. Fora do caminho, perde fruta', 'Arraste fora do abacaxi para girá-lo', 'Jogue com o mouse. As setas esquerda e direita ou a roda também giram o abacaxi', 'Fechar',
  'Toque em um olho marrom', 'Siga um caminho aceso', 'Puxe a ponta para soltar', 'Arraste fora do abacaxi para girá-lo', 'Restam: {n}', 'Terminar', 'Configurações', 'Som', 'Olhos em cor mais suave', 'Idioma', 'Recomeçar', 'Tela inicial',
  'Fruta que sobrou', 'Olhos esquecidos', ['{n} olho ainda está olhando para você', '{n} olhos ainda estão olhando para você'], 'Nenhum olho está mais olhando para você', 'Descascar outro', 'Compartilhar', 'Descasquei um abacaxi em espiral. Fruta que sobrou: {p}%. Olhos esquecidos: {n}.', 'Copiado', 'Este aparelho não consegue mostrar gráficos 3D'],
de: ['Ananas in Spiralen schälen', 'Finde die versteckte Spirale, schnitze an ihr entlang und zieh die Augen als lange Kette heraus. Ein wohltuendes Ananas-Schälspiel.', 'Starten', 'Wird vorbereitet', 'Spielanleitung',
  'Berühre ein braunes Auge, dann leuchten Wege auf', 'Fahre einen leuchtenden Weg nach und schnitze ihn', 'Zieh danach am Ende, um die Kette abzulösen', 'Zu schnell schneidet flach. Daneben kostet Fruchtfleisch', 'Ziehe neben der Ananas, um sie zu drehen', 'Spiele mit der Maus. Auch die Pfeiltasten links und rechts oder das Mausrad drehen die Ananas', 'Schließen',
  'Berühre ein braunes Auge', 'Fahre einen leuchtenden Weg nach', 'Zieh am Ende', 'Ziehe neben der Ananas, um sie zu drehen', 'Übrig: {n}', 'Fertig', 'Einstellungen', 'Ton', 'Augen blasser färben', 'Sprache', 'Neu beginnen', 'Zum Titel',
  'Übriges Fruchtfleisch', 'Übersehene Augen', ['{n} Auge schaut dich noch an', '{n} Augen schauen dich noch an'], 'Kein Auge schaut dich mehr an', 'Noch eine schälen', 'Teilen', 'Ich habe eine Ananas in Spiralen geschält. Übriges Fruchtfleisch: {p} %. Übersehene Augen: {n}.', 'Kopiert', 'Dieses Gerät kann keine 3D-Grafik anzeigen'],
fr: ['Éplucher l’ananas en spirale', 'Trouvez la spirale cachée, taillez en la suivant et retirez les yeux en une longue chaîne. Un jeu d’épluchage d’ananas très satisfaisant.', 'Commencer', 'Préparation', 'Comment jouer',
  'Touchez un œil brun : des chemins s’allument', 'Suivez un chemin lumineux pour le tailler', 'Une fois taillé, tirez le bout pour le détacher', 'Trop vite, la coupe est peu profonde. À côté, on perd du fruit', 'Glissez à côté de l’ananas pour le tourner', 'Jouez à la souris. Les flèches gauche et droite ou la molette tournent aussi l’ananas', 'Fermer',
  'Touchez un œil brun', 'Suivez un chemin lumineux', 'Tirez le bout', 'Glissez à côté de l’ananas pour le tourner', 'Restants : {n}', 'Terminer', 'Réglages', 'Son', 'Yeux de couleur plus douce', 'Langue', 'Recommencer', 'Écran titre',
  'Fruit conservé', 'Yeux oubliés', ['{n} œil vous regarde encore', '{n} yeux vous regardent encore'], 'Plus aucun œil ne vous regarde', 'En éplucher un autre', 'Partager', 'J’ai épluché un ananas en spirale. Fruit conservé : {p} %. Yeux oubliés : {n}.', 'Copié', 'Cet appareil ne peut pas afficher la 3D'],
it: ['Sbucciare l’ananas a spirale', 'Trova la spirale nascosta, incidi seguendola e togli gli occhi in una lunga catena. Un gioco rilassante per sbucciare l’ananas.', 'Inizia', 'Preparazione', 'Come si gioca',
  'Tocca un occhio marrone e si accendono i percorsi', 'Segui un percorso luminoso per inciderlo', 'Quando è inciso, tira l’estremità per staccarlo', 'Troppo veloce taglia poco. Fuori dal percorso si spreca frutta', 'Trascina fuori dall’ananas per girarlo', 'Gioca con il mouse. Anche le frecce sinistra e destra o la rotellina girano l’ananas', 'Chiudi',
  'Tocca un occhio marrone', 'Segui un percorso luminoso', 'Tira l’estremità', 'Trascina fuori dall’ananas per girarlo', 'Rimasti: {n}', 'Fine', 'Impostazioni', 'Audio', 'Occhi di colore più tenue', 'Lingua', 'Ricomincia', 'Schermata iniziale',
  'Frutta rimasta', 'Occhi dimenticati', ['{n} occhio ti sta ancora guardando', '{n} occhi ti stanno ancora guardando'], 'Nessun occhio ti guarda più', 'Sbucciane un altro', 'Condividi', 'Ho sbucciato un ananas a spirale. Frutta rimasta: {p}%. Occhi dimenticati: {n}.', 'Copiato', 'Questo dispositivo non può mostrare la grafica 3D'],
ko: ['파인애플 나선 깎기', '눈의 배열 속에 숨은 나선 길을 찾아 빙글빙글 깎아 보세요. 줄줄이 이어져 떨어지는 느낌이 좋은 파인애플 깎기 게임.', '시작', '준비 중', '게임 방법',
  '갈색 눈을 누르면 길이 빛나요', '빛나는 길 하나를 따라 그어 깎아요', '다 깎으면 끝을 당겨 떼어 내요', '너무 빠르면 얕게 깎이고, 벗어나면 과육이 줄어요', '과일 바깥을 문지르면 과일이 돌아가요', '마우스로 조작해요. 좌우 화살표 키나 휠로도 과일이 돌아가요', '닫기',
  '갈색 눈을 눌러 보세요', '빛나는 길 하나를 따라 그으세요', '끝을 당겨 떼어 내세요', '과일 바깥을 문지르면 과일이 돌아가요', '남은 눈 {n}', '완성', '설정', '소리', '눈 색을 연하게', '언어', '처음부터 깎기', '타이틀로',
  '남은 과육', '남겨진 눈', ['눈 {n}개가 아직 이쪽을 보고 있어요'], '이제 이쪽을 보는 눈이 없어요', '하나 더 깎기', '공유', '파인애플을 나선으로 깎았어요. 남은 과육 {p}%, 남겨진 눈 {n}개.', '복사했어요', '이 기기에서는 3D를 표시할 수 없어요'],
'zh-Hant': ['螺旋削鳳梨', '找出藏在鳳梨眼之間的螺旋小路，轉著圈刻下去。整串一起拉下來，超療癒的削鳳梨遊戲。', '開始', '準備中', '玩法',
  '碰一下褐色的鳳梨眼，小路就會發光', '沿著一條發光的路劃過去，刻出溝槽', '刻完後，拉住一端撕下來', '太快會刻得淺，偏離會浪費果肉', '在鳳梨外面滑動，可以轉動鳳梨', '用滑鼠操作。左右方向鍵或滾輪也能轉動鳳梨', '關閉',
  '碰一下褐色的鳳梨眼', '沿著一條發光的路劃過去', '拉住一端撕下來', '在鳳梨外面滑動，可以轉動鳳梨', '剩下 {n}', '完成', '設定', '聲音', '讓鳳梨眼顏色變淡', '語言', '重新開始', '回到標題',
  '保留的果肉', '漏掉的鳳梨眼', ['還有 {n} 個鳳梨眼正看著你'], '已經沒有鳳梨眼在看你了', '再削一顆', '分享', '我用螺旋刀法削了一顆鳳梨。保留果肉 {p}%，漏掉的鳳梨眼 {n} 個。', '已複製', '這台裝置無法顯示 3D 畫面'],
id: ['Kupas Nanas Spiral', 'Temukan jalur spiral yang tersembunyi, ukir mengikutinya, lalu tarik mata nanas dalam satu rantai panjang. Game kupas nanas yang memuaskan.', 'Mulai', 'Menyiapkan', 'Cara bermain',
  'Sentuh mata cokelat, jalurnya akan menyala', 'Telusuri satu jalur yang menyala untuk mengukirnya', 'Setelah selesai, tarik ujungnya untuk melepasnya', 'Terlalu cepat jadi dangkal. Keluar jalur membuang daging buah', 'Geser di luar nanas untuk memutarnya', 'Mainkan dengan mouse. Tombol panah kiri dan kanan atau roda mouse juga memutar nanas', 'Tutup',
  'Sentuh mata cokelat', 'Telusuri satu jalur yang menyala', 'Tarik ujungnya', 'Geser di luar nanas untuk memutarnya', 'Sisa {n}', 'Selesai', 'Pengaturan', 'Suara', 'Warna mata lebih lembut', 'Bahasa', 'Ulangi dari awal', 'Layar judul',
  'Daging buah tersisa', 'Mata terlewat', ['{n} mata masih menatapmu'], 'Tidak ada lagi mata yang menatapmu', 'Kupas satu lagi', 'Bagikan', 'Aku mengupas nanas secara spiral. Daging buah tersisa: {p}%. Mata terlewat: {n}.', 'Disalin', 'Perangkat ini tidak dapat menampilkan grafis 3D'],
ru: ['Чистим ананас по спирали', 'Найдите скрытую спираль, вырежьте вдоль неё бороздку и снимите глазки одной длинной цепочкой. Приятная игра о чистке ананаса.', 'Начать', 'Подготовка', 'Как играть',
  'Коснитесь коричневого глазка, и дорожки засветятся', 'Проведите по одной светящейся дорожке, чтобы вырезать её', 'Когда закончите, потяните за конец и снимите', 'Слишком быстро — неглубоко. Мимо дорожки — теряется мякоть', 'Проведите рядом с ананасом, чтобы повернуть его', 'Играйте мышью. Стрелки влево и вправо или колёсико тоже поворачивают ананас', 'Закрыть',
  'Коснитесь коричневого глазка', 'Проведите по светящейся дорожке', 'Потяните за конец', 'Проведите рядом с ананасом, чтобы повернуть его', 'Осталось: {n}', 'Готово', 'Настройки', 'Звук', 'Сделать глазки бледнее', 'Язык', 'Начать заново', 'На главный экран',
  'Осталось мякоти', 'Пропущено глазков', ['На вас всё ещё смотрят глазки: {n}'], 'Больше ни один глазок на вас не смотрит', 'Почистить ещё один', 'Поделиться', 'Я чищу ананас по спирали. Осталось мякоти: {p} %. Пропущено глазков: {n}.', 'Скопировано', 'Это устройство не может показать 3D-графику'],
vi: ['Gọt dứa xoắn ốc', 'Tìm đường xoắn ốc ẩn giữa các mắt dứa, khắc theo đó rồi kéo cả chuỗi mắt ra. Trò chơi gọt dứa rất đã tay.', 'Bắt đầu', 'Đang chuẩn bị', 'Cách chơi',
  'Chạm vào một mắt nâu, các đường sẽ sáng lên', 'Vuốt theo một đường sáng để khắc', 'Khắc xong, kéo đầu dây để gỡ ra', 'Quá nhanh thì cắt nông. Lệch đường thì mất thịt quả', 'Vuốt bên ngoài quả dứa để xoay', 'Chơi bằng chuột. Phím mũi tên trái phải hoặc con lăn cũng xoay quả dứa', 'Đóng',
  'Chạm vào một mắt nâu', 'Vuốt theo một đường sáng', 'Kéo đầu dây để gỡ', 'Vuốt bên ngoài quả dứa để xoay', 'Còn {n}', 'Xong', 'Cài đặt', 'Âm thanh', 'Làm nhạt màu mắt dứa', 'Ngôn ngữ', 'Gọt lại từ đầu', 'Về màn hình chính',
  'Thịt quả còn lại', 'Mắt bỏ sót', ['Vẫn còn {n} mắt đang nhìn bạn'], 'Không còn mắt nào nhìn bạn nữa', 'Gọt quả nữa', 'Chia sẻ', 'Mình vừa gọt dứa theo đường xoắn ốc. Thịt quả còn lại: {p}%. Mắt bỏ sót: {n}.', 'Đã sao chép', 'Thiết bị này không hiển thị được đồ họa 3D'],
tr: ['Spiral Ananas Soyma', 'Gizli spirali bul, boyunca oy ve gözleri tek bir uzun zincir hâlinde çıkar. Rahatlatıcı bir ananas soyma oyunu.', 'Başla', 'Hazırlanıyor', 'Nasıl oynanır',
  'Kahverengi bir göze dokun, yollar parlasın', 'Parlayan bir yolu izleyerek oy', 'Bitince ucundan çekip ayır', 'Çok hızlı olursa sığ keser. Yoldan çıkınca meyve azalır', 'Ananası döndürmek için dışında sürükle', 'Fareyle oyna. Sol ve sağ ok tuşları ya da tekerlek de ananası döndürür', 'Kapat',
  'Kahverengi bir göze dokun', 'Parlayan bir yolu izle', 'Ucundan çek', 'Ananası döndürmek için dışında sürükle', 'Kalan: {n}', 'Bitir', 'Ayarlar', 'Ses', 'Gözleri daha soluk göster', 'Dil', 'Baştan başla', 'Başlık ekranı',
  'Kalan meyve', 'Kaçan gözler', ['{n} göz hâlâ sana bakıyor'], 'Artık sana bakan göz yok', 'Bir tane daha soy', 'Paylaş', 'Bir ananası spiral şeklinde soydum. Kalan meyve: %{p}. Kaçan göz: {n}.', 'Kopyalandı', 'Bu cihaz 3D grafik gösteremiyor'],
th: ['ปอกสับปะรดเป็นเกลียว', 'หาเส้นเกลียวที่ซ่อนอยู่ระหว่างตาสับปะรด เซาะไปตามเส้น แล้วดึงตาออกมาเป็นสายยาว เกมปอกสับปะรดที่เพลินมือ', 'เริ่ม', 'กำลังเตรียม', 'วิธีเล่น',
  'แตะตาสีน้ำตาล แล้วเส้นทางจะเรืองแสง', 'ลากตามเส้นที่เรืองแสงหนึ่งเส้นเพื่อเซาะ', 'เซาะเสร็จแล้ว ดึงปลายเพื่อลอกออก', 'เร็วเกินไปจะตื้น ออกนอกเส้นจะเสียเนื้อ', 'ลากนอกผลสับปะรดเพื่อหมุน', 'เล่นด้วยเมาส์ ใช้ปุ่มลูกศรซ้ายขวาหรือล้อเมาส์หมุนสับปะรดได้ด้วย', 'ปิด',
  'แตะตาสีน้ำตาล', 'ลากตามเส้นที่เรืองแสงหนึ่งเส้น', 'ดึงปลายเพื่อลอกออก', 'ลากนอกผลสับปะรดเพื่อหมุน', 'เหลือ {n}', 'เสร็จแล้ว', 'ตั้งค่า', 'เสียง', 'ทำให้สีตาอ่อนลง', 'ภาษา', 'เริ่มปอกใหม่', 'กลับหน้าแรก',
  'เนื้อที่เหลือ', 'ตาที่ตกค้าง', ['ยังมีตาอีก {n} ตากำลังมองคุณอยู่'], 'ไม่มีตาไหนมองคุณแล้ว', 'ปอกอีกลูก', 'แชร์', 'ฉันปอกสับปะรดเป็นเกลียว เนื้อที่เหลือ {p}% ตาที่ตกค้าง {n}', 'คัดลอกแล้ว', 'อุปกรณ์นี้แสดงกราฟิก 3D ไม่ได้'],
ar: ['تقشير الأناناس الحلزوني', 'اعثر على المسار الحلزوني المخفي، وانحت على طوله، ثم انزع العيون في سلسلة طويلة واحدة. لعبة مريحة لتقشير الأناناس.', 'ابدأ', 'جارٍ التحضير', 'طريقة اللعب',
  'المس عينًا بنية فتضيء المسارات', 'تتبّع مسارًا مضيئًا واحدًا لنحته', 'بعد الانتهاء، اسحب الطرف لنزعه', 'السرعة الزائدة تجعل القطع سطحيًا، والخروج عن المسار يهدر الثمرة', 'اسحب خارج الثمرة لتدويرها', 'العب بالفأرة. يمكن أيضًا تدوير الثمرة بالسهمين الأيمن والأيسر أو بعجلة الفأرة', 'إغلاق',
  'المس عينًا بنية', 'تتبّع مسارًا مضيئًا واحدًا', 'اسحب الطرف لنزعه', 'اسحب خارج الثمرة لتدويرها', 'المتبقي: {n}', 'إنهاء', 'الإعدادات', 'الصوت', 'تفتيح لون العيون', 'اللغة', 'البدء من جديد', 'الشاشة الرئيسية',
  'اللب المتبقي', 'العيون المنسية', ['عدد العيون التي ما زالت تنظر إليك: {n}'], 'لم تعد أي عين تنظر إليك', 'قشّر ثمرة أخرى', 'مشاركة', 'قشّرت أناناسة بشكل حلزوني. اللب المتبقي: {p}%. العيون المنسية: {n}.', 'تم النسخ', 'لا يمكن لهذا الجهاز عرض الرسوم ثلاثية الأبعاد'],
hi: ['अनानास की सर्पिल छिलाई', 'आँखों के बीच छिपा सर्पिल रास्ता खोजें, उस पर नक्काशी करें और आँखों को एक लंबी लड़ी में निकालें। सुकून देने वाला अनानास छीलने का खेल।', 'शुरू करें', 'तैयारी हो रही है', 'कैसे खेलें',
  'भूरी आँख को छुएँ, रास्ते चमक उठेंगे', 'एक चमकते रास्ते पर उँगली चलाकर काटें', 'कट जाने पर सिरा खींचकर निकालें', 'बहुत तेज़ी से कट उथला होता है। रास्ते से हटने पर गूदा घटता है', 'अनानास घुमाने के लिए उसके बाहर खींचें', 'माउस से खेलें। बाएँ-दाएँ तीर कुंजियों या व्हील से भी अनानास घूमता है', 'बंद करें',
  'भूरी आँख को छुएँ', 'एक चमकते रास्ते पर चलें', 'सिरा खींचकर निकालें', 'अनानास घुमाने के लिए उसके बाहर खींचें', 'बाकी {n}', 'पूरा हुआ', 'सेटिंग', 'आवाज़', 'आँखों का रंग हल्का करें', 'भाषा', 'फिर से शुरू करें', 'मुख्य स्क्रीन',
  'बचा हुआ गूदा', 'छूटी हुई आँखें', ['{n} आँख अब भी आपको देख रही है', '{n} आँखें अब भी आपको देख रही हैं'], 'अब कोई आँख आपको नहीं देख रही', 'एक और छीलें', 'शेयर करें', 'मैंने अनानास को सर्पिल में छीला। बचा हुआ गूदा: {p}%। छूटी हुई आँखें: {n}।', 'कॉपी हो गया', 'यह डिवाइस 3D ग्राफ़िक्स नहीं दिखा सकता'],
bn: ['সর্পিল পথে আনারস ছোলা', 'চোখের সারিতে লুকানো সর্পিল পথ খুঁজে বের করুন, সেই পথে কাটুন, আর চোখগুলো এক লম্বা মালার মতো তুলে ফেলুন। আনারস ছোলার আরামদায়ক খেলা।', 'শুরু করুন', 'প্রস্তুত হচ্ছে', 'কীভাবে খেলবেন',
  'বাদামি চোখে ছুঁলে পথগুলো জ্বলে উঠবে', 'একটি আলোকিত পথ ধরে টেনে কাটুন', 'কাটা শেষ হলে প্রান্ত টেনে তুলে ফেলুন', 'খুব দ্রুত হলে কাটা অগভীর হয়। পথ ছাড়লে শাঁস কমে', 'ঘোরাতে আনারসের বাইরে টানুন', 'মাউস দিয়ে খেলুন। বাম-ডান তীর কী বা হুইল দিয়েও আনারস ঘোরে', 'বন্ধ করুন',
  'বাদামি চোখে ছুঁন', 'একটি আলোকিত পথ ধরে টানুন', 'প্রান্ত টেনে তুলুন', 'ঘোরাতে আনারসের বাইরে টানুন', 'বাকি {n}', 'শেষ', 'সেটিংস', 'শব্দ', 'চোখের রং হালকা করুন', 'ভাষা', 'আবার শুরু করুন', 'মূল পর্দা',
  'বেঁচে থাকা শাঁস', 'বাদ পড়া চোখ', ['{n}টি চোখ এখনও আপনার দিকে তাকিয়ে আছে'], 'আর কোনো চোখ আপনার দিকে তাকিয়ে নেই', 'আরেকটি ছুলুন', 'শেয়ার করুন', 'আমি সর্পিল পথে একটি আনারস ছুলেছি। বেঁচে থাকা শাঁস: {p}%। বাদ পড়া চোখ: {n}।', 'কপি হয়েছে', 'এই ডিভাইসে 3D গ্রাফিক্স দেখানো যাচ্ছে না'],
ur: ['انناس کی چکردار چھلائی', 'آنکھوں کے درمیان چھپا چکردار راستہ ڈھونڈیں، اس پر تراشیں اور آنکھوں کو ایک لمبی لڑی میں نکالیں۔ انناس چھیلنے کا پُرسکون کھیل۔', 'شروع کریں', 'تیاری ہو رہی ہے', 'کھیلنے کا طریقہ',
  'بھوری آنکھ کو چھوئیں تو راستے چمک اٹھیں گے', 'ایک چمکتے راستے پر انگلی چلا کر تراشیں', 'تراشنے کے بعد سرا کھینچ کر الگ کریں', 'بہت تیزی سے کٹ اتھلا ہوتا ہے۔ راستے سے ہٹنے پر گودا کم ہوتا ہے', 'انناس گھمانے کے لیے اس کے باہر کھینچیں', 'ماؤس سے کھیلیں۔ دائیں بائیں تیر والے بٹن یا وہیل سے بھی انناس گھومتا ہے', 'بند کریں',
  'بھوری آنکھ کو چھوئیں', 'ایک چمکتے راستے پر چلیں', 'سرا کھینچ کر الگ کریں', 'انناس گھمانے کے لیے اس کے باہر کھینچیں', 'باقی {n}', 'مکمل', 'ترتیبات', 'آواز', 'آنکھوں کا رنگ ہلکا کریں', 'زبان', 'دوبارہ شروع کریں', 'مرکزی اسکرین',
  'بچا ہوا گودا', 'رہ جانے والی آنکھیں', ['{n} آنکھ اب بھی آپ کو دیکھ رہی ہے', '{n} آنکھیں اب بھی آپ کو دیکھ رہی ہیں'], 'اب کوئی آنکھ آپ کو نہیں دیکھ رہی', 'ایک اور چھیلیں', 'شیئر کریں', 'میں نے انناس کو چکردار انداز میں چھیلا۔ بچا ہوا گودا: {p}%۔ رہ جانے والی آنکھیں: {n}۔', 'کاپی ہو گیا', 'یہ ڈیوائس 3D گرافکس نہیں دکھا سکتی'],
sw: ['Kumenya Nanasi kwa Mzunguko', 'Tafuta njia ya mzunguko iliyofichwa, chonga ukiifuata, kisha toa macho yote kwa mnyororo mmoja mrefu. Mchezo wa kuridhisha wa kumenya nanasi.', 'Anza', 'Inaandaa', 'Jinsi ya kucheza',
  'Gusa jicho la kahawia, njia zitawaka', 'Fuata njia moja inayowaka ili kuichonga', 'Ukimaliza, vuta ncha ili kuibandua', 'Haraka sana hukata juu juu. Nje ya njia hupoteza tunda', 'Buruta nje ya nanasi ili kulizungusha', 'Cheza kwa kipanya. Vitufe vya mshale wa kushoto na kulia au gurudumu pia huzungusha nanasi', 'Funga',
  'Gusa jicho la kahawia', 'Fuata njia moja inayowaka', 'Vuta ncha ili kuibandua', 'Buruta nje ya nanasi ili kulizungusha', 'Yamebaki {n}', 'Maliza', 'Mipangilio', 'Sauti', 'Rangi hafifu ya macho', 'Lugha', 'Anza upya', 'Skrini ya mwanzo',
  'Tunda lililobaki', 'Macho yaliyobaki', ['Jicho {n} bado linakutazama', 'Macho {n} bado yanakutazama'], 'Hakuna jicho linalokutazama tena', 'Menya lingine', 'Shiriki', 'Nimemenya nanasi kwa mzunguko. Tunda lililobaki: {p}%. Macho yaliyobaki: {n}.', 'Imenakiliwa', 'Kifaa hiki hakiwezi kuonyesha picha za 3D'],
ta: ['சுழல் பாதையில் அன்னாசி உரித்தல்', 'கண்களுக்கிடையே மறைந்துள்ள சுழல் பாதையைக் கண்டுபிடித்து, அதன் வழியே செதுக்கி, கண்களை ஒரே நீளச் சங்கிலியாக எடுங்கள். மனதுக்கு இதமான அன்னாசி உரிக்கும் விளையாட்டு.', 'தொடங்கு', 'தயாராகிறது', 'விளையாடும் முறை',
  'பழுப்புக் கண்ணைத் தொட்டால் பாதைகள் ஒளிரும்', 'ஒளிரும் ஒரு பாதையைப் பின்தொடர்ந்து செதுக்குங்கள்', 'செதுக்கியதும் முனையை இழுத்துப் பிரியுங்கள்', 'மிக வேகமானால் ஆழம் குறையும். பாதை விலகினால் பழம் வீணாகும்', 'அன்னாசியைச் சுழற்ற அதன் வெளியே இழுக்கவும்', 'மவுஸால் விளையாடுங்கள். இடது வலது அம்பு விசைகள் அல்லது சக்கரத்தாலும் அன்னாசி சுழலும்', 'மூடு',
  'பழுப்புக் கண்ணைத் தொடுங்கள்', 'ஒளிரும் ஒரு பாதையைப் பின்தொடருங்கள்', 'முனையை இழுத்துப் பிரியுங்கள்', 'அன்னாசியைச் சுழற்ற அதன் வெளியே இழுக்கவும்', 'மீதம் {n}', 'முடிந்தது', 'அமைப்புகள்', 'ஒலி', 'கண்களின் நிறத்தை மங்கலாக்கு', 'மொழி', 'மீண்டும் தொடங்கு', 'முகப்புத் திரை',
  'மீதமுள்ள பழம்', 'விடுபட்ட கண்கள்', ['{n} கண் இன்னும் உங்களைப் பார்க்கிறது', '{n} கண்கள் இன்னும் உங்களைப் பார்க்கின்றன'], 'இனி எந்தக் கண்ணும் உங்களைப் பார்க்கவில்லை', 'இன்னொன்று உரி', 'பகிர்', 'அன்னாசியைச் சுழல் பாதையில் உரித்தேன். மீதமுள்ள பழம்: {p}%. விடுபட்ட கண்கள்: {n}.', 'நகலெடுக்கப்பட்டது', 'இந்தச் சாதனத்தில் 3D காட்சியைக் காட்ட முடியவில்லை'],
};
// 段階2：光る道の出し方
const KEYS2 = ['s6', 'guide', 'gAuto', 'gOn', 'gOff', 'hRead'];
const T2 = {
"ja": ["慣れると光は消える。目の並びを見て、道を読む", "光る道", "慣れたら消す", "いつも出す", "出さない", "目の並びを見て、道を読む"],
"en": ["The glow fades as you improve. Read the path from the eyes", "Glowing paths", "Fade as I improve", "Always show", "Never show", "Read the path from the eyes"],
"es": ["La luz desaparece cuando mejoras. Lee el camino mirando los ojos", "Caminos iluminados", "Quitar al mejorar", "Mostrar siempre", "No mostrar", "Lee el camino mirando los ojos"],
"pt": ["A luz some conforme você melhora. Leia o caminho pelos olhos", "Caminhos acesos", "Sumir ao melhorar", "Mostrar sempre", "Não mostrar", "Leia o caminho pelos olhos"],
"de": ["Mit etwas Übung verschwindet das Leuchten. Lies den Weg an den Augen ab", "Leuchtende Wege", "Mit Übung ausblenden", "Immer zeigen", "Nie zeigen", "Lies den Weg an den Augen ab"],
"fr": ["La lumière disparaît avec l’expérience. Lisez le chemin grâce aux yeux", "Chemins lumineux", "Effacer peu à peu", "Toujours afficher", "Ne pas afficher", "Lisez le chemin grâce aux yeux"],
"it": ["La luce svanisce con la pratica. Leggi il percorso dagli occhi", "Percorsi luminosi", "Svaniscono con la pratica", "Mostra sempre", "Non mostrare", "Leggi il percorso dagli occhi"],
"ko": ["익숙해지면 빛이 사라져요. 눈의 배열을 보고 길을 읽어요", "빛나는 길", "익숙해지면 숨기기", "항상 보기", "숨기기", "눈의 배열을 보고 길을 읽으세요"],
"zh-Hant": ["熟練後光會消失。看著鳳梨眼的排列找出路", "發光的路", "熟練後消失", "一直顯示", "不顯示", "看著鳳梨眼的排列找出路"],
"id": ["Cahaya hilang saat kamu makin mahir. Baca jalurnya dari susunan mata", "Jalur menyala", "Hilang saat mahir", "Selalu tampil", "Jangan tampilkan", "Baca jalurnya dari susunan mata"],
"ru": ["С опытом свет исчезает. Находите дорожку по глазкам", "Светящиеся дорожки", "Убирать с опытом", "Всегда показывать", "Не показывать", "Найдите дорожку по глазкам"],
"vi": ["Khi quen tay, ánh sáng sẽ biến mất. Hãy nhìn các mắt để đọc đường", "Đường sáng", "Ẩn khi đã quen", "Luôn hiện", "Không hiện", "Nhìn các mắt để đọc đường"],
"tr": ["Ustalaştıkça ışık kaybolur. Yolu gözlerin dizilişinden oku", "Parlayan yollar", "Ustalaştıkça gizle", "Hep göster", "Gösterme", "Yolu gözlerin dizilişinden oku"],
"th": ["เมื่อคล่องแล้วแสงจะหายไป ให้ดูแนวของตาเพื่ออ่านเส้นทาง", "เส้นทางเรืองแสง", "หายไปเมื่อคล่อง", "แสดงเสมอ", "ไม่แสดง", "ดูแนวของตาเพื่ออ่านเส้นทาง"],
"ar": ["يختفي الضوء كلما تحسّنت. اقرأ المسار من ترتيب العيون", "المسارات المضيئة", "تختفي مع التمرّن", "إظهار دائمًا", "عدم الإظهار", "اقرأ المسار من ترتيب العيون"],
"hi": ["अभ्यास होने पर रोशनी मिट जाती है। आँखों की कतार देखकर रास्ता पहचानें", "चमकते रास्ते", "अभ्यास होने पर हटाएँ", "हमेशा दिखाएँ", "न दिखाएँ", "आँखों की कतार देखकर रास्ता पहचानें"],
"bn": ["অভ্যাস হলে আলো মিলিয়ে যায়। চোখের সারি দেখে পথ চিনুন", "আলোকিত পথ", "অভ্যাস হলে লুকান", "সব সময় দেখান", "দেখাবেন না", "চোখের সারি দেখে পথ চিনুন"],
"ur": ["مہارت آنے پر روشنی غائب ہو جاتی ہے۔ آنکھوں کی قطار دیکھ کر راستہ پہچانیں", "چمکتے راستے", "مہارت پر چھپائیں", "ہمیشہ دکھائیں", "نہ دکھائیں", "آنکھوں کی قطار دیکھ کر راستہ پہچانیں"],
"sw": ["Mwanga hutoweka unapozoea. Soma njia kwa kuangalia macho", "Njia zinazowaka", "Zifiche nikizoea", "Onyesha daima", "Usionyeshe", "Soma njia kwa kuangalia macho"],
"ta": ["பழகியதும் ஒளி மறையும். கண்களின் வரிசையைப் பார்த்துப் பாதையை அறியுங்கள்", "ஒளிரும் பாதைகள்", "பழகியதும் மறை", "எப்போதும் காட்டு", "காட்டாதே", "கண்களின் வரிசையைப் பார்த்துப் பாதையை அறியுங்கள்"],
};
// 段階3と4：葉と皮、手でちぎる、渦の数（数は、遊び終わった後にだけ出る）
const KEYS3 = ['pluck', 's0', 's7', 'hCut', 'hSkin', 'hPluck', 'chain', 'count', 'sharePluck'];
const T3 = {
"ja": ["手でちぎる", "葉と底を横に切り、皮を上から下へむく", "手でちぎる実は、つまんで1つずつ引き抜く", "葉と底を、横に切る", "皮を、上から下へむく", "1つつまんで、引き抜く", "いちばん長い鎖", "{n}本でした", "パイナップルを、手で{n}つぶ、ちぎりました。"],
"en": ["Pull-Apart Pineapple", "Slice off the leaves and base, then peel from top to bottom", "Pull-apart fruit needs no knife. Pinch and pull each piece", "Slice sideways through the leaves and base", "Peel from top to bottom", "Pinch a piece and pull it out", "Longest chain", "Spirals: {n}", "Pieces I pulled off a pineapple by hand: {n}."],
"es": ["Arrancar a mano", "Corta las hojas y la base, y pela de arriba abajo", "La piña de arrancar no necesita cuchillo. Pellizca y tira de cada trozo", "Corta de lado las hojas y la base", "Pela de arriba abajo", "Pellizca un trozo y tira", "Cadena más larga", "Espirales: {n}", "Trozos de piña que arranqué a mano: {n}."],
"pt": ["Arrancar com a mão", "Corte as folhas e a base e descasque de cima para baixo", "O abacaxi de arrancar dispensa faca. Segure e puxe cada gomo", "Corte de lado as folhas e a base", "Descasque de cima para baixo", "Segure um gomo e puxe", "Maior corrente", "Espirais: {n}", "Gomos de abacaxi que arranquei com a mão: {n}."],
"de": ["Von Hand zupfen", "Blätter und Boden abschneiden, dann von oben nach unten schälen", "Die Zupf-Ananas braucht kein Messer. Stück für Stück herausziehen", "Blätter und Boden quer abschneiden", "Von oben nach unten schälen", "Ein Stück greifen und herausziehen", "Längste Kette", "Spiralen: {n}", "Von Hand gezupfte Ananasstücke: {n}."],
"fr": ["Détacher à la main", "Coupez les feuilles et la base, puis épluchez de haut en bas", "L’ananas à détacher se mange sans couteau. Pincez et tirez chaque morceau", "Coupez les feuilles et la base", "Épluchez de haut en bas", "Pincez un morceau et tirez", "Plus longue chaîne", "Spirales : {n}", "Morceaux d’ananas détachés à la main : {n}."],
"it": ["Stacca a mano", "Taglia le foglie e la base, poi sbuccia dall’alto in basso", "L’ananas da staccare non vuole il coltello. Prendi e tira ogni pezzo", "Taglia di lato le foglie e la base", "Sbuccia dall’alto in basso", "Prendi un pezzo e tira", "Catena più lunga", "Spirali: {n}", "Pezzi di ananas staccati a mano: {n}."],
"ko": ["손으로 뜯기", "잎과 밑동을 옆으로 자르고, 껍질을 위에서 아래로 벗겨요", "손으로 뜯는 파인애플은 칼이 필요 없어요. 하나씩 잡아당겨요", "잎과 밑동을 옆으로 자르세요", "껍질을 위에서 아래로 벗기세요", "한 알을 잡고 당기세요", "가장 긴 사슬", "나선: {n}줄", "파인애플을 손으로 뜯었어요. 뜯은 개수: {n}."],
"zh-Hant": ["徒手剝鳳梨", "橫切葉子和底部，再由上往下削皮", "手撕鳳梨不用刀，捏住果粒一顆顆拔出來", "橫切葉子和底部", "由上往下削皮", "捏住一顆，拔出來", "最長的一串", "共有 {n} 條螺旋", "我徒手剝下了 {n} 顆鳳梨果粒。"],
"id": ["Petik dengan Tangan", "Potong daun dan alasnya, lalu kupas dari atas ke bawah", "Nanas petik tidak perlu pisau. Cubit dan tarik satu per satu", "Potong daun dan alasnya ke samping", "Kupas dari atas ke bawah", "Cubit satu butir, lalu tarik", "Rantai terpanjang", "Jumlah spiral: {n}", "Butir nanas yang kupetik dengan tangan: {n}."],
"ru": ["Разбирать руками", "Срежьте листья и дно, затем чистите сверху вниз", "Для ананаса, который разбирают руками, нож не нужен. Вытягивайте дольки по одной", "Срежьте листья и дно поперёк", "Чистите сверху вниз", "Возьмите дольку и потяните", "Самая длинная цепочка", "Спиралей: {n}", "Долек ананаса вынуто руками: {n}."],
"vi": ["Tách bằng tay", "Cắt ngang lá và đáy, rồi gọt vỏ từ trên xuống", "Dứa tách tay không cần dao. Nắm và kéo từng múi", "Cắt ngang phần lá và đáy", "Gọt vỏ từ trên xuống", "Nắm một múi rồi kéo ra", "Chuỗi dài nhất", "Số đường xoắn: {n}", "Số múi dứa tôi đã tách bằng tay: {n}."],
"tr": ["Elle Kopar", "Yaprakları ve tabanı kes, sonra yukarıdan aşağıya soy", "Elle koparılan ananas bıçak istemez. Her parçayı tutup çek", "Yaprakları ve tabanı yana doğru kes", "Yukarıdan aşağıya soy", "Bir parça tut ve çek", "En uzun zincir", "Sarmal sayısı: {n}", "Elle kopardığım ananas parçası: {n}."],
"th": ["แกะด้วยมือ", "ตัดใบและก้นในแนวขวาง แล้วปอกเปลือกจากบนลงล่าง", "สับปะรดแกะมือไม่ต้องใช้มีด จับแล้วดึงทีละชิ้น", "ตัดใบและก้นในแนวขวาง", "ปอกเปลือกจากบนลงล่าง", "จับหนึ่งชิ้นแล้วดึงออก", "สายที่ยาวที่สุด", "มีเกลียว {n} เส้น", "แกะสับปะรดด้วยมือได้ {n} ชิ้น"],
"ar": ["انزعها بيدك", "اقطع الأوراق والقاعدة، ثم قشّر من الأعلى إلى الأسفل", "الأناناس الذي يُنزع باليد لا يحتاج إلى سكين. أمسك كل قطعة واسحبها", "اقطع الأوراق والقاعدة بالعرض", "قشّر من الأعلى إلى الأسفل", "أمسك قطعة واسحبها", "أطول سلسلة", "عدد اللوالب: {n}", "عدد قطع الأناناس التي نزعتها بيدي: {n}."],
"hi": ["हाथ से तोड़ें", "पत्ते और तला काटें, फिर ऊपर से नीचे छीलें", "हाथ से टूटने वाले अनानास में चाकू नहीं चाहिए। एक-एक टुकड़ा पकड़कर खींचें", "पत्ते और तले को आड़ा काटें", "ऊपर से नीचे छीलें", "एक टुकड़ा पकड़कर खींचें", "सबसे लंबी कड़ी", "घुमावदार रास्ते: {n}", "हाथ से तोड़े अनानास के टुकड़े: {n}."],
"bn": ["হাতে ছিঁড়ে নিন", "পাতা আর তলা কেটে, ওপর থেকে নিচে খোসা ছাড়ান", "হাতে ছেঁড়া আনারসে ছুরি লাগে না। একটি করে কোয়া ধরে টানুন", "পাতা আর তলা আড়াআড়ি কাটুন", "ওপর থেকে নিচে খোসা ছাড়ান", "একটি কোয়া ধরে টানুন", "সবচেয়ে লম্বা শিকল", "প্যাঁচানো পথ: {n}", "হাতে ছেঁড়া আনারসের কোয়া: {n}."],
"ur": ["ہاتھ سے توڑیں", "پتے اور پیندا کاٹیں، پھر اوپر سے نیچے چھیلیں", "ہاتھ سے ٹوٹنے والے انناس میں چھری نہیں چاہیے۔ ایک ایک ٹکڑا پکڑ کر کھینچیں", "پتے اور پیندا آڑا کاٹیں", "اوپر سے نیچے چھیلیں", "ایک ٹکڑا پکڑ کر کھینچیں", "سب سے لمبی زنجیر", "بل کھاتے راستے: {n}", "ہاتھ سے توڑے گئے انناس کے ٹکڑے: {n}."],
"sw": ["Nyofoa kwa Mkono", "Kata majani na kitako, kisha menya kutoka juu hadi chini", "Nanasi la kunyofoa halihitaji kisu. Shika na uvute kipande kimoja kimoja", "Kata majani na kitako kwa upande", "Menya kutoka juu hadi chini", "Shika kipande kimoja, vuta", "Mnyororo mrefu zaidi", "Mizunguko: {n}", "Vipande vya nanasi nilivyonyofoa kwa mkono: {n}."],
"ta": ["கையால் பிய்த்தல்", "இலைகளையும் அடியையும் வெட்டி, மேலிருந்து கீழாகத் தோலுரியுங்கள்", "கையால் பிய்க்கும் அன்னாசிக்குக் கத்தி வேண்டாம். ஒவ்வொரு துண்டாகப் பிடித்து இழுங்கள்", "இலைகளையும் அடியையும் குறுக்காக வெட்டுங்கள்", "மேலிருந்து கீழாகத் தோலுரியுங்கள்", "ஒரு துண்டைப் பிடித்து இழுங்கள்", "மிக நீளமான சங்கிலி", "சுழல் பாதைகள்: {n}", "கையால் பிய்த்த அன்னாசித் துண்டுகள்: {n}."],
};
export const text = Object.fromEntries(Object.entries(T).map(([l, a]) => {
  if (a.length !== KEYS.length) throw new Error(`${l}: ${a.length} / ${KEYS.length}`);
  return [l, Object.fromEntries([...a.map((v, i) => [KEYS[i], v]), ...T2[l].map((v, i) => [KEYS2[i], v]), ...T3[l].map((v, i) => [KEYS3[i], v])])];
}));
export const pageTitle = l => ({ ja: 'パイナップルの皮むき：らせんカットゲーム', en: 'Pineapple Peeling Game: Spiral', id: 'Game Kupas Nanas: Spiral' })[l] || text[l].title;
/** 端末の言語から選ぶ。対応がなければ英語 */
export function pick(list) {
  for (const raw of list) {
    const l = raw.toLowerCase();
    if (l.startsWith('zh')) return 'zh-Hant';
    const b = l.split('-')[0], f = LANGS.find(([c]) => c === (b === 'in' ? 'id' : b));
    if (f) return f[0];
  }
  return 'en';
}

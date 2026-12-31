// 20言語の文言。{n} と {p} は数字に置き換わる。
// left は [1個の時, それ以外]。1つだけなら、いつも同じ文。
// 道の本数の話は、ここには書かない（遊んだ人が自分で気づくため）。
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
  '茶色い目に触れると、道が光る', '光った道を1本、なぞって彫る', '彫り終えたら、端を引いてはがす', '速すぎると浅くなり、外れると実が減る', '実の外をなぞると、実が回る', 'マウスで操作。左右の矢印キーかホイールでも、実が回る', '閉じる',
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
  'Tunda lililobaki', 'Macho yaliyosahaulika', ['Jicho {n} bado linakutazama', 'Macho {n} bado yanakutazama'], 'Hakuna jicho linalokutazama tena', 'Menya lingine', 'Shiriki', 'Nimemenya nanasi kwa mzunguko. Tunda lililobaki: {p}%. Macho yaliyosahaulika: {n}.', 'Imenakiliwa', 'Kifaa hiki hakiwezi kuonyesha picha za 3D'],
ta: ['சுழல் பாதையில் அன்னாசி உரித்தல்', 'கண்களுக்கிடையே மறைந்துள்ள சுழல் பாதையைக் கண்டுபிடித்து, அதன் வழியே செதுக்கி, கண்களை ஒரே நீளச் சங்கிலியாக எடுங்கள். மனதுக்கு இதமான அன்னாசி உரிக்கும் விளையாட்டு.', 'தொடங்கு', 'தயாராகிறது', 'விளையாடும் முறை',
  'பழுப்புக் கண்ணைத் தொட்டால் பாதைகள் ஒளிரும்', 'ஒளிரும் ஒரு பாதையைப் பின்தொடர்ந்து செதுக்குங்கள்', 'செதுக்கியதும் முனையை இழுத்துப் பிரியுங்கள்', 'மிக வேகமானால் ஆழம் குறையும். பாதை விலகினால் பழம் வீணாகும்', 'அன்னாசியைச் சுழற்ற அதன் வெளியே இழுக்கவும்', 'மவுஸால் விளையாடுங்கள். இடது வலது அம்பு விசைகள் அல்லது சக்கரத்தாலும் அன்னாசி சுழலும்', 'மூடு',
  'பழுப்புக் கண்ணைத் தொடுங்கள்', 'ஒளிரும் ஒரு பாதையைப் பின்தொடருங்கள்', 'முனையை இழுத்துப் பிரியுங்கள்', 'அன்னாசியைச் சுழற்ற அதன் வெளியே இழுக்கவும்', 'மீதம் {n}', 'முடிந்தது', 'அமைப்புகள்', 'ஒலி', 'கண்களின் நிறத்தை மங்கலாக்கு', 'மொழி', 'மீண்டும் தொடங்கு', 'முகப்புத் திரை',
  'மீதமுள்ள பழம்', 'விடுபட்ட கண்கள்', ['{n} கண் இன்னும் உங்களைப் பார்க்கிறது', '{n} கண்கள் இன்னும் உங்களைப் பார்க்கின்றன'], 'இனி எந்தக் கண்ணும் உங்களைப் பார்க்கவில்லை', 'இன்னொன்று உரி', 'பகிர்', 'அன்னாசியைச் சுழல் பாதையில் உரித்தேன். மீதமுள்ள பழம்: {p}%. விடுபட்ட கண்கள்: {n}.', 'நகலெடுக்கப்பட்டது', 'இந்தச் சாதனத்தில் 3D காட்சியைக் காட்ட முடியவில்லை'],
};
export const text = Object.fromEntries(Object.entries(T).map(([l, a]) => {
  if (a.length !== KEYS.length) throw new Error(`${l}: ${a.length} / ${KEYS.length}`);
  return [l, Object.fromEntries(a.map((v, i) => [KEYS[i], v]))];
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

// Draw & Guess: everything you may want to change is in this one file.
//
// 1) GROUPS: how categories are grouped in the room screen.
// 2) CATEGORIES: every category. To add one: add a line here (key, English name, Arabic name, group),
//    then add its words in WORDS at the bottom with the same key. Up to ~50 categories works fine.
//    Order here = order on screen. "custom: true" means the drawer types their own word.
// 3) ROOM_SETTINGS: the settings the host sees when creating a room. To add one, copy an existing block.
//    Types: "seg" (buttons to pick one), "step" (− number +), "time" (slider + unlimited), "cats" (category picker).
//    The game reads a setting by its key; new settings appear on screen automatically.
// 4) WORDS: one word per line, English|Arabic, in 3 levels: [easy (kids), medium (everyone knows), hard (experts)].

export const GROUPS = {
  everyday: ['Everyday', 'يوميات'],
  world:    ['Places & world', 'أماكن وعالم'],
  fun:      ['Movies & sports', 'أفلام ورياضة'],
  stars:    ['Stars', 'نجوم'],
  other:    ['Mix & your own', 'عشوائي ومن عندك']
};

export const CATEGORIES = {
  animals:   { name: ['Animals', 'حيوانات'],               group: 'everyday' },
  food:      { name: ['Food', 'طعام'],                     group: 'everyday' },
  objects:   { name: ['Objects', 'أشياء'],                 group: 'everyday' },
  nature:    { name: ['Nature & weather', 'طبيعة وطقس'],   group: 'everyday' },
  jobs:      { name: ['Jobs', 'مهن'],                      group: 'everyday' },
  school:    { name: ['School', 'مدرسة'],                  group: 'everyday' },
  transport: { name: ['Transport', 'مواصلات'],             group: 'everyday' },
  places:    { name: ['Places', 'أماكن'],                  group: 'world' },
  countries: { name: ['Countries', 'دول'],                 group: 'world' },
  kuwait:    { name: ['Kuwait & Gulf', 'الكويت والخليج'],  group: 'world' },
  landmarks: { name: ['Kuwait Landmarks', 'معالم الكويت'], group: 'world' },
  movies:    { name: ['Movies & series', 'أفلام ومسلسلات'], group: 'fun' },
  cartoons:  { name: ['Cartoons & anime', 'كرتون وأنمي'],  group: 'fun' },
  sports:    { name: ['Sports', 'رياضة'],                  group: 'fun' },
  actors_w:  { name: ['Hollywood stars', 'نجوم هوليوود'],  group: 'stars' },
  actors_a:  { name: ['Arab actors', 'ممثلون عرب'],        group: 'stars' },
  singers_w: { name: ['Western singers', 'مطربون عالميون'], group: 'stars' },
  singers_a: { name: ['Arab singers', 'مطربون عرب'],       group: 'stars' },
  mix:       { name: ['Random mix', 'عشوائي'],             group: 'other', mix: true },
  custom:    { name: ['Custom (party)', 'كلمات خاصة (حفلة)'], group: 'other', custom: true }
};

export const ROOM_SETTINGS = [
  { key: 'pub', type: 'seg', label: ['Room type', 'نوع الغرفة'], default: false, options: [
      { value: false, name: ['Private', 'خاصة'], note: ['Only people with the code or link can join.', 'فقط من لديه الرمز أو الرابط يستطيع الانضمام.'] },
      { value: true,  name: ['Public', 'عامة'],  note: ['Anyone can land here with Quick play. During a game, you approve who joins.', 'أي شخص يستطيع الدخول عبر اللعب السريع. أثناء اللعب، أنت توافق على من ينضم.'] } ] },
  { key: 'diff', type: 'seg', label: ['Difficulty', 'الصعوبة'], default: 'medium', options: [
      { value: 'easy',   name: ['Easy', 'سهل'],     note: ['Simple words for kids.', 'كلمات بسيطة للأطفال.'] },
      { value: 'medium', name: ['Medium', 'متوسط'], note: ['Famous things everyone knows.', 'أشياء مشهورة يعرفها الجميع.'] },
      { value: 'hard',   name: ['Hard', 'صعب'],     note: ['Tough words for expert players.', 'كلمات صعبة للمحترفين.'] } ] },
  { key: 'lang', type: 'seg', label: ['Word language', 'لغة الكلمات'], default: 'app', options: [
      { value: 'en', name: ['English', 'English'] },
      { value: 'ar', name: ['العربية', 'العربية'] } ] },
  { key: 'cats', type: 'cats', label: ['Categories', 'الفئات'], default: ['animals', 'food', 'objects'] },
  { key: 'time', type: 'time', label: ['Time per turn', 'وقت كل دور'], default: 80, min: 30, max: 120, step: 10 },
  { key: 'turns', type: 'step', label: ['Turns per player', 'عدد الأدوار لكل لاعب'], default: 2, min: 1, max: 5 },
  { key: 'maxp', type: 'step', label: ['Max players', 'أكثر عدد لاعبين'], default: 10, min: 2, max: 10 }
];

// 5) LEVEL_TITLES: one title per 10 levels (levels 1–9, 10–19, … 90–99, 100).
//    Each line: English title, Arabic title, English description, Arabic description.
export const LEVEL_TITLES = [
  ["Scribbler", "رسّام على طاولة مدرسة", "The teacher is still looking for who drew on the desk.", "المدرّس للحين يدوّر مين رسم على الطاولة."], // 1–9
  ["Doodler", "رسّام على محوّل", "The city wants you, but the neighborhood loves you.", "البلدية تبيك، بس الفريج يحبك."], // 10–19
  ["Sketcher", "رسّام مشهور", "Your mom hangs your drawings on the fridge.", "أمك تعلّق رسوماتك على الثلاجة."], // 20–29
  ["Artist", "رسّام يسوي دعايات", "Your drawing is on a shawarma shop sign.", "رسمتك على لوحة محل شاورما."], // 30–39
  ["Painter", "رسّام وعنده متحف", "Your museum's only visitor is your grandma.", "متحفك زوّاره بس جدتك."], // 40–49
  ["Master", "رسّام يوقّع للمعجبين", "You sign for fans... even on receipts.", "توقّع للمعجبين… حتى على الفواتير."], // 50–59
  ["Legend", "أسطورة خالدة", "They say you drew the first cave painting.", "يقولون إنت اللي رسمت أول رسمة بالكهف."], // 60–69
  ["Master Thief", "لص محترف", "The signature is yours... the painting, not so much.", "التوقيع توقيعك… بس اللوحة مو لك."], // 70–79
  ["Visionary", "الرسّام الخارق", "Sees what you don't.", "يشوف اللي ما تشوفونه."], // 80–89
  ["Royal Painter", "رسّام الملوك", "Kings take a number and wait their turn.", "الملوك ياخذون رقم وينطرون دورهم."], // 90–99
  ["Masterpiece", "تحفة فنية", "You don't draw anymore. You are the art.", "إنت ما ترسم… إنت اللوحة."], // 100
];

// 6) BAD_WORDS: hidden as *** in room chat and messages, and not allowed in usernames.
//    Add one word per item. Spelling variants (ة/ه, أ/ا, ى/ي) are matched automatically.
export const BAD_WORDS = [
  'fuck','fucker','fucking','motherfucker','shit','bullshit','bitch','bastard','asshole','dick','pussy','cunt',
  'whore','slut','nigger','nigga','faggot','fag','retard','wanker','twat','porn','sex','dildo','penis','vagina',
  'شرموط','شرموطة','قحبة','قحبه','منيوك','منيوكة','نيك','نياك','زب','كس','كسمك','كس امك','طيز','عرص','معرص','خول',
  'ديوث','لوطي','زق','خرا','خره','حقير','يلعن','ملعون','تفو','سكس','شاذ','زاني','زانية','لعنة'
];

// 7) RESERVED_NAMES: usernames nobody can create (the real admin account is made by the owner in Firebase).
export const RESERVED_NAMES = ['admin','administrator','moderator','mod','support','staff','drawguess',
  'ادمن','الادمن','أدمن','مشرف','المشرف','الادارة','الإدارة','ادارة','إدارة','الدعم','دعم'];

// 8) REACTIONS: the big word that pops up when a drawing turn ends. [English, Arabic]. One is picked at random.
export const REACTIONS = {
  good: [['Great job!','كفو!'],['Nice one!','عاش!'],['Nailed it!','وحش!'],['Bravo!','يا سلام!'],['Awesome!','فنان!'],['What a guess!','تخمين أسطوري!']],
  bad:  [['Hard luck!','هاردلك!'],['So close!','قريب!'],['Next time!','المرة الجاية!'],['Oh no!','أفا!'],['Never mind!','ولا يهمك!'],['Bad luck!','حظ أوفر!']]
};

export const WORDS = {
  animals: [
`
Cat|قطة
Dog|كلب
Fish|سمكة
Bird|طائر
Horse|حصان
Cow|بقرة
Sheep|خروف
Chicken|دجاجة
Duck|بطة
Rabbit|أرنب
Mouse|فأر
Lion|أسد
Tiger|نمر
Elephant|فيل
Giraffe|زرافة
Monkey|قرد
Bear|دب
Snake|ثعبان
Frog|ضفدع
Turtle|سلحفاة
Butterfly|فراشة
Bee|نحلة
Ant|نملة
Spider|عنكبوت
Camel|جمل
Zebra|حمار وحشي
Owl|بومة
Penguin|بطريق
Dolphin|دولفين
Whale|حوت
Shark|قرش
Crab|سلطعون
Octopus|أخطبوط
Snail|حلزون
Pig|خنزير
Goat|ماعز
Donkey|حمار
Chick|كتكوت
Pigeon|حمامة
Crow|غراب
Goose|وزة
Fly|ذبابة
Mosquito|بعوضة
Worm|دودة
Cockroach|صرصور
Shrimp|روبيان
Lizard|سحلية
`,
`
Fox|ثعلب
Wolf|ذئب
Deer|غزال
Crocodile|تمساح
Parrot|ببغاء
Ladybug|دعسوقة
Squirrel|سنجاب
Hippo|فرس النهر
Kangaroo|كنغر
Panda|باندا
Koala|كوالا
Rooster|ديك
Peacock|طاووس
Starfish|نجم البحر
Jellyfish|قنديل البحر
Bat|خفاش
Eagle|نسر
Cheetah|فهد
Gorilla|غوريلا
Rhino|وحيد القرن
Hedgehog|قنفذ
Ostrich|نعامة
Flamingo|فلامنغو
Seal|فقمة
Polar bear|دب قطبي
Falcon|صقر
Scorpion|عقرب
Caterpillar|يرقة
Lobster|كركند
Seahorse|حصان البحر
Bull|ثور
Swan|بجعة
Turkey|ديك رومي
Grasshopper|جرادة
Dragonfly|يعسوب
Buffalo|جاموس
Hyena|ضبع
Squid|حبار
Beaver|قندس
Centipede|أم أربع وأربعين
Gecko|بريعصي
Beetle|خنفساء
`,
`
Hamster|هامستر
Raccoon|راكون
Skunk|ظربان
Llama|لاما
Sloth|كسلان
Chameleon|حرباء
Cobra|كوبرا
Reindeer|رنة
Woodpecker|نقار الخشب
Platypus|خلد الماء
Clownfish|سمكة المهرج
Orca|الحوت القاتل
Desert lizard|ضب
Arabian oryx|مها عربي
Hammerhead shark|قرش المطرقة
Swordfish|سمكة أبو سيف
Stingray|لخمة
Praying mantis|فرس النبي
Hummingbird|الطائر الطنان
Iguana|إغوانا
Black panther|نمر أسود
Walrus|فظ البحر
Pufferfish|سمكة منتفخة
Husky|هاسكي
`
  ],
  food: [
`
Apple|تفاحة
Banana|موز
Orange|برتقال
Grapes|عنب
Watermelon|بطيخ
Strawberry|فراولة
Lemon|ليمون
Pineapple|أناناس
Mango|مانجو
Cherry|كرز
Carrot|جزر
Tomato|طماطم
Potato|بطاطس
Corn|ذرة
Onion|بصل
Egg|بيضة
Bread|خبز
Cheese|جبن
Milk|حليب
Rice|أرز
Pizza|بيتزا
Burger|برجر
Sandwich|ساندويتش
French fries|بطاطس مقلية
Hot dog|هوت دوغ
Ice cream|آيس كريم
Cake|كعكة
Cookie|كوكيز
Candy|حلوى
Chocolate|شوكولاتة
Donut|دونات
Popcorn|فشار
Juice|عصير
Honey|عسل
Soup|شوربة
Lollipop|مصاصة
Dates|تمر
Coconut|جوز الهند
Broccoli|بروكلي
Pear|كمثرى
Peach|خوخ
Kiwi|كيوي
Fig|تين
Cucumber|خيار
Garlic|ثوم
Lettuce|خس
Water|ماي
Tea|شاي
Coffee|قهوة
Cupcake|كب كيك
Butter|زبدة
Chips|شيبس
Chewing gum|علك
Yogurt|روب
`,
`
Shawarma|شاورما
Falafel|فلافل
Kebab|كباب
Machboos|مجبوس
Sushi|سوشي
Taco|تاكو
Noodles|نودلز
Steak|ستيك
Omelette|أومليت
Croissant|كرواسون
Waffle|وافل
Pie|فطيرة
Milkshake|ميلك شيك
Pomegranate|رمان
Olive|زيتون
Chili pepper|فلفل حار
Eggplant|باذنجان
Mushroom|فطر
Pumpkin|يقطين
Fried chicken|دجاج مقلي
Shrimp|روبيان
Kunafa|كنافة
Luqaimat|لقيمات
Cotton candy|غزل البنات
Karak tea|شاي كرك
Pancakes|بان كيك
Spaghetti|سباغيتي
Avocado|أفوكادو
Peanut|فول سوداني
Hummus|حمص
Biryani|برياني
Samosa|سمبوسة
Lasagna|لازانيا
Nachos|ناتشوز
Meatballs|كرات لحم
Chicken nuggets|ناجتس
Cheesecake|تشيز كيك
Cinnamon roll|رول القرفة
Lemonade|عصير ليمون
Hot chocolate|هوت شوكلت
Grilled fish|سمك مشوي
Baklava|بقلاوة
Salad|سلطة
Pickles|طرشي
`,
`
Ramen|رامن
Ketchup|كاتشب
Salt|ملح
Cinnamon|قرفة
Okra|بامية
Cauliflower|قرنبيط
Dragon fruit|فاكهة التنين
Shakshuka|شكشوكة
Stuffed grape leaves|ورق عنب
Spring rolls|سبرينغ رولز
Churros|تشوروز
Mandi|مندي
Balaleet|بلاليط
Tashreeb|تشريب
Murabyan|مربين
Umm Ali|أم علي
Basbousa|بسبوسة
Tiramisu|تيراميسو
Macarons|ماكرون
Pretzel|بريتزل
Fajitas|فاهيتا
Dumplings|دمبلنغ
Tabbouleh|تبولة
Bubble tea|بوبا تي
Mustard|خردل
Passion fruit|باشن فروت
`
  ],
  objects: [
`
Chair|كرسي
Table|طاولة
Bed|سرير
Door|باب
Window|نافذة
Lamp|مصباح
Clock|ساعة
Phone|هاتف
Book|كتاب
Pencil|قلم رصاص
Scissors|مقص
Key|مفتاح
Ball|كرة
Balloon|بالون
Hat|قبعة
Shoe|حذاء
Sock|جورب
Shirt|قميص
Glasses|نظارة
Umbrella|مظلة
Cup|كوب
Spoon|ملعقة
Fork|شوكة
Plate|صحن
Bottle|زجاجة
Bag|حقيبة
Box|صندوق
Television|تلفاز
Kite|طائرة ورقية
Teddy bear|دبدوب
Toothbrush|فرشاة أسنان
Comb|مشط
Candle|شمعة
Gift|هدية
Crown|تاج
Ring|خاتم
Bell|جرس
Drum|طبل
Guitar|غيتار
Computer|كمبيوتر
Camera|كاميرا
Ladder|سلم
Fan|مروحة
Mirror|مرآة
Pillow|وسادة
Knife|سكين
Towel|فوطة
Soap|صابون
Carpet|سجادة
Newspaper|جريدة
Coin|عملة
Money|فلوس
Baby bottle|رضاعة
Tissue box|علبة كلينكس
Rope|حبل
Doll|عروسة
Stairs|درج
Flag|علم
Button|زر
Slippers|نعال
`,
`
Laptop|لابتوب
Headphones|سماعات
Remote control|ريموت
Fridge|ثلاجة
Oven|فرن
Kettle|غلاية
Toaster|محمصة
Washing machine|غسالة
Sofa|كنبة
Wardrobe|خزانة ملابس
Bathtub|حوض استحمام
Toilet|مرحاض
Bucket|دلو
Broom|مكنسة
Trash can|سلة مهملات
Hammer|مطرقة
Screwdriver|مفك
Saw|منشار
Flashlight|كشاف
Light bulb|لمبة
Magnet|مغناطيس
Map|خريطة
Envelope|ظرف
Wallet|محفظة
Watch|ساعة يد
Necklace|قلادة
Perfume|عطر
Tie|ربطة عنق
Gloves|قفازات
Dress|فستان
Ghutra|غترة
Dishdasha|دشداشة
Tent|خيمة
Swing|أرجوحة
Microphone|ميكروفون
Piano|بيانو
Violin|كمان
Dice|نرد
Puzzle|أحجية
Lock|قفل
Vacuum cleaner|مكنسة كهربائية
Iron|مكواة
Blender|خلاط
Microwave|مايكرويف
Air conditioner|مكيف
Charger|شاحن
Power bank|باور بانك
Sunglasses|نظارة شمسية
Lipstick|حمرة
Hair dryer|استشوار
Suitcase|شنطة سفر
Bank card|بطاقة بنك
Fire extinguisher|طفاية حريق
Nail|مسمار
Water cooler|برادة ماي
`,
`
Thermometer|ميزان حرارة
Wheelchair|كرسي متحرك
Parachute|مظلة هبوط
Windmill|طاحونة هواء
Satellite|قمر صناعي
Joystick|عصا التحكم
Elevator|مصعد
Chandelier|ثريا
Fireplace|مدفأة
Needle|إبرة
Shovel|مجرفة
Watering can|مرشة
Axe|فأس
Magnifying glass|عدسة مكبرة
Binoculars|منظار
Saxophone|ساكسفون
Teapot|إبريق شاي
Hanger|علاقة ملابس
Zipper|سحاب
Compass|بوصلة
Telescope|تلسكوب
Hourglass|ساعة رملية
Anchor|مرساة
Typewriter|آلة كاتبة
Stapler|دباسة
Syringe|إبرة طبية
Stethoscope|سماعة الدكتور
Tweezers|ملقاط
Drone|درون
Printer|طابعة
Safe|خزنة
Prayer beads|مسباح
Rubik's cube|مكعب روبيك
Dumbbell|دمبل
`
  ],
  nature: [
`
Sun|شمس
Moon|قمر
Star|نجمة
Cloud|غيمة
Rain|مطر
Snow|ثلج
Rainbow|قوس قزح
Tree|شجرة
Flower|وردة
Leaf|ورقة شجر
Sea|بحر
River|نهر
Mountain|جبل
Wind|هوا
Lightning|برق
Grass|عشب
Fire|نار
Sand|رمل
Rock|صخرة
Sky|سماء
Water drop|قطرة ماي
Night|ليل
Sunrise|شروق
Earth|الأرض
Lake|بحيرة
Seashell|صدفة
Sunflower|دوار الشمس
`,
`
Volcano|بركان
Waterfall|شلال
Tornado|إعصار
Sandstorm|عجاج
Fog|ضباب
Thunderstorm|عاصفة رعدية
Palm tree|نخلة
Cactus|صبار
Desert|صحراء
Island|جزيرة
Sunset|غروب
Wave|موجة
Snowflake|ندفة ثلج
Mushroom|فطر
Tulip|توليب
Crescent|هلال
Full moon|بدر
Planet|كوكب
Saturn|زحل
Oasis|واحة
Nest|عش
Spider web|بيت العنكبوت
Beehive|خلية نحل
Snowman|رجل الثلج
Roots|جذور
Autumn|خريف
`,
`
Earthquake|زلزال
Iceberg|جبل جليد
Eclipse|كسوف
Meteor|نيزك
Coral reef|شعاب مرجانية
Hail|برد (حبات ثلج)
Northern lights|الشفق القطبي
Cave|كهف
Puddle|بركة ماي
Seasons|فصول السنة
Tsunami|تسونامي
Milky Way|درب التبانة
Black hole|ثقب أسود
Solar system|المجموعة الشمسية
Quicksand|رمال متحركة
Avalanche|انهيار ثلجي
Lava|حمم
Whirlpool|دوامة
Fossil|أحفورة
Diamond|ألماس
Swamp|مستنقع
North Pole|القطب الشمالي
`
  ],
  places: [
`
Park|حديقة
Beach|شاطئ
Zoo|حديقة حيوانات
Hospital|مستشفى
Farm|مزرعة
Mountain|جبل
Desert|صحراء
Forest|غابة
Island|جزيرة
Playground|ملعب أطفال
Supermarket|سوبرماركت
Mosque|مسجد
Castle|قلعة
Swimming pool|مسبح
Airport|مطار
Library|مكتبة
Restaurant|مطعم
Kitchen|مطبخ
Bathroom|حمام
Bedroom|غرفة نوم
Cave|كهف
Bridge|جسر
Bakery|مخبز
Circus|سيرك
Aquarium|حوض أسماك
House|بيت
Café|كوفي
Street|شارع
Garage|كراج
Toy store|محل ألعاب
Football field|ملعب كرة
Bus stop|موقف باص
Living room|صالة
Balcony|بلكونة
Roof|سطح
Mount Everest|جبل إيفرست
`,
`
Museum|متحف
Bank|بنك
Police station|مركز شرطة
Fire station|مركز إطفاء
Pharmacy|صيدلية
Hotel|فندق
Prison|سجن
Palace|قصر
Gym|نادي رياضي
Barber shop|محل حلاقة
Tunnel|نفق
Skyscraper|ناطحة سحاب
Amusement park|مدينة ملاهي
Water park|ملاهي مائية
Cinema|سينما
Stadium|ملعب
Shopping mall|مول
Lighthouse|منارة
Gas station|محطة بنزين
Diwaniya|ديوانية
Car wash|مغسلة سيارات
Laundry|مصبغة
Post office|بريد
Clinic|مستوصف
Chalet|شاليه
Camp|مخيم
Train station|محطة قطار
Theater|مسرح
University|جامعة
Harbor|ميناء
Co-op store|الجمعية
`,
`
Eiffel Tower|برج إيفل
Statue of Liberty|تمثال الحرية
Great Wall|سور الصين
Taj Mahal|تاج محل
Pyramids|الأهرامات
Leaning Tower of Pisa|برج بيزا المائل
Big Ben|ساعة بيغ بن
Disneyland|ديزني لاند
Oil rig|منصة نفط
Greenhouse|بيت زراعي
Haunted house|بيت مسكون
Treehouse|بيت الشجرة
Maze|متاهة
Igloo|كوخ ثلجي
Opera|أوبرا
Colosseum|الكولوسيوم
Petra|البتراء
Burj Al Arab|برج العرب
Niagara Falls|شلالات نياغرا
Escape room|غرفة الهروب
Space station|محطة فضاء
Venice|البندقية
Sphinx|أبو الهول
`
  ],
  countries: [
`
Kuwait|الكويت
Saudi Arabia|السعودية
Egypt|مصر
UAE|الإمارات
Qatar|قطر
Bahrain|البحرين
Oman|عُمان
USA|أمريكا
Britain|بريطانيا
France|فرنسا
Italy|إيطاليا
Spain|إسبانيا
Japan|اليابان
China|الصين
India|الهند
Brazil|البرازيل
Canada|كندا
Australia|أستراليا
Germany|ألمانيا
Russia|روسيا
`,
`
Turkey|ديك رومي
Mexico|المكسيك
Morocco|المغرب
Jordan|الأردن
Lebanon|لبنان
Iraq|العراق
Argentina|الأرجنتين
Portugal|البرتغال
Greece|اليونان
South Korea|كوريا الجنوبية
Syria|سوريا
Palestine|فلسطين
Yemen|اليمن
Tunisia|تونس
Algeria|الجزائر
Switzerland|سويسرا
Netherlands|هولندا
`,
`
Indonesia|إندونيسيا
Malaysia|ماليزيا
Thailand|تايلاند
Pakistan|باكستان
Iran|إيران
Sudan|السودان
Sweden|السويد
Ireland|أيرلندا
Cuba|كوبا
Jamaica|جامايكا
Kenya|كينيا
South Africa|جنوب أفريقيا
New Zealand|نيوزيلندا
`
  ],
  landmarks: [ // same places on every difficulty, on purpose
`
The Avenues|الأفنيوز
360 Mall|مول 360
Marina Mall|مارينا مول
Al Kout Mall|الكوت مول
Assima Mall|العاصمة مول
Al Hamra Mall|الحمراء مول
Souq Sharq|سوق شرق
The Gate Mall|ذا جيت مول
Murouj|المروج
Kuwait Towers|أبراج الكويت
Liberation Tower|برج التحرير
Souq Al-Mubarakiya|سوق المباركية
Kuwait Airport|مطار الكويت
`,
`
The Avenues|الأفنيوز
360 Mall|مول 360
Marina Mall|مارينا مول
Al Kout Mall|الكوت مول
Assima Mall|العاصمة مول
Al Hamra Mall|الحمراء مول
Souq Sharq|سوق شرق
The Gate Mall|ذا جيت مول
Murouj|المروج
Kuwait Towers|أبراج الكويت
Liberation Tower|برج التحرير
Souq Al-Mubarakiya|سوق المباركية
Kuwait Airport|مطار الكويت
`,
`
The Avenues|الأفنيوز
360 Mall|مول 360
Marina Mall|مارينا مول
Al Kout Mall|الكوت مول
Assima Mall|العاصمة مول
Al Hamra Mall|الحمراء مول
Souq Sharq|سوق شرق
The Gate Mall|ذا جيت مول
Murouj|المروج
Kuwait Towers|أبراج الكويت
Liberation Tower|برج التحرير
Souq Al-Mubarakiya|سوق المباركية
Kuwait Airport|مطار الكويت
`
  ],
  kuwait: [
`
Kuwait Towers|أبراج الكويت
Camel|جمل
Falcon|صقر
Dhow|بوم
Palm tree|نخلة
Dates|تمر
Desert|صحراء
Tent|خيمة
Dishdasha|دشداشة
Ghutra|غترة
Mosque|مسجد
Sea|بحر
`,
`
Liberation Tower|برج التحرير
Souq Al-Mubarakiya|سوق المباركية
Failaka Island|جزيرة فيلكا
Diwaniya|ديوانية
Machboos|مجبوس
Pearl diving|الغوص على اللؤلؤ
Dallah|دلة
Istikana|استكانة
Bisht|بشت
Oud|عود
Abaya|عباية
Sadu|سدو
Camel racing|سباق الهجن
Kuwait flag|علم الكويت
Oil|نفط
`,
`
Al Hamra Tower|برج الحمراء
Grand Mosque|المسجد الكبير
Sheikh Jaber Bridge|جسر جابر
Burj Khalifa|برج خليفة
Qarqee'an|قرقيعان
Gers ogaily|كيكة الزعفران (قرص عقيلي)
Harees|هريس
Mubkhara|مبخرة
Pearl|لؤلؤة
Ardha dance|العرضة
Sand dunes|كثبان رملية
Dune bashing|تطعيس
`
  ],
  jobs: [
`
Doctor|دكتور
Nurse|ممرضة
Teacher|مدرس
Police officer|شرطي
Firefighter|إطفائي
Chef|طباخ
Farmer|مزارع
Pilot|طيار
Astronaut|رائد فضاء
Painter|رسام
Singer|مغني
Dentist|دكتور أسنان
Fisherman|صياد سمك
Baker|خباز
Builder|عامل بناء
Driver|سواق
King|ملك
Queen|ملكة
Student|طالب
Clown|مهرج
Cleaner|عامل نظافة
Salesman|بياع
Butcher|قصاب
Boxer|ملاكم
Thief|حرامي
Gardener|بستاني
President|رئيس
Prince|أمير
Goalkeeper|حارس مرمى
Ice cream seller|بياع آيس كريم
Taxi driver|سايق تاكسي
Bus driver|سايق باص
Swimmer|سباح
Actor|ممثل
Basketball player|لاعب سلة
Ship captain|كابتن سفينة
Policewoman|شرطية
Train driver|سايق قطار
`,
`
Mechanic|ميكانيكي
Barber|حلاق
Photographer|مصور
Plumber|سباك
Electrician|كهربائي
Soldier|جندي
Sailor|بحار
Waiter|جرسون
Postman|ساعي البريد
Scientist|عالم
Engineer|مهندس
Carpenter|نجار
Magician|ساحر
Football player|لاعب كرة
News reporter|مذيع أخبار
Lifeguard|منقذ
Flight attendant|مضيف طيران
YouTuber|يوتيوبر
DJ|دي جي
Referee|حكم
Coach|مدرب
Delivery driver|دليفري
Barista|باريستا
Security guard|سكيوريتي
Cashier|كاشير
Makeup artist|ميك أب آرتست
Fashion designer|مصمم أزياء
Muezzin|مؤذن
Paramedic|مسعف
Traffic police|شرطي مرور
Car washer|غسال سيارات
Gamer|قيمر
Influencer|فاشنيستا
Tour guide|مرشد سياحي
House painter|صباغ
Drummer|طبال
Race car driver|سايق سباق
Babysitter|مربية أطفال
Zookeeper|حارس حديقة الحيوان
Receptionist|موظف استقبال
`,
`
Judge|قاضي
Lawyer|محامي
Architect|مهندس معماري
Detective|محقق
Tailor|خياط
Beekeeper|نحّال
Vet|طبيب بيطري
Diver|غواص
Surgeon|جراح
Pharmacist|صيدلي
Archaeologist|عالم آثار
Programmer|مبرمج
Spy|جاسوس
Bodyguard|حارس شخصي
Acrobat|لاعب سيرك
Pearl diver|غواص لؤلؤ
Falconer|صقار
Shepherd|راعي غنم
Blacksmith|حداد
Goldsmith|صايغ
Film director|مخرج
Orchestra conductor|مايسترو
Eye doctor|دكتور عيون
Psychologist|دكتور نفسي
Matador|مصارع ثيران
Lion tamer|مروض أسود
Miner|عامل منجم
Translator|مترجم
`
  ],
  school: [
`
Backpack|شنطة مدرسة
Pencil|قلم رصاص
Eraser|ممحاة
Ruler|مسطرة
Notebook|دفتر
Teacher|مدرس
Classroom|فصل
Whiteboard|سبورة
Bell|جرس
Crayons|ألوان شمع
Glue|صمغ
Scissors|مقص
Pen|قلم حبر
Desk|طاولة مدرسة
Student|طالب
School|مدرسة
Paper|ورقة
Lunch box|صندوق أكل
Water bottle|مطارة
Numbers|أرقام
Letters|حروف
Paintbrush|فرشاة ألوان
Book|كتاب
Story book|قصة
Colored pencils|ألوان خشبية
Sticky tape|لزاق
Sticker|ستيكر
School gate|باب المدرسة
Drawing book|كراسة رسم
Desk lamp|أبجورة
`,
`
School bus|باص مدرسة
Homework|واجب
Exam|امتحان
Calculator|آلة حاسبة
Pencil sharpener|مبراة
Globe|كرة أرضية
Microscope|مجهر
Recess|فسحة
Graduation|تخرج
Library|مكتبة
School uniform|زي مدرسي
Locker|لوكر
Pencil case|مقلمة
Canteen|مقصف
Math|رياضيات
Drawing compass|فرجار
School trip|رحلة مدرسية
PE class|حصة بدنية
Science project|مشروع علوم
Chalk|طباشير
Timetable|جدول الحصص
Art class|حصة رسم
Music class|حصة موسيقى
Projector|بروجكتر
School guard|حارس المدرسة
`,
`
Certificate|شهادة
Principal|مدير المدرسة
Morning assembly|طابور الصباح
Science lab|مختبر علوم
Protractor|منقلة
Detention|عقاب
Cheating|غش
Sleeping in class|نايم بالحصة
Test tube|أنبوب اختبار
Skeleton|هيكل عظمي
Multiplication table|جدول الضرب
Periodic table|الجدول الدوري
Paper airplane|طيارة ورق
Bully|متنمر
Prayer room|مصلى
Chemistry|كيمياء
School play|مسرحية مدرسية
`
  ],
  transport: [
`
Car|سيارة
Bus|باص
Bicycle|دراجة
Airplane|طيارة
Boat|قارب
Train|قطار
Truck|شاحنة
Motorcycle|دراجة نارية
Helicopter|هليكوبتر
Ship|سفينة
Taxi|تاكسي
Rocket|صاروخ
Jeep|جيب
Pickup truck|وانيت
Race car|سيارة سباق
Sailboat|قارب شراعي
Yacht|يخت
Van|فان
Stroller|عربانة أطفال
Shopping cart|عربانة تسوق
Stop sign|علامة قف
Tire|تاير
Airport|مطار
Road|طريق
Helmet|خوذة
Car key|مفتاح سيارة
Horse carriage|عربة حصان
Kayak|كاياك
Skateboard|سكيت بورد
`,
`
Ambulance|إسعاف
Fire truck|سيارة إطفاء
Police car|سيارة شرطة
Submarine|غواصة
Tractor|تراكتور
Scooter|سكوتر
Hot air balloon|منطاد
Jet ski|جت سكي
Cable car|تلفريك
Traffic light|إشارة مرور
Gas pump|مضخة بنزين
Metro|مترو
Limousine|ليموزين
Buggy|بقي
Speedboat|طراد
Fighter jet|طيارة حربية
Garbage truck|سيارة زبالة
Food truck|فود ترك
Steering wheel|سكان
Traffic jam|زحمة
Seat belt|حزام الأمان
Flat tire|تاير مبنشر
Car accident|حادث سيارة
Parking lot|مواقف
Convertible car|سيارة كشف
Double-decker bus|باص طابقين
Cargo ship|سفينة شحن
Runway|مدرج طيارات
Driving license|ليسن
`,
`
Dhow|بوم
Bulldozer|بلدوزر
Crane truck|رافعة
Tram|ترام
Seaplane|طيارة مائية
Monster truck|شاحنة عملاقة
Tow truck|سطحة
Spaceship|سفينة فضاء
Paraglider|طيران شراعي
Forklift|رافعة شوكية
Concrete mixer|خلاطة أسمنت
Speed bump|مطب
Speed camera|كاميرا السرعة
Roundabout|دوار
Oil tanker|ناقلة نفط
Cruise ship|سفينة سياحية
Bullet train|قطار سريع
Jetpack|جت باك
Gondola|جندول
Tuk-tuk|توك توك
Ferry|عبّارة
Radar|رادار
Control tower|برج المراقبة
`
  ],
  sports: [
`
Football|كرة القدم
Basketball|كرة السلة
Tennis|تنس
Swimming|سباحة
Running|جري
Cycling|ركوب الدراجات
Boxing|ملاكمة
Golf|جولف
Volleyball|كرة الطائرة
Skiing|تزلج على الثلج
Karate|كاراتيه
Fishing|صيد السمك
Horse riding|ركوب الخيل
Trophy|كأس
Medal|ميدالية
Whistle|صافرة
Jump rope|نط الحبل
Bowling|بولينج
Ping pong|تنس الطاولة
Surfing|ركوب الأمواج
Tug of war|شد الحبل
Yoga|يوغا
`,
`
Goalkeeper|حارس مرمى
Penalty kick|ضربة جزاء
Badminton|ريشة طائرة
Ice hockey|هوكي الجليد
Archery|رماية بالقوس
Fencing|مبارزة
Wrestling|مصارعة
Weightlifting|رفع أثقال
Gymnastics|جمباز
Marathon|ماراثون
High jump|القفز العالي
Rowing|تجديف
Sailing|إبحار
Skateboarding|التزلج على اللوح
Formula 1|فورمولا 1
Camel racing|سباق الهجن
Falconry|الصيد بالصقور
Padel|بادل
Chess|شطرنج
Skydiving|القفز المظلي
Scuba diving|غوص بالأكسجين
Red card|بطاقة حمراء
Slam dunk|تغميسة
`,
`
Trampoline|ترامبولين
Sumo|سومو
Figure skating|التزلج الفني
Bicycle kick|ركلة مقصية
Penalty shootout|ركلات الترجيح
Checkered flag|العلم المربع
Hole in one|ضربة واحدة
Bullseye|منتصف الهدف
Boxing ring|حلبة ملاكمة
`
  ],
  movies: [
`
Superhero|بطل خارق
Robot|روبوت
Pirate|قرصان
Dinosaur|ديناصور
Ghost|شبح
Alien|كائن فضائي
Zombie|زومبي
Vampire|مصاص دماء
Astronaut|رائد فضاء
Cowboy|راعي بقر
Ninja|نينجا
Batman|باتمان
Spider-Man|سبايدر مان
Superman|سوبرمان
`,
`
Harry Potter|هاري بوتر
Star Wars|حرب النجوم
Titanic|تايتانيك
Avengers|المنتقمون
Iron Man|الرجل الحديدي
Hulk|هالك
Captain America|كابتن أمريكا
Joker|الجوكر
Darth Vader|دارث فيدر
Jurassic Park|الحديقة الجوراسية
King Kong|كينغ كونغ
Godzilla|غودزيلا
Transformers|المتحولون
Pirates of the Caribbean|قراصنة الكاريبي
Sherlock Holmes|شيرلوك هولمز
James Bond|جيمس بوند
Mr. Bean|مستر بين
Squid Game|لعبة الحبار
Robin Hood|روبن هود
Zorro|زورو
`,
`
The Matrix|ماتريكس
Avatar|أفاتار
Jaws|الفك المفترس
E.T.|إي تي
Home Alone|وحيداً في المنزل
The Lord of the Rings|سيد الخواتم
Mission Impossible|المهمة المستحيلة
Fast and Furious|السريع والغاضب
Rocky|روكي
Terminator|المبيد
Game of Thrones|صراع العروش
Money Heist|لا كاسا دي بابيل
Wednesday|وينزداي
Deadpool|ديدبول
Indiana Jones|إنديانا جونز
Tash Ma Tash|طاش ما طاش
`
  ],
  cartoons: [
`
Mermaid|حورية البحر
Fairy|جنية
Unicorn|يونيكورن
Witch|ساحرة
Wizard|ساحر
Princess|أميرة
Dragon|تنين
Monster|وحش
Genie|مارد
Magic carpet|بساط سحري
Magic wand|عصا سحرية
Treasure|كنز
Mickey Mouse|ميكي ماوس
SpongeBob|سبونج بوب
Tom and Jerry|توم وجيري
Pikachu|بيكاتشو
Frozen|فروزن
Shrek|شريك
Toy Story|حكاية لعبة
The Lion King|الأسد الملك
Minions|المينيونز
Mario|ماريو
Sonic|سونيك
Pinocchio|بينوكيو
Aladdin|علاء الدين
`,
`
Finding Nemo|البحث عن نيمو
Cars|سيارات
Coco|كوكو
Moana|موانا
Kung Fu Panda|كونغ فو باندا
Ice Age|العصر الجليدي
Despicable Me|أنا الحقير
Zootopia|زوتوبيا
Beauty and the Beast|الجميلة والوحش
The Little Mermaid|حورية البحر الصغيرة
The Jungle Book|كتاب الأدغال
Winnie the Pooh|ويني الدبدوب
Scooby-Doo|سكوبي دو
The Simpsons|عائلة سمبسون
Garfield|غارفيلد
The Smurfs|السنافر
Popeye|باباي
Captain Majid|كابتن ماجد
Grendizer|جريندايزر
Detective Conan|المحقق كونان
Pokémon|بوكيمون
Naruto|ناروتو
One Piece|ون بيس
Dragon Ball|دراغون بول
Snow White|بياض الثلج
Cinderella|سندريلا
Peter Pan|بيتر بان
Up|فوق
`,
`
Spirited Away|المخطوفة
Totoro|توتورو
Attack on Titan|هجوم العمالقة
WALL-E|وول-إي
Buzz Lightyear|باز يطير
Olaf|أولاف
Stitch|ستيتش
Simba|سيمبا
Dory|دوري
Lightning McQueen|ماكوين
Adnan and Lina|عدنان ولينا
Freej|فريج
Rapunzel|رابونزل
Mulan|مولان
`
  ],
  actors_w: [
`
Tom Cruise|توم كروز
Will Smith|ويل سميث
Leonardo DiCaprio|ليوناردو دي كابريو
Johnny Depp|جوني ديب
The Rock|ذا روك
Jackie Chan|جاكي شان
Mr. Bean|مستر بين
Charlie Chaplin|شارلي شابلن
Bruce Lee|بروس لي
Arnold Schwarzenegger|أرنولد شوارزنيجر
`,
`
Brad Pitt|براد بيت
Angelina Jolie|أنجلينا جولي
Jim Carrey|جيم كاري
Keanu Reeves|كيانو ريفز
Tom Hanks|توم هانكس
Sylvester Stallone|سيلفستر ستالون
Vin Diesel|فين ديزل
Robert Downey Jr.|روبرت داوني جونيور
Chris Hemsworth|كريس هيمسورث
Daniel Radcliffe|دانيال رادكليف
`,
`
Morgan Freeman|مورجان فريمان
Scarlett Johansson|سكارليت جوهانسون
Jason Statham|جيسون ستاثام
Denzel Washington|دينزل واشنطن
Zendaya|زيندايا
Tom Holland|توم هولاند
Emma Watson|إيما واتسون
Ryan Reynolds|رايان رينولدز
Hugh Jackman|هيو جاكمان
Adam Sandler|آدم ساندلر
`
  ],
  actors_a: [
`
Abdulhussain Abdulredha|عبدالحسين عبدالرضا
Saad Al-Faraj|سعد الفرج
Hayat Al-Fahad|حياة الفهد
Souad Abdullah|سعاد عبدالله
Tareq Al-Ali|طارق العلي
Dawood Hussain|داود حسين
Ghanim Al-Saleh|غانم الصالح
Khaled Al-Nafisi|خالد النفيسي
Adel Emam|عادل إمام
Mohamed Henedy|محمد هنيدي
`,
`
Ali Al-Mufidi|علي المفيدي
Mohammed Al-Mansour|محمد المنصور
Abdulrahman Al-Aqel|عبدالرحمن العقل
Huda Hussain|هدى حسين
Elham Al-Fadhalah|إلهام الفضالة
Shujoon Al-Hajri|شجون الهاجري
Bashar Al-Shatti|بشار الشطي
Haya Abdulsalam|هيا عبدالسلام
Nasser Al-Qasabi|ناصر القصبي
Ramez Galal|رامز جلال
`,
`
Mona Shaddad|منى شداد
Jamal Al-Radhan|جمال الردهان
Ibrahim Al-Harbi|إبراهيم الحربي
Hassan Al-Balam|حسن البلام
Mariam Al-Saleh|مريم الصالح
Jassim Al-Nabhan|جاسم النبهان
Intisar Al-Sharrah|انتصار الشراح
Abdullah Al-Sadhan|عبدالله السدحان
Duraid Lahham|دريد لحام
Yasser Al-Azma|ياسر العظمة
`
  ],
  singers_w: [
`
Michael Jackson|مايكل جاكسون
Taylor Swift|تايلور سويفت
Justin Bieber|جاستن بيبر
Shakira|شاكيرا
Eminem|إمينيم
Elvis Presley|إلفيس بريسلي
The Beatles|البيتلز
BTS|بي تي إس
Bob Marley|بوب مارلي
Lady Gaga|ليدي غاغا
`,
`
Ed Sheeran|إد شيران
Beyoncé|بيونسيه
Rihanna|ريانا
Adele|أديل
Bruno Mars|برونو مارس
Selena Gomez|سيلينا غوميز
Ariana Grande|أريانا غراندي
Billie Eilish|بيلي آيليش
Katy Perry|كاتي بيري
Celine Dion|سيلين ديون
`,
`
The Weeknd|ذا ويكند
Drake|دريك
Snoop Dogg|سنوب دوغ
Dua Lipa|دوا ليبا
Madonna|مادونا
Coldplay|كولدبلاي
BLACKPINK|بلاك بينك
Freddie Mercury|فريدي ميركوري
Pitbull|بيتبول
Akon|إيكون
`
  ],
  singers_a: [
`
Abdullah Al-Rowaished|عبدالله الرويشد
Nabeel Shuail|نبيل شعيل
Nawal Al-Kuwaitia|نوال الكويتية
Mohammed Abdu|محمد عبده
Hussain Al-Jasmi|حسين الجسمي
Rashed Al-Majed|راشد الماجد
Umm Kulthum|أم كلثوم
Fairuz|فيروز
Amr Diab|عمرو دياب
Nancy Ajram|نانسي عجرم
`,
`
Abdulkareem Abdulqader|عبدالكريم عبدالقادر
Shadi Al-Khaleej|شادي الخليج
Awad Dokhi|عوض دوخي
Ghareed Al-Shatei|غريد الشاطئ
Majid Al-Muhandis|ماجد المهندس
Ahlam|أحلام
Abdul Majeed Abdullah|عبدالمجيد عبدالله
Abdel Halim Hafez|عبدالحليم حافظ
Kadim Al Sahir|كاظم الساهر
Elissa|إليسا
`,
`
Mustafa Ahmed|مصطفى أحمد
Hamoud Al-Khudher|حمود الخضر
Rabeh Saqer|رابح صقر
Balqees|بلقيس
Dalia Mubarak|داليا مبارك
Assala|أصالة
Sherine|شيرين
Tamer Hosny|تامر حسني
Wael Kfoury|وائل كفوري
Ragheb Alama|راغب علامة
`
  ]
};

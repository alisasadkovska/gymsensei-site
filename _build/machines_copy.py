# Copy for the machine pages (/machines/<slug>, /<lang>/machines/<slug>).
# Tone follows the site and app: es tú, de du, fr vous, uk ти.
# Names, steps and muscles come from the app (machines_data.json);
# what's here is the hand-written part of each page.

MACHINES = [
    dict(id="leg_press_45", slug="leg-press", similar=["hack-squat", "smith-machine"], intro=dict(
        en="The 45° leg press is a plate-loaded sled that you push up angled rails with your feet while lying back in a reclined seat. It lets you load your quads and glutes heavily without balancing a bar on your back.",
        de="Die 45°-Beinpresse ist ein Schlitten mit Hantelscheiben, den du halb liegend mit den Füßen schräg nach oben drückst. So belastest du Oberschenkel und Gesäß schwer, ohne eine Stange auf dem Rücken balancieren zu müssen.",
        es="La prensa de piernas a 45° es un carro con discos que empujas con los pies por unos raíles inclinados, recostado en un asiento reclinado. Te permite cargar mucho cuádriceps y glúteos sin equilibrar una barra sobre la espalda.",
        fr="La presse à cuisses 45° est un chariot chargé de disques que vous poussez avec les pieds le long de rails inclinés, adossé à un siège incliné. Elle permet de charger lourdement quadriceps et fessiers sans tenir une barre sur le dos.",
        uk="Жим ногами під кутом 45° — це платформа з дисками, яку ти штовхаєш ногами вгору похилими напрямними, напівлежачи на сидінні. Він дає змогу навантажити квадрицепси й сідниці без штанги на спині.")),
    dict(id="machine_lat_pulldown", slug="lat-pulldown", similar=["assisted-pull-up", "seated-row"], intro=dict(
        en="The lat pulldown is a tall cable machine with a seat, thigh pads and a long bar that you pull down to your upper chest. It builds the back muscles you use for pull-ups and is the easiest way to train them as a beginner.",
        de="Der Latzug ist ein hohes Kabelgerät mit Sitz, Beinpolstern und einer langen Stange, die du zur oberen Brust ziehst. Er stärkt die Rückenmuskeln für Klimmzüge und ist für Einsteiger der einfachste Weg, sie zu trainieren.",
        es="El jalón al pecho es una máquina alta de polea con asiento, almohadillas para los muslos y una barra larga que bajas hasta la parte alta del pecho. Fortalece los músculos de la espalda que usas en las dominadas y es la forma más fácil de entrenarlos si empiezas.",
        fr="Le tirage vertical est une grande machine à poulie avec un siège, des coussins pour les cuisses et une longue barre que vous tirez jusqu'au haut de la poitrine. Il renforce les muscles du dos utilisés pour les tractions et c'est le moyen le plus simple de les travailler quand on débute.",
        uk="Тяга верхнього блока — високий тренажер із сидінням, валиками для стегон і довгим грифом, який ти тягнеш до верхньої частини грудей. Він розвиває м'язи спини, потрібні для підтягувань, і найпростіше підходить новачкам.")),
    dict(id="machine_seated_row", slug="seated-row", similar=["t-bar-row", "lat-pulldown"], intro=dict(
        en="The seated row machine has a chest pad in front of you and handles that you pull back towards your body. The pad keeps your lower back out of it, so the work goes to your mid-back and lats.",
        de="Die Rudermaschine hat vor dir ein Brustpolster und Griffe, die du zum Körper ziehst. Das Polster entlastet den unteren Rücken, sodass die Arbeit in den mittleren Rücken und den Latissimus geht.",
        es="La máquina de remo sentado tiene una almohadilla para el pecho delante de ti y agarres que tiras hacia el cuerpo. La almohadilla libera la zona lumbar, así que el trabajo va a la espalda media y los dorsales.",
        fr="La machine de rowing assis a un coussin de poitrine devant vous et des poignées que vous tirez vers le corps. Le coussin soulage le bas du dos, si bien que le travail va au milieu du dos et aux grands dorsaux.",
        uk="Тренажер для тяги сидячи має упор для грудей перед тобою і ручки, які ти тягнеш до тіла. Упор знімає навантаження з поперека, тож працюють середина спини та найширші.")),
    dict(id="machine_chest_press", slug="chest-press", similar=["pec-deck", "shoulder-press"], intro=dict(
        en="The chest press machine is a seated press: you sit upright and push two handles at chest height straight forward. It trains the chest, front shoulders and triceps on a fixed path, so it's a safe place to learn pressing.",
        de="Die Brustpresse ist eine Drückübung im Sitzen: Du sitzt aufrecht und drückst zwei Griffe auf Brusthöhe gerade nach vorn. Sie trainiert Brust, vordere Schultern und Trizeps auf einer festen Bahn und eignet sich gut, um das Drücken zu lernen.",
        es="La máquina de press de pecho es un empuje sentado: te sientas erguido y empujas dos agarres a la altura del pecho hacia delante. Trabaja pecho, hombros delanteros y tríceps con un recorrido fijo, ideal para aprender a empujar con seguridad.",
        fr="La presse à pectoraux est un développé assis : vous êtes assis droit et poussez deux poignées à hauteur de poitrine droit devant vous. Elle travaille pectoraux, avant des épaules et triceps sur une trajectoire guidée, idéale pour apprendre à pousser.",
        uk="Тренажер для жиму від грудей — це жим сидячи: сидиш рівно й штовхаєш дві рукоятки на рівні грудей прямо вперед. Він тренує груди, передні дельти й трицепс по фіксованій траєкторії, тож це безпечне місце, щоб навчитися жимові.")),
    dict(id="machine_pec_fly", slug="pec-deck", similar=["rear-delt-fly", "chest-press", "cable-crossover"], intro=dict(
        en="The pec deck (butterfly machine) has two arms that swing together in front of your chest from a pivot above your head, with pads or handles at shoulder height. It isolates the chest without your triceps taking over.",
        de="Der Butterfly (Pec Deck) hat zwei Arme, die von einem Drehpunkt über deinem Kopf vor der Brust zusammenschwingen, mit Polstern oder Griffen auf Schulterhöhe. Er isoliert die Brust, ohne dass der Trizeps die Arbeit übernimmt.",
        es="El pec deck (máquina de mariposa) tiene dos brazos que se cierran delante del pecho desde un eje por encima de tu cabeza, con almohadillas o agarres a la altura de los hombros. Aísla el pecho sin que los tríceps se lleven el trabajo.",
        fr="Le pec deck (butterfly) a deux bras qui se referment devant la poitrine depuis un pivot au-dessus de la tête, avec des coussins ou des poignées à hauteur d'épaules. Il isole les pectoraux sans que les triceps prennent le relais.",
        uk="Пек-дек («метелик») має два важелі, які зводяться перед грудьми від осі над головою, з подушками чи ручками на рівні плечей. Він ізолює груди, не даючи трицепсу перехопити роботу.")),
    dict(id="machine_shoulder_press", slug="shoulder-press", similar=["chest-press", "rear-delt-fly"], intro=dict(
        en="The shoulder press machine is a seated press with handles at shoulder height that you push straight overhead. It builds the shoulders and triceps with a stable path and a back pad to lean on.",
        de="Die Schulterpresse ist eine Drückübung im Sitzen: Griffe auf Schulterhöhe drückst du gerade über den Kopf. Sie trainiert Schultern und Trizeps auf stabiler Bahn, mit einem Rückenpolster zum Anlehnen.",
        es="La máquina de press de hombros es un empuje sentado con agarres a la altura de los hombros que llevas por encima de la cabeza. Fortalece hombros y tríceps con un recorrido estable y un respaldo para apoyarte.",
        fr="La presse à épaules est un développé assis : des poignées à hauteur d'épaules que vous poussez au-dessus de la tête. Elle renforce épaules et triceps sur une trajectoire stable, avec un dossier pour s'appuyer.",
        uk="Тренажер для жиму від плечей — жим сидячи: рукоятки на рівні плечей ти вичавлюєш прямо над головою. Він розвиває плечі й трицепс по стабільній траєкторії зі спинкою для опори.")),
    dict(id="machine_leg_extension", slug="leg-extension", similar=["seated-leg-curl", "leg-press"], intro=dict(
        en="On the leg extension you sit with a padded roller in front of your shins and straighten your legs upward. It's the most direct way to train the front of your thighs (quadriceps).",
        de="Beim Beinstrecker sitzt du mit einem Polster vor den Schienbeinen und streckst die Beine nach oben. Das ist der direkteste Weg, die Oberschenkelvorderseite (Quadrizeps) zu trainieren.",
        es="En la extensión de piernas te sientas con un rodillo delante de las espinillas y estiras las piernas hacia arriba. Es la forma más directa de trabajar la parte delantera del muslo (cuádriceps).",
        fr="Sur le leg extension, vous êtes assis avec un rouleau devant les tibias et vous tendez les jambes vers le haut. C'est la façon la plus directe de travailler l'avant des cuisses (quadriceps).",
        uk="На тренажері для розгинання ніг ти сидиш із валиком перед гомілками й випрямляєш ноги вгору. Це найпряміший спосіб тренувати передню поверхню стегна (квадрицепс).")),
    dict(id="machine_seated_leg_curl", slug="seated-leg-curl", similar=["lying-leg-curl", "leg-extension"], intro=dict(
        en="The seated leg curl has a pad on top of your thighs and a roller under your calves that you curl down and back. It trains the hamstrings on the back of your thighs while the seat keeps your hips still.",
        de="Der sitzende Beinbeuger hat ein Polster auf den Oberschenkeln und eine Rolle unter den Waden, die du nach unten und hinten beugst. Er trainiert die Oberschenkelrückseite, während der Sitz deine Hüfte stabil hält.",
        es="El curl femoral sentado tiene una almohadilla sobre los muslos y un rodillo bajo los gemelos que flexionas hacia abajo y atrás. Trabaja los isquiotibiales mientras el asiento mantiene la cadera quieta.",
        fr="Le leg curl assis a un coussin sur les cuisses et un rouleau sous les mollets que vous fléchissez vers le bas et l'arrière. Il travaille les ischio-jambiers pendant que le siège stabilise les hanches.",
        uk="У тренажері для згинання ніг сидячи є подушка на стегнах і валик під литками, який ти згинаєш вниз і назад. Він тренує біцепс стегна, а сидіння тримає таз нерухомо.")),
    dict(id="machine_lying_leg_curl", slug="lying-leg-curl", similar=["seated-leg-curl", "hip-adduction"], intro=dict(
        en="On the lying leg curl you lie face down with a roller just above your heels and curl it towards your glutes. It works the hamstrings, especially close to the knee.",
        de="Beim liegenden Beinbeuger liegst du auf dem Bauch, eine Rolle knapp über den Fersen, und beugst sie Richtung Gesäß. Er trainiert die Oberschenkelrückseite, vor allem nahe am Knie.",
        es="En el curl femoral tumbado te tumbas boca abajo con un rodillo justo encima de los talones y lo llevas hacia los glúteos. Trabaja los isquiotibiales, sobre todo cerca de la rodilla.",
        fr="Sur le leg curl allongé, vous êtes à plat ventre avec un rouleau juste au-dessus des talons et vous le ramenez vers les fessiers. Il travaille les ischio-jambiers, surtout près du genou.",
        uk="На тренажері для згинання ніг лежачи ти лежиш на животі з валиком трохи вище п'ят і підтягуєш його до сідниць. Він працює на біцепс стегна, особливо біля коліна.")),
    dict(id="smith_machine", slug="smith-machine", similar=["leg-press", "hack-squat"], intro=dict(
        en="The Smith machine is a barbell fixed on vertical rails, with hooks you can rack it on at any height. It only moves straight up and down, which makes squats and presses easier to control and to stop safely.",
        de="Die Multipresse ist eine Langhantel auf senkrechten Schienen, die du in jeder Höhe einhaken kannst. Sie bewegt sich nur gerade auf und ab, was Kniebeugen und Drücken leichter kontrollierbar und sicher abbrechbar macht.",
        es="La máquina Smith es una barra fijada en raíles verticales con ganchos para dejarla a cualquier altura. Solo se mueve arriba y abajo, así que sentadillas y presses son más fáciles de controlar y de parar con seguridad.",
        fr="La Smith machine est une barre fixée sur des rails verticaux, avec des crochets pour la reposer à n'importe quelle hauteur. Elle ne bouge que de haut en bas, ce qui rend squats et développés plus faciles à contrôler et à arrêter en sécurité.",
        uk="Машина Сміта — це гриф на вертикальних напрямних із гачками, на які його можна повісити на будь-якій висоті. Він рухається лише вгору-вниз, тож присідання й жими легше контролювати й безпечно зупинити.")),
    dict(id="cable_crossover", slug="cable-crossover", similar=["pec-deck", "chest-press"], intro=dict(
        en="A cable crossover (functional trainer) has two towers with adjustable pulleys, so you can pull from high, low or chest height. Flyes, presses, rows and arm work all happen on the same machine.",
        de="Ein Kabelzug (Cable Crossover) hat zwei Türme mit verstellbaren Rollen, sodass du von oben, unten oder auf Brusthöhe ziehen kannst. Flys, Drücken, Rudern und Armübungen gehen alle am selben Gerät.",
        es="El cruce de poleas (functional trainer) tiene dos torres con poleas regulables, para tirar desde arriba, abajo o a la altura del pecho. Aperturas, presses, remos y ejercicios de brazos se hacen en la misma máquina.",
        fr="Le vis-à-vis à poulies (functional trainer) a deux tours avec des poulies réglables, pour tirer de haut, de bas ou à hauteur de poitrine. Écartés, développés, rowings et bras se font tous sur la même machine.",
        uk="Кросовер (функціональна рама) має дві стійки з регульованими блоками, тож тягнути можна зверху, знизу чи на рівні грудей. Розведення, жими, тяги й вправи на руки — усе на одному тренажері.")),
    dict(id="hack_squat", slug="hack-squat", similar=["leg-press", "smith-machine"], intro=dict(
        en="On the hack squat you stand on an angled platform with your back against a pad and your shoulders under pads, and squat as the sled slides along rails. It trains the quads hard with your back supported.",
        de="Bei der Hackenschmidt-Maschine stehst du auf einer schrägen Plattform, Rücken am Polster und Schultern unter den Polstern, und beugst die Knie, während der Schlitten auf Schienen gleitet. Sie trainiert den Quadrizeps hart, mit gestütztem Rücken.",
        es="En la sentadilla hack te colocas sobre una plataforma inclinada con la espalda en el respaldo y los hombros bajo las almohadillas, y bajas mientras el carro se desliza por raíles. Trabaja fuerte los cuádriceps con la espalda apoyada.",
        fr="Sur le hack squat, vous êtes debout sur une plateforme inclinée, dos contre le dossier et épaules sous les coussins, et vous descendez pendant que le chariot glisse sur des rails. Il sollicite fortement les quadriceps, dos soutenu.",
        uk="У гакк-машині ти стоїш на похилій платформі, спиною до спинки й плечима під упорами, і присідаєш, поки каретка ковзає напрямними. Вона сильно навантажує квадрицепси, а спина має опору.")),
    dict(id="machine_hip_abduction", slug="hip-abduction", similar=["hip-adduction", "leg-extension"], intro=dict(
        en="The hip abduction machine has pads on the outside of your knees that you push apart while seated. It trains the side glutes (gluteus medius) that keep your hips and knees stable.",
        de="An der Abduktorenmaschine drückst du im Sitzen Polster an der Außenseite der Knie auseinander. Sie trainiert den seitlichen Gesäßmuskel, der Hüfte und Knie stabil hält.",
        es="La máquina de abducción tiene almohadillas en la parte exterior de las rodillas que separas sentado. Trabaja el glúteo medio, que estabiliza caderas y rodillas.",
        fr="La machine à abducteurs a des coussins à l'extérieur des genoux que vous écartez en position assise. Elle travaille le moyen fessier, qui stabilise hanches et genoux.",
        uk="Тренажер для відведення стегон має подушки ззовні колін, які ти розводиш сидячи. Він тренує середній сідничний м'яз, що стабілізує таз і коліна.")),
    dict(id="machine_hip_adduction", slug="hip-adduction", similar=["hip-abduction", "seated-leg-curl"], intro=dict(
        en="The hip adduction machine has pads on the inside of your knees that you squeeze together while seated. It trains the inner thighs (adductors), which help in squats and side-to-side movement.",
        de="An der Adduktorenmaschine drückst du im Sitzen Polster an der Innenseite der Knie zusammen. Sie trainiert die Oberschenkelinnenseite (Adduktoren), die bei Kniebeugen und seitlichen Bewegungen hilft.",
        es="La máquina de aducción tiene almohadillas en la parte interior de las rodillas que juntas sentado. Trabaja la cara interna del muslo (aductores), que ayuda en sentadillas y movimientos laterales.",
        fr="La machine à adducteurs a des coussins à l'intérieur des genoux que vous serrez en position assise. Elle travaille l'intérieur des cuisses (adducteurs), utiles pour les squats et les déplacements latéraux.",
        uk="Тренажер для зведення стегон має подушки зсередини колін, які ти зводиш сидячи. Він тренує внутрішню поверхню стегна (привідні м'язи), що допомагає в присіданнях і бічних рухах.")),
    dict(id="machine_seated_calf", slug="seated-calf-raise", similar=["leg-press", "leg-extension"], intro=dict(
        en="On the seated calf raise a pad rests on top of your knees while the balls of your feet push up from a block. With your knees bent it targets the deeper calf muscle (soleus).",
        de="Beim sitzenden Wadenheben liegt ein Polster auf deinen Knien, während du dich mit den Fußballen von einem Block hochdrückst. Mit gebeugten Knien trifft es den tieferen Wadenmuskel (Soleus).",
        es="En la elevación de gemelos sentado una almohadilla descansa sobre las rodillas mientras empujas con la parte delantera del pie desde un bloque. Con las rodillas flexionadas trabaja el músculo profundo de la pantorrilla (sóleo).",
        fr="Sur les mollets assis, un coussin repose sur vos genoux pendant que vous poussez avec l'avant du pied depuis une cale. Genoux pliés, l'exercice cible le muscle profond du mollet (soléaire).",
        uk="У тренажері для підйомів на носки сидячи подушка лежить на колінах, а ти відштовхуєшся передньою частиною стопи від підставки. Із зігнутими колінами працює глибокий м'яз литки (камбалоподібний).")),
    dict(id="machine_assisted_pullup_dip", slug="assisted-pull-up", similar=["lat-pulldown", "seated-row"], intro=dict(
        en="The assisted pull-up machine (gravitron) has a knee pad or step that pushes you up with a counterweight, so you can do pull-ups and dips before you can lift your full body weight. More weight on the stack means more help.",
        de="Die Klimmzug-Dip-Maschine (Gravitron) hat ein Knie-Polster oder eine Stufe, die dich mit Gegengewicht nach oben schiebt, damit du Klimmzüge und Dips schaffst, bevor du dein ganzes Körpergewicht hebst. Mehr Gewicht heißt mehr Unterstützung.",
        es="La máquina de dominadas asistidas (gravitron) tiene una almohadilla para las rodillas o un escalón que te empuja con un contrapeso, para hacer dominadas y fondos antes de poder con todo tu peso. Más peso significa más ayuda.",
        fr="La machine de tractions assistées (gravitron) a un coussin pour les genoux ou une marche qui vous pousse avec un contrepoids, pour faire tractions et dips avant de soulever tout votre poids. Plus de charge, plus d'aide.",
        uk="Гравітрон має подушку для колін або сходинку, що підштовхує тебе противагою, тож підтягування й віджимання на брусах вдаються ще до того, як ти піднімеш усю свою вагу. Більша вага на стеку — більша допомога.")),
    dict(id="machine_preacher_curl", slug="preacher-curl", similar=["seated-row", "cable-crossover"], intro=dict(
        en="The preacher curl machine has a seat and an angled arm pad; you rest your upper arms on the pad and curl the handles up. The pad stops you swinging, so the biceps do all the work.",
        de="Die Scott-Curl-Maschine hat einen Sitz und ein schräges Armpolster: Du legst die Oberarme auf und beugst die Griffe nach oben. Das Polster verhindert Schwung, sodass der Bizeps die ganze Arbeit macht.",
        es="La máquina de curl predicador tiene un asiento y un apoyo inclinado para los brazos: apoyas la parte superior de los brazos y subes los agarres. El apoyo evita el balanceo, así que el bíceps hace todo el trabajo.",
        fr="La machine curl pupitre a un siège et un coussin incliné : vous posez le haut des bras dessus et montez les poignées. Le pupitre empêche l'élan, si bien que le biceps fait tout le travail.",
        uk="Тренажер «парта Скотта» має сидіння й похилу подушку для рук: кладеш на неї плечі й згинаєш рукоятки вгору. Подушка не дає розгойдуватися, тож працює лише біцепс.")),
    dict(id="machine_ab_crunch", slug="ab-crunch", similar=["cable-crossover", "seated-row"], intro=dict(
        en="The ab crunch machine lets you curl your torso forward against a weight stack, with chest pads or handles over your shoulders. It adds resistance to the crunch, so you can train your abs with fewer, harder reps.",
        de="An der Bauchmaschine rollst du den Oberkörper gegen einen Gewichtsblock nach vorn, mit Brustpolstern oder Griffen über den Schultern. So bekommt der Crunch Widerstand, und du trainierst den Bauch mit weniger, aber härteren Wiederholungen.",
        es="La máquina de abdominales te permite flexionar el tronco hacia delante contra una pila de pesas, con almohadillas en el pecho o agarres sobre los hombros. Añade resistencia al crunch para entrenar el abdomen con menos repeticiones pero más intensas.",
        fr="La machine à abdominaux permet d'enrouler le buste vers l'avant contre une pile de poids, avec des coussins sur la poitrine ou des poignées au-dessus des épaules. Elle ajoute une résistance au crunch pour travailler les abdos avec moins de répétitions, plus difficiles.",
        uk="Тренажер для преса дає змогу скручувати корпус вперед проти стеку ваги, з подушками на грудях чи ручками над плечима. Він додає опору скручуванням, тож прес можна тренувати меншою кількістю важчих повторень.")),
    dict(id="machine_rear_delt_fly", slug="rear-delt-fly", similar=["pec-deck", "shoulder-press"], intro=dict(
        en="The rear delt fly is usually the pec deck used the other way round: you face the pad and swing the handles backwards at shoulder height. It trains the back of the shoulders and upper back, which balances all the pressing.",
        de="Der Reverse Butterfly ist meist das Pec Deck andersherum benutzt: Du sitzt mit der Brust zum Polster und führst die Griffe auf Schulterhöhe nach hinten. Er trainiert die hinteren Schultern und den oberen Rücken als Ausgleich zu allem Drücken.",
        es="El pec deck inverso suele ser la misma máquina de mariposa usada al revés: miras hacia el respaldo y llevas los agarres hacia atrás a la altura de los hombros. Trabaja la parte posterior del hombro y la espalda alta, que equilibran todos los empujes.",
        fr="L'oiseau à la machine est en général le pec deck utilisé à l'envers : face au coussin, vous ramenez les poignées vers l'arrière à hauteur d'épaules. Il travaille l'arrière des épaules et le haut du dos, pour équilibrer tous les développés.",
        uk="Зворотний пек-дек — зазвичай той самий «метелик», але навпаки: сидиш обличчям до спинки й розводиш ручки назад на рівні плечей. Він тренує задні дельти й верх спини, що врівноважує всі жими.")),
    dict(id="t_bar_row", slug="t-bar-row", similar=["seated-row", "lat-pulldown"], intro=dict(
        en="The T-bar row machine has a chest pad and handles near a loaded lever that you row up towards your chest. It lets you row heavy for a thick upper back while the pad protects your lower back.",
        de="Die T-Bar-Ruderstation hat ein Brustpolster und Griffe an einem beladenen Hebel, den du zur Brust ziehst. Damit ruderst du schwer für einen kräftigen oberen Rücken, während das Polster den unteren Rücken schützt.",
        es="La máquina de remo en T tiene una almohadilla para el pecho y agarres junto a una palanca con discos que llevas hacia el pecho. Permite remar pesado para una espalda alta fuerte mientras la almohadilla protege la zona lumbar.",
        fr="La machine T-bar row a un coussin de poitrine et des poignées sur un levier chargé que vous tirez vers la poitrine. Elle permet de ramer lourd pour un haut du dos épais, le coussin protégeant le bas du dos.",
        uk="Тренажер для тяги Т-грифа має упор для грудей і ручки біля навантаженого важеля, який ти тягнеш до грудей. Він дає змогу тягнути важко для потужного верху спини, а упор береже поперек.")),
]

MUSCLES = {
    "Back": dict(en="Back", de="Rücken", es="Espalda", fr="Dos", uk="Спина"),
    "Biceps": dict(en="Biceps", de="Bizeps", es="Bíceps", fr="Biceps", uk="Біцепс"),
    "Calves": dict(en="Calves", de="Waden", es="Gemelos", fr="Mollets", uk="Литки"),
    "Chest": dict(en="Chest", de="Brust", es="Pecho", fr="Pectoraux", uk="Груди"),
    "Core": dict(en="Core", de="Rumpf", es="Core", fr="Abdominaux", uk="Кор"),
    "Forearms": dict(en="Forearms", de="Unterarme", es="Antebrazos", fr="Avant-bras", uk="Передпліччя"),
    "Glutes": dict(en="Glutes", de="Gesäß", es="Glúteos", fr="Fessiers", uk="Сідниці"),
    "Hamstrings": dict(en="Hamstrings", de="Beinbeuger", es="Isquiotibiales", fr="Ischio-jambiers", uk="Біцепс стегна"),
    "Quadriceps": dict(en="Quadriceps", de="Quadrizeps", es="Cuádriceps", fr="Quadriceps", uk="Квадрицепс"),
    "Shoulders": dict(en="Shoulders", de="Schultern", es="Hombros", fr="Épaules", uk="Плечі"),
    "Trapezius": dict(en="Trapezius", de="Trapezmuskel", es="Trapecio", fr="Trapèzes", uk="Трапеції"),
    "Triceps": dict(en="Triceps", de="Trizeps", es="Tríceps", fr="Triceps", uk="Трицепс"),
    "Adductors": dict(en="Adductors", de="Adduktoren", es="Aductores", fr="Adducteurs", uk="Привідні м'язи"),
}

# {name} = machine name, {n} = number of exercises.
UI = {
"en": dict(
    nav="Machines", crumb_home="Home",
    title='How to Use the {name}: Setup, Form & Muscles',
    description='How to use the {name}: setup, step-by-step technique, muscles worked and an exercise animation. Scan any gym machine with GymSensei.',
    eyebrow="How to use", primary="Main muscles", secondary="Also works",
    steps_h="How to do it: {exercise}", video_label="Animation: {exercise}",
    more_h="More exercises on this machine", similar_h="Similar machines",
    cta_h="Not sure which machine this is?",
    cta_p="Point your iPhone at it. GymSensei recognises the machine and shows you how to use it, with exercises and a workout plan built around your gym.",
    cta_btn="Get GymSensei free",
    index_title="Gym Machines: How to Use Them — Setup & Exercises | GymSensei",
    index_description="How to use the most common gym machines: leg press, lat pulldown, chest press, pec deck and more. Setup, technique, muscles worked and exercise animations.",
    index_h1a="How to use", index_h1b="every gym machine.",
    index_lead="Setup, step-by-step technique and the muscles each machine works, with an animation of the exercise. Standing in front of one you don't know? Scan it with GymSensei.",
    disclaimer="General exercise information, not medical advice. Train within your limits.",
),
"de": dict(
    nav="Geräte", crumb_home="Startseite",
    title='{name} richtig benutzen: Einstellung & Technik',
    description='{name} richtig benutzen: Einstellung, Technik Schritt für Schritt, trainierte Muskeln und eine Übungsanimation. Jedes Gerät scannen mit GymSensei.',
    eyebrow="Richtig benutzen", primary="Hauptmuskeln", secondary="Trainiert auch",
    steps_h="So geht's: {exercise}", video_label="Animation: {exercise}",
    more_h="Weitere Übungen an diesem Gerät", similar_h="Ähnliche Geräte",
    cta_h="Du weißt nicht, welches Gerät das ist?",
    cta_p="Richte dein iPhone darauf. GymSensei erkennt das Gerät und zeigt dir, wie es geht – mit Übungen und einem Trainingsplan für dein Gym.",
    cta_btn="GymSensei gratis laden",
    index_title="Fitnessgeräte richtig benutzen – Einstellung & Übungen | GymSensei",
    index_description="So benutzt du die häufigsten Fitnessgeräte: Beinpresse, Latzug, Brustpresse, Butterfly und mehr. Einstellung, Technik, trainierte Muskeln und Übungsanimationen.",
    index_h1a="Jedes Fitnessgerät", index_h1b="richtig benutzen.",
    index_lead="Einstellung, Technik Schritt für Schritt und die Muskeln, die jedes Gerät trainiert, mit einer Animation der Übung. Stehst du vor einem unbekannten Gerät? Scanne es mit GymSensei.",
    disclaimer="Allgemeine Trainingsinformationen, keine medizinische Beratung. Trainiere im Rahmen deiner Möglichkeiten.",
),
"es": dict(
    nav="Máquinas", crumb_home="Inicio",
    title='{name}: cómo se usa, técnica y músculos',
    description='{name}: cómo se usa, ajuste, técnica paso a paso, músculos que trabaja y animación del ejercicio. Escanea cualquier máquina con GymSensei.',
    eyebrow="Cómo se usa", primary="Músculos principales", secondary="También trabaja",
    steps_h="Cómo se hace: {exercise}", video_label="Animación: {exercise}",
    more_h="Más ejercicios en esta máquina", similar_h="Máquinas parecidas",
    cta_h="¿No sabes qué máquina es?",
    cta_p="Apunta tu iPhone hacia ella. GymSensei reconoce la máquina y te enseña a usarla, con ejercicios y un plan de entreno hecho para tu gimnasio.",
    cta_btn="Descarga GymSensei gratis",
    index_title="Máquinas de gimnasio: cómo se usan – ajuste y ejercicios | GymSensei",
    index_description="Cómo usar las máquinas de gimnasio más comunes: prensa de piernas, jalón al pecho, press de pecho, pec deck y más. Ajuste, técnica, músculos y animaciones.",
    index_h1a="Cómo usar cada", index_h1b="máquina del gimnasio.",
    index_lead="Ajuste, técnica paso a paso y los músculos que trabaja cada máquina, con una animación del ejercicio. ¿Delante de una que no conoces? Escanéala con GymSensei.",
    disclaimer="Información general sobre ejercicio, no consejo médico. Entrena dentro de tus límites.",
),
"fr": dict(
    nav="Machines", crumb_home="Accueil",
    title="{name} : utilisation, technique et muscles",
    description="{name} : réglages, technique étape par étape, muscles travaillés et animation de l'exercice. Scannez n'importe quelle machine avec GymSensei.",
    eyebrow="Comment l'utiliser", primary="Muscles principaux", secondary="Sollicite aussi",
    steps_h="Exécution : {exercise}", video_label="Animation : {exercise}",
    more_h="Autres exercices sur cette machine", similar_h="Machines similaires",
    cta_h="Vous ne savez pas quelle machine c'est ?",
    cta_p="Pointez votre iPhone dessus. GymSensei reconnaît la machine et vous montre comment l'utiliser, avec des exercices et un programme adapté à votre salle.",
    cta_btn="Télécharger GymSensei gratuitement",
    index_title="Machines de musculation : comment les utiliser | GymSensei",
    index_description="Comment utiliser les machines de musculation les plus courantes : presse à cuisses, tirage vertical, presse à pectoraux, pec deck et plus. Réglages, technique, muscles et animations.",
    index_h1a="Comment utiliser chaque", index_h1b="machine de la salle.",
    index_lead="Réglages, technique étape par étape et muscles travaillés par chaque machine, avec une animation de l'exercice. Devant une machine inconnue ? Scannez-la avec GymSensei.",
    disclaimer="Informations générales sur l'exercice, pas des conseils médicaux. Entraînez-vous selon vos capacités.",
),
"uk": dict(
    nav="Тренажери", crumb_home="Головна",
    title="{name}: як користуватися і техніка",
    description="{name}: налаштування, техніка крок за кроком, м'язи, які працюють, і анімація вправи. Скануй будь-який тренажер у GymSensei.",
    eyebrow="Як користуватися", primary="Основні м'язи", secondary="Також працюють",
    steps_h="Як виконувати: {exercise}", video_label="Анімація: {exercise}",
    more_h="Інші вправи на цьому тренажері", similar_h="Схожі тренажери",
    cta_h="Не знаєш, що це за тренажер?",
    cta_p="Наведи на нього iPhone. GymSensei впізнає тренажер і покаже, як ним користуватися, з вправами та планом тренувань під твій зал.",
    cta_btn="Завантажити GymSensei безкоштовно",
    index_title="Тренажери в залі: як ними користуватися | GymSensei",
    index_description="Як користуватися найпопулярнішими тренажерами: жим ногами, тяга верхнього блока, жим від грудей, пек-дек та інші. Налаштування, техніка, м'язи й анімації вправ.",
    index_h1a="Як користуватися", index_h1b="кожним тренажером.",
    index_lead="Налаштування, техніка крок за кроком і м'язи, які тренує кожен тренажер, з анімацією вправи. Стоїш перед незнайомим? Відскануй його з GymSensei.",
    disclaimer="Загальна інформація про тренування, а не медична порада. Тренуйся в межах своїх можливостей.",
),
}

# Short names people search for, used in titles, headings and links.
NAMES = {
    "leg-press": dict(en="Leg Press", de="Beinpresse", es="Prensa de piernas", fr="Presse à cuisses", uk="Жим ногами"),
    "lat-pulldown": dict(en="Lat Pulldown", de="Latzug", es="Jalón al pecho", fr="Tirage vertical", uk="Тяга верхнього блока"),
    "seated-row": dict(en="Seated Row Machine", de="Rudermaschine", es="Remo sentado en máquina", fr="Rowing assis à la machine", uk="Тяга сидячи в тренажері"),
    "chest-press": dict(en="Chest Press Machine", de="Brustpresse", es="Press de pecho en máquina", fr="Presse à pectoraux", uk="Жим від грудей у тренажері"),
    "pec-deck": dict(en="Pec Deck (Butterfly)", de="Butterfly-Maschine", es="Pec deck (contractora)", fr="Pec deck (butterfly)", uk="Пек-дек («метелик»)"),
    "shoulder-press": dict(en="Shoulder Press Machine", de="Schulterpresse", es="Press de hombros en máquina", fr="Presse à épaules", uk="Жим від плечей у тренажері"),
    "leg-extension": dict(en="Leg Extension", de="Beinstrecker", es="Extensión de piernas", fr="Leg extension", uk="Розгинання ніг у тренажері"),
    "seated-leg-curl": dict(en="Seated Leg Curl", de="Beinbeuger sitzend", es="Curl femoral sentado", fr="Leg curl assis", uk="Згинання ніг сидячи"),
    "lying-leg-curl": dict(en="Lying Leg Curl", de="Beinbeuger liegend", es="Curl femoral tumbado", fr="Leg curl allongé", uk="Згинання ніг лежачи"),
    "smith-machine": dict(en="Smith Machine", de="Multipresse (Smith Machine)", es="Máquina Smith", fr="Smith machine", uk="Машина Сміта"),
    "cable-crossover": dict(en="Cable Crossover", de="Kabelzug (Cable Crossover)", es="Cruce de poleas", fr="Vis-à-vis à poulies", uk="Кросовер"),
    "hack-squat": dict(en="Hack Squat Machine", de="Hackenschmidt-Maschine", es="Sentadilla hack", fr="Hack squat", uk="Гакк-машина"),
    "hip-abduction": dict(en="Hip Abduction Machine", de="Abduktorenmaschine", es="Máquina de abducción", fr="Machine à abducteurs", uk="Тренажер для відведення стегон"),
    "hip-adduction": dict(en="Hip Adduction Machine", de="Adduktorenmaschine", es="Máquina de aducción", fr="Machine à adducteurs", uk="Тренажер для зведення стегон"),
    "seated-calf-raise": dict(en="Seated Calf Raise", de="Wadenmaschine sitzend", es="Gemelos sentado en máquina", fr="Mollets assis à la machine", uk="Підйоми на носки сидячи"),
    "assisted-pull-up": dict(en="Assisted Pull-Up Machine", de="Klimmzugmaschine (Gravitron)", es="Dominadas asistidas en máquina", fr="Tractions assistées à la machine", uk="Гравітрон"),
    "preacher-curl": dict(en="Preacher Curl Machine", de="Scott-Curl-Maschine", es="Curl predicador en máquina", fr="Curl pupitre à la machine", uk="Парта Скотта"),
    "ab-crunch": dict(en="Ab Crunch Machine", de="Bauchmaschine", es="Máquina de abdominales", fr="Machine à abdominaux", uk="Тренажер для преса"),
    "rear-delt-fly": dict(en="Rear Delt Fly Machine", de="Reverse Butterfly", es="Pec deck inverso", fr="Oiseau à la machine", uk="Зворотний пек-дек"),
    "t-bar-row": dict(en="T-Bar Row Machine", de="T-Bar-Rudern", es="Remo en T", fr="T-bar row", uk="Тяга Т-грифа"),
}

# ---------------------------------------------------------------------------
# The rest of the catalogue: pages built from the app's data with a short
# template intro (name, kind of equipment, main muscles). Hand-written ones
# above take precedence. Order = order on the index within each category.
AUTO_IDS = [
    # machines (weight stack)
    "machine_incline_chest_press", "machine_lateral_raise", "machine_triceps_extension",
    "machine_dip", "machine_torso_rotation", "machine_back_extension_45",
    "machine_back_extension_seated", "machine_standing_leg_curl", "machine_leg_press_seated",
    "machine_glute_kickback", "machine_standing_calf", "machine_multi_hip",
    # plate-loaded
    "pendulum_squat", "belt_squat", "plate_loaded_row", "plate_loaded_chest_press",
    "plate_loaded_shoulder_press", "plate_loaded_pulldown", "glute_drive", "viking_press", "landmine",
    # cables
    "cable_column", "cable_lat_pulldown_station", "cable_seated_row_station",
    "cable_pushdown_station", "cable_face_pull", "cable_curl", "cable_bench_work",
    # free weights
    "dumbbells", "barbell", "ez_bar", "trap_bar", "fixed_barbells", "kettlebells", "plates",
    # benches and racks
    "flat_bench", "adjustable_bench", "decline_bench", "olympic_bench_station",
    "power_rack", "half_rack", "preacher_bench",
    # bodyweight
    "pullup_bar", "dip_station", "power_tower", "ghd", "ab_bench", "plyo_box", "trx", "rings",
    # cardio
    "treadmill", "elliptical", "upright_bike", "recumbent_bike", "spin_bike", "rower",
    "stair_climber", "ski_erg", "air_bike", "curved_treadmill", "ube",
    # functional
    "bands", "battle_ropes", "sled", "medicine_ball", "slam_ball", "wall_ball",
    "stability_ball", "bosu", "ab_wheel", "foam_roller", "jump_rope", "sandbag",
]

MUSCLES.update({
    "Lower Back": dict(en="Lower back", de="Unterer Rücken", es="Zona lumbar", fr="Bas du dos", uk="Поперек"),
    "Neck": dict(en="Neck", de="Nacken", es="Cuello", fr="Cou", uk="Шия"),
    "Obliques": dict(en="Obliques", de="Seitliche Bauchmuskeln", es="Oblicuos", fr="Obliques", uk="Косі мʼязи живота"),
    "Tibialis": dict(en="Shins", de="Schienbeinmuskel", es="Tibial", fr="Tibial", uk="Гомілковий мʼяз"),
})

CATEGORY_LABEL = {
    "machine_pin": dict(en="Machines", de="Geräte", es="Máquinas", fr="Machines", uk="Тренажери"),
    "machine_plate": dict(en="Plate-loaded", de="Plate-Loaded", es="Carga de discos", fr="À charge de disques", uk="Тренажери з дисками"),
    "cable": dict(en="Cables", de="Kabelzüge", es="Poleas", fr="Poulies", uk="Блочні тренажери"),
    "free_weights": dict(en="Free weights", de="Freie Gewichte", es="Peso libre", fr="Poids libres", uk="Вільна вага"),
    "benches_racks": dict(en="Benches & racks", de="Bänke & Racks", es="Bancos y racks", fr="Bancs et racks", uk="Лавки та стійки"),
    "bodyweight": dict(en="Bodyweight", de="Körpergewicht", es="Peso corporal", fr="Poids du corps", uk="Вправи з власною вагою"),
    "bodyweight_station": dict(en="Bodyweight stations", de="Körpergewicht-Stationen", es="Estaciones de peso corporal", fr="Stations au poids du corps", uk="Станції для вправ із власною вагою"),
    "cardio": dict(en="Cardio", de="Cardio", es="Cardio", fr="Cardio", uk="Кардіо"),
    "functional": dict(en="Functional", de="Funktionell", es="Funcional", fr="Fonctionnel", uk="Функціональний тренінг"),
}

# "{name}: {phrase} that mainly trains {muscles}." Colon form, so no article
# or gender agreement with the name is needed in any language.
CATEGORY_PHRASE = {
    "machine_pin": dict(en="a weight-stack machine", de="ein Gerät mit Gewichtsblock", es="una máquina con pila de pesas", fr="une machine à charge guidée", uk="тренажер зі стеком ваги"),
    "machine_plate": dict(en="a plate-loaded machine", de="ein Gerät für Hantelscheiben", es="una máquina de carga con discos", fr="une machine à disques", uk="тренажер із дисками"),
    "cable": dict(en="a cable station", de="ein Kabelzuggerät", es="una estación de poleas", fr="une station à poulie", uk="блочний тренажер"),
    "free_weights": dict(en="free-weight equipment", de="ein freies Gewicht", es="un peso libre", fr="un poids libre", uk="вільна вага"),
    "benches_racks": dict(en="a bench or rack for free-weight training", de="ein Trainingsgerät für freie Gewichte", es="un banco o rack para peso libre", fr="un banc ou rack pour les poids libres", uk="лавка чи стійка для вільної ваги"),
    "bodyweight_station": dict(en="a bodyweight station", de="ein Gerät für Übungen mit dem eigenen Körpergewicht", es="una estación de peso corporal", fr="une station au poids du corps", uk="станція для вправ із власною вагою"),
    "cardio": dict(en="a cardio machine", de="ein Cardiogerät", es="una máquina de cardio", fr="une machine de cardio", uk="кардіотренажер"),
    "functional": dict(en="a functional training tool", de="ein Gerät fürs funktionelle Training", es="un accesorio de entrenamiento funcional", fr="un accessoire d'entraînement fonctionnel", uk="інвентар для функціонального тренування"),
}

AUTO_INTRO = dict(
    en="{name}: {phrase}. Main muscles: {muscles}. Below: how to set it up, the technique step by step and more exercises to try.",
    de="{name}: {phrase}. Hauptmuskeln: {muscles}. Unten findest du die Einstellung, die Technik Schritt für Schritt und weitere Übungen.",
    es="{name}: {phrase}. Músculos principales: {muscles}. Abajo tienes el ajuste, la técnica paso a paso y más ejercicios para probar.",
    fr="{name} : {phrase}. Muscles principaux : {muscles}. Ci-dessous : les réglages, la technique étape par étape et d'autres exercices à essayer.",
    uk="{name} — {phrase}. Основні мʼязи: {muscles}. Нижче — налаштування, техніка крок за кроком і ще вправи.",
)
AND = dict(en="and", de="und", es="y", fr="et", uk="і")
# After the first, muscle names are lowercase in running text (not in German).
LOWER_IN_TEXT = {"en", "es", "fr", "uk"}

# Search and filters on the machines index.
FILTER_UI = {
    "en": dict(search="Search machines", placeholder="Search: leg press, cable, chest…", all="All",
               type="Type", muscle="Muscle", empty="No machines match. Try another word or clear the filters.",
               clear="Clear filters", count="{n} results"),
    "de": dict(search="Geräte suchen", placeholder="Suche: Beinpresse, Kabelzug, Brust…", all="Alle",
               type="Art", muscle="Muskel", empty="Keine Geräte gefunden. Versuche ein anderes Wort oder setze die Filter zurück.",
               clear="Filter zurücksetzen", count="{n} Treffer"),
    "es": dict(search="Buscar máquinas", placeholder="Busca: prensa, polea, pecho…", all="Todas",
               type="Tipo", muscle="Músculo", empty="No hay máquinas que coincidan. Prueba otra palabra o borra los filtros.",
               clear="Borrar filtros", count="{n} resultados"),
    "fr": dict(search="Rechercher une machine", placeholder="Recherche : presse, poulie, pectoraux…", all="Toutes",
               type="Type", muscle="Muscle", empty="Aucune machine trouvée. Essayez un autre mot ou effacez les filtres.",
               clear="Effacer les filtres", count="{n} résultats"),
    "uk": dict(search="Пошук тренажерів", placeholder="Пошук: жим ногами, блок, груди…", all="Усі",
               type="Тип", muscle="Мʼяз", empty="Нічого не знайдено. Спробуй інше слово або скинь фільтри.",
               clear="Скинути фільтри", count="Знайдено: {n}"),
}
# Muscle chips, in body order.
FILTER_MUSCLES = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Core",
                  "Glutes", "Quadriceps", "Hamstrings", "Calves"]

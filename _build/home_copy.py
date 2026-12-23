"""Home page copy added with the December 2026 redesign. The rest is in strings.py."""
HOME = {
"en": dict(
    title="Gym Equipment Scanner: Identify Any Machine | GymSensei",
    description="Take a photo of any gym machine to get its name, the muscles it works and how to use it. 90+ machines explained. Free on iPhone and in your browser.",
    look=("Look-alike machines? Told apart.", "Some machines look almost the same. GymSensei shows its best match and the ones it's easy to confuse it with."),
    prog=("Watch your progress grow.", "Volume, sets and personal records by day, week or month."),
    extra=("Widgets and Apple Health", "Your next workout on the Home Screen, and finished ones in Apple Health if you want."),
    pop="Popular machine guides", pop_all="See all 92",
    alt=dict(scan="GymSensei naming a seated row machine and a back extension from one photo", any="Leg extension machine recognized from a gym photo",
             library="Equipment library with a demo for each machine", guided="Guided set of leg extensions with weight and reps",
             look="Pec deck recognized, with similar machines listed below it", prog="Training volume chart and personal records")),
"es": dict(
    title="Escáner de máquinas de gimnasio por foto | GymSensei",
    description="Haz una foto a cualquier máquina del gimnasio y descubre su nombre, qué músculos trabaja y cómo se usa. Más de 90 máquinas. Gratis en iPhone y en el navegador.",
    look=("¿Máquinas parecidas? Las distingue.", "Algunas máquinas son casi iguales. GymSensei te muestra la que mejor coincide y las que se suelen confundir con ella."),
    prog=("Mira cómo progresas.", "Volumen, series y récords personales por día, semana o mes."),
    extra=("Widgets y Apple Health", "Tu próximo entrenamiento en la pantalla de inicio y, si quieres, los terminados en la app Salud."),
    pop="Guías de máquinas populares", pop_all="Ver las 92",
    alt=dict(scan="GymSensei reconoce una máquina de remo sentado y un banco de extensión lumbar en una foto", any="Máquina de extensión de piernas reconocida en una foto",
             library="Biblioteca de equipos con una demostración de cada máquina", guided="Serie guiada de extensión de piernas con peso y repeticiones",
             look="Pec deck reconocida, con las máquinas parecidas debajo", prog="Gráfico de volumen de entrenamiento y récords personales")),
"de": dict(
    title="Fitnessgeräte per Foto erkennen: Scanner-App | GymSensei",
    description="Fotografiere ein Gerät im Gym und erfahre, wie es heißt, welche Muskeln es trainiert und wie du es benutzt. Über 90 Geräte. Kostenlos auf dem iPhone und im Browser.",
    look=("Ähnliche Geräte? Klar unterschieden.", "Manche Geräte sehen fast gleich aus. GymSensei zeigt den besten Treffer und die Geräte, mit denen man ihn leicht verwechselt."),
    prog=("Sieh, wie du dich steigerst.", "Volumen, Sätze und persönliche Rekorde nach Tag, Woche oder Monat."),
    extra=("Widgets und Apple Health", "Dein nächstes Workout auf dem Home-Bildschirm, fertige auf Wunsch in Apple Health."),
    pop="Beliebte Geräte-Anleitungen", pop_all="Alle 92 ansehen",
    alt=dict(scan="GymSensei erkennt auf einem Foto ein Rudergerät und eine Rückenstrecker-Bank", any="Beinstrecker auf einem Foto aus dem Gym erkannt",
             library="Gerätebibliothek mit einer Demo zu jedem Gerät", guided="Geführter Satz am Beinstrecker mit Gewicht und Wiederholungen",
             look="Butterfly-Gerät erkannt, darunter ähnliche Geräte", prog="Diagramm zum Trainingsvolumen und persönliche Rekorde")),
"fr": dict(
    title="Scanner de machines de musculation par photo | GymSensei",
    description="Photographiez une machine de la salle pour connaître son nom, les muscles travaillés et son utilisation. Plus de 90 machines. Gratuit sur iPhone et dans le navigateur.",
    look=("Des machines qui se ressemblent\u00a0? Il les distingue.", "Certaines machines sont presque identiques. GymSensei montre la meilleure correspondance et celles avec lesquelles on la confond facilement."),
    prog=("Suivez vos progrès.", "Volume, séries et records personnels par jour, semaine ou mois."),
    extra=("Widgets et Apple Santé", "Votre prochaine séance sur l’écran d’accueil et, si vous le souhaitez, les séances terminées dans Santé."),
    pop="Guides des machines populaires", pop_all="Voir les 92",
    alt=dict(scan="GymSensei reconnaît une machine de tirage horizontal et un banc à lombaires sur une photo", any="Machine leg extension reconnue sur une photo de salle",
             library="Bibliothèque d’équipements avec une démonstration par machine", guided="Série guidée de leg extension avec charge et répétitions",
             look="Pec deck reconnu, avec les machines similaires en dessous", prog="Graphique du volume d’entraînement et records personnels")),
"uk": dict(
    title="Сканер тренажерів: дізнайся назву за фото | GymSensei",
    description="Сфотографуй тренажер у залі й дізнайся його назву, які мʼязи він тренує і як ним користуватися. Понад 90 тренажерів. Безкоштовно на iPhone і в браузері.",
    look=("Схожі тренажери? Розрізнить.", "Деякі тренажери майже однакові. GymSensei покаже найточніший збіг і ті, з якими його легко сплутати."),
    prog=("Стеж, як росте прогрес.", "Обсяг, підходи й особисті рекорди за день, тиждень або місяць."),
    extra=("Віджети й Apple Health", "Наступне тренування на головному екрані, а завершені — в Apple Health, якщо захочеш."),
    pop="Популярні інструкції до тренажерів", pop_all="Переглянути всі 92",
    alt=dict(scan="GymSensei розпізнав на фото тренажер для тяги сидячи та лаву для гіперекстензії", any="Тренажер для розгинання ніг, розпізнаний на фото із залу",
             library="Бібліотека обладнання з демонстрацією для кожного тренажера", guided="Підхід розгинань ніг із вагою та повтореннями",
             look="Розпізнаний тренажер «метелик» і схожі тренажери під ним", prog="Графік обсягу тренувань та особисті рекорди")),
}
POPULAR = ["lat-pulldown", "leg-press", "chest-press", "seated-row", "pec-deck", "smith-machine", "leg-extension", "hip-abduction"]

# Hero video: description, play, pause.
VIDEO = {
    "en": ("GymSensei in action: scan a leg extension machine, get its name, the muscles it trains and how to use it", "Play video", "Pause video"),
    "es": ("GymSensei en acción: escanea una máquina de extensión de piernas y descubre su nombre, los músculos y cómo se usa", "Reproducir vídeo", "Pausar vídeo"),
    "de": ("GymSensei in Aktion: Beinstrecker scannen und Namen, Muskeln und Ausführung sehen", "Video abspielen", "Video anhalten"),
    "fr": ("GymSensei en action : scannez une machine leg extension et découvrez son nom, les muscles et son utilisation", "Lire la vidéo", "Mettre la vidéo en pause"),
    "uk": ("GymSensei у дії: скануй тренажер для розгинання ніг і дізнайся його назву, мʼязи та техніку", "Відтворити відео", "Призупинити відео"),
}

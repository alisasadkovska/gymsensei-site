"""Search copy for the machine pages: titles, descriptions, facts and the
muscle pages (/machines/chest-machines …). es tú, de du, fr vous, uk ти."""

# Fullest first: the first one that fits in 60 characters is used.
MTITLES = {
    "en": ["{name}: How to Use, Muscles Worked & Exercises", "{name}: How to Use & Muscles Worked", "{name}: How to Use"],
    "es": ["{name}: cómo se usa, músculos y ejercicios", "{name}: cómo se usa y músculos", "{name}: cómo se usa"],
    "de": ["{name}: richtig benutzen, Muskeln & Übungen", "{name}: Ausführung & Muskeln", "{name}: Ausführung"],
    "fr": ["{name} : utilisation, muscles et exercices", "{name} : utilisation et muscles", "{name} : utilisation"],
    "uk": ["{name}: як користуватися, мʼязи та вправи", "{name}: як користуватися", "{name}"],
}
MDESC = {
    "en": "{name}: works your {muscles}. See the setup and technique in {steps} short steps, with a demo of the exercise.",
    "es": "{name}. Músculos: {muscles}. Ajuste y técnica en {steps} pasos cortos, con demostración del ejercicio.",
    "de": "{name}. Muskeln: {muscles}. Einstellung und Technik in {steps} kurzen Schritten, mit Demo der Übung.",
    "fr": "{name}. Muscles : {muscles}. Réglages et technique en {steps} étapes courtes, avec démonstration.",
    "uk": "{name}. Мʼязи: {muscles}. Налаштування й техніка крок за кроком (кроків: {steps}) і демонстрація вправи.",
}
MDESC_MORE = {
    "en": "{name}: works your {muscles}. See the setup and technique in {steps} short steps, plus {more} more exercises to try on it.",
    "es": "{name}. Músculos: {muscles}. Ajuste y técnica en {steps} pasos cortos, y {more} ejercicios más para probar.",
    "de": "{name}. Muskeln: {muscles}. Einstellung und Technik in {steps} kurzen Schritten, dazu {more} weitere Übungen.",
    "fr": "{name}. Muscles : {muscles}. Réglages et technique en {steps} étapes courtes, plus {more} autres exercices.",
    "uk": "{name}. Мʼязи: {muscles}. Налаштування й техніка крок за кроком (кроків: {steps}), а також інші вправи: {more}.",
}
LEVEL = {"en": "Level", "es": "Nivel", "de": "Niveau", "fr": "Niveau", "uk": "Рівень"}
LEVELS = {
    "beginner": {"en": "Beginner", "es": "Principiante", "de": "Anfänger", "fr": "Débutant", "uk": "Початковий"},
    "intermediate": {"en": "Intermediate", "es": "Intermedio", "de": "Fortgeschritten", "fr": "Intermédiaire", "uk": "Середній"},
    "advanced": {"en": "Advanced", "es": "Avanzado", "de": "Profi", "fr": "Avancé", "uk": "Високий"},
}
EX_COUNT = {"en": "Exercises here", "es": "Ejercicios aquí", "de": "Übungen hier", "fr": "Exercices ici", "uk": "Вправ на сторінці"}

INDEX_TITLE = {
    "en": "Gym Machines: Names, Pictures & How to Use Them",
    "es": "Máquinas de gimnasio: nombres, imágenes y cómo se usan",
    "de": "Fitnessgeräte: Namen, Bilder und richtige Benutzung",
    "fr": "Machines de musculation : noms, images et utilisation",
    "uk": "Тренажери в залі: назви, фото і як користуватися",
}
INDEX_DESC = {
    "en": "93 gym machines and pieces of equipment with pictures, plus bodyweight exercises. Find the name of the one you're looking at, the muscles it works and how to use it.",
    "es": "93 máquinas y equipos de gimnasio con imágenes, y ejercicios sin máquinas. Encuentra el nombre de la que tienes delante, los músculos que trabaja y cómo se usa.",
    "de": "93 Fitnessgeräte mit Bildern und Übungen ohne Geräte. Finde heraus, wie das Gerät vor dir heißt, welche Muskeln es trainiert und wie du es benutzt.",
    "fr": "93 machines et équipements de salle en images, et des exercices sans machine. Trouvez le nom de celle qui est devant vous, les muscles travaillés et son utilisation.",
    "uk": "93 тренажери й інше обладнання із зображеннями та вправи без тренажерів. Дізнайся, як називається тренажер перед тобою, які мʼязи він тренує і як ним користуватися.",
}

HUBS = {
    "Chest": dict(slug="chest-machines", h1={"en": "Gym machines for chest", "es": "Máquinas de gimnasio para pecho", "de": "Fitnessgeräte für die Brust", "fr": "Machines de musculation pour les pectoraux", "uk": "Тренажери для грудей"}),
    "Back": dict(slug="back-machines", h1={"en": "Gym machines for back", "es": "Máquinas de gimnasio para espalda", "de": "Fitnessgeräte für den Rücken", "fr": "Machines de musculation pour le dos", "uk": "Тренажери для спини"}),
    "Shoulders": dict(slug="shoulder-machines", h1={"en": "Gym machines for shoulders", "es": "Máquinas de gimnasio para hombros", "de": "Fitnessgeräte für die Schultern", "fr": "Machines de musculation pour les épaules", "uk": "Тренажери для плечей"}),
    "Biceps": dict(slug="biceps-machines", h1={"en": "Gym machines for biceps", "es": "Máquinas de gimnasio para bíceps", "de": "Fitnessgeräte für den Bizeps", "fr": "Machines de musculation pour les biceps", "uk": "Тренажери для біцепса"}),
    "Triceps": dict(slug="triceps-machines", h1={"en": "Gym machines for triceps", "es": "Máquinas de gimnasio para tríceps", "de": "Fitnessgeräte für den Trizeps", "fr": "Machines de musculation pour les triceps", "uk": "Тренажери для трицепса"}),
    "Core": dict(slug="ab-machines", h1={"en": "Gym machines for abs and core", "es": "Máquinas de gimnasio para abdominales", "de": "Fitnessgeräte für Bauch und Rumpf", "fr": "Machines de musculation pour les abdominaux", "uk": "Тренажери для преса"}),
    "Glutes": dict(slug="glute-machines", h1={"en": "Gym machines for glutes", "es": "Máquinas de gimnasio para glúteos", "de": "Fitnessgeräte für den Po", "fr": "Machines de musculation pour les fessiers", "uk": "Тренажери для сідниць"}),
    "Quadriceps": dict(slug="quad-machines", h1={"en": "Gym machines for quads", "es": "Máquinas de gimnasio para cuádriceps", "de": "Fitnessgeräte für den Quadrizeps", "fr": "Machines de musculation pour les quadriceps", "uk": "Тренажери для квадрицепса"}),
    "Hamstrings": dict(slug="hamstring-machines", h1={"en": "Gym machines for hamstrings", "es": "Máquinas de gimnasio para isquiotibiales", "de": "Fitnessgeräte für den Beinbeuger", "fr": "Machines de musculation pour les ischio-jambiers", "uk": "Тренажери для біцепса стегна"}),
    "Calves": dict(slug="calf-machines", h1={"en": "Gym machines for calves", "es": "Máquinas de gimnasio para gemelos", "de": "Fitnessgeräte für die Waden", "fr": "Machines de musculation pour les mollets", "uk": "Тренажери для литок"}),
}
HUB_UI = {
    "en": dict(by_muscle="Find a machine by muscle", title="{h1}: {n} to Try, With Demos", meta="{n} machines and exercises, including {names}. Setup, technique step by step and a demo for each.",
               lead="Start with {names}. Every machine below has a guide with the setup, the technique step by step and a demo of the exercise.",
               main="Main target", also="Also trained", others="Machines for other muscles"),
    "es": dict(by_muscle="Encuentra una máquina por músculo", title="{h1}: {n} con demostración", meta="{n} opciones, entre ellas {names}. Ajuste, técnica paso a paso y demostración de cada una.",
               lead="Para empezar: {names}. Cada máquina tiene una guía con el ajuste, la técnica paso a paso y una demostración del ejercicio.",
               main="Trabajo directo", also="También lo trabajan", others="Máquinas para otros músculos"),
    "de": dict(by_muscle="Geräte nach Muskel finden", title="{h1}: {n} mit Anleitung", meta="{n} Optionen, darunter {names}. Mit Einstellung, Technik Schritt für Schritt und Demo.",
               lead="Für den Anfang: {names}. Zu jedem Gerät gibt es eine Anleitung mit Einstellung, Technik Schritt für Schritt und einer Demo der Übung.",
               main="Direktes Training", also="Trainieren ihn mit", others="Geräte für andere Muskeln"),
    "fr": dict(by_muscle="Trouver une machine par muscle", title="{h1} : {n} guides", meta="{n} options, dont {names}. Réglages, technique étape par étape et démonstration.",
               lead="Pour commencer : {names}. Chaque machine a un guide avec les réglages, la technique étape par étape et une démonstration de l’exercice.",
               main="Travail direct", also="Les sollicitent aussi", others="Machines pour d’autres muscles"),
    "uk": dict(by_muscle="Знайди тренажер за мʼязом", title="{h1}: {n} з інструкціями", meta="У списку {n}, зокрема {names}. Налаштування, техніка крок за кроком і демонстрація.",
               lead="Для початку: {names}. Для кожного тренажера є інструкція з налаштуванням, технікою крок за кроком і демонстрацією вправи.",
               main="Основне навантаження", also="Також працюють", others="Тренажери для інших мʼязів"),
}
HUB_UI["de"]["also"] = "Trainieren auch mit"

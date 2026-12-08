export type QuestionSeed = {
  intro?: string
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
  category: 'Top 2000' | 'Artiesten' | 'Nummers' | 'Muziekgeschiedenis'
  difficulty: 'Makkelijk' | 'Gemiddeld' | 'Moeilijk'
  sourceTitle: string
  sourceUrl: string
  status: 'draft'
  editionScope: string
}

// Curated, source-linked questions. Everything is a draft and only imported by an admin action.
export const expandedQuestionSeeds: QuestionSeed[] = [
  {
    "question": "Op welke datum en tijd begint de uitzending van de Top 2000 van 2026?",
    "options": [
      "24 december 2026 om 00.00 uur",
      "25 december 2026 om 00.00 uur",
      "26 december 2026 om 12.00 uur",
      "31 december 2026 om 00.00 uur"
    ],
    "correctAnswer": "25 december 2026 om 00.00 uur",
    "explanation": "NPO Radio 2 vermeldt dat de uitzending van de editie 2026 op vrijdag 25 december om 00.00 uur begint.",
    "category": "Top 2000",
    "difficulty": "Makkelijk",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Top 2000 2026"
  },
  {
    "question": "Op welke datum wordt de volledige Top 2000-lijst van 2026 volgens NPO bekendgemaakt?",
    "options": [
      "7 december",
      "10 december",
      "14 december",
      "25 december"
    ],
    "correctAnswer": "14 december",
    "explanation": "De NPO-FAQ voor 2026 noemt maandag 14 december als publicatiedatum van de volledige lijst.",
    "category": "Top 2000",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Top 2000 2026"
  },
  {
    "question": "Wanneer sloot de stemperiode voor de Top 2000 van 2026?",
    "options": [
      "30 november 2026 om 08.45 uur",
      "7 december 2026 om 16.00 uur",
      "14 december 2026 om 23.59 uur",
      "20 december 2026 om 12.00 uur"
    ],
    "correctAnswer": "7 december 2026 om 16.00 uur",
    "explanation": "Volgens de NPO-FAQ liep stemmen voor de editie 2026 van 30 november 08.45 uur tot en met 7 december 16.00 uur.",
    "category": "Top 2000",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Top 2000 2026"
  },
  {
    "question": "Op welk moment hoor je traditioneel de nummer 1 van de Top 2000?",
    "options": [
      "Op kerstavond",
      "Op oudejaarsdag vlak voor de jaarwisseling",
      "Op nieuwjaarsdag om 12.00 uur",
      "Direct bij de start op 25 december"
    ],
    "correctAnswer": "Op oudejaarsdag vlak voor de jaarwisseling",
    "explanation": "NPO Radio 2 beschrijft dat de nummer 1 traditioneel op oudejaarsdag vlak voor de jaarwisseling te horen is.",
    "category": "Top 2000",
    "difficulty": "Makkelijk",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Welke gratis app noemt NPO als manier om de Top 2000 te beluisteren?",
    "options": [
      "NPO Luister",
      "NPO Nieuws",
      "NPO Radio Recorder",
      "NPO Muziekarchief"
    ],
    "correctAnswer": "NPO Luister",
    "explanation": "De NPO-FAQ noemt de gratis NPO Luister-app als luistermogelijkheid.",
    "category": "Top 2000",
    "difficulty": "Makkelijk",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Welk orkest nam de Top 2000-tune in 1999 opnieuw op?",
    "options": [
      "Metropole Orkest",
      "Concertgebouworkest",
      "Rotterdams Philharmonisch Orkest",
      "London Symphony Orchestra"
    ],
    "correctAnswer": "Metropole Orkest",
    "explanation": "NPO Radio 2 vermeldt dat het Metropole Orkest de tune voor de eerste editie opnieuw opnam.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "In welk jaar kreeg de Top 2000-uurtune volgens NPO een nieuw jasje?",
    "options": [
      "1999",
      "2006",
      "2016",
      "2023"
    ],
    "correctAnswer": "2016",
    "explanation": "Volgens de NPO-FAQ is de tune in 2016 in een nieuw jasje gestoken.",
    "category": "Top 2000",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Hoe vaak werkt NPO de officiële Spotify-lijst met Top 2000-nummers bij?",
    "options": [
      "Elke week",
      "Elke maand",
      "Elk jaar",
      "Alleen bij een jubileum"
    ],
    "correctAnswer": "Elk jaar",
    "explanation": "NPO Radio 2 schrijft dat de Spotify-lijst elk jaar wordt bijgewerkt met de nummers uit de nieuwe editie.",
    "category": "Top 2000",
    "difficulty": "Makkelijk",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Waarom brengt NPO de volledige Top 2000 niet op één cd uit?",
    "options": [
      "De lijst past technisch niet op een cd",
      "Vanwege rechten: niet alle platenmaatschappijen en artiesten geven toestemming",
      "Omdat de lijst uitsluitend uit live-opnamen bestaat",
      "Omdat de nummers niet in cd-kwaliteit beschikbaar zijn"
    ],
    "correctAnswer": "Vanwege rechten: niet alle platenmaatschappijen en artiesten geven toestemming",
    "explanation": "De NPO-FAQ noemt toestemming van platenmaatschappijen en artiesten als reden.",
    "category": "Top 2000",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Veelgestelde vragen over de Top 2000",
    "sourceUrl": "https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Welke artiest was volgens NPO de grootste hofleverancier van de Top 2000 van 2025?",
    "options": [
      "Queen",
      "Coldplay",
      "ABBA",
      "The Beatles"
    ],
    "correctAnswer": "Queen",
    "explanation": "NPO publiceerde Queen op de eerste plaats met 34 noteringen in de editie 2025.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Hoeveel noteringen had Queen volgens het NPO-overzicht in de Top 2000 van 2025?",
    "options": [
      "18",
      "24",
      "30",
      "34"
    ],
    "correctAnswer": "34",
    "explanation": "Het NPO-overzicht van de hofleveranciers noemt 34 noteringen voor Queen in 2025.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke drie acts deelden de tweede plaats met elk 24 noteringen in de Top 2000 van 2025?",
    "options": [
      "ABBA, Coldplay en The Beatles",
      "Queen, ABBA en Coldplay",
      "Bruce Springsteen, David Bowie en ABBA",
      "Fleetwood Mac, The Rolling Stones en BLØF"
    ],
    "correctAnswer": "ABBA, Coldplay en The Beatles",
    "explanation": "NPO vermeldde ABBA, Coldplay en The Beatles gezamenlijk op de tweede plaats, elk met 24 noteringen.",
    "category": "Artiesten",
    "difficulty": "Moeilijk",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke twee artiesten hadden volgens NPO allebei 22 noteringen in 2025?",
    "options": [
      "Bruce Springsteen en David Bowie",
      "David Bowie en Michael Jackson",
      "Bruce Springsteen en Queen",
      "Elton John en David Bowie"
    ],
    "correctAnswer": "Bruce Springsteen en David Bowie",
    "explanation": "Het NPO-overzicht noemt Bruce Springsteen en David Bowie allebei met 22 noteringen.",
    "category": "Artiesten",
    "difficulty": "Moeilijk",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Hoeveel noteringen had BLØF volgens het NPO-overzicht van 2025?",
    "options": [
      "14",
      "16",
      "19",
      "22"
    ],
    "correctAnswer": "19",
    "explanation": "NPO vermeldde BLØF met 19 noteringen in de editie 2025.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke twee acts deelden met 20 noteringen de zevende plaats in het NPO-overzicht van 2025?",
    "options": [
      "Fleetwood Mac en The Rolling Stones",
      "ABBA en The Beatles",
      "Coldplay en BLØF",
      "Queen en Michael Jackson"
    ],
    "correctAnswer": "Fleetwood Mac en The Rolling Stones",
    "explanation": "NPO vermeldde Fleetwood Mac en The Rolling Stones allebei met 20 noteringen.",
    "category": "Artiesten",
    "difficulty": "Moeilijk",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Hoeveel noteringen had Michael Jackson in de Top 2000 van 2025 volgens NPO?",
    "options": [
      "14",
      "16",
      "18",
      "20"
    ],
    "correctAnswer": "18",
    "explanation": "Het NPO-overzicht noemt Michael Jackson met 18 noteringen.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Hofleveranciers Top 2000 2025",
    "sourceUrl": "https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke soorten informatie biedt de officiële Top 2000-statistiekenpagina onder meer?",
    "options": [
      "Alleen albumverkoop wereldwijd",
      "Stijgers en dalers, prestaties door de jaren heen en populaire artiesten",
      "Alleen concertagenda’s",
      "Uitsluitend de Top 40 van deze week"
    ],
    "correctAnswer": "Stijgers en dalers, prestaties door de jaren heen en populaire artiesten",
    "explanation": "De officiële statistiekenpagina biedt onder meer stijgers en dalers, een overzicht door de jaren heen en populaire artiesten.",
    "category": "Top 2000",
    "difficulty": "Gemiddeld",
    "sourceTitle": "NPO Radio 2 – Top 2000 in statistieken",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Permanent"
  },
  {
    "question": "Welk nummer van Queen was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Bohemian Rhapsody",
      "Love Of My Life",
      "Don't Stop Me Now",
      "Innuendo"
    ],
    "correctAnswer": "Bohemian Rhapsody",
    "explanation": "Bohemian Rhapsody was in de editie 2025 de hoogst genoteerde track van Queen in het historische projectoverzicht (positie 1).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van ABBA was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Dancing Queen",
      "The Winner Takes It All",
      "Lay All Your Love On Me",
      "Mamma Mia"
    ],
    "correctAnswer": "Dancing Queen",
    "explanation": "Dancing Queen was in de editie 2025 de hoogst genoteerde track van ABBA in het historische projectoverzicht (positie 42).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Beatles was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Let It Be",
      "Blackbird",
      "Here Comes The Sun",
      "Yesterday"
    ],
    "correctAnswer": "Let It Be",
    "explanation": "Let It Be was in de editie 2025 de hoogst genoteerde track van Beatles in het historische projectoverzicht (positie 65).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Bruce Springsteen was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "The River",
      "Streets Of Philadelphia",
      "Dancing In The Dark",
      "Born To Run"
    ],
    "correctAnswer": "The River",
    "explanation": "The River was in de editie 2025 de hoogst genoteerde track van Bruce Springsteen in het historische projectoverzicht (positie 37).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Coldplay was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Fix You",
      "Viva La Vida",
      "Yellow",
      "The Scientist"
    ],
    "correctAnswer": "Fix You",
    "explanation": "Fix You was in de editie 2025 de hoogst genoteerde track van Coldplay in het historische projectoverzicht (positie 4).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Fleetwood Mac was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Go Your Own Way",
      "The Chain",
      "Dreams",
      "Landslide"
    ],
    "correctAnswer": "Go Your Own Way",
    "explanation": "Go Your Own Way was in de editie 2025 de hoogst genoteerde track van Fleetwood Mac in het historische projectoverzicht (positie 26).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Rolling Stones was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Paint It Black",
      "Gimme Shelter",
      "Angie",
      "Sympathy For The Devil"
    ],
    "correctAnswer": "Paint It Black",
    "explanation": "Paint It Black was in de editie 2025 de hoogst genoteerde track van Rolling Stones in het historische projectoverzicht (positie 66).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van David Bowie was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Heroes",
      "Space Oddity",
      "Starman",
      "Life On Mars"
    ],
    "correctAnswer": "Heroes",
    "explanation": "Heroes was in de editie 2025 de hoogst genoteerde track van David Bowie in het historische projectoverzicht (positie 40).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Michael Jackson was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Billie Jean",
      "Thriller",
      "Earth Song",
      "Man In The Mirror"
    ],
    "correctAnswer": "Billie Jean",
    "explanation": "Billie Jean was in de editie 2025 de hoogst genoteerde track van Michael Jackson in het historische projectoverzicht (positie 142).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Bløf was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Zo Stil",
      "Omarm",
      "Aan De Kust",
      "Harder Dan Ik Hebben Kan"
    ],
    "correctAnswer": "Zo Stil",
    "explanation": "Zo Stil was in de editie 2025 de hoogst genoteerde track van Bløf in het historische projectoverzicht (positie 252).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Dire Straits was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Brothers In Arms",
      "Sultans Of Swing",
      "Telegraph Road",
      "Private Investigations"
    ],
    "correctAnswer": "Brothers In Arms",
    "explanation": "Brothers In Arms was in de editie 2025 de hoogst genoteerde track van Dire Straits in het historische projectoverzicht (positie 12).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Golden Earring was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Radar Love",
      "Another 45 Miles",
      "When The Lady Smiles",
      "Twilight Zone"
    ],
    "correctAnswer": "Radar Love",
    "explanation": "Radar Love was in de editie 2025 de hoogst genoteerde track van Golden Earring in het historische projectoverzicht (positie 9).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Pink Floyd was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Wish You Were Here",
      "Comfortably Numb",
      "Shine On You Crazy Diamond",
      "Another Brick In The Wall"
    ],
    "correctAnswer": "Wish You Were Here",
    "explanation": "Wish You Were Here was in de editie 2025 de hoogst genoteerde track van Pink Floyd in het historische projectoverzicht (positie 10).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van U2 was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "With Or Without You",
      "One",
      "I Still Haven't Found What I'm Looking For",
      "Sunday Bloody Sunday"
    ],
    "correctAnswer": "With Or Without You",
    "explanation": "With Or Without You was in de editie 2025 de hoogst genoteerde track van U2 in het historische projectoverzicht (positie 80).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Adele was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Skyfall",
      "Rolling In The Deep",
      "Set Fire To The Rain",
      "Someone Like You"
    ],
    "correctAnswer": "Skyfall",
    "explanation": "Skyfall was in de editie 2025 de hoogst genoteerde track van Adele in het historische projectoverzicht (positie 256).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Taylor Swift was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "All Too Well (Taylor's Version)",
      "The Fate Of Ophelia",
      "Anti-Hero",
      "Shake It Off"
    ],
    "correctAnswer": "All Too Well (Taylor's Version)",
    "explanation": "All Too Well (Taylor's Version) was in de editie 2025 de hoogst genoteerde track van Taylor Swift in het historische projectoverzicht (positie 270).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Suzan & Freek was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Lichtje Branden",
      "Goud",
      "Als Het Avond Is",
      "Niemand"
    ],
    "correctAnswer": "Lichtje Branden",
    "explanation": "Lichtje Branden was in de editie 2025 de hoogst genoteerde track van Suzan & Freek in het historische projectoverzicht (positie 33).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Elvis Presley was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Suspicious Minds",
      "My Boy",
      "In The Ghetto",
      "Can't Help Falling In Love With You"
    ],
    "correctAnswer": "Suspicious Minds",
    "explanation": "Suspicious Minds was in de editie 2025 de hoogst genoteerde track van Elvis Presley in het historische projectoverzicht (positie 119).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van George Michael was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Careless Whisper",
      "Jesus To A Child",
      "Father Figure",
      "A Different Corner"
    ],
    "correctAnswer": "Careless Whisper",
    "explanation": "Careless Whisper was in de editie 2025 de hoogst genoteerde track van George Michael in het historische projectoverzicht (positie 129).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van De Dijk was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Niemand In De Stad",
      "Dansen Op De Vulkaan",
      "Als Ze Er Niet Is",
      "Binnen Zonder Kloppen"
    ],
    "correctAnswer": "Niemand In De Stad",
    "explanation": "Niemand In De Stad was in de editie 2025 de hoogst genoteerde track van De Dijk in het historische projectoverzicht (positie 206).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Bee Gees was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Tragedy",
      "Stayin' Alive",
      "How Deep Is Your Love",
      "More Than A Woman"
    ],
    "correctAnswer": "Tragedy",
    "explanation": "Tragedy was in de editie 2025 de hoogst genoteerde track van Bee Gees in het historische projectoverzicht (positie 321).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Racoon was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Oceaan",
      "Tijd Verliezen",
      "Love You More",
      "Het Is Al Laat Toch"
    ],
    "correctAnswer": "Oceaan",
    "explanation": "Oceaan was in de editie 2025 de hoogst genoteerde track van Racoon in het historische projectoverzicht (positie 18).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Muse was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Uprising",
      "Knights Of Cydonia",
      "Psycho",
      "Plug In Baby"
    ],
    "correctAnswer": "Uprising",
    "explanation": "Uprising was in de editie 2025 de hoogst genoteerde track van Muse in het historische projectoverzicht (positie 97).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Creedence Clearwater Revival was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Have You Ever Seen The Rain",
      "Fortunate Son",
      "Bad Moon Rising",
      "I Put A Spell On You"
    ],
    "correctAnswer": "Have You Ever Seen The Rain",
    "explanation": "Have You Ever Seen The Rain was in de editie 2025 de hoogst genoteerde track van Creedence Clearwater Revival in het historische projectoverzicht (positie 106).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Elton John was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Your Song",
      "Rocket Man",
      "I'm Still Standing",
      "Circle Of Life"
    ],
    "correctAnswer": "Your Song",
    "explanation": "Your Song was in de editie 2025 de hoogst genoteerde track van Elton John in het historische projectoverzicht (positie 186).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Metallica was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Nothing Else Matters",
      "Master Of puppets",
      "One",
      "Enter Sandman"
    ],
    "correctAnswer": "Nothing Else Matters",
    "explanation": "Nothing Else Matters was in de editie 2025 de hoogst genoteerde track van Metallica in het historische projectoverzicht (positie 11).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Eagles was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Hotel California",
      "The Last Resort",
      "Desperado",
      "One Of These Nights"
    ],
    "correctAnswer": "Hotel California",
    "explanation": "Hotel California was in de editie 2025 de hoogst genoteerde track van Eagles in het historische projectoverzicht (positie 3).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer van Billy Joel was in de Top 2000 van 2025 het hoogst genoteerd?",
    "options": [
      "Piano Man",
      "She's Always A Woman",
      "Goodnight Saigon",
      "Vienna"
    ],
    "correctAnswer": "Piano Man",
    "explanation": "Piano Man was in de editie 2025 de hoogst genoteerde track van Billy Joel in het historische projectoverzicht (positie 2).",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Radar Love”?",
    "options": [
      "Golden Earring",
      "Tracy Chapman",
      "Floor Jansen & Henk Poort",
      "George Michael & Queen"
    ],
    "correctAnswer": "Golden Earring",
    "explanation": "In het historische Top 2000-overzicht staat “Radar Love” vermeld bij Golden Earring.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “God Only Knows”?",
    "options": [
      "Beach Boys",
      "2Pac",
      "Andrea Bocelli & Sarah Brightman",
      "Pink"
    ],
    "correctAnswer": "Beach Boys",
    "explanation": "In het historische Top 2000-overzicht staat “God Only Knows” vermeld bij Beach Boys.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Africa”?",
    "options": [
      "Toto",
      "Status Quo",
      "Pat Benatar",
      "Talking Heads"
    ],
    "correctAnswer": "Toto",
    "explanation": "In het historische Top 2000-overzicht staat “Africa” vermeld bij Toto.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Over De Muur”?",
    "options": [
      "Klein Orkest",
      "Manu Chao",
      "Chris Rea",
      "Eddie Vedder"
    ],
    "correctAnswer": "Klein Orkest",
    "explanation": "In het historische Top 2000-overzicht staat “Over De Muur” vermeld bij Klein Orkest.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Purple Rain”?",
    "options": [
      "Prince & The Revolution",
      "David Bowie & Pat Metheny Group",
      "Volbeat ft. Sarah Blackwood",
      "Tina Turner"
    ],
    "correctAnswer": "Prince & The Revolution",
    "explanation": "In het historische Top 2000-overzicht staat “Purple Rain” vermeld bij Prince & The Revolution.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “In The Air Tonight”?",
    "options": [
      "Phil Collins",
      "Stealers Wheel",
      "Survivor",
      "Maroon 5"
    ],
    "correctAnswer": "Phil Collins",
    "explanation": "In het historische Top 2000-overzicht staat “In The Air Tonight” vermeld bij Phil Collins.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Dancing Queen”?",
    "options": [
      "ABBA",
      "Weather Girls",
      "Bloem",
      "AC/DC"
    ],
    "correctAnswer": "ABBA",
    "explanation": "In het historische Top 2000-overzicht staat “Dancing Queen” vermeld bij ABBA.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Het Dorp”?",
    "options": [
      "Wim Sonneveld",
      "Yes",
      "Davina Michelle",
      "Claude"
    ],
    "correctAnswer": "Wim Sonneveld",
    "explanation": "In het historische Top 2000-overzicht staat “Het Dorp” vermeld bij Wim Sonneveld.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Imagine”?",
    "options": [
      "John Lennon",
      "Norah Jones",
      "Beth Hart",
      "Valensia"
    ],
    "correctAnswer": "John Lennon",
    "explanation": "In het historische Top 2000-overzicht staat “Imagine” vermeld bij John Lennon.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is in het historische overzicht gekoppeld aan de versie uit 1966 van “The Sound Of Silence”?",
    "options": [
      "Simon & Garfunkel",
      "Youssou N'Dour & Neneh Cherry",
      "Metejoor & Hannah Mae",
      "Robin S"
    ],
    "correctAnswer": "Simon & Garfunkel",
    "explanation": "Het historische overzicht koppelt de versie uit 1966 van “The Sound Of Silence” aan Simon & Garfunkel. Er staat ook een latere versie van Disturbed in de lijst.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Let It Be”?",
    "options": [
      "Beatles",
      "Nick & Simon",
      "Pink Floyd",
      "John Legend"
    ],
    "correctAnswer": "Beatles",
    "explanation": "In het historische Top 2000-overzicht staat “Let It Be” vermeld bij Beatles.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Who Wants To Live Forever”?",
    "options": [
      "Queen",
      "Fray",
      "Nothing But Thieves",
      "Andrea Bocelli & Sarah Brightman"
    ],
    "correctAnswer": "Queen",
    "explanation": "In het historische Top 2000-overzicht staat “Who Wants To Live Forever” vermeld bij Queen.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “With Or Without You”?",
    "options": [
      "U2",
      "Mark Ronson ft. Bruno Mars",
      "Hero",
      "Beth Hart & Joe Bonamassa"
    ],
    "correctAnswer": "U2",
    "explanation": "In het historische Top 2000-overzicht staat “With Or Without You” vermeld bij U2.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Mr. Blue Sky”?",
    "options": [
      "Electric Light Orchestra",
      "Jaap Reesema",
      "Rufus Wainwright",
      "Nick Cave & The Bad Seeds"
    ],
    "correctAnswer": "Electric Light Orchestra",
    "explanation": "In het historische Top 2000-overzicht staat “Mr. Blue Sky” vermeld bij Electric Light Orchestra.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Blackbird”?",
    "options": [
      "Beatles",
      "Alan Parsons Project",
      "The Gathering",
      "Heart"
    ],
    "correctAnswer": "Beatles",
    "explanation": "In het historische Top 2000-overzicht staat “Blackbird” vermeld bij Beatles.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Gimme Shelter”?",
    "options": [
      "Rolling Stones",
      "Tom Jones",
      "Tröckener Kecks",
      "Toontje Lager"
    ],
    "correctAnswer": "Rolling Stones",
    "explanation": "In het historische Top 2000-overzicht staat “Gimme Shelter” vermeld bij Rolling Stones.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Running Up That Hill”?",
    "options": [
      "Kate Bush",
      "The Weeknd ft. Daft Punk",
      "Frank Sinatra",
      "Red Hot Chili Peppers"
    ],
    "correctAnswer": "Kate Bush",
    "explanation": "In het historische Top 2000-overzicht staat “Running Up That Hill” vermeld bij Kate Bush.",
    "category": "Artiesten",
    "difficulty": "Makkelijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Bridge Over Troubled Water”?",
    "options": [
      "Simon & Garfunkel",
      "Gigi D'agostino",
      "Katie Melua",
      "Chef'Special"
    ],
    "correctAnswer": "Simon & Garfunkel",
    "explanation": "In het historische Top 2000-overzicht staat “Bridge Over Troubled Water” vermeld bij Simon & Garfunkel.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Wuthering Heights”?",
    "options": [
      "Kate Bush",
      "3 Doors Down",
      "K3",
      "Patrick Hernandez"
    ],
    "correctAnswer": "Kate Bush",
    "explanation": "In het historische Top 2000-overzicht staat “Wuthering Heights” vermeld bij Kate Bush.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Belfast Child”?",
    "options": [
      "Simple Minds",
      "Edith Piaf",
      "Talk Talk",
      "George Michael & Mary J. Blige"
    ],
    "correctAnswer": "Simple Minds",
    "explanation": "In het historische Top 2000-overzicht staat “Belfast Child” vermeld bij Simple Minds.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Pastorale”?",
    "options": [
      "Ramses Shaffy & Liesbeth List",
      "Avicii",
      "Genesis",
      "Nena"
    ],
    "correctAnswer": "Ramses Shaffy & Liesbeth List",
    "explanation": "In het historische Top 2000-overzicht staat “Pastorale” vermeld bij Ramses Shaffy & Liesbeth List.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Sunday Bloody Sunday”?",
    "options": [
      "U2",
      "Bastille",
      "Faith No More",
      "Foo Fighters"
    ],
    "correctAnswer": "U2",
    "explanation": "In het historische Top 2000-overzicht staat “Sunday Bloody Sunday” vermeld bij U2.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Another Brick In The Wall”?",
    "options": [
      "Pink Floyd",
      "Otis Redding",
      "Andrea Bocelli & Sarah Brightman",
      "Coldplay & Avicii"
    ],
    "correctAnswer": "Pink Floyd",
    "explanation": "In het historische Top 2000-overzicht staat “Another Brick In The Wall” vermeld bij Pink Floyd.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Suspicious Minds”?",
    "options": [
      "Elvis Presley",
      "David Bowie & Queen",
      "Skunk Anansie",
      "Michael Bublé"
    ],
    "correctAnswer": "Elvis Presley",
    "explanation": "In het historische Top 2000-overzicht staat “Suspicious Minds” vermeld bij Elvis Presley.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Money For Nothing”?",
    "options": [
      "Dire Straits",
      "Aretha Franklin",
      "Lou Reed",
      "René Karst"
    ],
    "correctAnswer": "Dire Straits",
    "explanation": "In het historische Top 2000-overzicht staat “Money For Nothing” vermeld bij Dire Straits.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Under Pressure”?",
    "options": [
      "David Bowie & Queen",
      "Chainsmokers & Coldplay",
      "Noah Kahan",
      "Animals"
    ],
    "correctAnswer": "David Bowie & Queen",
    "explanation": "In het historische Top 2000-overzicht staat “Under Pressure” vermeld bij David Bowie & Queen.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Careless Whisper”?",
    "options": [
      "George Michael",
      "Little River Band",
      "Herman Brood & His Wild Romance",
      "Simon & Garfunkel"
    ],
    "correctAnswer": "George Michael",
    "explanation": "In het historische Top 2000-overzicht staat “Careless Whisper” vermeld bij George Michael.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Summer Of '69”?",
    "options": [
      "Bryan Adams",
      "Tavares",
      "Sweet",
      "Tanita Tikaram"
    ],
    "correctAnswer": "Bryan Adams",
    "explanation": "In het historische Top 2000-overzicht staat “Summer Of '69” vermeld bij Bryan Adams.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Here Comes The Sun”?",
    "options": [
      "Beatles",
      "Di-rect",
      "Rufus & Chaka Khan",
      "Imagine Dragons"
    ],
    "correctAnswer": "Beatles",
    "explanation": "In het historische Top 2000-overzicht staat “Here Comes The Sun” vermeld bij Beatles.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welke artiest of act is gekoppeld aan het nummer “Billie Jean”?",
    "options": [
      "Michael Jackson",
      "Jim Croce",
      "Hans De Booij",
      "Chris Stapleton & Dua Lipa"
    ],
    "correctAnswer": "Michael Jackson",
    "explanation": "In het historische Top 2000-overzicht staat “Billie Jean” vermeld bij Michael Jackson.",
    "category": "Artiesten",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 5 in de Top 2000 van 2025?",
    "options": [
      "Roller Coaster — Danny Vera",
      "Rood — Marco Borsato",
      "Heroes — David Bowie",
      "Innuendo — Queen"
    ],
    "correctAnswer": "Roller Coaster — Danny Vera",
    "explanation": "In het historische editieoverzicht 2025 staat Roller Coaster van Danny Vera op positie 5.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 20 in de Top 2000 van 2025?",
    "options": [
      "Soldier On — Di-Rect",
      "Under The Bridge — Red Hot Chili Peppers",
      "Echoes — Pink Floyd",
      "Stairway To Heaven — Led Zeppelin"
    ],
    "correctAnswer": "Soldier On — Di-Rect",
    "explanation": "In het historische editieoverzicht 2025 staat Soldier On van Di-Rect op positie 20.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 50 in de Top 2000 van 2025?",
    "options": [
      "Enter Sandman — Metallica",
      "Don't Stop Me Now — Queen",
      "Jolene — Dolly Parton",
      "Creep — Radiohead"
    ],
    "correctAnswer": "Enter Sandman — Metallica",
    "explanation": "In het historische editieoverzicht 2025 staat Enter Sandman van Metallica op positie 50.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 75 in de Top 2000 van 2025?",
    "options": [
      "Mr. Brightside — The Killers",
      "Here Comes The Sun — Beatles",
      "Door de wind — Miss Montreal",
      "Goud — Suzan & Freek"
    ],
    "correctAnswer": "Mr. Brightside — The Killers",
    "explanation": "In het historische editieoverzicht 2025 staat Mr. Brightside van The Killers op positie 75.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 100 in de Top 2000 van 2025?",
    "options": [
      "Bridge Over Troubled Water — Simon & Garfunkel",
      "Money For Nothing — Dire Straits",
      "Fade To Black — Metallica",
      "The Unforgiven — Metallica"
    ],
    "correctAnswer": "Bridge Over Troubled Water — Simon & Garfunkel",
    "explanation": "In het historische editieoverzicht 2025 staat Bridge Over Troubled Water van Simon & Garfunkel op positie 100.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 150 in de Top 2000 van 2025?",
    "options": [
      "Chop Suey! — System Of A Down",
      "Sonne — Rammstein",
      "Roller Coaster — Danny Vera",
      "A Whiter Shade Of Pale — Procol Harum"
    ],
    "correctAnswer": "Chop Suey! — System Of A Down",
    "explanation": "In het historische editieoverzicht 2025 staat Chop Suey! van System Of A Down op positie 150.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 200 in de Top 2000 van 2025?",
    "options": [
      "Echoes — Pink Floyd",
      "Bed Of Roses — Bon Jovi",
      "Smoke On The Water — Deep Purple",
      "Everywhere — Fleetwood Mac"
    ],
    "correctAnswer": "Echoes — Pink Floyd",
    "explanation": "In het historische editieoverzicht 2025 staat Echoes van Pink Floyd op positie 200.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 250 in de Top 2000 van 2025?",
    "options": [
      "Last Christmas — Wham",
      "Don't You (Forget About Me) — Simple Minds",
      "Born Slippy — Underworld",
      "Blinding Lights — The Weeknd"
    ],
    "correctAnswer": "Last Christmas — Wham",
    "explanation": "In het historische editieoverzicht 2025 staat Last Christmas van Wham op positie 250.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 300 in de Top 2000 van 2025?",
    "options": [
      "Rocket Man — Elton John",
      "De Kapitein Deel II — Acda & De Munnik",
      "De Bom — Doe Maar",
      "My Home Town — Bruce Springsteen"
    ],
    "correctAnswer": "Rocket Man — Elton John",
    "explanation": "In het historische editieoverzicht 2025 staat Rocket Man van Elton John op positie 300.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 350 in de Top 2000 van 2025?",
    "options": [
      "Gimme Gimme Gimme — ABBA",
      "Papillon — Editors",
      "Blinding Lights — The Weeknd",
      "Sweet Caroline — Neil Diamond"
    ],
    "correctAnswer": "Gimme Gimme Gimme — ABBA",
    "explanation": "In het historische editieoverzicht 2025 staat Gimme Gimme Gimme van ABBA op positie 350.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 400 in de Top 2000 van 2025?",
    "options": [
      "Niemand — Suzan & Freek",
      "Ne Me Quitte Pas — Jacques Brel",
      "Grijs — Jaap Reesema",
      "Good Vibrations — Beach Boys"
    ],
    "correctAnswer": "Niemand — Suzan & Freek",
    "explanation": "In het historische editieoverzicht 2025 staat Niemand van Suzan & Freek op positie 400.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 450 in de Top 2000 van 2025?",
    "options": [
      "American Pie — Don McLean",
      "Stop Loving You — Toto",
      "No Surprises — Radiohead",
      "Ik Wil Dansen — Froukje"
    ],
    "correctAnswer": "American Pie — Don McLean",
    "explanation": "In het historische editieoverzicht 2025 staat American Pie van Don McLean op positie 450.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 500 in de Top 2000 van 2025?",
    "options": [
      "Toen Ik Je Zag — Hero",
      "Hometown Glory — Adele",
      "L.A. Woman — Doors",
      "Father Figure — George Michael"
    ],
    "correctAnswer": "Toen Ik Je Zag — Hero",
    "explanation": "In het historische editieoverzicht 2025 staat Toen Ik Je Zag van Hero op positie 500.",
    "category": "Nummers",
    "difficulty": "Gemiddeld",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 600 in de Top 2000 van 2025?",
    "options": [
      "You'll Be In My Heart — Phil Collins",
      "Je Blik Richting Mij — Bankzitters",
      "Noodgeval — Goldband",
      "The Trooper — Iron Maiden"
    ],
    "correctAnswer": "You'll Be In My Heart — Phil Collins",
    "explanation": "In het historische editieoverzicht 2025 staat You'll Be In My Heart van Phil Collins op positie 600.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 700 in de Top 2000 van 2025?",
    "options": [
      "Halo Of Flies — Alice Cooper",
      "Smooth Operator — Sade",
      "One Way Wind — Cats",
      "Teardrop — Massive Attack"
    ],
    "correctAnswer": "Halo Of Flies — Alice Cooper",
    "explanation": "In het historische editieoverzicht 2025 staat Halo Of Flies van Alice Cooper op positie 700.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 800 in de Top 2000 van 2025?",
    "options": [
      "Tubular Bells — Mike Oldfield",
      "Dreams — Cranberries",
      "Liefde Van Later — Herman Van Veen",
      "Lavender — Marillion"
    ],
    "correctAnswer": "Tubular Bells — Mike Oldfield",
    "explanation": "In het historische editieoverzicht 2025 staat Tubular Bells van Mike Oldfield op positie 800.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 900 in de Top 2000 van 2025?",
    "options": [
      "Texas Sun — Khruangbin & Leon Bridges",
      "State Of Independence — Donna Summer",
      "Love And Hate — Michael Kiwanuka",
      "Auto Vliegtuug — Rowwen Hèze"
    ],
    "correctAnswer": "Texas Sun — Khruangbin & Leon Bridges",
    "explanation": "In het historische editieoverzicht 2025 staat Texas Sun van Khruangbin & Leon Bridges op positie 900.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1000 in de Top 2000 van 2025?",
    "options": [
      "Tiny Dancer — Elton John",
      "Son Of A Preacher Man — Dusty Springfield",
      "Dani California — Red Hot Chili Peppers",
      "That's Life — Frank Sinatra"
    ],
    "correctAnswer": "Tiny Dancer — Elton John",
    "explanation": "In het historische editieoverzicht 2025 staat Tiny Dancer van Elton John op positie 1000.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1100 in de Top 2000 van 2025?",
    "options": [
      "Fool To Cry — Rolling Stones",
      "Go Like Elijah — Chi Coltrane",
      "Adagio For Strings — Tiësto",
      "Rebel Rebel — David Bowie"
    ],
    "correctAnswer": "Fool To Cry — Rolling Stones",
    "explanation": "In het historische editieoverzicht 2025 staat Fool To Cry van Rolling Stones op positie 1100.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1200 in de Top 2000 van 2025?",
    "options": [
      "Breakfast In America — Supertramp",
      "Yesterday When I Was Young — Charles Aznavour",
      "Nur Getraumt — Nena",
      "Ik Meen 't — André Hazes"
    ],
    "correctAnswer": "Breakfast In America — Supertramp",
    "explanation": "In het historische editieoverzicht 2025 staat Breakfast In America van Supertramp op positie 1200.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1300 in de Top 2000 van 2025?",
    "options": [
      "Black Magic Woman — Santana",
      "Hijo De La Luna — Mecano",
      "Hallelujah — Lisa Lois",
      "Une Belle Histoire / Een Mooi Verhaal — Alderliefste & Paul de Leeuw"
    ],
    "correctAnswer": "Black Magic Woman — Santana",
    "explanation": "In het historische editieoverzicht 2025 staat Black Magic Woman van Santana op positie 1300.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1400 in de Top 2000 van 2025?",
    "options": [
      "Voor Ik Vergeet — Spinvis",
      "Common People — Pulp",
      "The A Team — Ed Sheeran",
      "The Promise You Made — Cock Robin"
    ],
    "correctAnswer": "Voor Ik Vergeet — Spinvis",
    "explanation": "In het historische editieoverzicht 2025 staat Voor Ik Vergeet van Spinvis op positie 1400.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1500 in de Top 2000 van 2025?",
    "options": [
      "Boogie Wonderland — Earth, Wind & Fire",
      "The Next Episode — Dr. Dre ft. Snoop Dogg",
      "Ride — Twenty One Pilots",
      "Fireflies — Owl City"
    ],
    "correctAnswer": "Boogie Wonderland — Earth, Wind & Fire",
    "explanation": "In het historische editieoverzicht 2025 staat Boogie Wonderland van Earth, Wind & Fire op positie 1500.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1600 in de Top 2000 van 2025?",
    "options": [
      "The Fool On The Hill — Beatles",
      "Cleanin' Out My Closet — Eminem",
      "Calling Elvis — Dire Straits",
      "Dichterbij Dan Ooit — Bløf"
    ],
    "correctAnswer": "The Fool On The Hill — Beatles",
    "explanation": "In het historische editieoverzicht 2025 staat The Fool On The Hill van Beatles op positie 1600.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1700 in de Top 2000 van 2025?",
    "options": [
      "Dancing In The Street — David Bowie & Mick Jagger",
      "Don't Answer Me — Alan Parsons Project",
      "Hungry Heart — Bruce Springsteen",
      "Nescio — Nits"
    ],
    "correctAnswer": "Dancing In The Street — David Bowie & Mick Jagger",
    "explanation": "In het historische editieoverzicht 2025 staat Dancing In The Street van David Bowie & Mick Jagger op positie 1700.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1800 in de Top 2000 van 2025?",
    "options": [
      "Mad World — Tears For Fears",
      "It Must Have Been Love — Roxette",
      "Hollereer — De Jeugd Van Tegenwoordig",
      "Hide In Your Shell — Supertramp"
    ],
    "correctAnswer": "Mad World — Tears For Fears",
    "explanation": "In het historische editieoverzicht 2025 staat Mad World van Tears For Fears op positie 1800.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 1900 in de Top 2000 van 2025?",
    "options": [
      "Fire And Rain — James Taylor",
      "Bicycle Race — Queen",
      "I Don't Live Here Anymore — War On Drugs",
      "Shivers — Ed Sheeran"
    ],
    "correctAnswer": "Fire And Rain — James Taylor",
    "explanation": "In het historische editieoverzicht 2025 staat Fire And Rain van James Taylor op positie 1900.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "Welk nummer en welke artiest stonden op positie 2000 in de Top 2000 van 2025?",
    "options": [
      "Run Like Hell — Pink Floyd",
      "Feeling Good — Michael Bublé",
      "La Vie En Rose — Grace Jones",
      "Wild Places — Duncan Browne"
    ],
    "correctAnswer": "Run Like Hell — Pink Floyd",
    "explanation": "In het historische editieoverzicht 2025 staat Run Like Hell van Pink Floyd op positie 2000.",
    "category": "Nummers",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Top 2000 2025"
  },
  {
    "question": "In welk jaar kwam “Wish You Were Here” van Pink Floyd voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2000"
    ],
    "correctAnswer": "2000",
    "explanation": "In het meegeleverde historische overzicht komt “Wish You Were Here” van Pink Floyd voor het eerst voor in de editie van 2000. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Nothing Else Matters” van Metallica voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2001",
      "1999"
    ],
    "correctAnswer": "2001",
    "explanation": "In het meegeleverde historische overzicht komt “Nothing Else Matters” van Metallica voor het eerst voor in de editie van 2001. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Eye In The Sky” van Alan Parsons Project voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2002",
      "1999",
      "2007"
    ],
    "correctAnswer": "2002",
    "explanation": "In het meegeleverde historische overzicht komt “Eye In The Sky” van Alan Parsons Project voor het eerst voor in de editie van 2002. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “One” van Metallica voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2003",
      "1999",
      "2007",
      "2015"
    ],
    "correctAnswer": "2003",
    "explanation": "In het meegeleverde historische overzicht komt “One” van Metallica voor het eerst voor in de editie van 2003. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Holiday In Spain” van Bløf & Counting Crows voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2004"
    ],
    "correctAnswer": "2004",
    "explanation": "In het meegeleverde historische overzicht komt “Holiday In Spain” van Bløf & Counting Crows voor het eerst voor in de editie van 2004. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Smells Like Teen Spirit” van Nirvana voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2005",
      "1999"
    ],
    "correctAnswer": "2005",
    "explanation": "In het meegeleverde historische overzicht komt “Smells Like Teen Spirit” van Nirvana voor het eerst voor in de editie van 2005. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Telegraph Road” van Dire Straits voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2006",
      "1999",
      "2007"
    ],
    "correctAnswer": "2006",
    "explanation": "In het meegeleverde historische overzicht komt “Telegraph Road” van Dire Straits voor het eerst voor in de editie van 2006. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Creep” van Radiohead voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "1999",
      "2015",
      "2025"
    ],
    "correctAnswer": "2007",
    "explanation": "In het meegeleverde historische overzicht komt “Creep” van Radiohead voor het eerst voor in de editie van 2007. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Fix You” van Coldplay voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2009",
      "1999"
    ],
    "correctAnswer": "2009",
    "explanation": "In het meegeleverde historische overzicht komt “Fix You” van Coldplay voor het eerst voor in de editie van 2009. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Just Breathe” van Pearl Jam voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2010",
      "1999",
      "2007"
    ],
    "correctAnswer": "2010",
    "explanation": "In het meegeleverde historische overzicht komt “Just Breathe” van Pearl Jam voor het eerst voor in de editie van 2010. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Yellow” van Coldplay voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2011",
      "1999",
      "2007",
      "2015"
    ],
    "correctAnswer": "2011",
    "explanation": "In het meegeleverde historische overzicht komt “Yellow” van Coldplay voor het eerst voor in de editie van 2011. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “In The End” van Linkin Park voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2012"
    ],
    "correctAnswer": "2012",
    "explanation": "In het meegeleverde historische overzicht komt “In The End” van Linkin Park voor het eerst voor in de editie van 2012. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Oceaan” van Racoon voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2013",
      "1999"
    ],
    "correctAnswer": "2013",
    "explanation": "In het meegeleverde historische overzicht komt “Oceaan” van Racoon voor het eerst voor in de editie van 2013. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Master Of puppets” van Metallica voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2014",
      "1999",
      "2007"
    ],
    "correctAnswer": "2014",
    "explanation": "In het meegeleverde historische overzicht komt “Master Of puppets” van Metallica voor het eerst voor in de editie van 2014. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Lose Yourself” van Eminem voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "1999",
      "2007",
      "2025"
    ],
    "correctAnswer": "2015",
    "explanation": "In het meegeleverde historische overzicht komt “Lose Yourself” van Eminem voor het eerst voor in de editie van 2015. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “The Sound Of Silence” van Disturbed voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2016"
    ],
    "correctAnswer": "2016",
    "explanation": "In het meegeleverde historische overzicht komt “The Sound Of Silence” van Disturbed voor het eerst voor in de editie van 2016. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Cold Little Heart” van Michael Kiwanuka voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2017",
      "1999"
    ],
    "correctAnswer": "2017",
    "explanation": "In het meegeleverde historische overzicht komt “Cold Little Heart” van Michael Kiwanuka voor het eerst voor in de editie van 2017. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Shallow” van Lady Gaga & Bradley Cooper voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2018",
      "1999",
      "2007"
    ],
    "correctAnswer": "2018",
    "explanation": "In het meegeleverde historische overzicht komt “Shallow” van Lady Gaga & Bradley Cooper voor het eerst voor in de editie van 2018. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Roller Coaster” van Danny Vera voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2019",
      "1999",
      "2007",
      "2015"
    ],
    "correctAnswer": "2019",
    "explanation": "In het meegeleverde historische overzicht komt “Roller Coaster” van Danny Vera voor het eerst voor in de editie van 2019. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Soldier On” van Di-Rect voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2020"
    ],
    "correctAnswer": "2020",
    "explanation": "In het meegeleverde historische overzicht komt “Soldier On” van Di-Rect voor het eerst voor in de editie van 2020. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Voilà” van Barbara Pravi voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2007",
      "2015",
      "2021",
      "1999"
    ],
    "correctAnswer": "2021",
    "explanation": "In het meegeleverde historische overzicht komt “Voilà” van Barbara Pravi voor het eerst voor in de editie van 2021. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Multicolor” van Son Mieux voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2015",
      "2022",
      "1999",
      "2007"
    ],
    "correctAnswer": "2022",
    "explanation": "In het meegeleverde historische overzicht komt “Multicolor” van Son Mieux voor het eerst voor in de editie van 2022. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Tonight” van Son Mieux voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "2023",
      "1999",
      "2007",
      "2015"
    ],
    "correctAnswer": "2023",
    "explanation": "In het meegeleverde historische overzicht komt “Tonight” van Son Mieux voor het eerst voor in de editie van 2023. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In welk jaar kwam “Die With A Smile” van Lady Gaga & Bruno Mars voor het eerst voor in de beschikbare Top 2000-historie (1999–2025)?",
    "options": [
      "1999",
      "2007",
      "2015",
      "2024"
    ],
    "correctAnswer": "2024",
    "explanation": "In het meegeleverde historische overzicht komt “Die With A Smile” van Lady Gaga & Bruno Mars voor het eerst voor in de editie van 2024. Dit zegt iets over de beschikbare lijstjaren, niet over het oorspronkelijke releasejaar.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “S.O.S.” van ABBA volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "S.O.S. van ABBA komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “River Deep Mountain High” van Ike & Tina Turner volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "River Deep Mountain High van Ike & Tina Turner komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “At Seventeen” van Janis Ian volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "At Seventeen van Janis Ian komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Rosanna” van Toto volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Rosanna van Toto komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “In The Dutch Mountains” van Nits volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "In The Dutch Mountains van Nits komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Never Be Clever” van Herman Brood & His Wild Romance volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Never Be Clever van Herman Brood & His Wild Romance komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “The Dock Of The Bay” van Otis Redding volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "The Dock Of The Bay van Otis Redding komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Careless Whisper” van George Michael volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Careless Whisper van George Michael komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Kronenburg Park” van Frank Boeijen volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Kronenburg Park van Frank Boeijen komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “(Everything I Do) I Do It For You” van Bryan Adams volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "(Everything I Do) I Do It For You van Bryan Adams komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “She's A Rainbow” van Rolling Stones volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "She's A Rainbow van Rolling Stones komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Psycho Killer” van Talking Heads volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Psycho Killer van Talking Heads komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Ruthless Queen” van Kayak volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Ruthless Queen van Kayak komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Ben Ik Te Min” van Armand volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Ben Ik Te Min van Armand komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },
  {
    "question": "In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat “Who Wants To Live Forever” van Queen volgens het historische overzicht?",
    "options": [
      "24",
      "25",
      "26",
      "27"
    ],
    "correctAnswer": "27",
    "explanation": "Who Wants To Live Forever van Queen komt in de projectdatabase in alle 27 beschikbare jaargangen (1999–2025) voor.",
    "category": "Top 2000",
    "difficulty": "Moeilijk",
    "sourceTitle": "Top 2000-historisch overzicht 1999–2025 (projectdatabase)",
    "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken",
    "status": "draft",
    "editionScope": "Editiehistorie 1999–2025"
  },

  // Rijssen, Twente en Overijssel: verhalende, lokale Top 2000-vragen.
  {"intro": "Rijssen heeft een eigen muzikale geschiedenis. Harm Agteresch, beter bekend als Harm oet Riessen, werd er geboren en trad later op in programma’s met onder anderen Herman Brood. Die naam duikt ook op in de Top 2000.", "question": "Welk nummer van Herman Brood & His Wild Romance staat in de Top 2000 van 2025 op positie 246?", "options": ["Saturday Night", "Never Be Clever", "My Way", "Als Je Wint"], "correctAnswer": "Saturday Night", "explanation": "Saturday Night staat in de meegeleverde Top 2000-lijst van 2025 op #246. Harm Agteresch uit Rijssen trad volgens de biografische bron op in programma’s met Herman Brood.", "category": "Nummers", "difficulty": "Moeilijk", "sourceTitle": "NPO Radio 2 – Top 2000-statistieken; Streektaalzang – Harm oet Riessen", "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro": "Van Rijssen naar Enschede: gitarist Adje Vandenberg werd in 2018 in de regionale pers genoemd als de enige artiest uit Enschede met noteringen in de Top 2000. Zijn gitaarwerk is ook verbonden aan Whitesnake.", "question": "Welke Whitesnake-klassieker stond in de Top 2000 van 2025 op positie 972?", "options": ["Is This Love", "Here I Go Again", "Still of the Night", "Give Me All Your Love"], "correctAnswer": "Here I Go Again", "explanation": "Here I Go Again staat in de Top 2000 van 2025 op #972. 1Twente beschreef Adje Vandenberg als Enschedeër en noemde het nummer bij zijn Top 2000-noteringen.", "category": "Nummers", "difficulty": "Moeilijk", "sourceTitle": "NPO Radio 2 – Top 2000-statistieken; 1Twente – Adje Vandenberg", "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro": "De gitarist uit Enschede duikt niet alleen op bij Whitesnake. In de Top 2000 staat ook muziek onder zijn eigen bandnaam. Je moet dus goed kijken naar de artiestvermelding.", "question": "Onder welke bandnaam staat ‘Burning Heart’ in de Top 2000 van 2025 vermeld?", "options": ["Whitesnake", "Vandenberg", "Asia", "Foreigner"], "correctAnswer": "Vandenberg", "explanation": "De Top 2000-lijst van 2025 vermeldt Burning Heart van Vandenberg op #1718.", "category": "Artiesten", "difficulty": "Moeilijk", "sourceTitle": "NPO Radio 2 – Top 2000-statistieken; 1Twente – Adje Vandenberg", "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro": "Een oudejaarsavond in Overijssel klinkt net iets anders dan de landelijke lijst. NPO publiceerde ooit een top tien van de Top 2000-stemmers uit Overijssel. De smaak leek sterk op de landelijke top, maar de volgorde verschilde.", "question": "Welk nummer stond in de door NPO gepubliceerde Overijsselse stemmerstop tien op plaats 2?", "options": ["Hotel California – Eagles", "Bohemian Rhapsody – Queen", "Imagine – John Lennon", "Piano Man – Billy Joel"], "correctAnswer": "Hotel California – Eagles", "explanation": "In het regionale overzicht van NPO stond Imagine op 1, Hotel California op 2 en Bohemian Rhapsody op 3.", "category": "Top 2000", "difficulty": "Moeilijk", "sourceTitle": "NPO Radio 2 – Top 10 van stemmers per provincie", "sourceUrl": "https://www.nporadio2.nl/nieuws/top2000/05aa0f44-b4d4-40a0-b7cf-a3ded9d97464/top-10-per-provincie", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro": "In Rijssen kun je de Top 2000 niet alleen op de radio beleven. In het lokale concertarchief stond in december 2025 een avond met live gespeelde Top 2000-muziek.", "question": "In welk Rijssens podium stond ‘Top 2000 Live | Heroes’ volgens het concertarchief van december 2025?", "options": ["Lucky", "Parkgebouw", "De Reggehal", "Cultuurcentrum Het Punt"], "correctAnswer": "Parkgebouw", "explanation": "Het concertarchief vermeldt Top 2000 Live | Heroes op 11 december 2025 in het Parkgebouw in Rijssen.", "category": "Top 2000", "difficulty": "Gemiddeld", "sourceTitle": "Podiuminfo – Concertarchief Rijssen", "sourceUrl": "https://www.podiuminfo.nl/concertarchief/overijssel/rijssen/", "status": "draft", "editionScope": "Permanent"},
  {"intro": "Nog even terug naar de streek. Harm Agteresch groeide uit tot een bekende Rijssense artiest en schrijver. Zijn eerste liedje zorgde in de jaren zeventig voor landelijke bekendheid.", "question": "Hoe heette het eerste liedje dat Harm Agteresch in 1975 schreef?", "options": ["Kruus van de Koo", "De Völle Wille", "Riessen mien stad", "A'j 't miej vroagt"], "correctAnswer": "Kruus van de Koo", "explanation": "De biografische bron over Harm oet Riessen vermeldt dat hij in 1975 zijn eerste liedje Kruus van de Koo schreef.", "category": "Muziekgeschiedenis", "difficulty": "Moeilijk", "sourceTitle": "Streektaalzang – Harm oet Riessen", "sourceUrl": "https://streektaalzang.nl/strk/over/overharn.htm", "status": "draft", "editionScope": "Permanent"},
  {"intro": "Rijssen heeft al decennialang een eigen revue-traditie. Een revue is natuurlijk geen Top 2000-uitzending, maar muziek hoort er wel vanaf het begin bij.", "question": "In welk jaar werd de Rijssense Revue volgens het eigen historieoverzicht opnieuw gestart?", "options": ["1968", "1973", "1978", "1984"], "correctAnswer": "1973", "explanation": "De Rijssense Revue vermeldt donderdag 22 februari 1973 als de herstart van de traditie.", "category": "Muziekgeschiedenis", "difficulty": "Moeilijk", "sourceTitle": "Rijssense Revue – Historie", "sourceUrl": "https://www.rijssenserevue.nl/historie", "status": "draft", "editionScope": "Permanent"},
  {"intro": "Een opvallend regionaal detail: bij de eerste Rijssense Revue kwam de muzikale begeleiding van muzikanten uit de omgeving. De pianist kwam niet uit Rijssen zelf.", "question": "Uit welke plaats kwam pianist Hans Miel, die de eerste Rijssense Revue begeleidde?", "options": ["Wierden", "Holten", "Enter", "Nijverdal"], "correctAnswer": "Wierden", "explanation": "De geschiedenispagina van de Rijssense Revue noemt Hans Miel uit Wierden als pianist bij de muzikale begeleiding.", "category": "Muziekgeschiedenis", "difficulty": "Moeilijk", "sourceTitle": "Rijssense Revue – Historie", "sourceUrl": "https://www.rijssenserevue.nl/historie", "status": "draft", "editionScope": "Permanent"},
  {"intro": "De Overijsselse Top 2000-smaak heeft een paar vaste ankers. In het NPO-overzicht van provinciale stemmers stond één Beatles-tijdgenoot bovenaan, vóór Eagles en Queen.", "question": "Welke artiest stond met ‘Imagine’ bovenaan de Overijsselse stemmerstop tien?", "options": ["John Lennon", "Paul McCartney", "George Harrison", "Elton John"], "correctAnswer": "John Lennon", "explanation": "NPO zette John Lennon met Imagine op nummer 1 in het gepubliceerde overzicht van Overijsselse stemmers.", "category": "Artiesten", "difficulty": "Gemiddeld", "sourceTitle": "NPO Radio 2 – Top 10 van stemmers per provincie", "sourceUrl": "https://www.nporadio2.nl/nieuws/top2000/05aa0f44-b4d4-40a0-b7cf-a3ded9d97464/top-10-per-provincie", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro": "Soms zit de streeklink niet in de artiest, maar in de plek waar je samen naar muziek luistert. Het Rijssens Mannenkoor heeft een lange geschiedenis en werd opgericht voordat de eerste Top 2000 ooit werd uitgezonden.", "question": "In welk jaar werd het Rijssens Mannenkoor opgericht?", "options": ["1919", "1927", "1936", "1948"], "correctAnswer": "1927", "explanation": "Het Rijssens Mannenkoor vermeldt 1927 als oprichtingsjaar; de eerste Top 2000 volgde pas in 1999.", "category": "Muziekgeschiedenis", "difficulty": "Moeilijk", "sourceTitle": "Rijssens Mannenkoor – Het koor", "sourceUrl": "https://www.rijssensmannenkoor.nl/het-koor", "status": "draft", "editionScope": "Permanent"},
  {"intro": "De Top 2000 is een lijst van liedjes, maar achter een bekende titel zitten soms meerdere uitvoeringen en samenwerkingen. Herman Brood is daarvan een mooi voorbeeld.", "question": "Met welke artiest nam Herman Brood ‘Als Je Wint’ op, zoals de artiestvermelding in de Top 2000 van 2025 luidt?", "options": ["Henny Vrienten", "Henk Westbroek", "Ramses Shaffy", "Bouke"], "correctAnswer": "Henny Vrienten", "explanation": "De lijst vermeldt Als Je Wint van Herman Brood & Henny Vrienten op #1561.", "category": "Artiesten", "difficulty": "Moeilijk", "sourceTitle": "Top 2000 2025-dataset", "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken", "status": "draft", "editionScope": "Editiehistorie"},
  {"intro":"Ook Salland en Overijssel leveren Top 2000-materiaal. Hendrik Jan Bökkers kreeg in 2022 de Cultuurprijs Overijssel en is het boegbeeld van de streektaalrockband Bökkers.","question":"Welke notering behaalde ‘Iederene Hef Een Reden’ van Bökkers in de Top 2000 van 2025?","options":["#732","#1045","#1605","#1718"],"correctAnswer":"#732","explanation":"De historische projectdatabase vermeldt Iederene Hef Een Reden op #732 in 2025. Hart van Rijssen beschrijft Hendrik Jan Bökkers en de Cultuurprijs Overijssel.","category":"Nummers","difficulty":"Moeilijk","sourceTitle":"NPO Radio 2 – Top 2000-statistieken; Hart van Rijssen – Cultuurprijzen voor Bökkers en Schaap","sourceUrl":"https://www.nporadio2.nl/top2000/statistieken","status":"draft","editionScope":"Editiehistorie"},
  {"intro":"Een nummer kan in de Top 2000 jaar na jaar op een andere plek terechtkomen. Bij Bökkers’ ‘Iederene Hef Een Reden’ was de sprong tussen twee edities opvallend.","question":"In welk jaar stond ‘Iederene Hef Een Reden’ van Bökkers op positie #1045?","options":["2017","2020","2024","2025"],"correctAnswer":"2024","explanation":"Volgens het historische projectoverzicht stond Iederene Hef Een Reden in 2024 op #1045 en in 2025 op #732.","category":"Top 2000","difficulty":"Moeilijk","sourceTitle":"Top 2000-historisch overzicht 1999–2025 (projectdatabase)","sourceUrl":"https://www.nporadio2.nl/top2000/statistieken","status":"draft","editionScope":"Editiehistorie"},
  {"intro":"‘Kold Bloed’ van Bökkers is een recenter streektaalnummer dat ook zijn weg naar de Top 2000 vond. Het stond niet meteen in de eerste jaren van de lijst.","question":"In welk jaar verscheen ‘Kold Bloed’ voor het eerst in de Top 2000?","options":["2006","2013","2021","2025"],"correctAnswer":"2021","explanation":"Het historische projectoverzicht toont Kold Bloed voor het eerst in 2021, op positie #1448.","category":"Muziekgeschiedenis","difficulty":"Moeilijk","sourceTitle":"Top 2000-historisch overzicht 1999–2025 (projectdatabase)","sourceUrl":"https://www.nporadio2.nl/top2000/statistieken","status":"draft","editionScope":"Editiehistorie"},
  {"intro": "Wie alleen de hoogste regionen kent, mist een hoop mooie details. In de lagere regionen van de Top 2000 duiken bijvoorbeeld meerdere nummers van Herman Brood op.", "question": "Welke Herman Brood-track staat in de Top 2000 van 2025 op #1041?", "options": ["Never Be Clever", "My Way", "Saturday Night", "Als Je Wint"], "correctAnswer": "Never Be Clever", "explanation": "Never Be Clever van Herman Brood & His Wild Romance staat op positie #1041 in de Top 2000 van 2025.", "category": "Nummers", "difficulty": "Moeilijk", "sourceTitle": "Top 2000 2025-dataset", "sourceUrl": "https://www.nporadio2.nl/top2000/statistieken", "status": "draft", "editionScope": "Editiehistorie"},
]

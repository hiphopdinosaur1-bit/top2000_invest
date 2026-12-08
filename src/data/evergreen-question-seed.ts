import type { QuestionSeed } from './question-bank-seed'

// Jaarloze algemene Top 2000- en muziekhistorievragen. Niet gekoppeld aan een specifieke lijsteditie.
export const evergreenQuestionSeeds: QuestionSeed[] = [
  {
    question: 'Waarom kun je de Top 2000-tunes niet officieel downloaden?',
    options: ['Ze bestaan alleen als live-opname', 'NPO mag de tunes niet ter download aanbieden', 'De tunes veranderen ieder uur', 'Ze zijn uitsluitend voor presentatoren bedoeld'],
    correctAnswer: 'NPO mag de tunes niet ter download aanbieden',
    explanation: 'NPO Radio 2 geeft aan dat de tunes niet ter download aangeboden mogen worden.',
    category: 'Top 2000', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen over de Top 2000', sourceUrl: 'https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000', status: 'draft', editionScope: 'Altijd'
  },
  {
    question: 'Waarvandaan wordt de Top 2000 sinds 2010 uitgezonden?',
    options: ['De studio op het Media Park', 'Het Top 2000 Café in Beeld & Geluid', 'De Heineken Music Hall', 'De Wisseloord Studios'],
    correctAnswer: 'Het Top 2000 Café in Beeld & Geluid',
    explanation: 'NPO Radio 2 vermeldt dat de uitzending sinds 2010 vanuit het Top 2000 Café in Beeld & Geluid komt.',
    category: 'Top 2000', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Top 2000 geschiedenis', sourceUrl: 'https://www.nporadio2.nl/nieuws/npo-radio-2/e3207db3-0028-4db6-926d-af328ecad008/top-2000-geschiedenis', status: 'draft', editionScope: 'Altijd'
  },
  {
    intro: 'De lijst wordt ieder jaar opnieuw samengesteld. De keuze ligt niet bij een vaste vakjury.',
    question: 'Wie bepaalt welke nummers in de Top 2000 terechtkomen?',
    options: ['Een vaste jury van muziekjournalisten', 'De luisteraars / het publiek via de jaarlijkse stemronde', 'De dj’s van NPO Radio 2', 'De Nederlandse platenmaatschappijen'],
    correctAnswer: 'De luisteraars / het publiek via de jaarlijkse stemronde',
    explanation: 'De Top 2000 wordt jaarlijks samengesteld door het publiek.',
    category: 'Top 2000', difficulty: 'Makkelijk', sourceTitle: 'NPO – Uitzending 27e NPO Radio 2 Top 2000 is begonnen', sourceUrl: 'https://npo.nl/pers/persberichten-en-publicaties/uitzending-27e-npo-radio-2-top-2000-is-begonnen', status: 'draft', editionScope: 'Altijd'
  },
  {
    question: 'Welk album van The Who bevat de nummers Overture en Pinball Wizard?',
    options: ['Quadrophenia', 'Tommy', 'Who’s Next', 'The Who Sell Out'],
    correctAnswer: 'Tommy',
    explanation: 'Beide nummers staan op Tommy, het album uit 1969.',
    category: 'Muziekgeschiedenis', difficulty: 'Gemiddeld', sourceTitle: 'The Who – Tommy (officiële discografie)', sourceUrl: 'https://www.thewho.com/music/tommy/', status: 'draft', editionScope: 'Altijd'
  },
  {
    question: 'In welke stad namen The Who het album Tommy grotendeels op?',
    options: ['Liverpool', 'Londen', 'Manchester', 'Birmingham'],
    correctAnswer: 'Londen',
    explanation: 'The Who vermeldt de opnamesessies in IBC Studios in Londen.',
    category: 'Muziekgeschiedenis', difficulty: 'Moeilijk', sourceTitle: 'The Who – Tommy (officiële discografie)', sourceUrl: 'https://www.thewho.com/music/tommy/', status: 'draft', editionScope: 'Altijd'
  },
  {
    intro: 'Een klassiek album dat eerst live werd uitgeprobeerd voordat de studioversie definitief werd.',
    question: 'Welk Pink Floyd-album werd in maart 1973 uitgebracht?',
    options: ['Wish You Were Here', 'Animals', 'The Dark Side of the Moon', 'The Wall'],
    correctAnswer: 'The Dark Side of the Moon',
    explanation: 'De officiële Pink Floyd-discografie vermeldt de release in maart 1973.',
    category: 'Muziekgeschiedenis', difficulty: 'Makkelijk', sourceTitle: 'Pink Floyd – The Dark Side of the Moon (officiële discografie)', sourceUrl: 'https://www.pinkfloyd.com/albums/the-dark-side-of-the-moon/', status: 'draft', editionScope: 'Altijd'
  },
  {
    question: 'Welk nummer opent het album The Dark Side of the Moon?',
    options: ['Money', 'Time', 'Speak to Me', 'Us and Them'],
    correctAnswer: 'Speak to Me',
    explanation: 'Speak to Me is het openingsnummer op de officiële tracklist.',
    category: 'Nummers', difficulty: 'Gemiddeld', sourceTitle: 'Pink Floyd – The Dark Side of the Moon (officiële discografie)', sourceUrl: 'https://www.pinkfloyd.com/albums/the-dark-side-of-the-moon/', status: 'draft', editionScope: 'Altijd'
  },
  {
    question: 'Wie produceerde het album Tommy van The Who?',
    options: ['George Martin', 'Kit Lambert', 'Glyn Johns', 'Phil Spector'],
    correctAnswer: 'Kit Lambert',
    explanation: 'The Who vermeldt Kit Lambert als producer van Tommy.',
    category: 'Artiesten', difficulty: 'Moeilijk', sourceTitle: 'The Who – Tommy (officiële discografie)', sourceUrl: 'https://www.thewho.com/music/tommy/', status: 'draft', editionScope: 'Altijd'
  }
]

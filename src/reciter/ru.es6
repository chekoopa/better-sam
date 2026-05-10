const DICTIONARY = {
  'ПРИВЕТ': 'PRIY5VEHT',
  'МИР': 'MIY5R',
  'ДА': 'DAA5',
  'НЕТ': 'NYEHT',
  'КАК': 'KAA5K',
  'ДЕЛА': 'DYELAA5',
};

const LETTER_TO_PHONEME = {
  'а': ['AA'],
  'б': ['B'],
  'в': ['V'],
  'г': ['G'],
  'д': ['D'],
  'е': ['Y', 'EH'],
  'ё': ['Y', 'OW'],
  'ж': ['ZH'],
  'з': ['Z'],
  'и': ['IY'],
  'й': ['Y'],
  'к': ['K'],
  'л': ['L'],
  'м': ['M'],
  'н': ['N'],
  'о': ['OH'],
  'п': ['P'],
  'р': ['R'],
  'с': ['S'],
  'т': ['T'],
  'у': ['UW'],
  'ф': ['F'],
  'х': ['/X'],
  'ц': ['T', 'S'],
  'ч': ['CH'],
  'ш': ['SH'],
  'щ': ['SH'],
  'ъ': [],
  'ы': ['IH'],
  'ь': [],
  'э': ['EH'],
  'ю': ['Y', 'UW'],
  'я': ['Y', 'AA'],
};

const VOWELS = new Set([
  'IY', 'IH', 'EH', 'AE', 'AA', 'AH', 'AO', 'UH', 'AX', 'IX',
  'ER', 'UX', 'OH', 'EY', 'AY', 'OY', 'AW', 'OW', 'UW',
]);

function applyDefaultStress(phonemes) {
  let stressed = false;
  return phonemes.map((phoneme) => {
    if (!stressed && VOWELS.has(phoneme)) {
      stressed = true;
      return `${phoneme}5`;
    }
    return phoneme;
  });
}

function wordToPhonemes(word) {
  const upperWord = word.toUpperCase();
  if (DICTIONARY[upperWord]) {
    return DICTIONARY[upperWord];
  }

  const source = word.toLowerCase();
  const phonemes = [];
  for (let i = 0; i < source.length; i++) {
    const mapped = LETTER_TO_PHONEME[source[i]];
    if (!mapped) {
      continue;
    }
    for (let j = 0; j < mapped.length; j++) {
      phonemes.push(mapped[j]);
    }
  }

  if (phonemes.length === 0) {
    return '';
  }
  return applyDefaultStress(phonemes).join('');
}

export default function TextToPhonemesRu(input) {
  if (!input) {
    return '';
  }
  return wordToPhonemes(input);
}


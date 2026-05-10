const DICTIONARY = {
  'ПРИВЕТ': 'PRIY5VEHT',
  'МИР': 'MIY5R',
  'ДА': 'DAA5',
  'НЕТ': 'NYEHT',
  'КАК': 'KAA5K',
  'ДЕЛА': 'DYELAA5',
  'ЧТО': 'CHTOH5',
  'ЭТО': 'EHTOH5',
  'ТЕСТ': 'TEH5ST',
};

const BASE_LETTER_TO_PHONEME = {
  'а': ['AA'],
  'б': ['B'],
  'в': ['V'],
  'г': ['G'],
  'д': ['D'],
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
  'ъ': ['Q'],
  'ы': ['IH'],
  'ь': ['Q'],
  'э': ['EH'],
};

const VOWELS = new Set([
  'IY', 'IH', 'EH', 'AE', 'AA', 'AH', 'AO', 'UH', 'AX', 'IX',
  'ER', 'UX', 'OH', 'EY', 'AY', 'OY', 'AW', 'OW', 'UW',
]);

const JOTATED = {
  'е': 'EH',
  'ё': 'OW',
  'ю': 'UW',
  'я': 'AA',
};

const FINAL_DEVOICE = {
  'B': 'P',
  'V': 'F',
  'G': 'K',
  'D': 'T',
  'Z': 'S',
  'ZH': 'SH',
};

const CYRILLIC_VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я']);

function isVowelChar(char) {
  return CYRILLIC_VOWELS.has(char);
}

function mapJotatedLetter(source, i) {
  const ch = source[i];
  const base = JOTATED[ch];
  if (!base) {
    return null;
  }

  const prev = source[i - 1];
  if (!prev || isVowelChar(prev) || prev === 'ь' || prev === 'ъ' || prev === 'й') {
    return ['Y', base];
  }
  return [base];
}

function devoicingAtWordEnd(phonemes) {
  if (phonemes.length === 0) {
    return phonemes;
  }
  const last = phonemes[phonemes.length - 1];
  if (FINAL_DEVOICE[last]) {
    phonemes[phonemes.length - 1] = FINAL_DEVOICE[last];
  }
  return phonemes;
}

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
    const jotated = mapJotatedLetter(source, i);
    const mapped = jotated || BASE_LETTER_TO_PHONEME[source[i]];
    if (!mapped) {
      continue;
    }
    for (let j = 0; j < mapped.length; j++) {
      phonemes.push(mapped[j]);
    }
  }

  devoicingAtWordEnd(phonemes);
  // Remove helper glottal separators after contextual processing.
  const cleaned = phonemes.filter((value) => value !== 'Q');

  if (cleaned.length === 0) {
    return '';
  }
  return applyDefaultStress(cleaned).join('');
}

export default function TextToPhonemesRu(input) {
  if (!input) {
    return '';
  }
  return wordToPhonemes(input);
}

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
  'ПРЯЖКА': 'PRYAA5SHKAA',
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
const ACCENT = '\u0301';
const SOFTENING_TRIGGERS = new Set(['ь', 'е', 'ё', 'и', 'ю', 'я']);
const SOFTENABLE_CONSONANTS = new Set([
  'B', 'V', 'G', 'D', 'Z', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'F'
]);

const VOICED_OBSTRUENTS = new Set(['B', 'V', 'G', 'D', 'Z', 'ZH']);
const VOICELESS_OBSTRUENTS = new Set(['P', 'F', 'K', 'T', 'S', 'SH']);
const VOICED_TO_VOICELESS = {
  B: 'P',
  V: 'F',
  G: 'K',
  D: 'T',
  Z: 'S',
  ZH: 'SH',
};
const VOICELESS_TO_VOICED = {
  P: 'B',
  F: 'V',
  K: 'G',
  T: 'D',
  S: 'Z',
  SH: 'ZH',
};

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

function mapShchaLetter(source, i) {
  if (source[i] !== 'щ') {
    return null;
  }
  const next = source[i + 1];
  if (next && CYRILLIC_VOWELS.has(next)) {
    return ['SH', 'Y'];
  }
  return ['SH'];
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

function applyConsonantAssimilation(phonemes) {
  for (let i = 0; i < phonemes.length - 1; i++) {
    const left = phonemes[i];
    const right = phonemes[i + 1];
    if (VOICED_OBSTRUENTS.has(left) && VOICELESS_OBSTRUENTS.has(right)) {
      phonemes[i] = VOICED_TO_VOICELESS[left];
      continue;
    }
    if (VOICELESS_OBSTRUENTS.has(left) && VOICED_OBSTRUENTS.has(right)) {
      phonemes[i] = VOICELESS_TO_VOICED[left];
    }
  }
  return phonemes;
}

function applyDefaultStress(phonemes, stressedIndex) {
  if (stressedIndex >= 0 && stressedIndex < phonemes.length && VOWELS.has(phonemes[stressedIndex])) {
    return phonemes.map((phoneme, index) => (index === stressedIndex ? `${phoneme}5` : phoneme));
  }
  let stressed = false;
  return phonemes.map((phoneme) => {
    if (!stressed && VOWELS.has(phoneme)) {
      stressed = true;
      return `${phoneme}5`;
    }
    return phoneme;
  });
}

function maybeSoftenConsonant(source, i, mapped, phonemes) {
  if (!mapped || mapped.length === 0) {
    return;
  }
  const nextChar = source[i + 1];
  if (!nextChar || !SOFTENING_TRIGGERS.has(nextChar)) {
    return;
  }
  const lastMapped = mapped[mapped.length - 1];
  if (!SOFTENABLE_CONSONANTS.has(lastMapped)) {
    return;
  }
  if (phonemes[phonemes.length - 1] === 'Y') {
    return;
  }
  phonemes.push('Y');
}

function wordToPhonemes(word) {
  const upperWord = word.toUpperCase();
  if (DICTIONARY[upperWord]) {
    return DICTIONARY[upperWord];
  }

  const source = word.toLowerCase();
  const phonemes = [];
  let stressedIndex = -1;
  for (let i = 0; i < source.length; i++) {
    if (source[i] === ACCENT) {
      const candidate = phonemes.length - 1;
      if (candidate >= 0 && VOWELS.has(phonemes[candidate])) {
        stressedIndex = candidate;
      }
      continue;
    }
    const shcha = mapShchaLetter(source, i);
    if (shcha) {
      for (let j = 0; j < shcha.length; j++) {
        phonemes.push(shcha[j]);
      }
      continue;
    }
    const jotated = mapJotatedLetter(source, i);
    const mapped = jotated || BASE_LETTER_TO_PHONEME[source[i]];
    if (!mapped) {
      continue;
    }
    for (let j = 0; j < mapped.length; j++) {
      phonemes.push(mapped[j]);
    }
    maybeSoftenConsonant(source, i, mapped, phonemes);
  }

  applyConsonantAssimilation(phonemes);
  devoicingAtWordEnd(phonemes);
  // Remove helper glottal separators after contextual processing.
  const cleaned = [];
  let cleanedStressIndex = stressedIndex;
  for (let i = 0; i < phonemes.length; i++) {
    if (phonemes[i] === 'Q') {
      if (stressedIndex > i) {
        cleanedStressIndex--;
      }
      continue;
    }
    cleaned.push(phonemes[i]);
  }

  if (cleaned.length === 0) {
    return '';
  }
  return applyDefaultStress(cleaned, cleanedStressIndex).join('');
}

export default function TextToPhonemesRu(input) {
  if (!input) {
    return '';
  }
  return wordToPhonemes(input);
}

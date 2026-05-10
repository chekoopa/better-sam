import TextToPhonemes from './reciter.es6';
import TextToPhonemesRu from './ru.es6';

const TOKENIZER = /[A-Za-z]+(?:'[A-Za-z]+)?|[А-Яа-яЁё]+|[0-9]+|\s+|[^A-Za-zА-Яа-яЁё0-9\s]+/g;
const CYRILLIC_RE = /[А-Яа-яЁё]/;
const LATIN_RE = /[A-Za-z]/;
const NUMBER_RE = /^[0-9]+$/;

const isCyrillic = (token) => CYRILLIC_RE.test(token);
const isLatin = (token) => LATIN_RE.test(token);
const isNumber = (token) => NUMBER_RE.test(token);
const PHONEME_PUNCT = {
  '.': '.',
  '?': '?',
  ',': ',',
  '-': '-',
  '!': '?',
  ':': ',',
  ';': ',',
  '…': '--',
};
const SPACE_RE = /^\s+$/;
const PUNCT_RE = /^[^A-Za-zА-Яа-яЁё0-9\s]+$/;
const WORD_LANG = {
  en: 'en',
  ru: 'ru',
};
const PARSER_SAFE_RE = /[A-Z0-9*.,?\/\-\s]/;

function tokenize(input) {
  const tokens = input.match(TOKENIZER);
  return tokens || [];
}

function normalizeWordChunk(chunk) {
  return (chunk || '').trim();
}

function getTokenKind(token) {
  if (isCyrillic(token)) {
    return WORD_LANG.ru;
  }
  if (isLatin(token) || isNumber(token)) {
    return WORD_LANG.en;
  }
  if (SPACE_RE.test(token)) {
    return 'space';
  }
  if (PUNCT_RE.test(token)) {
    return 'punct';
  }
  return 'unknown';
}

function convertToken(token, kind) {
  if (kind === WORD_LANG.ru) {
    return normalizeWordChunk(TextToPhonemesRu(token));
  }
  if (kind === WORD_LANG.en) {
    return normalizeWordChunk(TextToPhonemes(token));
  }
  if (kind === 'space') {
    return ' ';
  }
  if (kind === 'punct') {
    if (PHONEME_PUNCT[token]) {
      return PHONEME_PUNCT[token];
    }
    if (token === '...') {
      return '--';
    }
    // Punctuation clusters fallback: map known chars and concatenate.
    let output = '';
    for (let i = 0; i < token.length; i++) {
      output += PHONEME_PUNCT[token[i]] || '';
    }
    return output;
  }
  return '';
}

function shouldInsertBoundaryPause(prevWordKind, nextWordKind, boundaryTokenKind) {
  if (!prevWordKind || !nextWordKind) {
    return false;
  }
  if (prevWordKind === nextWordKind) {
    return false;
  }
  // Only insert when words are adjacent with no explicit separator in source.
  return boundaryTokenKind === null;
}

export function TextToPhonemesMixedDetailed(input, options = {}) {
  if (!input) {
    return { phonemes: '', trace: [] };
  }
  const opts = options || {};
  const tokens = tokenize(input);
  let phonemes = '';
  const trace = [];
  let prevWordKind = null;
  let betweenWordTokenKind = null;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const kind = getTokenKind(token);
    const emitted = convertToken(token, kind);

    if (kind === WORD_LANG.en || kind === WORD_LANG.ru) {
      if (opts.boundaryPause !== false
        && shouldInsertBoundaryPause(prevWordKind, kind, betweenWordTokenKind)) {
        phonemes += ' ';
        trace.push({
          token: '<boundary>',
          kind: 'boundary',
          emitted: ' ',
        });
      }
      prevWordKind = kind;
      betweenWordTokenKind = null;
    } else {
      betweenWordTokenKind = kind;
    }

    phonemes += emitted;
    trace.push({
      token: token,
      kind: kind,
      emitted: emitted,
    });
  }

  let safePhonemes = '';
  for (let i = 0; i < phonemes.length; i++) {
    if (PARSER_SAFE_RE.test(phonemes[i])) {
      safePhonemes += phonemes[i];
    }
  }

  return { phonemes: safePhonemes, trace };
}

export default function TextToPhonemesMixed(input, options) {
  return TextToPhonemesMixedDetailed(input, options).phonemes;
}

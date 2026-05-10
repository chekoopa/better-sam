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
};

function tokenize(input) {
  const tokens = input.match(TOKENIZER);
  return tokens || [];
}

function convertToken(token) {
  if (isCyrillic(token)) {
    return TextToPhonemesRu(token);
  }
  if (isLatin(token) || isNumber(token)) {
    return TextToPhonemes(token);
  }
  if (/^\s+$/.test(token)) {
    return ' ';
  }
  if (PHONEME_PUNCT[token]) {
    return PHONEME_PUNCT[token];
  }
  return '';
}

export default function TextToPhonemesMixed(input) {
  if (!input) {
    return '';
  }
  const tokens = tokenize(input);
  let output = '';
  for (let i = 0; i < tokens.length; i++) {
    output += convertToken(tokens[i]);
  }
  return output;
}

import { assert } from 'chai'
import SamJs from '../../src/index.es6';
import loadFixture from '../fixture-reader.js';

describe('reciter/ru-mixed listening smoke', () => {
  const fixtures = loadFixture('reciter/fixtures/ru-mixed-listening.json');

  fixtures.forEach((row) => {
    it(`should render non-empty buffer for [${row.mode}] "${row.input}"`, () => {
      const opts = row.mode === 'ru' ? {lang: 'ru'} : {mixed: true};
      const sam = new SamJs(opts);
      const buffer = sam.buf8(row.input);
      assert.instanceOf(buffer, Uint8Array);
      assert.isAbove(buffer.length, 0);
    });
  });
});


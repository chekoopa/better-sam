import { assert } from 'chai'
import SamJs from '../../src/index.es6';
import loadFixture from '../fixture-reader.js';

describe('reciter/ru-mixed fixtures', () => {
  const fixtures = loadFixture('reciter/fixtures/ru-mixed.json');

  fixtures.forEach((row) => {
    it(`should convert [${row.mode}] "${row.input}"`, () => {
      const actual = row.mode === 'ru'
        ? SamJs.convertRu(row.input)
        : SamJs.convertMixed(row.input);
      assert.equal(actual, row.output);
    });
  });
});


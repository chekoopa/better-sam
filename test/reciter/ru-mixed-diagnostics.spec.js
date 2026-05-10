import { assert } from 'chai'
import SamJs from '../../src/index.es6';
import loadFixture from '../fixture-reader.js';

describe('reciter/ru-mixed diagnostics fixtures', () => {
  const fixtures = loadFixture('reciter/fixtures/ru-mixed-diagnostics.json');

  fixtures.forEach((row) => {
    it(`should provide diagnostics for "${row.input}"`, () => {
      const result = SamJs.convertMixedDetailed(row.input, row.options || {});
      assert.isObject(result);
      assert.equal(result.phonemes, row.phonemes);
      assert.isArray(result.trace);

      const kinds = result.trace.map((item) => item.kind);
      const tokens = result.trace.map((item) => item.token);
      const emitted = result.trace.map((item) => item.emitted);

      assert.deepEqual(kinds, row.kinds);
      assert.deepEqual(tokens, row.tokens);
      assert.deepEqual(emitted, row.emitted);
    });
  });
});


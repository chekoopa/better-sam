import { assert } from 'chai'
import TextToPhonemesRu from '../../src/reciter/ru.es6';

describe('reciter/ru.es6', () => {
  it('uses dictionary entry when available', () => {
    assert.equal(TextToPhonemesRu('привет'), 'PRIY5VEHT');
  });
  it('uses extended dictionary entries', () => {
    assert.equal(TextToPhonemesRu('спасибо'), 'SPAASIY5BAA');
    assert.equal(TextToPhonemesRu('сегодня'), 'SYEHGOHDNYAA5');
    assert.equal(TextToPhonemesRu('пожалуйста'), 'PAAZHAA5LUWYSTAA');
  });

  it('applies jotation at word start for е', () => {
    const value = TextToPhonemesRu('елка');
    assert.isTrue(value.startsWith('YEH'));
  });

  it('devoices word-final obstruent', () => {
    const value = TextToPhonemesRu('глаз');
    assert.isTrue(value.endsWith('S'));
  });

  it('assimilates voicing in consonant clusters', () => {
    const value = TextToPhonemesRu('сдать');
    assert.isTrue(value.startsWith('Z'));
  });

  it('respects explicit combining stress mark', () => {
    const value = TextToPhonemesRu('молоко\u0301');
    assert.match(value, /OH5/);
  });

  it('softens consonant before front vowel', () => {
    const value = TextToPhonemesRu('дело');
    assert.match(value, /^DYEH/);
  });

  it('softens consonant before soft sign', () => {
    const value = TextToPhonemesRu('мель');
    assert.include(value, 'LY');
  });

  it('maps щ as softened SH cluster', () => {
    const value = TextToPhonemesRu('щука');
    assert.isTrue(value.startsWith('SHY'));
  });

  it('maps terminal щ without extra softness', () => {
    const value = TextToPhonemesRu('плащ');
    assert.isTrue(value.endsWith('SH'));
  });
});

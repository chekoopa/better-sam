import { assert } from 'chai'

import SamJs from '../src/index.es6';

describe('index.es6', () => {
  describe('SamJs', () => {
    it('should have method buf8', () => {
      const sam = new SamJs({});
      assert.isDefined(sam.buf8);
    })
    it('should have method buf32', () => {
      const sam = new SamJs({});
      assert.isDefined(sam.buf32);
    })
    it('should have method speak', () => {
      const sam = new SamJs({});
      assert.isDefined(sam.speak);
    })
    it('should speak', () => {
      let bufferLength, setBuffer
      const source = {
        buffer: {
          set (buffer) {
            assert.strictEqual(buffer, soundBuffer)
          }
        },
        connect (destination) {
          assert.strictEqual(destination, context.destination)
        },
        start (when) {
          assert.strictEqual(when, 0)
          assert.notEqual(setBuffer, undefined)
          assert.strictEqual(setBuffer.length, bufferLength)
          assert.notEqual(this.onended, undefined)
          this.onended()
        }
      };
      const context = {
        createBufferSource () {
          return source
        },
        createBuffer(numberOfChannels, length, sampleRate) {
          bufferLength = length
          assert.strictEqual(numberOfChannels, 1)
          assert.notEqual(length, 0)
          assert.strictEqual(sampleRate, 22050)
          return soundBuffer
        },
        destination: {}
      };
      const soundBuffer = {
        getChannelData (channel) {
          assert.strictEqual(channel, 0)
          return setBuffer = []
        }
      };
      global.AudioContext = function () {
        return context
      }

      const sam = new SamJs({});
      return sam.speak('/HEHLOW').then(
        () => {
          delete global.AudioContext
        },
        (e) => {
          delete global.AudioContext
          console.log(e)
          assert.fail('Failed to play.');
        });
    })
  });
  it('should have method download', () => {
    const sam = new SamJs({});
    assert.isDefined(sam.download);
  })
  it('should expose russian and mixed converters', () => {
    assert.isDefined(SamJs.convertRu);
    assert.isDefined(SamJs.convertMixed);
    assert.isDefined(SamJs.convertMixedDetailed);
  })
  it('should convert mixed english and russian text', () => {
    const result = SamJs.convertMixed('Hello, мир!');
    assert.isString(result);
    assert.notEqual(result.length, 0);
    assert.include(result, ',');
    assert.include(result, '?');
  })
  it('should render buffer for mixed english and russian text', () => {
    const sam = new SamJs({mixed: true});
    const buffer = sam.buf8('Hello, мир!');
    assert.instanceOf(buffer, Uint8Array);
    assert.notEqual(buffer.length, 0);
  })
  it('should auto-detect cyrillic and render buffer without mixed option', () => {
    const sam = new SamJs({});
    const buffer = sam.buf8('Привет');
    assert.instanceOf(buffer, Uint8Array);
    assert.notEqual(buffer.length, 0);
  })
  it('should apply russian jotation for word-initial е', () => {
    const result = SamJs.convertRu('елка');
    assert.isTrue(result.startsWith('YEH'));
  })
  it('should devoice final consonant for russian words', () => {
    const result = SamJs.convertRu('глаз');
    assert.isTrue(result.endsWith('S'));
  })
  it('should insert boundary pause between adjacent EN and RU words', () => {
    const result = SamJs.convertMixed('Helloмир');
    assert.include(result, ' ');
  })
  it('should provide mixed conversion diagnostics', () => {
    const result = SamJs.convertMixedDetailed('Hello мир!');
    assert.isObject(result);
    assert.isString(result.phonemes);
    assert.isArray(result.trace);
    assert.isTrue(result.trace.some((item) => item.kind === 'en'));
    assert.isTrue(result.trace.some((item) => item.kind === 'ru'));
    assert.isTrue(result.trace.some((item) => item.kind === 'punct'));
  })
});

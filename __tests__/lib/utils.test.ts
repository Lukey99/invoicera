import { cn } from '../../lib/utils';

describe('utils', () => {
  describe('cn', () => {
    it('merges class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
    });

    it('handles conditional classes', () => {
      expect(cn('class1', true && 'class2', false && 'class3')).toBe('class1 class2');
    });

    it('handles undefined and null values', () => {
      expect(cn('class1', undefined, null, 'class2')).toBe('class1 class2');
    });

    it('handles empty strings', () => {
      expect(cn('class1', '', 'class2')).toBe('class1 class2');
    });

    it('handles arrays of classes', () => {
      expect(cn(['class1', 'class2'], 'class3')).toBe('class1 class2 class3');
    });

    it('handles objects with boolean values', () => {
      expect(
        cn({
          class1: true,
          class2: false,
          class3: true,
        })
      ).toBe('class1 class3');
    });

    it('handles mixed inputs', () => {
      expect(
        cn(
          'class1',
          ['class2', 'class3'],
          {
            class4: true,
            class5: false,
          },
          'class6'
        )
      ).toBe('class1 class2 class3 class4 class6');
    });

    it('handles no arguments', () => {
      expect(cn()).toBe('');
    });

    it('handles only falsy values', () => {
      expect(cn(false, null, undefined, '')).toBe('');
    });

    it('handles complex mixed inputs', () => {
      expect(
        cn(
          'class1',
          ['class2', 'class3'],
          {
            class4: true,
            class5: false,
            class6: 0,
            class7: 1,
          },
          'class8',
          false && 'class9',
          true && 'class10'
        )
      ).toBe('class1 class2 class3 class4 class7 class8 class10');
    });
  });
});

// __tests__/noteColors.test.ts
import { NOTE_COLORS } from '../constants/noteColors';
import { NoteColor } from '../lib/types';

describe('NOTE_COLORS', () => {
  const requiredColors: NoteColor[] = ['default', 'yellow', 'teal', 'pink', 'purple', 'blue', 'red', 'orange', 'gray'];

  test('contains all 9 colors', () => {
    expect(Object.keys(NOTE_COLORS)).toHaveLength(9);
  });

  test.each(requiredColors)('color %s has bg and darkBg', (color) => {
    expect(NOTE_COLORS[color].bg).toMatch(/^#/);
    expect(NOTE_COLORS[color].darkBg).toMatch(/^#/);
  });
});

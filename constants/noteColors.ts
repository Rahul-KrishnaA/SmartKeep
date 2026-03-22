import { NoteColor } from '../lib/types';

export const NOTE_COLORS: Record<NoteColor, { bg: string; darkBg: string; label: string }> = {
  default: { bg: '#FFFFFF', darkBg: '#1F2937', label: 'Default' },
  yellow:  { bg: '#FFF176', darkBg: '#7C6F00', label: 'Yellow' },
  teal:    { bg: '#CCFF90', darkBg: '#1B5E20', label: 'Green' },
  pink:    { bg: '#F8BBD9', darkBg: '#880E4F', label: 'Pink' },
  purple:  { bg: '#E1BEE7', darkBg: '#4A148C', label: 'Purple' },
  blue:    { bg: '#BBDEFB', darkBg: '#0D47A1', label: 'Blue' },
  red:     { bg: '#FFCDD2', darkBg: '#B71C1C', label: 'Red' },
  orange:  { bg: '#FFE0B2', darkBg: '#E65100', label: 'Orange' },
  gray:    { bg: '#CFD8DC', darkBg: '#37474F', label: 'Gray' },
};

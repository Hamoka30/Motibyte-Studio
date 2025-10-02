
import { LightingStyle, CameraPerspective } from './types';

export const LIGHTING_STYLES: { value: LightingStyle; label: string }[] = [
  { value: 'Natural Light', label: 'ڕووناکی سروشتی' },
  { value: 'Studio Light', label: 'ڕووناکی ستۆدیۆ' },
  { value: 'Golden Hour', label: 'کاتی زێڕین' },
  { value: 'Blue Hour', label: 'کاتی شین' },
  { value: 'Cinematic', label: 'سینەمایی' },
  { value: 'Dramatic', label: 'دراماتیک' },
];

export const CAMERA_PERSPECTIVES: { value: CameraPerspective; label: string }[] = [
  { value: 'Front View', label: 'دیمەنی پێشەوە' },
  { value: 'Top View', label: 'دیمەنی سەرەوە' },
  { value: 'Side View', label: 'دیمەنی لاتەنیشت' },
  { value: '45° Angle', label: 'گۆشەی ٤٥ پلە' },
  { value: 'Close-up', label: 'لێکنزیک' },
  { value: 'Macro Shot', label: 'گرتەی ماکرۆ' },
];

import { Dimensions, PixelRatio, Platform, StatusBar } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Базовый размер дизайна (iPhone 14 - 390x844)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// Масштаб относительно базового дизайна
const widthScale = SCREEN_WIDTH / BASE_WIDTH;
const heightScale = SCREEN_HEIGHT / BASE_HEIGHT;

/**
 * Адаптивная ширина (в процентах от экрана)
 */
export const wp = (percentage: number): number => {
  return PixelRatio.roundToNearestPixel((SCREEN_WIDTH * percentage) / 100);
};

/**
 * Адаптивная высота (в процентах от экрана)
 */
export const hp = (percentage: number): number => {
  return PixelRatio.roundToNearestPixel((SCREEN_HEIGHT * percentage) / 100);
};

/**
 * Адаптивный размер (масштабируется по ширине)
 * Используй для: padding, margin, borderRadius, иконки
 */
export const s = (size: number): number => {
  const newSize = size * widthScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Адаптивный размер шрифта
 * Ограничен множителем 1.15 чтобы на больших экранах текст не был огромным
 */
export const fs = (size: number): number => {
  const scale = Math.min(widthScale, 1.15);
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Адаптивная высота с учётом соотношения сторон
 * Используй для: высота карточек, модалов
 */
export const hs = (size: number): number => {
  const newSize = size * heightScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Определение типа устройства
export const isSmallDevice = SCREEN_WIDTH < 375;
export const isMediumDevice = SCREEN_WIDTH >= 375 && SCREEN_WIDTH < 414;
export const isLargeDevice = SCREEN_WIDTH >= 414;
export const isTablet = SCREEN_WIDTH >= 768;

// Размеры экрана
export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};

// Высота статус бара
export const STATUS_BAR_HEIGHT = Platform.select({
  ios: 0, // SafeAreaView handles this
  android: StatusBar.currentHeight || 24,
  default: 0,
});



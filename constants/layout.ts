import { s, fs, wp, isSmallDevice, isLargeDevice, isTablet } from '@/utils/responsive';

// Отступы экрана
export const SCREEN_PADDING = isSmallDevice ? s(12) : isLargeDevice ? s(20) : s(16);

// Размеры компонентов
export const SIZES = {
  // Карточка задачи
  taskCard: {
    padding: s(14),
    borderRadius: s(12),
    marginBottom: s(10),
  },
  
  // Колонка Kanban
  kanbanColumn: {
    width: isTablet ? s(300) : wp(75),
    marginRight: s(12),
    padding: s(12),
    borderRadius: s(12),
  },
  
  // Модальное окно
  modal: {
    borderRadius: s(20),
    padding: s(20),
    headerPadding: s(20),
  },
  
  // Кнопки
  button: {
    sm: {
      height: s(32),
      paddingHorizontal: s(12),
      borderRadius: s(8),
    },
    md: {
      height: s(44),
      paddingHorizontal: s(16),
      borderRadius: s(10),
    },
    lg: {
      height: s(52),
      paddingHorizontal: s(24),
      borderRadius: s(12),
    },
  },
  
  // Инпуты
  input: {
    height: s(48),
    borderRadius: s(8),
    paddingHorizontal: s(14),
    paddingVertical: s(12),
  },
  
  // Аватар
  avatar: {
    xs: s(24),
    sm: s(28),
    md: s(36),
    lg: s(48),
    xl: s(64),
  },
  
  // Иконки
  icon: {
    sm: s(16),
    md: s(20),
    lg: s(24),
    xl: s(32),
  },
  
  // Tab Bar
  tabBar: {
    height: s(70),
    iconSize: s(22),
    paddingBottom: s(8),
    paddingTop: s(8),
  },
  
  // Header
  header: {
    height: s(56),
  },

  // Badge
  badge: {
    sm: {
      paddingHorizontal: s(8),
      paddingVertical: s(2),
    },
    md: {
      paddingHorizontal: s(10),
      paddingVertical: s(4),
    },
  },

  // Card
  card: {
    padding: s(16),
    borderRadius: s(12),
  },

  // Filter chips
  filterChip: {
    paddingHorizontal: s(14),
    paddingVertical: s(8),
    borderRadius: s(20),
    gap: s(6),
  },

  // Stats card
  statsCard: {
    padding: s(16),
    iconSize: s(40),
    borderRadius: s(10),
  },

  // Metric card
  metricCard: {
    padding: s(16),
    borderRadius: s(12),
    iconContainer: s(44),
  },

  // Color picker
  colorOption: {
    size: s(40),
  },

  // Checkbox
  checkbox: {
    size: s(22),
    borderRadius: s(4),
  },

  // Progress bar
  progressBar: {
    height: s(6),
    borderRadius: s(3),
  },

  // Touch target minimum
  touchTarget: s(44),
};

// Типографика
export const FONTS = {
  // Заголовки
  h1: fs(24),
  h2: fs(20),
  h3: fs(18),
  h4: fs(16),
  
  // Основной текст
  body: fs(15),
  bodyLarge: fs(16),
  bodySmall: fs(14),
  
  // Мелкий текст
  caption: fs(12),
  captionSmall: fs(11),
  
  // Кнопки
  buttonLg: fs(16),
  buttonMd: fs(14),
  buttonSm: fs(13),
  
  // Специальные
  label: fs(14),
  badge: fs(12),
  badgeSm: fs(11),
  tabLabel: fs(11),
  
  // Числа/статистика
  statValue: fs(24),
  statValueLarge: fs(28),
  rank: fs(24),
};

// Отступы
export const SPACING = {
  xs: s(4),
  sm: s(8),
  md: s(12),
  lg: s(16),
  xl: s(20),
  xxl: s(24),
  xxxl: s(32),
};

// Gaps
export const GAP = {
  xs: s(4),
  sm: s(6),
  md: s(8),
  lg: s(10),
  xl: s(12),
  xxl: s(14),
};



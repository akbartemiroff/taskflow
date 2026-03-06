import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScheduleEvent } from '@/types';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface ScheduleViewProps {
  events: ScheduleEvent[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  onEventPress?: (event: ScheduleEvent) => void;
  onAddPress?: (hour: number) => void;
  readonly?: boolean;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function ScheduleView({
  events,
  selectedDate,
  onDateChange,
  onEventPress,
  onAddPress,
  readonly = false,
}: ScheduleViewProps) {
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  
  const date = new Date(selectedDate);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const formatDate = (d: Date) => {
    return `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`;
  };
  
  const goToPrevDay = () => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange(newDate.toISOString().split('T')[0]);
  };
  
  const goToNextDay = () => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange(newDate.toISOString().split('T')[0]);
  };
  
  const goToToday = () => {
    onDateChange(new Date().toISOString().split('T')[0]);
  };
  
  const getEventsForHour = (hour: number) => {
    return events.filter(e => {
      const eventHour = parseInt(e.startTime.split(':')[0], 10);
      return eventHour === hour;
    });
  };
  
  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };
  
  const isToday = selectedDate === new Date().toISOString().split('T')[0];
  const currentHour = new Date().getHours();
  
  return (
    <View style={styles.container}>
      {/* Header with date navigation */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPrevDay} style={styles.navButton}>
          <Ionicons name="chevron-back" size={s(24)} color={COLORS.text.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={goToToday} style={styles.dateContainer}>
          <Text style={styles.dateText}>{formatDate(date)}</Text>
          {isToday && <View style={styles.todayDot} />}
        </TouchableOpacity>
        
        <TouchableOpacity onPress={goToNextDay} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={s(24)} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>
      
      {/* Schedule grid */}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {HOURS.map(hour => {
          const hourEvents = getEventsForHour(hour);
          const isCurrentHour = isToday && hour === currentHour;
          
          return (
            <View key={hour} style={styles.hourRow}>
              <View style={styles.timeColumn}>
                <Text style={[styles.timeText, isCurrentHour && styles.currentTimeText]}>
                  {formatHour(hour)}
                </Text>
              </View>
              
              <View style={[styles.eventColumn, isCurrentHour && styles.currentHourColumn]}>
                {hourEvents.length > 0 ? (
                  hourEvents.map(event => (
                    <TouchableOpacity
                      key={event.id}
                      style={styles.eventCard}
                      onPress={() => onEventPress?.(event)}
                      disabled={readonly && !onEventPress}
                    >
                      <View style={styles.eventIndicator} />
                      <View style={styles.eventContent}>
                        <Text style={styles.eventTitle} numberOfLines={1}>
                          {event.title}
                        </Text>
                        <Text style={styles.eventTime}>
                          {event.startTime}{event.endTime ? ` - ${event.endTime}` : ''}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))
                ) : (
                  !readonly && onAddPress && (
                    <TouchableOpacity 
                      style={styles.emptySlot}
                      onPress={() => onAddPress(hour)}
                    >
                      <Ionicons name="add" size={s(16)} color={COLORS.text.light} />
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  navButton: {
    padding: SPACING.sm,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dateText: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  todayDot: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    backgroundColor: COLORS.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  hourRow: {
    flexDirection: 'row',
    minHeight: s(60),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  timeColumn: {
    width: s(70),
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  timeText: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
    fontWeight: '500',
  },
  currentTimeText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  eventColumn: {
    flex: 1,
    paddingVertical: SPACING.xs,
    paddingRight: SCREEN_PADDING,
    gap: SPACING.xs,
  },
  currentHourColumn: {
    backgroundColor: `${COLORS.primary}08`,
  },
  eventCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.background.primary,
    borderRadius: s(8),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  eventIndicator: {
    width: s(4),
    backgroundColor: COLORS.primary,
  },
  eventContent: {
    flex: 1,
    padding: SPACING.sm,
  },
  eventTitle: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  eventTime: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  emptySlot: {
    flex: 1,
    minHeight: s(40),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderStyle: 'dashed',
    borderRadius: s(8),
    opacity: 0.5,
  },
});

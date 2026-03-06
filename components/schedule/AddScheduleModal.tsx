import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Modal, Button, Input } from '@/components/ui';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { ScheduleEvent } from '@/types';

interface AddScheduleModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, 'id' | 'createdAt'>) => void;
  userId: string;
  initialDate?: string;
  initialHour?: number;
  editEvent?: ScheduleEvent | null;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function AddScheduleModal({
  visible,
  onClose,
  onSave,
  userId,
  initialDate,
  initialHour,
  editEvent,
}: AddScheduleModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [startHour, setStartHour] = useState(initialHour ?? 9);
  const [startMinute, setStartMinute] = useState(0);
  const [endHour, setEndHour] = useState<number | null>(null);
  const [endMinute, setEndMinute] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    if (visible) {
      if (editEvent) {
        setTitle(editEvent.title);
        setDescription(editEvent.description || '');
        setDate(editEvent.date);
        const [sh, sm] = editEvent.startTime.split(':').map(Number);
        setStartHour(sh);
        setStartMinute(sm);
        if (editEvent.endTime) {
          const [eh, em] = editEvent.endTime.split(':').map(Number);
          setEndHour(eh);
          setEndMinute(em);
        } else {
          setEndHour(null);
          setEndMinute(0);
        }
      } else {
        setTitle('');
        setDescription('');
        setDate(initialDate || new Date().toISOString().split('T')[0]);
        setStartHour(initialHour ?? 9);
        setStartMinute(0);
        setEndHour(null);
        setEndMinute(0);
      }
      setErrors({});
    }
  }, [visible, editEvent, initialDate, initialHour]);
  
  const formatTime = (hour: number, minute: number) => {
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };
  
  const formatHourLabel = (hour: number) => {
    if (hour === 0) return '12:00 AM';
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return '12:00 PM';
    return `${hour - 12}:00 PM`;
  };
  
  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!date) {
      newErrors.date = 'Date is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSave = () => {
    if (!validate()) return;
    
    const startTime = formatTime(startHour, startMinute);
    const endTime = endHour !== null ? formatTime(endHour, endMinute) : undefined;
    
    onSave({
      userId,
      date,
      startTime,
      endTime,
      title: title.trim(),
      description: description.trim() || undefined,
    });
    
    onClose();
  };
  
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={editEvent ? 'Edit Event' : 'Add Event'}
      size="full"
      footer={
        <View style={styles.footer}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={onClose}
            style={styles.footerButton}
          />
          <Button
            title={editEvent ? 'Save' : 'Add'}
            onPress={handleSave}
            style={styles.footerButton}
          />
        </View>
      }
    >
      <View style={styles.form}>
        <Input
          label="Title"
          placeholder="What are you doing?"
          value={title}
          onChangeText={setTitle}
          error={errors.title}
        />
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (optional)</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Add details..."
            placeholderTextColor={COLORS.text.light}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
          />
        </View>
        
        <Input
          label="Date"
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
          error={errors.date}
        />
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Start Time</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timeSelector}
          >
            {HOURS.map(hour => (
              <TouchableOpacity
                key={hour}
                style={[
                  styles.timeOption,
                  startHour === hour && styles.timeOptionSelected,
                ]}
                onPress={() => setStartHour(hour)}
              >
                <Text style={[
                  styles.timeOptionText,
                  startHour === hour && styles.timeOptionTextSelected,
                ]}>
                  {formatHourLabel(hour)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>End Time (optional)</Text>
            {endHour !== null && (
              <TouchableOpacity onPress={() => setEndHour(null)}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timeSelector}
          >
            {HOURS.filter(h => h > startHour).map(hour => (
              <TouchableOpacity
                key={hour}
                style={[
                  styles.timeOption,
                  endHour === hour && styles.timeOptionSelected,
                ]}
                onPress={() => setEndHour(hour)}
              >
                <Text style={[
                  styles.timeOptionText,
                  endHour === hour && styles.timeOptionTextSelected,
                ]}>
                  {formatHourLabel(hour)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: FONTS.label,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  clearText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.primary,
    fontWeight: '500',
  },
  textArea: {
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.border.default,
    borderRadius: s(12),
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONTS.body,
    color: COLORS.text.primary,
    minHeight: s(70),
  },
  timeSelector: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  timeOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: s(20),
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  timeOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeOptionText: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  timeOptionTextSelected: {
    color: '#FFF',
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  footerButton: {
    flex: 1,
  },
});

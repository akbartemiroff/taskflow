import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Header, Button } from '@/components/ui';
import { ScheduleView, AddScheduleModal } from '@/components/schedule';
import { useScheduleStore, useAuthStore } from '@/store';
import { ScheduleEvent } from '@/types';
import { COLORS } from '@/utils/constants';

export default function WorkerScheduleScreen() {
  const { user } = useAuthStore();
  const { 
    events, 
    fetchEventsByDateRange, 
    createEvent, 
    updateEvent,
    deleteEvent,
    getEventsByDate,
  } = useScheduleStore();
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | undefined>();
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  
  // Fetch events for current week
  useEffect(() => {
    if (user) {
      const date = new Date(selectedDate);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      fetchEventsByDateRange(
        user.id,
        weekStart.toISOString().split('T')[0],
        weekEnd.toISOString().split('T')[0]
      );
    }
  }, [user, selectedDate]);
  
  const dayEvents = user ? getEventsByDate(user.id, selectedDate) : [];
  
  const handleAddPress = (hour: number) => {
    setSelectedHour(hour);
    setEditingEvent(null);
    setShowAddModal(true);
  };
  
  const handleEventPress = (event: ScheduleEvent) => {
    Alert.alert(
      event.title,
      `${event.startTime}${event.endTime ? ` - ${event.endTime}` : ''}\n\n${event.description || 'No description'}`,
      [
        { text: 'Close', style: 'cancel' },
        { 
          text: 'Edit', 
          onPress: () => {
            setEditingEvent(event);
            setShowAddModal(true);
          }
        },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Delete Event',
              'Are you sure you want to delete this event?',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete', 
                  style: 'destructive',
                  onPress: () => deleteEvent(event.id)
                },
              ]
            );
          }
        },
      ]
    );
  };
  
  const handleSaveEvent = async (eventData: Omit<ScheduleEvent, 'id' | 'createdAt'>) => {
    if (editingEvent) {
      await updateEvent(editingEvent.id, eventData);
    } else {
      await createEvent(eventData);
    }
  };
  
  const handleCloseModal = () => {
    setShowAddModal(false);
    setSelectedHour(undefined);
    setEditingEvent(null);
  };
  
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Header
        title="My Schedule"
        subtitle="Plan your day"
        variant="gradient"
        rightContent={
          <Button
            title="+ Add"
            size="sm"
            variant="secondary"
            onPress={() => {
              setSelectedHour(undefined);
              setEditingEvent(null);
              setShowAddModal(true);
            }}
          />
        }
      />
      
      <ScheduleView
        events={dayEvents}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onEventPress={handleEventPress}
        onAddPress={handleAddPress}
      />
      
      {user && (
        <AddScheduleModal
          visible={showAddModal}
          onClose={handleCloseModal}
          onSave={handleSaveEvent}
          userId={user.id}
          initialDate={selectedDate}
          initialHour={selectedHour}
          editEvent={editingEvent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
});

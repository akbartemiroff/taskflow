import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Platform } from 'react-native';
import { Modal, Button, Input, Select, VoiceRecorder } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore, useAuthStore } from '@/store';
import { COLORS, STATUS_LABELS, PRIORITY_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { TaskStatus, TaskPriority } from '@/types';
import { supabase } from '@/lib/supabase';

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateTaskModal({ visible, onClose }: CreateTaskModalProps) {
  const { createTask } = useTasksStore();
  const { getActiveProjects } = useProjectsStore();
  const { getWorkers } = useUsersStore();
  const { user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [assigneeId, setAssigneeId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [voiceUri, setVoiceUri] = useState<string | null>(null);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const projects = getActiveProjects();
  const workers = getWorkers();

  const projectOptions = projects.map(p => ({
    label: p.name,
    value: p.id,
    color: p.color,
  }));

  const statusOptions = Object.entries(STATUS_LABELS).map(([value, label]) => ({
    label,
    value,
  }));

  const priorityOptions = Object.entries(PRIORITY_LABELS).map(([value, label]) => ({
    label,
    value,
  }));

  const assigneeOptions = workers.map(u => ({
    label: u.name,
    value: u.id,
  }));

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!projectId) {
      newErrors.projectId = 'Project is required';
    }
    if (!assigneeId) {
      newErrors.assigneeId = 'Assignee is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const uploadVoiceMessage = async (taskId: string) => {
    if (!voiceUri) {
      console.log('No voice URI to upload');
      return;
    }

    try {
      console.log('Starting voice upload for task:', taskId);
      console.log('Voice URI:', voiceUri);
      
      // Use same bucket and path structure as Telegram bot
      const filename = `voice_${taskId}_${Date.now()}.m4a`;
      console.log('Uploading to filename:', filename);

      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', {
        uri: voiceUri,
        name: filename,
        type: 'audio/m4a',
      } as any);

      // Upload using fetch with FormData - use service role key for storage access
      const uploadResponse = await fetch(
        `https://nphbjjwnnambqvtibgjq.supabase.co/storage/v1/object/files/${filename}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5waGJqandubmFtYnF2dGliZ2pxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDE0MzUyMiwiZXhwIjoyMDc5NzE5NTIyfQ.3q8neO6NumSoq-HfYBLnEGRU9byWR4KngaGwANa5lxk`,
            'x-upsert': 'true',
          },
          body: formData,
        }
      );

      console.log('Upload response status:', uploadResponse.status);
      const responseText = await uploadResponse.text();
      console.log('Upload response body:', responseText);
      
      if (!uploadResponse.ok) {
        console.error('Storage upload error:', responseText);
        return;
      }
      console.log('Storage upload success');

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('files')
        .getPublicUrl(filename);
      console.log('Public URL:', urlData.publicUrl);

      // Save file record to database - same structure as Telegram bot
      const { data: fileData, error: fileError } = await supabase.from('File').insert({
        filename: `Voice Message`,
        url: urlData.publicUrl,
        size: voiceDuration * 1000, // approximate size
        mimeType: 'audio/mpeg',
        taskId: taskId,
      }).select().single();

      if (fileError) {
        console.error('File insert error:', fileError);
        return;
      }
      console.log('File record created:', fileData);

    } catch (error) {
      console.error('Failed to upload voice message:', error);
    }
  };

  const handleCreate = async () => {
    if (!validate() || !user) return;

    console.log('handleCreate called, voiceUri:', voiceUri);
    setIsUploading(true);
    const deadlineDate = deadline ? new Date(deadline) : undefined;

    const newTask = await createTask({
      title: title.trim(),
      description: description.trim() || undefined,
      projectId,
      status,
      priority,
      assigneeId,
      deadline: deadlineDate,
      isBlocked: false,
      archive: false,
    });

    // Upload voice message if exists
    if (newTask && voiceUri) {
      await uploadVoiceMessage(newTask.id);
    }

    setIsUploading(false);
    handleClose();
  };

  const handleVoiceRecorded = (uri: string, duration: number) => {
    console.log('Voice recorded:', uri, 'duration:', duration);
    setVoiceUri(uri);
    setVoiceDuration(duration);
  };

  const handleVoiceDeleted = () => {
    console.log('Voice deleted');
    setVoiceUri(null);
    setVoiceDuration(0);
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setProjectId('');
    setStatus('todo');
    setPriority('normal');
    setAssigneeId('');
    setDeadline('');
    setVoiceUri(null);
    setVoiceDuration(0);
    setErrors({});
    onClose();
  };

  return (
    <Modal
      visible={visible}
      onClose={handleClose}
      title="Create Task"
      size="full"
      footer={
        <View style={styles.footer}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={handleClose}
            style={styles.footerButton}
            disabled={isUploading}
          />
          <Button
            title={isUploading ? "Creating..." : "Create"}
            onPress={handleCreate}
            style={styles.footerButton}
            disabled={isUploading}
          />
        </View>
      }
    >
      <View style={styles.form}>
        <Input
          label="Title"
          placeholder="Enter task title"
          value={title}
          onChangeText={setTitle}
          error={errors.title}
        />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Enter task description..."
            placeholderTextColor={COLORS.text.light}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
          />
        </View>

        <Select
          label="Project"
          placeholder="Select project"
          options={projectOptions}
          value={projectId}
          onChange={setProjectId}
          error={errors.projectId}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Select
              label="Status"
              options={statusOptions}
              value={status}
              onChange={(val) => setStatus(val as TaskStatus)}
            />
          </View>
          <View style={styles.halfWidth}>
            <Select
              label="Priority"
              options={priorityOptions}
              value={priority}
              onChange={(val) => setPriority(val as TaskPriority)}
            />
          </View>
        </View>

        <Select
          label="Assignee"
          placeholder="Select team member"
          options={assigneeOptions}
          value={assigneeId}
          onChange={setAssigneeId}
          error={errors.assigneeId}
        />

        <Input
          label="Deadline"
          placeholder="YYYY-MM-DD"
          value={deadline}
          onChangeText={setDeadline}
          keyboardType="numbers-and-punctuation"
        />

        <View style={styles.voiceSection}>
          <VoiceRecorder
            onRecordingComplete={handleVoiceRecorded}
            onRecordingDelete={handleVoiceDeleted}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: SPACING.xs,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  voiceSection: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONTS.label,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  textArea: {
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.border.default,
    borderRadius: SIZES.input.borderRadius,
    paddingHorizontal: SIZES.input.paddingHorizontal,
    paddingVertical: SIZES.input.paddingVertical,
    fontSize: FONTS.body,
    color: COLORS.text.primary,
    minHeight: s(70),
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfWidth: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  footerButton: {
    flex: 1,
  },
});

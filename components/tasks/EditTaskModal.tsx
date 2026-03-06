import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Modal, Button, Input, Select, Avatar, Card, VoicePlayer } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore, useAuthStore } from '@/store';
import { COLORS, STATUS_LABELS, PRIORITY_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { Task, TaskStatus, TaskPriority, Comment, FileAttachment } from '@/types';
import { formatRelativeTime } from '@/utils/helpers';

interface EditTaskModalProps {
  visible: boolean;
  task: Task | null;
  onClose: () => void;
}

export function EditTaskModal({ visible, task, onClose }: EditTaskModalProps) {
  const { updateTask, deleteTask, addComment, getCommentsByTask, fetchFiles } = useTasksStore();
  const files = useTasksStore(state => state.files);
  const { getActiveProjects } = useProjectsStore();
  const { getWorkers, getUserById } = useUsersStore();
  const { user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [assigneeId, setAssigneeId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);
  const [newComment, setNewComment] = useState('');

  const [comments, setComments] = useState<Comment[]>([]);

  // Get voice messages from files store
  const voiceMessages = task 
    ? files.filter(f => 
        f.taskId === task.id && 
        (f.mimeType?.startsWith('audio/') || f.filename?.toLowerCase().includes('voice'))
      )
    : [];

  const projects = getActiveProjects();
  const workers = getWorkers();

  useEffect(() => {
    if (task && visible) {
      setTitle(task.title);
      setDescription(task.description || '');
      setProjectId(task.projectId);
      setStatus(task.status);
      setPriority(task.priority);
      setAssigneeId(task.assigneeId);
      setDeadline(task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '');
      setIsBlocked(task.isBlocked);
      setComments(getCommentsByTask(task.id));
      // Fetch files for this task
      fetchFiles(task.id);
    }
  }, [task, visible]);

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

  const handleSave = () => {
    if (!task) return;

    const deadlineDate = deadline ? new Date(deadline) : undefined;

    updateTask(task.id, {
      title: title.trim(),
      description: description.trim() || undefined,
      projectId,
      status,
      priority,
      assigneeId,
      deadline: deadlineDate,
      isBlocked,
    });

    onClose();
  };

  const handleDelete = () => {
    if (!task) return;
    deleteTask(task.id);
    onClose();
  };

  const handleAddComment = () => {
    if (!task || !user || !newComment.trim()) return;

    const comment = addComment(task.id, user.id, newComment.trim());
    setComments([...comments, comment]);
    setNewComment('');
  };

  if (!task) return null;

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Edit Task"
      size="full"
      footer={
        <View style={styles.footer}>
          <Button
            title="Delete"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
          <View style={styles.footerRight}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={onClose}
            />
            <Button
              title="Save"
              onPress={handleSave}
            />
          </View>
        </View>
      }
    >
      <View style={styles.form}>
        <Input
          label="Title"
          placeholder="Enter task title"
          value={title}
          onChangeText={setTitle}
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
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <Select
          label="Project"
          placeholder="Select project"
          options={projectOptions}
          value={projectId}
          onChange={setProjectId}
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
        />

        <Input
          label="Deadline"
          placeholder="YYYY-MM-DD"
          value={deadline}
          onChangeText={setDeadline}
          keyboardType="numbers-and-punctuation"
        />

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setIsBlocked(!isBlocked)}
        >
          <View style={[styles.checkbox, isBlocked && styles.checkboxChecked]}>
            {isBlocked && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Mark as Blocked</Text>
        </TouchableOpacity>

        {/* Voice Messages Section */}
        {voiceMessages.length > 0 && (
          <View style={styles.voiceSection}>
            <Text style={styles.sectionTitle}>Voice Messages</Text>
            {voiceMessages.map(voice => (
              <VoicePlayer
                key={voice.id}
                url={voice.url}
                filename={voice.filename}
                createdAt={voice.createdAt}
              />
            ))}
          </View>
        )}

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>Comments</Text>

          {comments.map(comment => {
            const commentUser = getUserById(comment.userId);
            return (
              <Card key={comment.id} style={styles.commentCard} variant="outlined" padding="sm">
                <View style={styles.commentHeader}>
                  <Avatar name={commentUser?.name || 'User'} size="sm" />
                  <View style={styles.commentMeta}>
                    <Text style={styles.commentAuthor}>
                      {commentUser?.name || 'Unknown'}
                    </Text>
                    <Text style={styles.commentTime}>
                      {formatRelativeTime(comment.createdAt)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.commentText}>{comment.content}</Text>
              </Card>
            );
          })}

          <View style={styles.addComment}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment..."
              placeholderTextColor={COLORS.text.light}
              value={newComment}
              onChangeText={setNewComment}
              multiline
            />
            <Button
              title="Post"
              size="sm"
              onPress={handleAddComment}
              disabled={!newComment.trim()}
            />
          </View>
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
    minHeight: s(100),
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfWidth: {
    flex: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  checkbox: {
    width: SIZES.checkbox.size,
    height: SIZES.checkbox.size,
    borderRadius: SIZES.checkbox.borderRadius,
    borderWidth: 2,
    borderColor: COLORS.border.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: FONTS.label,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: FONTS.label,
    color: COLORS.text.primary,
  },
  voiceSection: {
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  commentsSection: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  commentCard: {
    marginBottom: SPACING.md,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  commentMeta: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  commentTime: {
    fontSize: FONTS.captionSmall,
    color: COLORS.text.light,
  },
  commentText: {
    fontSize: FONTS.label,
    color: COLORS.text.secondary,
    lineHeight: FONTS.label * 1.5,
  },
  addComment: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  commentInput: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    borderRadius: SIZES.input.borderRadius,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONTS.label,
    color: COLORS.text.primary,
    minHeight: SIZES.touchTarget,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deleteButton: {
    minWidth: s(80),
  },
  footerRight: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
});

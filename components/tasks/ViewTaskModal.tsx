import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Modal, Button, Select, Avatar, Card, StatusBadge, PriorityBadge, VoicePlayer } from '@/components/ui';
import { useTasksStore, useProjectsStore, useUsersStore, useAuthStore } from '@/store';
import { COLORS, STATUS_LABELS } from '@/utils/constants';
import { FONTS, SPACING, SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';
import { Task, TaskStatus, Comment, FileAttachment } from '@/types';
import { formatRelativeTime, formatDateFull } from '@/utils/helpers';

interface ViewTaskModalProps {
  visible: boolean;
  task: Task | null;
  onClose: () => void;
}

export function ViewTaskModal({ visible, task, onClose }: ViewTaskModalProps) {
  const { updateTaskStatus, addComment, getCommentsByTask, fetchFiles } = useTasksStore();
  const files = useTasksStore(state => state.files);
  const { getProjectById } = useProjectsStore();
  const { getUserById } = useUsersStore();
  const { user } = useAuthStore();

  const [status, setStatus] = useState<TaskStatus>('todo');
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  // Get voice messages from files store
  const voiceMessages = task 
    ? files.filter(f => 
        f.taskId === task.id && 
        (f.mimeType?.startsWith('audio/') || f.filename?.toLowerCase().includes('voice'))
      )
    : [];

  // Debug logging
  useEffect(() => {
    if (task && visible) {
      console.log('ViewTaskModal - Task ID:', task.id);
      console.log('ViewTaskModal - All files for task:', files.filter(f => f.taskId === task.id));
      console.log('ViewTaskModal - Voice messages:', voiceMessages);
    }
  }, [task, visible, files, voiceMessages]);

  useEffect(() => {
    if (task && visible) {
      setStatus(task.status);
      setComments(getCommentsByTask(task.id));
      // Fetch files for this task
      fetchFiles(task.id);
    }
  }, [task, visible]);

  const project = task ? getProjectById(task.projectId) : null;
  const assignee = task ? getUserById(task.assigneeId) : null;

  // Worker cannot set status to 'done'
  const statusOptions = Object.entries(STATUS_LABELS)
    .filter(([value]) => value !== 'done')
    .map(([value, label]) => ({
      label,
      value,
    }));

  const handleStatusChange = (newStatus: string) => {
    if (!task) return;
    setStatus(newStatus as TaskStatus);
    updateTaskStatus(task.id, newStatus as TaskStatus);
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
      title="View Task"
      subtitle="You can only view and comment on this task."
      size="full"
      footer={
        <Button
          title="Close"
          variant="outline"
          onPress={onClose}
          fullWidth
        />
      }
    >
      <View style={styles.content}>
        {/* Task Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{task.title}</Text>
          <View style={styles.badges}>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </View>
        </View>

        {/* Description */}
        {task.description && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{task.description}</Text>
          </View>
        )}

        {/* Project */}
        {project && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Project</Text>
            <View style={styles.projectRow}>
              <View style={[styles.projectDot, { backgroundColor: project.color }]} />
              <Text style={styles.projectName}>{project.name}</Text>
            </View>
          </View>
        )}

        {/* Deadline */}
        {task.deadline && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Deadline</Text>
            <Text style={styles.deadline}>{formatDateFull(task.deadline)}</Text>
          </View>
        )}

        {/* Assignee (You) */}
        {assignee && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Assigned To</Text>
            <View style={styles.assigneeRow}>
              <Avatar name={assignee.name} size="sm" />
              <Text style={styles.assigneeName}>{assignee.name}</Text>
            </View>
          </View>
        )}

        {/* Status Change */}
        <View style={styles.section}>
          <Select
            label="Update Status"
            options={statusOptions}
            value={status}
            onChange={handleStatusChange}
          />
          <Text style={styles.statusHint}>
            Note: Only Admin can mark task as Done
          </Text>
        </View>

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

          {comments.length === 0 && (
            <Text style={styles.noComments}>No comments yet</Text>
          )}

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
  content: {
    gap: SPACING.xs,
  },
  titleSection: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  badges: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
    fontSize: FONTS.caption,
    fontWeight: '600',
    color: COLORS.text.light,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.label,
    color: COLORS.text.secondary,
    lineHeight: FONTS.label * 1.6,
  },
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  projectDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
  },
  projectName: {
    fontSize: FONTS.label,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  deadline: {
    fontSize: FONTS.label,
    color: COLORS.text.primary,
  },
  assigneeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  assigneeName: {
    fontSize: FONTS.label,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  statusHint: {
    fontSize: FONTS.caption,
    color: COLORS.text.light,
    fontStyle: 'italic',
    marginTop: SPACING.sm,
  },
  voiceSection: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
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
  noComments: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.light,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: SPACING.xl,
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
});

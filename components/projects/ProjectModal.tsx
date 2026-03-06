import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Modal, Button, Input } from '@/components/ui';
import { Project } from '@/types';
import { useProjectsStore } from '@/store';
import { COLORS, PROJECT_COLORS } from '@/utils/constants';
import { SIZES, FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface ProjectModalProps {
  visible: boolean;
  project?: Project | null;
  onClose: () => void;
}

export function ProjectModal({ visible, project, onClose }: ProjectModalProps) {
  const { createProject, updateProject, archiveProject } = useProjectsStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!project;

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || '');
      setColor(project.color);
    } else {
      resetForm();
    }
  }, [project, visible]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setColor(PROJECT_COLORS[0]);
    setErrors({});
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Project name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    if (isEditing && project) {
      updateProject(project.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        color,
      });
    } else {
      createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        status: 'active',
      });
    }

    handleClose();
  };

  const handleArchive = () => {
    if (project) {
      archiveProject(project.id);
      handleClose();
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      onClose={handleClose}
      title={isEditing ? 'Edit Project' : 'Create Project'}
      size="md"
      footer={
        <View style={styles.footer}>
          {isEditing && (
            <Button
              title="Archive"
              variant="danger"
              onPress={handleArchive}
              style={styles.deleteButton}
            />
          )}
          <View style={styles.footerRight}>
            <Button title="Cancel" variant="outline" onPress={handleClose} />
            <Button title={isEditing ? 'Save' : 'Create'} onPress={handleSave} />
          </View>
        </View>
      }
    >
      <View style={styles.form}>
        <Input
          label="Project Name"
          placeholder="Enter project name"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Enter project description..."
            placeholderTextColor={COLORS.text.light}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Color</Text>
          <View style={styles.colorGrid}>
            {PROJECT_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorOption,
                  { backgroundColor: c },
                  color === c && styles.colorOptionSelected,
                ]}
                onPress={() => setColor(c)}
              >
                {color === c && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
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
    minHeight: s(80),
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  colorOption: {
    width: SIZES.colorOption.size,
    height: SIZES.colorOption.size,
    borderRadius: SIZES.colorOption.size / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionSelected: {
    borderWidth: s(3),
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: s(2) },
    shadowOpacity: 0.3,
    shadowRadius: s(4),
    elevation: 4,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: FONTS.h4,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deleteButton: {
    minWidth: s(90),
  },
  footerRight: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
});

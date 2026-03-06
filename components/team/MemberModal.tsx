import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Modal, Button, Input, Select } from '@/components/ui';
import { User, UserRole, getTeamFromRole } from '@/types';
import { useUsersStore } from '@/store';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface MemberModalProps {
  visible: boolean;
  member?: User | null;
  onClose: () => void;
}

export function MemberModal({ visible, member, onClose }: MemberModalProps) {
  const { createUser, updateUser, isLoading } = useUsersStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState<UserRole>('it_team');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!member;

  useEffect(() => {
    if (member) {
      setName(member.name);
      setEmail(member.email);
      setPosition(member.position);
      setRole(member.role);
      setPassword('');
    } else {
      resetForm();
    }
  }, [member, visible]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setPosition('');
    setRole('it_team');
    setErrors({});
  };

  // Role options matching Supabase schema
  const roleOptions = [
    { label: 'Founder (Admin)', value: 'founder' },
    { label: 'IT Team', value: 'it_team' },
    { label: 'Production Team', value: 'production_team' },
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email format';
    }
    
    // Password required only for new users
    if (!isEditing) {
      if (!password.trim()) {
        newErrors.password = 'Password is required';
      } else if (password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    if (isEditing && member) {
      const success = await updateUser(member.id, {
        name: name.trim(),
        position: position.trim(),
        role,
      });

      if (success) {
        Alert.alert('Success', 'User updated successfully');
        handleClose();
      } else {
        Alert.alert('Error', 'Failed to update user');
      }
    } else {
      // Create new user
      const success = await createUser({
        email: email.trim(),
        password: password,
        name: name.trim(),
        role,
        position: position.trim() || 'Team Member',
      });

      if (success) {
        Alert.alert('Success', 'User created successfully. They can now login with their email and password.');
        handleClose();
      } else {
        Alert.alert('Error', 'Failed to create user. Email may already be in use.');
      }
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Description text based on selected role
  const getRoleDescription = () => {
    if (role === 'founder') {
      return 'Full access - create, edit, delete tasks & manage projects';
    }
    return 'Team member: View tasks, change status, add comments';
  };

  return (
    <Modal
      visible={visible}
      onClose={handleClose}
      title={isEditing ? 'Edit Team Member' : 'Add Team Member'}
      size="md"
      footer={
        <View style={styles.footer}>
          <Button title="Cancel" variant="outline" onPress={handleClose} disabled={isLoading} />
          <Button 
            title={isEditing ? 'Save Changes' : 'Create User'} 
            onPress={handleSave}
            loading={isLoading}
          />
        </View>
      }
    >
      <View style={styles.form}>
        <Text style={styles.subtitle}>
          {isEditing 
            ? 'Update team member information.' 
            : 'Create a new user account for your team member.'}
        </Text>

        <Input
          label="Full Name"
          placeholder="e.g., John Doe"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />

        <Input
          label="Email"
          placeholder="john.doe@example.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isEditing} // Email can't be changed after creation
        />

        {!isEditing && (
          <Input
            label="Password"
            placeholder="Min 6 characters"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            showPasswordToggle
          />
        )}

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Select
              label="Role"
              options={roleOptions}
              value={role}
              onChange={(val) => setRole(val as UserRole)}
            />
          </View>
          <View style={styles.halfField}>
            <Input
              label="Position"
              placeholder="e.g., Software Engineer"
              value={position}
              onChangeText={setPosition}
            />
          </View>
        </View>

        <View style={styles.roleDescriptionContainer}>
          <Text style={styles.roleDescriptionLabel}>
            {role === 'founder' ? '👑 Founder:' : '👤 Team Member:'}
          </Text>
          <Text style={styles.roleDescription}>
            {getRoleDescription()}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: SPACING.md,
  },
  subtitle: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfField: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
  },
  roleDescriptionContainer: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: s(8),
    marginTop: SPACING.xs,
  },
  roleDescriptionLabel: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  roleDescription: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    lineHeight: FONTS.caption * 1.4,
  },
});

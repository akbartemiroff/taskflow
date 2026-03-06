import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface VoiceRecorderProps {
  onRecordingComplete: (uri: string, duration: number) => void;
  onRecordingDelete?: () => void;
}

export function VoiceRecorder({ onRecordingComplete, onRecordingDelete }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      // Cleanup recording
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
      
      // Cleanup sound
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
      }
      
      // Reset audio mode
      Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      }).catch(() => {});
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      setIsLoading(true);
      
      // Clean up any existing recording first
      if (recordingRef.current) {
        try {
          await recordingRef.current.stopAndUnloadAsync();
        } catch (e) {
          // Ignore errors from already stopped recordings
        }
        recordingRef.current = null;
      }
      
      // Clean up any existing sound
      if (soundRef.current) {
        try {
          await soundRef.current.unloadAsync();
        } catch (e) {
          // Ignore
        }
        soundRef.current = null;
      }
      
      // Request permissions
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        alert('Microphone permission is required to record voice messages');
        setIsLoading(false);
        return;
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Start recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      
      recordingRef.current = recording;
      setIsRecording(true);
      setDuration(0);
      setIsLoading(false);

      // Start timer
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsLoading(false);
      alert('Failed to start recording: ' + (error as Error).message);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recordingRef.current) return;

      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      setIsLoading(true);
      await recordingRef.current.stopAndUnloadAsync();
      
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      
      setIsRecording(false);
      setIsLoading(false);

      if (uri) {
        setRecordingUri(uri);
        onRecordingComplete(uri, duration);
      }

      // Reset audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });

    } catch (error) {
      console.error('Failed to stop recording:', error);
      setIsLoading(false);
    }
  };

  const playRecording = async () => {
    if (!recordingUri) return;

    try {
      if (soundRef.current) {
        if (isPlaying) {
          await soundRef.current.pauseAsync();
          setIsPlaying(false);
          return;
        } else {
          await soundRef.current.playAsync();
          setIsPlaying(true);
          return;
        }
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: recordingUri },
        { shouldPlay: true },
        (status) => {
          if (status.isLoaded && status.didJustFinish) {
            setIsPlaying(false);
          }
        }
      );
      
      soundRef.current = sound;
      setIsPlaying(true);
    } catch (error) {
      console.error('Failed to play recording:', error);
    }
  };

  const deleteRecording = async () => {
    // Clean up sound
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync();
      } catch (e) {
        // Ignore
      }
      soundRef.current = null;
    }
    
    // Clean up recording
    if (recordingRef.current) {
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch (e) {
        // Ignore
      }
      recordingRef.current = null;
    }
    
    // Reset audio mode
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });
    } catch (e) {
      // Ignore
    }
    
    setRecordingUri(null);
    setDuration(0);
    setIsPlaying(false);
    onRecordingDelete?.();
  };

  // Show recorded audio player
  if (recordingUri) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="mic" size={s(16)} color={COLORS.success} />
          <Text style={styles.title}>Voice Message Recorded</Text>
        </View>
        
        <View style={styles.playerRow}>
          <TouchableOpacity style={styles.playButton} onPress={playRecording}>
            <Ionicons 
              name={isPlaying ? 'pause' : 'play'} 
              size={s(20)} 
              color={COLORS.primary} 
            />
          </TouchableOpacity>
          
          <View style={styles.waveform}>
            <View style={styles.waveformBar} />
            <View style={[styles.waveformBar, { height: s(16) }]} />
            <View style={[styles.waveformBar, { height: s(24) }]} />
            <View style={[styles.waveformBar, { height: s(12) }]} />
            <View style={[styles.waveformBar, { height: s(20) }]} />
            <View style={[styles.waveformBar, { height: s(14) }]} />
            <View style={[styles.waveformBar, { height: s(18) }]} />
          </View>
          
          <Text style={styles.duration}>{formatTime(duration)}</Text>
          
          <TouchableOpacity style={styles.deleteButton} onPress={deleteRecording}>
            <Ionicons name="trash-outline" size={s(18)} color={COLORS.urgent} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show recording interface
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="mic-outline" size={s(16)} color={COLORS.text.secondary} />
        <Text style={styles.titleLight}>Voice Message (optional)</Text>
      </View>
      
      <View style={styles.recordRow}>
        {isRecording ? (
          <>
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Recording... {formatTime(duration)}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.stopButton} 
              onPress={stopRecording}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Ionicons name="stop" size={s(20)} color="#FFF" />
              )}
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity 
            style={styles.recordButton} 
            onPress={startRecording}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <>
                <Ionicons name="mic" size={s(20)} color={COLORS.primary} />
                <Text style={styles.recordButtonText}>Tap to Record</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: s(12),
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderStyle: 'dashed',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.bodySmall,
    fontWeight: '600',
    color: COLORS.success,
  },
  titleLight: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: s(25),
  },
  recordButtonText: {
    fontSize: FONTS.body,
    fontWeight: '500',
    color: COLORS.primary,
  },
  recordingIndicator: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  recordingDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
    backgroundColor: COLORS.urgent,
  },
  recordingText: {
    fontSize: FONTS.body,
    fontWeight: '500',
    color: COLORS.urgent,
  },
  stopButton: {
    width: s(44),
    height: s(44),
    borderRadius: s(22),
    backgroundColor: COLORS.urgent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  playButton: {
    width: s(40),
    height: s(40),
    borderRadius: s(20),
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveform: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(3),
    height: s(30),
  },
  waveformBar: {
    width: s(4),
    height: s(10),
    backgroundColor: COLORS.primary,
    borderRadius: s(2),
  },
  duration: {
    fontSize: FONTS.bodySmall,
    color: COLORS.text.secondary,
    minWidth: s(40),
  },
  deleteButton: {
    padding: SPACING.sm,
  },
});

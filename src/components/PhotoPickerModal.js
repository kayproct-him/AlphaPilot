// src/components/PhotoPickerModal.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
} from 'react-native';
import { useMobileTheme, createMobileStyles } from '../utils/MobileTheme';  // CHANGED from ../../utils to ../utils


export default function PhotoPickerModal({ visible, onClose, onTakePhoto, onChooseLibrary }) {
  const theme = useMobileTheme();
  const styles = createStyles(theme);


  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Add Photo</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>


            <TouchableOpacity
              style={styles.option}
              onPress={onTakePhoto}
              activeOpacity={0.7}
            >
              <View style={styles.optionIcon}>
                <Text style={styles.optionIconText}>📷</Text>
              </View>
              <Text style={styles.optionText}>Take a Photo</Text>
            </TouchableOpacity>


            <TouchableOpacity
              style={styles.option}
              onPress={onChooseLibrary}
              activeOpacity={0.7}
            >
              <View style={styles.optionIcon}>
                <Text style={styles.optionIconText}>🖼️</Text>
              </View>
              <Text style={styles.optionText}>Choose from Library</Text>
            </TouchableOpacity>


            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}


const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
 
  return {
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'flex-end',
    },
    modalContainer: {
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: mobileTheme.colors.surface.elevated,
      borderTopLeftRadius: mobile.scale(20),
      borderTopRightRadius: mobile.scale(20),
      paddingBottom: mobile.spacing.xl,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: mobile.spacing.lg,
      paddingTop: mobile.spacing.lg,
      paddingBottom: mobile.spacing.md,
      borderBottomWidth: mobile.scale(1),
      borderBottomColor: mobileTheme.colors.border.default,
    },
    title: {
      fontSize: mobile.typography.h4,
      fontWeight: '700',
      color: mobileTheme.colors.text.primary,
    },
    closeButton: {
      width: mobile.scale(32),
      height: mobile.scale(32),
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeIcon: {
      fontSize: mobile.scale(24),
      color: mobileTheme.colors.text.secondary,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: mobile.spacing.lg,
      paddingVertical: mobile.spacing.lg,
      borderBottomWidth: mobile.scale(1),
      borderBottomColor: mobileTheme.colors.border.default,
    },
    optionIcon: {
      width: mobile.scale(40),
      height: mobile.scale(40),
      borderRadius: mobile.scale(20),
      backgroundColor: mobileTheme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: mobile.spacing.md,
    },
    optionIconText: {
      fontSize: mobile.scale(20),
    },
    optionText: {
      fontSize: mobile.typography.body1,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
    },
    cancelButton: {
      marginHorizontal: mobile.spacing.lg,
      marginTop: mobile.spacing.lg,
      paddingVertical: mobile.spacing.md,
      alignItems: 'center',
    },
    cancelText: {
      fontSize: mobile.typography.body1,
      fontWeight: '500',
      color: mobileTheme.colors.text.secondary,
    },
  };
});


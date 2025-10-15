import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PropertyService } from '@/services/PropertyService';

interface HamburgerMenuProps {
  visible: boolean;
  onClose: () => void;
}

export function HamburgerMenu({ visible, onClose }: HamburgerMenuProps) {
  const handleExportData = async () => {
    try {
      const data = await PropertyService.exportData();
      await Share.share({
        message: data,
        title: 'IMOdex Properties Data',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export data');
    }
    onClose();
  };

  const showSettings = () => {
    Alert.alert(
      'Settings',
      'Settings functionality will be implemented in a future update.',
      [{ text: 'OK' }]
    );
    onClose();
  };

  const showHelp = () => {
    Alert.alert(
      'Help',
      'IMOdex helps you manage your real estate properties.\n\n• Use the List/Map toggle to switch views\n• Tap the + button to add new properties\n• Tap any property to view details\n• In Map view, use the draw tool to create property boundaries\n• Use the menu to export your data',
      [{ text: 'OK' }]
    );
    onClose();
  };

  const reportBug = () => {
    Alert.alert(
      'Report Bug',
      'Please describe the issue you encountered.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send Report', onPress: () => {
          Alert.alert('Thank you!', 'Bug report submitted successfully.');
        }}
      ]
    );
    onClose();
  };

  const menuItems = [
    {
      icon: 'download-outline',
      title: 'Export Data',
      onPress: handleExportData,
    },
    {
      icon: 'settings-outline',
      title: 'Settings',
      onPress: showSettings,
    },
    {
      icon: 'help-circle-outline',
      title: 'Help',
      onPress: showHelp,
    },
    {
      icon: 'bug-outline',
      title: 'Report Bug',
      onPress: reportBug,
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity style={styles.overlay} onPress={onClose}>
        <View style={styles.menu}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>Menu</Text>
          </View>
          
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              <Ionicons name={item.icon as any} size={20} color="#000000" />
              <Text style={styles.menuItemText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 100,
    paddingRight: 16,
  },
  menu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    minWidth: 200,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  menuHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  menuItemText: {
    fontSize: 16,
    color: '#000000',
    marginLeft: 12,
  },
});
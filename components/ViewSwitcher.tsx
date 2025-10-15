import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ViewSwitcherProps {
  activeView: 'list' | 'map';
  onViewChange: (view: 'list' | 'map') => void;
  onMapPress?: () => void;
  transparent?: boolean;
  compact?: boolean;
}

export function ViewSwitcher({ activeView, onViewChange, onMapPress, transparent = false, compact = false }: ViewSwitcherProps) {
  const handleMapPress = () => {
    if (onMapPress) {
      onMapPress();
    } else {
      onViewChange('map');
    }
  };

  return (
    <View style={[
      styles.container, 
      transparent && styles.transparentContainer,
      compact && styles.compactContainer
    ]}>
      <TouchableOpacity
        style={[styles.option, activeView === 'list' && styles.activeOption]}
        onPress={() => onViewChange('list')}
      >
        <Text style={[styles.optionText, activeView === 'list' && styles.activeOptionText]}>
          List View
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.option, activeView === 'map' && styles.activeOption]}
        onPress={handleMapPress}
      >
        <Text style={[styles.optionText, activeView === 'map' && styles.activeOptionText]}>
          Map View
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 4,
    margin: 16,
  },
  option: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeOption: {
    backgroundColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  activeOptionText: {
    color: '#FFFFFF',
  },
  transparentContainer: {
    backgroundColor: 'rgba(248, 248, 248, 0.9)',
    backdropFilter: 'blur(10px)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  compactContainer: {
    marginHorizontal: 0,
    width: 200,
    alignSelf: 'center',
  },
});
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { HamburgerMenu } from '@/components/HamburgerMenu';
import { PropertyCard } from '@/components/PropertyCard';
import { PropertyForm } from '@/components/PropertyForm';
import { ViewSwitcher } from '@/components/ViewSwitcher';
import { PropertyService } from '@/services/PropertyService';
import { Property } from '@/types/Property';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function PropertiesScreen() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'map'>('list');
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProperties();
    }, [])
  );

  const loadProperties = async () => {
    try {
      const loadedProperties = await PropertyService.getProperties();
      setProperties(loadedProperties);
    } catch (error) {
      Alert.alert('Error', 'Failed to load properties');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProperties();
    setRefreshing(false);
  };

  const handleAddProperty = async (formData: any, propertyId?: string) => {
    try {
      if (propertyId || selectedProperty) {
        // Convert form data to property updates for the new structure
        const updates: Partial<Property> = {
          name: formData.name,
          title: formData.name, // Alias
          type: formData.type,
          size: formData.size ? parseFloat(formData.size) : undefined,
          location: formData.location,
          address: formData.location, // Alias
          pinLocation: formData.pinLocation,
          coordinates: formData.pinLocation, // Alias
          description: formData.description,
          notes: formData.description, // Alias
          isRented: formData.isRented,
          rented: formData.isRented, // Alias
          rentPrice: formData.rentPrice ? parseFloat(formData.rentPrice) : undefined,
          rentPeriod: formData.rentPeriod,
          renterName: formData.renterName,
          contractStartDate: formData.contractStartDate,
          contractEndDate: formData.contractEndDate,
          purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : undefined,
          price: formData.purchasePrice ? parseFloat(formData.purchasePrice) : undefined, // Alias
          currentEstimatedValue: formData.currentEstimatedValue ? parseFloat(formData.currentEstimatedValue) : undefined,
          propertyId: formData.propertyId,
          articleType: formData.articleType,
          ownershipPercentage: formData.ownershipPercentage ? parseFloat(formData.ownershipPercentage) : undefined,
          condition: formData.condition,
          usage: formData.usage,
          tags: formData.tags,
        };
        
        const idToUse = propertyId || selectedProperty?.id!;
        await PropertyService.updateProperty(idToUse, updates);
        Alert.alert('Success', 'Property updated successfully!');
      } else {
        await PropertyService.saveProperty(formData);
        Alert.alert('Success', 'Property added successfully!');
      }
      
      setIsFormVisible(false);
      setSelectedProperty(null);
      await loadProperties();
    } catch (error) {
      Alert.alert('Error', 'Failed to save property');
    }
  };

  const handlePropertyPress = (property: Property) => {
    router.push({
      pathname: '/property/[id]',
      params: { id: property.id }
    });
  };

  const handleDeleteProperty = async (propertyId: string) => {
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await PropertyService.deleteProperty(propertyId);
              await loadProperties();
              Alert.alert('Success', 'Property deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete property');
            }
          }
        }
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="home-outline" size={48} color="#CCCCCC" />
      </View>
      <Text style={styles.emptyStateTitle}>No Properties Yet</Text>
      <Text style={styles.emptyStateSubtitle}>
        Tap the + button to add your first property
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>


      {/* ViewSwitcher & Hamburguer Overlay */}
      <View style={styles.topOverlay}>
        <ViewSwitcher 
          activeView={currentView} 
          onViewChange={setCurrentView}
          onMapPress={() => router.push('/(tabs)/map')}
          compact={true}
        />
        <TouchableOpacity
          style={styles.hamburgerButton}
          onPress={() => setIsMenuVisible(true)}
        >
          <Ionicons name="menu" size={24} color="#000000" />
        </TouchableOpacity>
      </View>

      {currentView === 'list' && (
        <FlatList
          data={properties}
          renderItem={({ item }) => (
            <PropertyCard 
              property={item} 
              onPress={() => handlePropertyPress(item)}
            />
          )}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={properties.length === 0 ? styles.emptyContainer : styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {currentView === 'map' && (
        <View style={styles.mapPlaceholder}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="map-outline" size={48} color="#CCCCCC" />
          </View>
          <Text style={styles.mapPlaceholderText}>Map View</Text>
          <Text style={styles.mapPlaceholderSubtext}>
            Switch to the Map tab to see properties on the map
          </Text>
        </View>
      )}

      <FloatingActionButton onPress={() => {
        setSelectedProperty(null);
        setIsFormVisible(true);
      }} />

      <PropertyForm
        visible={isFormVisible}
        onClose={() => {
          setIsFormVisible(false);
          setSelectedProperty(null);
        }}
        onSubmit={handleAddProperty}
        initialData={selectedProperty || undefined}
      />

      <HamburgerMenu
        visible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  list: {
    flex: 1,
  },
  listContainer: {
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 22,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  mapPlaceholderText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666666',
    marginTop: 16,
    marginBottom: 8,
  },
  mapPlaceholderSubtext: {
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 22,
  },
  topOverlay: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    position: 'relative',
  },
  hamburgerButton: {
    position: 'absolute',
    right: 16,
    top: 24, // Alinhado com o ViewSwitcher
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8F8F8',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
});
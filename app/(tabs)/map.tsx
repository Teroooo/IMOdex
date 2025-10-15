import { FloatingActionButton } from '@/components/FloatingActionButton';
import { HamburgerMenu } from '@/components/HamburgerMenu';
import { MapView, Marker, Polygon, isMapSupported } from '@/components/MapWrapper';
import { PropertyDetailsDrawer } from '@/components/PropertyDetailsDrawer';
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
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

export default function MapScreen() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [polygonCoordinates, setPolygonCoordinates] = useState<any[]>([]);
  
  const [region, setRegion] = useState({
    latitude: 39.5, // Portugal center coordinates
    longitude: -8.0,
    latitudeDelta: 5.5, // Zoomed out to show all of Portugal
    longitudeDelta: 4.5,
  });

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

  const handleMapPress = (event: any) => {
    if (isDrawingMode) {
      const { coordinate } = event.nativeEvent;
      setPolygonCoordinates(prev => [...prev, coordinate]);
    }
  };

  const handleMarkerPress = (property: Property) => {
    setSelectedProperty(property);
    setIsDrawerVisible(true);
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

  const handleAddProperty = async (formData: any, propertyId?: string) => {
    try {
      // Add polygon data to formData if available
      const formDataWithPolygon = {
        ...formData,
        polygon: polygonCoordinates.length > 0 ? polygonCoordinates : undefined,
      };

      if (propertyId || editingProperty) {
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
          polygon: formDataWithPolygon.polygon,
        };
        
        const idToUse = propertyId || editingProperty?.id!;
        await PropertyService.updateProperty(idToUse, updates);
        Alert.alert('Success', 'Property updated successfully!');
      } else {
        await PropertyService.saveProperty(formDataWithPolygon);
        Alert.alert('Success', 'Property added successfully!');
      }
      
      setIsFormVisible(false);
      setEditingProperty(null);
      setPolygonCoordinates([]);
      setIsDrawingMode(false);
      await loadProperties();
    } catch (error) {
      Alert.alert('Error', 'Failed to save property');
    }
  };

  const toggleDrawingMode = () => {
    setIsDrawingMode(!isDrawingMode);
    if (!isDrawingMode) {
      setPolygonCoordinates([]);
    }
  };

  const clearPolygon = () => {
    setPolygonCoordinates([]);
  };

  const getMarkerColor = (property: Property) => {
    switch (property.type) {
      case 'House':
        return '#FF6B6B';
      case 'Apartment':
        return '#4ECDC4';
      case 'Urban Land':
        return '#6C5CE7';
      case 'Rustic Land':
        return '#A0E7E5';
      case 'Warehouse':
        return '#F9CA24';
      case 'Other':
        return '#45B7D1';
      default:
        return '#000000';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with drawing tools - Commented for future use
      <View style={styles.header}>
        <View style={styles.headerActions}>
          {isDrawingMode && (
            <TouchableOpacity style={styles.headerButton} onPress={clearPolygon}>
              <Ionicons name="refresh-outline" size={20} color="#000000" />
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[styles.headerButton, isDrawingMode && styles.activeButton]} 
            onPress={toggleDrawingMode}
          >
            <Ionicons name="create-outline" size={20} color={isDrawingMode ? "#FFFFFF" : "#000000"} />
          </TouchableOpacity>
        </View>
      </View>
      */}

      {isDrawingMode && (
        <View style={styles.drawingInfo}>
          <Text style={styles.drawingText}>
            Tap on the map to draw property boundaries ({polygonCoordinates.length} points)
          </Text>
        </View>
      )}

      {isMapSupported ? (
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={handleMapPress}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {properties.map((property) => (
            <React.Fragment key={property.id}>
              {(property.coordinates || property.pinLocation) && (
                <Marker
                  coordinate={property.coordinates || property.pinLocation!}
                  title={property.name}
                  description={`${property.type} - ${property.size ? property.size + 'm²' : ''}`}
                  onPress={() => handleMarkerPress(property)}
                >
                  <View style={[styles.customMarker, { backgroundColor: getMarkerColor(property) }]}>
                    <Ionicons name="location" size={24} color="white" />
                  </View>
                </Marker>
              )}
              {property.polygon && property.polygon.length > 2 && (
                <Polygon
                  coordinates={property.polygon}
                  strokeColor={getMarkerColor(property)}
                  fillColor={`${getMarkerColor(property)}20`}
                  strokeWidth={2}
                />
              )}
            </React.Fragment>
          ))}
          
          {polygonCoordinates.length > 0 && (
            <Polygon
              coordinates={polygonCoordinates}
              strokeColor="#000000"
              fillColor="rgba(0, 0, 0, 0.1)"
              strokeWidth={2}
              lineDashPattern={[5, 5]}
            />
          )}
        </MapView>
      ) : (
        <View style={[styles.map, styles.mapUnavailable]}>
          <View style={styles.mapUnavailableContent}>
            <Ionicons name="map-outline" size={64} color="#CCCCCC" />
            <Text style={styles.mapUnavailableTitle}>Map Not Available</Text>
            <Text style={styles.mapUnavailableText}>
              Interactive maps are only available on mobile devices.
              Please use the Expo Go app on your phone to access map features.
            </Text>
            <Text style={styles.propertiesCount}>
              {properties.length} {properties.length === 1 ? 'property' : 'properties'} loaded
            </Text>
          </View>
        </View>
      )}

      <FloatingActionButton onPress={() => {
        setEditingProperty(null);
        setIsFormVisible(true);
      }} />

      <PropertyForm
        visible={isFormVisible}
        onClose={() => {
          setIsFormVisible(false);
          setEditingProperty(null);
          setPolygonCoordinates([]);
          setIsDrawingMode(false);
        }}
        onSubmit={handleAddProperty}
        initialData={editingProperty || undefined}
        mapCenter={region}
        polygon={polygonCoordinates}
      />

      <PropertyDetailsDrawer
        property={selectedProperty}
        visible={isDrawerVisible}
        onClose={() => {
          setIsDrawerVisible(false);
          setSelectedProperty(null);
        }}
        onDelete={(propertyId) => {
          loadProperties();
        }}
        onUpdate={() => {
          loadProperties();
        }}
      />

      <HamburgerMenu
        visible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
      />

      {/* ViewSwitcher & Hamburguer Overlay */}
      <View style={styles.topOverlay}>
        <ViewSwitcher 
          activeView="map" 
          onViewChange={(view) => {
            if (view === 'list') {
              router.push('/(tabs)');
            }
          }}
          transparent={true}
          compact={true}
        />
        <TouchableOpacity
          style={styles.hamburgerButton}
          onPress={() => setIsMenuVisible(true)}
        >
          <Ionicons name="menu" size={24} color="#000000" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  /* Header styles - Commented for future use
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  */
  /* Header button styles - Commented for future use
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    borderRadius: 20,
    marginLeft: 8,
    backgroundColor: '#F8F8F8',
  },
  activeButton: {
    backgroundColor: '#000000',
  },
  */
  drawingInfo: {
    backgroundColor: '#000000',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  drawingText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  map: {
    flex: 1,
  },
  mapUnavailable: {
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapUnavailableContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  mapUnavailableTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 20,
    marginBottom: 16,
  },
  mapUnavailableText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  propertiesCount: {
    fontSize: 14,
    color: '#999999',
    fontWeight: '500',
  },
  topOverlay: {
    position: 'absolute',
    top: 0, // Ajustado para alinhar com a posição da lista screen
    left: 0,
    right: 0,
    zIndex: 1000,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  hamburgerButton: {
    position: 'absolute',
    right: 16,
    top: 24, // Alinhado com o ViewSwitcher
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(248, 248, 248, 0.9)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  customMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
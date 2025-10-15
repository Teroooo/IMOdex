import { MapView, Marker, isMapSupported } from '@/components/MapWrapper';
import { PropertyForm } from '@/components/PropertyForm';
import { PropertyService } from '@/services/PropertyService';
import { Property } from '@/types/Property';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('screen'); // Use screen to get full dimensions

interface PropertyDetailsDrawerProps {
  property: Property | null;
  visible: boolean;
  onClose: () => void;
  onDelete?: (propertyId: string) => void;
  onUpdate?: () => void;
}

export function PropertyDetailsDrawer({ 
  property, 
  visible, 
  onClose,
  onDelete,
  onUpdate 
}: PropertyDetailsDrawerProps) {
  const [showEditForm, setShowEditForm] = useState(false);
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    if (visible) {
      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim]);

  const handleClose = () => {
    // Animate out first, then call onClose
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handleEdit = () => {
    setShowEditForm(true);
  };

  const handleEditSubmit = async (formData: any, propertyId?: string) => {
    try {
      console.log('PropertyDetailsDrawer - Edit Submit:', { formData, propertyId, property: property?.id });
      if (propertyId) {
        // Convert form data to property updates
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
        
        // Update existing property
        await PropertyService.updateProperty(propertyId, updates);
        Alert.alert('Success', 'Property updated successfully');
        onUpdate?.(); // Refresh the property data
      } else {
        // Create new property (fallback)
        await PropertyService.saveProperty(formData);
        Alert.alert('Success', 'Property created successfully');
      }
      setShowEditForm(false);
    } catch (error) {
      console.error('Error updating property:', error);
      Alert.alert('Error', 'Failed to update property');
    }
  };

  const handleDelete = () => {
    if (!property) return;
    
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => confirmDelete()
        }
      ]
    );
  };

  const confirmDelete = async () => {
    if (!property) return;
    
    try {
      await PropertyService.deleteProperty(property.id);
      Alert.alert('Success', 'Property deleted successfully');
      onDelete?.(property.id);
      handleClose();
    } catch (error) {
      console.error('Error deleting property:', error);
      Alert.alert('Error', 'Failed to delete property');
    }
  };

  const getMarkerColor = (property: Property): string => {
    if (property.isRented || property.rented) return '#FF6B6B'; // Red for rented
    if (property.tags?.includes('For Sale')) return '#4ECDC4'; // Teal for sale
    if (property.condition === 'New') return '#45B7D1'; // Blue for new
    if (property.condition === 'Needs Renovation') return '#FFA07A'; // Orange for renovation
    return '#95E1D3'; // Default green
  };

  if (!property) return null;

  const coordinates = property.pinLocation || property.coordinates;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim, paddingTop: insets.top }]}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={handleClose}
        />
        
        <Animated.View style={[styles.drawer, { transform: [{ translateY: slideAnim }] }]}>
          {/* Handle bar */}
          <View style={styles.handle} />
          
          <ScrollView 
            style={styles.content} 
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Property Name with Edit Button */}
            <View style={styles.nameSection}>
              <Text style={styles.propertyName}>{property.name || property.title}</Text>
              <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
                <Ionicons name="pencil" size={18} color="#000000" />
              </TouchableOpacity>
            </View>

            {/* Map with Pin */}
            {coordinates && (
              <View style={styles.mapSection}>
                {isMapSupported ? (
                  <MapView
                    style={styles.map}
                    initialRegion={{
                      latitude: coordinates.latitude,
                      longitude: coordinates.longitude,
                      latitudeDelta: 0.005,
                      longitudeDelta: 0.005,
                    }}
                    scrollEnabled={false}
                    zoomEnabled={false}
                    rotateEnabled={false}
                    pitchEnabled={false}
                  >
                    <Marker coordinate={coordinates}>
                      <View style={[styles.customMarker, { backgroundColor: getMarkerColor(property) }]}>
                        <Ionicons name="location" size={16} color="white" />
                      </View>
                    </Marker>
                  </MapView>
                ) : (
                  <View style={[styles.map, styles.mapUnavailable]}>
                    <Ionicons name="map-outline" size={32} color="#CCCCCC" />
                    <Text style={styles.mapUnavailableText}>Map not available on web</Text>
                  </View>
                )}
              </View>
            )}

            {/* Basic Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Information</Text>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Type:</Text>
                <Text style={styles.infoValue}>{property.type}</Text>
              </View>

              {property.size && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Size:</Text>
                  <Text style={styles.infoValue}>{property.size}m²</Text>
                </View>
              )}

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Location:</Text>
                <Text style={styles.infoValue}>{property.location || property.address}</Text>
              </View>

              {property.description && (
                <View style={styles.infoColumn}>
                  <Text style={styles.infoLabel}>Description:</Text>
                  <Text style={styles.infoValue}>{property.description}</Text>
                </View>
              )}
            </View>

            {/* Rental Details */}
            {property.isRented && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Rental Details</Text>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Status:</Text>
                  <Text style={[styles.infoValue, styles.rentedStatus]}>Rented</Text>
                </View>

                {property.rentPrice && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Rent Price:</Text>
                    <Text style={styles.infoValue}>€{property.rentPrice}/{property.rentPeriod}</Text>
                  </View>
                )}

                {property.renterName && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Renter:</Text>
                    <Text style={styles.infoValue}>{property.renterName}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Financial Information */}
            {(property.purchasePrice || property.currentEstimatedValue || property.price) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Financial Information</Text>
                
                {(property.purchasePrice || property.price) && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Purchase Price:</Text>
                    <Text style={styles.infoValue}>€{property.purchasePrice || property.price}</Text>
                  </View>
                )}

                {property.currentEstimatedValue && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Current Value:</Text>
                    <Text style={styles.infoValue}>€{property.currentEstimatedValue}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Additional Details */}
            {(property.condition || property.usage || (property.tags && property.tags.length > 0)) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Additional Details</Text>
                
                {property.condition && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Condition:</Text>
                    <Text style={styles.infoValue}>{property.condition}</Text>
                  </View>
                )}

                {property.usage && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Usage:</Text>
                    <Text style={styles.infoValue}>{property.usage}</Text>
                  </View>
                )}

                {property.tags && property.tags.length > 0 && (
                  <View style={styles.infoColumn}>
                    <Text style={styles.infoLabel}>Tags:</Text>
                    <View style={styles.tagContainer}>
                      {property.tags.map((tag, index) => (
                        <View key={index} style={styles.tag}>
                          <Text style={styles.tagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Delete Button */}
            <View style={styles.deleteSection}>
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Ionicons name="trash" size={18} color="#FFFFFF" />
                <Text style={styles.deleteButtonText}>Delete Property</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </Animated.View>

      {/* Edit Form Modal */}
      {showEditForm && (
        <PropertyForm
          visible={showEditForm}
          onClose={() => setShowEditForm(false)}
          onSubmit={handleEditSubmit}
          initialData={property}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, // Start from top but will be adjusted with paddingTop
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  drawer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.9,
    minHeight: height * 0.6,
    paddingBottom: 0, // No bottom padding - extend fully
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#CCCCCC',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  nameSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  propertyName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    flex: 1,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  mapSection: {
    marginVertical: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  map: {
    height: 150,
    width: '100%',
  },
  mapUnavailable: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  mapUnavailableText: {
    marginTop: 8,
    fontSize: 12,
    color: '#999999',
  },
  customMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  infoColumn: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#000000',
    flex: 1,
    textAlign: 'right',
  },
  rentedStatus: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 11,
    color: '#333333',
  },
  deleteSection: {
    marginBottom: 40,
    marginTop: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});
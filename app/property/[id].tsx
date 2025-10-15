import { MapView, Marker, isMapSupported } from '@/components/MapWrapper';
import { PropertyForm } from '@/components/PropertyForm';
import { PropertyService } from '@/services/PropertyService';
import { Property } from '@/types/Property';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function PropertyDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [id]);

  const loadProperty = async () => {
    try {
      const properties = await PropertyService.getProperties();
      const foundProperty = properties.find(p => p.id === id);
      setProperty(foundProperty || null);
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Error', 'Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setShowEditForm(true);
  };

  const handleEditSubmit = async (formData: any, propertyId?: string) => {
    try {
      console.log('PropertyDetails - Edit Submit:', { formData, propertyId, id });
      if (propertyId || id) {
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
        
        const idToUse = propertyId || (id as string);
        await PropertyService.updateProperty(idToUse, updates);
        Alert.alert('Success', 'Property updated successfully');
      } else {
        await PropertyService.saveProperty(formData);
        Alert.alert('Success', 'Property created successfully');
      }
      setShowEditForm(false);
      loadProperty(); // Reload to get updated data
    } catch (error) {
      console.error('Error updating property:', error);
      Alert.alert('Error', 'Failed to update property');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: confirmDelete
        }
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      await PropertyService.deleteProperty(id as string);
      Alert.alert('Success', 'Property deleted successfully');
      router.back();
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Property not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const coordinates = property.pinLocation || property.coordinates;

  return (
    <View style={styles.container}>
      {/* Header with back button only */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Property Name with Edit Button */}
        <View style={styles.nameSection}>
          <Text style={styles.propertyName}>{property.name || property.title}</Text>
          <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
            <Ionicons name="pencil" size={20} color="#000000" />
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
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
              >
                <Marker coordinate={coordinates}>
                  <View style={[styles.customMarker, { backgroundColor: getMarkerColor(property) }]}>
                    <Ionicons name="location" size={20} color="white" />
                  </View>
                </Marker>
              </MapView>
            ) : (
              <View style={[styles.map, styles.mapUnavailable]}>
                <Ionicons name="map-outline" size={48} color="#CCCCCC" />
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

            {property.contractStartDate && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Contract Start:</Text>
                <Text style={styles.infoValue}>{new Date(property.contractStartDate).toLocaleDateString()}</Text>
              </View>
            )}

            {property.contractEndDate && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Contract End:</Text>
                <Text style={styles.infoValue}>{new Date(property.contractEndDate).toLocaleDateString()}</Text>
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

        {/* Legal & Ownership */}
        {(property.propertyId || property.articleType || property.ownershipPercentage) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Legal & Ownership</Text>
            
            {property.propertyId && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Property ID:</Text>
                <Text style={styles.infoValue}>{property.propertyId}</Text>
              </View>
            )}

            {property.articleType && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Article Type:</Text>
                <Text style={styles.infoValue}>{property.articleType}</Text>
              </View>
            )}

            {property.ownershipPercentage && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ownership:</Text>
                <Text style={styles.infoValue}>{property.ownershipPercentage}%</Text>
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
            <Ionicons name="trash" size={20} color="#FFFFFF" />
            <Text style={styles.deleteButtonText}>Delete Property</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Form Modal */}
      {showEditForm && (
        <PropertyForm
          visible={showEditForm}
          onClose={() => setShowEditForm(false)}
          onSubmit={handleEditSubmit}
          initialData={property}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 35,
    backgroundColor: '#FFFFFF',
  },
  headerButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666666',
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  propertyName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    flex: 1,
  },
  mapSection: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  map: {
    height: 200,
    width: '100%',
  },
  mapUnavailable: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  mapUnavailableText: {
    marginTop: 8,
    fontSize: 14,
    color: '#999999',
  },
  customMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoColumn: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#333333',
  },
  deleteSection: {
    marginHorizontal: 16,
    marginBottom: 40,
    marginTop: 20,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  nameSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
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
});
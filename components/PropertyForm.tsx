import { Property, PropertyFormData } from '@/types/Property';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapView, Marker, isMapSupported } from './MapWrapper';

const { width, height } = Dimensions.get('screen'); // Use screen for full dimensions

interface PropertyFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PropertyFormData, propertyId?: string) => void;
  initialData?: Property;
  mapCenter?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  polygon?: Array<{ latitude: number; longitude: number }>;
}

const PROPERTY_TYPES: Property['type'][] = [
  'Urban Land',
  'Rustic Land', 
  'Apartment',
  'House',
  'Warehouse',
  'Other'
];

const ARTICLE_TYPES: Array<'Urban' | 'Rustic'> = ['Urban', 'Rustic'];
const CONDITIONS: Array<'New' | 'Good' | 'Needs Renovation' | 'Abandoned'> = ['New', 'Good', 'Needs Renovation', 'Abandoned'];
const USAGE_TYPES: Array<'Personal' | 'Investment' | 'Family' | 'Rented Out' | 'Vacant'> = ['Personal', 'Investment', 'Family', 'Rented Out', 'Vacant'];
const RENT_PERIODS: Array<'monthly' | 'yearly'> = ['monthly', 'yearly'];

export function PropertyForm({ 
  visible, 
  onClose, 
  onSubmit, 
  initialData,
  mapCenter,
  polygon 
}: PropertyFormProps) {
  const insets = useSafeAreaInsets();
  const [formData, setFormData] = useState<PropertyFormData>({
    // Basic Information
    name: initialData?.name || initialData?.title || '',
    type: initialData?.type || 'House',
    size: initialData?.size?.toString() || initialData?.area?.toString() || '',
    location: initialData?.location || initialData?.address || '',
    pinLocation: initialData?.pinLocation || initialData?.coordinates,
    description: initialData?.description || initialData?.notes || '',
    
    // Rental Details
    isRented: initialData?.isRented || initialData?.rented || false,
    rentPrice: initialData?.rentPrice?.toString() || '',
    rentPeriod: initialData?.rentPeriod || 'monthly',
    renterName: initialData?.renterName || '',
    contractStartDate: initialData?.contractStartDate,
    contractEndDate: initialData?.contractEndDate,
    
    // Financial Information
    purchasePrice: initialData?.purchasePrice?.toString() || initialData?.price?.toString() || '',
    currentEstimatedValue: initialData?.currentEstimatedValue?.toString() || '',
    
    // Legal & Ownership
    propertyId: initialData?.propertyId || '',
    articleType: initialData?.articleType,
    ownershipPercentage: initialData?.ownershipPercentage?.toString() || '100',
    
    // Additional Details
    condition: initialData?.condition,
    usage: initialData?.usage,
    tags: initialData?.tags || [],
    
    // Legacy fields
    images: initialData?.images || [],
  });

  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showArticleTypePicker, setShowArticleTypePicker] = useState(false);
  const [showConditionPicker, setShowConditionPicker] = useState(false);
  const [showUsagePicker, setShowUsagePicker] = useState(false);
  const [showRentPeriodPicker, setShowRentPeriodPicker] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [newTag, setNewTag] = useState('');

  const handleMapPress = (event: any) => {
    const { coordinate } = event.nativeEvent;
    setFormData({ ...formData, pinLocation: coordinate });
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData({ 
        ...formData, 
        tags: [...(formData.tags || []), newTag.trim()] 
      });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(tag => tag !== tagToRemove) || []
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Property name is required');
      return;
    }

    if (!formData.location.trim()) {
      Alert.alert('Error', 'Location is required');
      return;
    }

    // Optional size validation
    if (formData.size && formData.size.trim()) {
      const size = parseFloat(formData.size);
      if (isNaN(size) || size <= 0) {
        Alert.alert('Error', 'Please enter a valid size');
        return;
      }
    }

    onSubmit(formData, initialData?.id);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'House',
      size: '',
      location: '',
      pinLocation: undefined,
      description: '',
      isRented: false,
      rentPrice: '',
      rentPeriod: 'monthly',
      renterName: '',
      contractStartDate: undefined,
      contractEndDate: undefined,
      purchasePrice: '',
      currentEstimatedValue: '',
      propertyId: '',
      articleType: undefined,
      ownershipPercentage: '100',
      condition: undefined,
      usage: undefined,
      tags: [],
      images: [],
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent={true}>
      
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          
          <Text style={styles.title}>
            {initialData ? 'Edit Property' : 'Add Property'}
          </Text>
          
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          {/* 1. Basic Information (required) */}
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.field}>
            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter property name"
              placeholderTextColor="#999999"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Type *</Text>
            <TouchableOpacity 
              style={styles.picker}
              onPress={() => setShowTypePicker(true)}
            >
              <Text style={styles.pickerText}>{formData.type}</Text>
              <Ionicons name="chevron-down" size={20} color="#999999" />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Size (m²)</Text>
            <TextInput
              style={styles.input}
              value={formData.size}
              onChangeText={(text) => setFormData({ ...formData, size: text })}
              placeholder="Enter size in square meters"
              placeholderTextColor="#999999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Location *</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
              placeholder="Enter location"
              placeholderTextColor="#999999"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Pin Location</Text>
            <TouchableOpacity 
              style={[styles.mapButton, !isMapSupported && styles.mapButtonDisabled]}
              onPress={isMapSupported ? () => setShowMap(true) : () => Alert.alert('Info', 'Maps are only available on mobile devices')}
            >
              <Ionicons name="location-outline" size={20} color={isMapSupported ? "#000000" : "#CCCCCC"} />
              <Text style={[styles.mapButtonText, !isMapSupported && styles.mapButtonTextDisabled]}>
                {isMapSupported 
                  ? (formData.pinLocation ? 'Update Location' : 'Set Location')
                  : 'Map not available on web'
                }
              </Text>
            </TouchableOpacity>
            {formData.pinLocation && (
              <Text style={styles.coordinatesText}>
                {formData.pinLocation.latitude.toFixed(4)}, {formData.pinLocation.longitude.toFixed(4)}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Property description"
              placeholderTextColor="#999999"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* 2. Rental Details */} 
          <View style={styles.switchField}>
            <Text style={styles.sectionTitle}>Rental Details</Text>
            <Switch
              value={formData.isRented}
              onValueChange={(value) => setFormData({ ...formData, isRented: value })}
              trackColor={{ false: '#E0E0E0', true: '#000000' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {formData.isRented && (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>Rent Price</Text>
                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, styles.priceInput]}
                    value={formData.rentPrice}
                    onChangeText={(text) => setFormData({ ...formData, rentPrice: text })}
                    placeholder="0"
                    placeholderTextColor="#999999"
                    keyboardType="numeric"
                  />
                  <TouchableOpacity 
                    style={styles.periodPicker}
                    onPress={() => setShowRentPeriodPicker(true)}
                  >
                    <Text style={styles.periodText}>{formData.rentPeriod}</Text>
                    <Ionicons name="chevron-down" size={16} color="#999999" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Renter Name</Text>
                <TextInput
                  style={styles.input}
                  value={formData.renterName}
                  onChangeText={(text) => setFormData({ ...formData, renterName: text })}
                  placeholder="Enter renter name"
                  placeholderTextColor="#999999"
                />
              </View>
            </>
          )}

          {/* 3. Financial Information */}
          <Text style={styles.sectionTitle}>Financial Information</Text>
          
          <View style={styles.field}>
            <Text style={styles.label}>Purchase Price</Text>
            <TextInput
              style={styles.input}
              value={formData.purchasePrice}
              onChangeText={(text) => setFormData({ ...formData, purchasePrice: text })}
              placeholder="Enter purchase price"
              placeholderTextColor="#999999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Current Estimated Value</Text>
            <TextInput
              style={styles.input}
              value={formData.currentEstimatedValue}
              onChangeText={(text) => setFormData({ ...formData, currentEstimatedValue: text })}
              placeholder="Enter current estimated value"
              placeholderTextColor="#999999"
              keyboardType="numeric"
            />
          </View>

          {/* 4. Legal & Ownership */}
          <Text style={styles.sectionTitle}>Legal & Ownership</Text>
          
          <View style={styles.field}>
            <Text style={styles.label}>Property ID</Text>
            <TextInput
              style={styles.input}
              value={formData.propertyId}
              onChangeText={(text) => setFormData({ ...formData, propertyId: text })}
              placeholder="Enter property ID"
              placeholderTextColor="#999999"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Article Type</Text>
            <TouchableOpacity 
              style={styles.picker}
              onPress={() => setShowArticleTypePicker(true)}
            >
              <Text style={styles.pickerText}>{formData.articleType || 'Select type'}</Text>
              <Ionicons name="chevron-down" size={20} color="#999999" />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Ownership Percentage</Text>
            <TextInput
              style={styles.input}
              value={formData.ownershipPercentage}
              onChangeText={(text) => setFormData({ ...formData, ownershipPercentage: text })}
              placeholder="100"
              placeholderTextColor="#999999"
              keyboardType="numeric"
            />
          </View>

          {/* 5. Additional Details */}
          <Text style={styles.sectionTitle}>Additional Details</Text>
          
          <View style={styles.field}>
            <Text style={styles.label}>Condition</Text>
            <TouchableOpacity 
              style={styles.picker}
              onPress={() => setShowConditionPicker(true)}
            >
              <Text style={styles.pickerText}>{formData.condition || 'Select condition'}</Text>
              <Ionicons name="chevron-down" size={20} color="#999999" />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Usage</Text>
            <TouchableOpacity 
              style={styles.picker}
              onPress={() => setShowUsagePicker(true)}
            >
              <Text style={styles.pickerText}>{formData.usage || 'Select usage'}</Text>
              <Ionicons name="chevron-down" size={20} color="#999999" />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Tags</Text>
            <View style={styles.tagContainer}>
              {formData.tags?.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => removeTag(tag)}>
                    <Ionicons name="close" size={16} color="#666666" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.tagInput]}
                value={newTag}
                onChangeText={setNewTag}
                placeholder="Add tag..."
                placeholderTextColor="#999999"
                onSubmitEditing={addTag}
              />
              <TouchableOpacity style={styles.addTagButton} onPress={addTag}>
                <Ionicons name="add" size={20} color="#000000" />
              </TouchableOpacity>
            </View>
          </View>

          {polygon && polygon.length > 0 && (
            <View style={styles.field}>
              <Text style={styles.label}>Boundary Points: {polygon.length}</Text>
              <Text style={styles.polygonInfo}>
                Property boundary has been drawn on the map
              </Text>
            </View>
          )}
        </ScrollView>

        <Modal visible={showTypePicker} transparent animationType="slide" statusBarTranslucent={true}>
          <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
            <View style={styles.typePickerModal}>
              <View style={styles.typePickerHeader}>
                <TouchableOpacity onPress={() => setShowTypePicker(false)}>
                  <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.typePickerTitle}>Select Type</Text>
                <View style={styles.placeholder} />
              </View>
              
              <ScrollView>
                {PROPERTY_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      formData.type === type && styles.selectedTypeOption
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, type });
                      setShowTypePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.type === type && styles.selectedTypeOptionText
                    ]}>
                      {type}
                    </Text>
                    {formData.type === type && (
                      <Ionicons name="checkmark" size={20} color="#000000" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Article Type Picker */}
        <Modal visible={showArticleTypePicker} transparent animationType="slide" statusBarTranslucent={true}>
          <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
            <View style={styles.typePickerModal}>
              <View style={styles.typePickerHeader}>
                <TouchableOpacity onPress={() => setShowArticleTypePicker(false)}>
                  <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.typePickerTitle}>Select Article Type</Text>
                <View style={styles.placeholder} />
              </View>
              <ScrollView>
                {ARTICLE_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      formData.articleType === type && styles.selectedTypeOption
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, articleType: type });
                      setShowArticleTypePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.articleType === type && styles.selectedTypeOptionText
                    ]}>
                      {type}
                    </Text>
                    {formData.articleType === type && (
                      <Ionicons name="checkmark" size={20} color="#000000" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Condition Picker */}
        <Modal visible={showConditionPicker} transparent animationType="slide" statusBarTranslucent={true}>
          <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
            <View style={styles.typePickerModal}>
              <View style={styles.typePickerHeader}>
                <TouchableOpacity onPress={() => setShowConditionPicker(false)}>
                  <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.typePickerTitle}>Select Condition</Text>
                <View style={styles.placeholder} />
              </View>
              <ScrollView>
                {CONDITIONS.map((condition) => (
                  <TouchableOpacity
                    key={condition}
                    style={[
                      styles.typeOption,
                      formData.condition === condition && styles.selectedTypeOption
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, condition });
                      setShowConditionPicker(false);
                    }}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.condition === condition && styles.selectedTypeOptionText
                    ]}>
                      {condition}
                    </Text>
                    {formData.condition === condition && (
                      <Ionicons name="checkmark" size={20} color="#000000" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Usage Picker */}
        <Modal visible={showUsagePicker} transparent animationType="slide" statusBarTranslucent={true}>
          <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
            <View style={styles.typePickerModal}>
              <View style={styles.typePickerHeader}>
                <TouchableOpacity onPress={() => setShowUsagePicker(false)}>
                  <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.typePickerTitle}>Select Usage</Text>
                <View style={styles.placeholder} />
              </View>
              <ScrollView>
                {USAGE_TYPES.map((usage) => (
                  <TouchableOpacity
                    key={usage}
                    style={[
                      styles.typeOption,
                      formData.usage === usage && styles.selectedTypeOption
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, usage });
                      setShowUsagePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.usage === usage && styles.selectedTypeOptionText
                    ]}>
                      {usage}
                    </Text>
                    {formData.usage === usage && (
                      <Ionicons name="checkmark" size={20} color="#000000" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Rent Period Picker */}
        <Modal visible={showRentPeriodPicker} transparent animationType="slide" statusBarTranslucent={true}>
          <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
            <View style={styles.typePickerModal}>
              <View style={styles.typePickerHeader}>
                <TouchableOpacity onPress={() => setShowRentPeriodPicker(false)}>
                  <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.typePickerTitle}>Select Period</Text>
                <View style={styles.placeholder} />
              </View>
              <ScrollView>
                {RENT_PERIODS.map((period) => (
                  <TouchableOpacity
                    key={period}
                    style={[
                      styles.typeOption,
                      formData.rentPeriod === period && styles.selectedTypeOption
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, rentPeriod: period });
                      setShowRentPeriodPicker(false);
                    }}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.rentPeriod === period && styles.selectedTypeOptionText
                    ]}>
                      {period}
                    </Text>
                    {formData.rentPeriod === period && (
                      <Ionicons name="checkmark" size={20} color="#000000" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        <Modal visible={showMap} animationType="slide" statusBarTranslucent={true}>
          <View style={styles.mapContainer}>
            <View style={styles.mapHeader}>
              <TouchableOpacity onPress={() => setShowMap(false)}>
                <Text style={styles.cancelButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.mapTitle}>Set Location</Text>
              <TouchableOpacity onPress={() => setShowMap(false)}>
                <Text style={styles.saveButton}>Done</Text>
              </TouchableOpacity>
            </View>
            
            {isMapSupported ? (
              <MapView
                style={styles.mapView}
                initialRegion={mapCenter}
                onPress={handleMapPress}
              >
                {formData.pinLocation && (
                  <Marker coordinate={formData.pinLocation} />
                )}
              </MapView>
            ) : (
              <View style={[styles.mapView, styles.mapUnsupported]}>
                <Text style={styles.mapUnsupportedText}>
                  Map not available on web platform.
                  {'\n'}Please use the native app for map features.
                </Text>
              </View>
            )}
            
            <Text style={styles.mapInstructions}>
              {isMapSupported ? 'Tap on the map to set the property location' : 'Maps are only available on mobile devices'}
            </Text>
          </View>
        </Modal>
      </View>
    </Modal>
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
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  cancelButton: {
    fontSize: 16,
    color: '#666666',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  form: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  switchField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000000',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  picker: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  pickerText: {
    fontSize: 16,
    color: '#000000',
  },
  mapButton: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  mapButtonText: {
    fontSize: 16,
    color: '#000000',
    marginLeft: 8,
  },
  coordinatesText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  polygonInfo: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  typePickerModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '50%',
  },
  typePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  typePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  placeholder: {
    width: 50,
  },
  typeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  selectedTypeOption: {
    backgroundColor: '#F8F8F8',
  },
  typeOptionText: {
    fontSize: 16,
    color: '#000000',
  },
  selectedTypeOptionText: {
    color: '#000000',
    fontWeight: '500',
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  mapView: {
    flex: 1,
  },
  mapInstructions: {
    padding: 16,
    textAlign: 'center',
    fontSize: 14,
    color: '#666666',
    backgroundColor: '#F8F8F8',
  },
  mapUnsupported: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  mapUnsupportedText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666666',
    marginHorizontal: 20,
    lineHeight: 24,
  },
  mapButtonDisabled: {
    backgroundColor: '#F5F5F5',
    opacity: 0.6,
  },
  mapButtonTextDisabled: {
    color: '#CCCCCC',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceInput: {
    flex: 1,
    marginRight: 12,
  },
  periodPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    minWidth: 80,
  },
  periodText: {
    fontSize: 14,
    color: '#000000',
    marginRight: 4,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#333333',
    marginRight: 4,
  },
  tagInput: {
    flex: 1,
    marginRight: 8,
  },
  addTagButton: {
    padding: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
  },
});
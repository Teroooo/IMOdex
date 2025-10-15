import { Property, PropertyFormData } from '@/types/Property';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@imodex_properties';

// Helper function to convert form data to property
function formDataToProperty(formData: PropertyFormData): Omit<Property, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    // Basic Information
    name: formData.name,
    title: formData.name, // Alias
    type: formData.type,
    size: formData.size ? parseFloat(formData.size) : undefined,
    location: formData.location,
    pinLocation: formData.pinLocation,
    coordinates: formData.pinLocation, // Alias
    description: formData.description,
    
    // Rental Details
    isRented: formData.isRented,
    rentPrice: formData.rentPrice ? parseFloat(formData.rentPrice) : undefined,
    rentPeriod: formData.rentPeriod,
    renterName: formData.renterName,
    contractStartDate: formData.contractStartDate,
    contractEndDate: formData.contractEndDate,
    
    // Financial Information
    purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : undefined,
    currentEstimatedValue: formData.currentEstimatedValue ? parseFloat(formData.currentEstimatedValue) : undefined,
    
    // Legal & Ownership
    propertyId: formData.propertyId,
    articleType: formData.articleType,
    ownershipPercentage: formData.ownershipPercentage ? parseFloat(formData.ownershipPercentage) : 100,
    
    // Additional Details
    condition: formData.condition,
    usage: formData.usage,
    tags: formData.tags || [],
    
    // Legacy fields for backward compatibility
    address: formData.location, // Alias
    area: formData.size ? parseFloat(formData.size) : undefined, // Alias
    price: formData.purchasePrice ? parseFloat(formData.purchasePrice) : undefined, // Alias
    rented: formData.isRented, // Alias
    bedrooms: formData.bedrooms ? parseFloat(formData.bedrooms) : undefined,
    bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : undefined,
    images: formData.images || [],
    notes: formData.description, // Alias
  };
}

// Helper function to migrate old property format to new format
function migrateProperty(property: any): Property {
  // If it already has the new format, return as-is
  if (property.isRented !== undefined) {
    return property;
  }
  
  // Migrate old format to new format
  return {
    ...property,
    // Map old fields to new fields
    name: property.name || property.title || '',
    title: property.title || property.name || '', // Keep for compatibility
    type: property.type || 'Other',
    size: property.size || property.area,
    location: property.location || property.address || '',
    pinLocation: property.pinLocation || property.coordinates,
    coordinates: property.coordinates || property.pinLocation, // Keep for compatibility
    description: property.description || property.notes,
    
    // Default values for new fields
    isRented: property.rented || false,
    rentPrice: undefined,
    rentPeriod: 'monthly' as const,
    renterName: undefined,
    contractStartDate: undefined,
    contractEndDate: undefined,
    purchasePrice: property.price,
    currentEstimatedValue: undefined,
    propertyId: undefined,
    articleType: undefined,
    ownershipPercentage: 100,
    condition: undefined,
    usage: undefined,
    tags: [],
    
    // Keep legacy fields for compatibility
    address: property.address || property.location, // Alias
    area: property.area || property.size, // Alias
    price: property.price || property.purchasePrice, // Alias
    rented: property.rented || false, // Alias
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    images: property.images || [],
    notes: property.notes || property.description, // Alias
  };
}

export class PropertyService {
  static async getProperties(): Promise<Property[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      
      const rawProperties = JSON.parse(data);
      // Migrate old properties to new format
      const migratedProperties = rawProperties.map((property: any) => {
        // Convert date strings back to Date objects
        const migratedProperty = migrateProperty(property);
        return {
          ...migratedProperty,
          createdAt: new Date(migratedProperty.createdAt),
          updatedAt: new Date(migratedProperty.updatedAt),
          contractStartDate: migratedProperty.contractStartDate ? new Date(migratedProperty.contractStartDate) : undefined,
          contractEndDate: migratedProperty.contractEndDate ? new Date(migratedProperty.contractEndDate) : undefined,
        };
      });
      
      return migratedProperties;
    } catch (error) {
      console.error('Error loading properties:', error);
      return [];
    }
  }

  static async saveProperty(propertyOrFormData: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> | PropertyFormData): Promise<Property> {
    try {
      const properties = await this.getProperties();
      const now = new Date();
      
      // Check if it's form data or already a property object
      const propertyData = 'isRented' in propertyOrFormData 
        ? propertyOrFormData as Omit<Property, 'id' | 'createdAt' | 'updatedAt'>
        : formDataToProperty(propertyOrFormData as PropertyFormData);
      
      const newProperty: Property = {
        ...propertyData,
        id: Date.now().toString(),
        createdAt: now,
        updatedAt: now,
      };
      
      properties.push(newProperty);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
      return newProperty;
    } catch (error) {
      console.error('Error saving property:', error);
      throw error;
    }
  }

  static async updateProperty(id: string, updates: Partial<Property>): Promise<Property> {
    try {
      const properties = await this.getProperties();
      const index = properties.findIndex(p => p.id === id);
      
      if (index === -1) {
        throw new Error('Property not found');
      }

      const updatedProperty = {
        ...properties[index],
        ...updates,
        updatedAt: new Date(),
      };

      properties[index] = updatedProperty;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
      return updatedProperty;
    } catch (error) {
      console.error('Error updating property:', error);
      throw error;
    }
  }

  static async deleteProperty(id: string): Promise<void> {
    try {
      const properties = await this.getProperties();
      const filteredProperties = properties.filter(p => p.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredProperties));
    } catch (error) {
      console.error('Error deleting property:', error);
      throw error;
    }
  }

  static async exportData(): Promise<string> {
    try {
      const properties = await this.getProperties();
      return JSON.stringify(properties, null, 2);
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  static async importData(jsonData: string): Promise<void> {
    try {
      const properties = JSON.parse(jsonData);
      if (Array.isArray(properties)) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
      } else {
        throw new Error('Invalid data format');
      }
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }
}
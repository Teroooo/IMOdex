export interface Property {
  id: string;
  // Basic Information
  name: string;
  title: string; // Alias para name
  type: 'Urban Land' | 'Rustic Land' | 'Apartment' | 'House' | 'Warehouse' | 'Other';
  size?: number; // in m² (optional)
  location: string;
  pinLocation?: {
    latitude: number;
    longitude: number;
  };
  coordinates?: {
    latitude: number;
    longitude: number;
  }; // Alias para pinLocation
  description?: string;
  
  // Rental Details
  isRented: boolean;
  rentPrice?: number;
  rentPeriod?: 'monthly' | 'yearly';
  renterName?: string;
  contractStartDate?: Date;
  contractEndDate?: Date;
  
  // Financial Information
  purchasePrice?: number;
  currentEstimatedValue?: number;
  
  // Legal & Ownership
  propertyId?: string;
  articleType?: 'Urban' | 'Rustic';
  ownershipPercentage?: number; // default 100%
  
  // Additional Details
  condition?: 'New' | 'Good' | 'Needs Renovation' | 'Abandoned';
  usage?: 'Personal' | 'Investment' | 'Family' | 'Rented Out' | 'Vacant';
  tags?: string[]; // ["For Sale", "Long-term", custom tags]
  
  // Legacy fields (for backward compatibility)
  address?: string; // Alias para location
  area?: number; // Alias para size
  price?: number; // Alias para purchasePrice
  rented?: boolean; // Alias para isRented
  bedrooms?: number;
  bathrooms?: number;
  polygon?: Array<{
    latitude: number;
    longitude: number;
  }>;
  images?: string[];
  notes?: string; // Alias para description
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertyFormData {
  // Basic Information (required)
  name: string;
  type: 'Urban Land' | 'Rustic Land' | 'Apartment' | 'House' | 'Warehouse' | 'Other';
  size?: string; // in m² (optional)
  location: string;
  pinLocation?: {
    latitude: number;
    longitude: number;
  };
  description?: string;
  
  // Rental Details
  isRented: boolean;
  rentPrice?: string;
  rentPeriod?: 'monthly' | 'yearly';
  renterName?: string;
  contractStartDate?: Date;
  contractEndDate?: Date;
  
  // Financial Information
  purchasePrice?: string;
  currentEstimatedValue?: string;
  
  // Legal & Ownership
  propertyId?: string;
  articleType?: 'Urban' | 'Rustic';
  ownershipPercentage?: string; // default 100%
  
  // Additional Details
  condition?: 'New' | 'Good' | 'Needs Renovation' | 'Abandoned';
  usage?: 'Personal' | 'Investment' | 'Family' | 'Rented Out' | 'Vacant';
  tags?: string[];
  
  // Legacy compatibility fields
  title?: string; // Alias para name
  address?: string; // Alias para location
  area?: string; // Alias para size
  price?: string; // Alias para purchasePrice
  rented?: boolean; // Alias para isRented
  coordinates?: {
    latitude: number;
    longitude: number;
  }; // Alias para pinLocation
  bedrooms?: string;
  bathrooms?: string;
  images?: string[];
  notes?: string; // Alias para description
}
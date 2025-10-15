import { Property } from '@/types/Property';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
}

export function PropertyCard({ property, onPress }: PropertyCardProps) {
  const getTypeIcon = (type: Property['type']) => {
    switch (type) {
      case 'House':
        return 'home-outline';
      case 'Apartment':
        return 'business-outline';
      case 'Urban Land':
        return 'business-outline';
      case 'Rustic Land':
        return 'leaf-outline';
      case 'Warehouse':
        return 'business-outline';
      case 'Other':
        return 'location-outline';
      default:
        return 'location-outline';
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '';
    return new Intl.NumberFormat('pt-PT', { 
      style: 'currency', 
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconContainer}>
            <Ionicons 
              name={getTypeIcon(property.type)} 
              size={20} 
              color="#000000" 
            />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {property.name}
          </Text>
        </View>
        <View style={styles.badges}>
          {(property.isRented || property.rented) && (
            <View style={styles.rentedBadge}>
              <Text style={styles.rentedText}>RENTED</Text>
            </View>
          )}
          {property.tags && property.tags.length > 0 && (
            <View style={styles.tagBadge}>
              <Text style={styles.tagText}>{property.tags[0]}</Text>
            </View>
          )}
        </View>
      </View>
      
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Type</Text>
          <Text style={styles.detailValue}>{property.type}</Text>
        </View>
        
        {(property.size || property.area) && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Size</Text>
            <Text style={styles.detailValue}>{property.size || property.area}m²</Text>
          </View>
        )}
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Location</Text>
          <Text style={styles.detailValue} numberOfLines={1}>
            {property.location || property.address}
          </Text>
        </View>

        {property.currentEstimatedValue && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Value</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(property.currentEstimatedValue)}
            </Text>
          </View>
        )}

        {(property.isRented || property.rented) && property.rentPrice && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Rent</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(property.rentPrice)}/{property.rentPeriod || 'month'}
            </Text>
          </View>
        )}

        {property.condition && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Condition</Text>
            <Text style={styles.detailValue}>{property.condition}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  rentedBadge: {
    backgroundColor: '#000000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  rentedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tagBadge: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    color: '#666666',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  details: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});
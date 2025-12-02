export const customMapStyle = [
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.government',
    elementType: 'labels',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.medical',
    elementType: 'labels',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.place_of_worship',
    elementType: 'labels',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.school',
    elementType: 'labels',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.sports_complex',
    elementType: 'labels',
    stylers: [{ visibility: 'on' }],
  },
];

export const SORT_OPTIONS = [
  { value: 'distance', label: 'Nearest First', icon: 'location' },
  { value: 'price', label: 'Price: Low to High', icon: 'cash' },
  { value: 'rating', label: 'Highest Rated', icon: 'star' },
  { value: 'popularity', label: 'Most Popular', icon: 'trending-up' },
] as const;

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BusinessInfoStep, BusinessInfo } from '@/src/components/provider/BusinessInfoStep';
import {
  LocationContactStep,
  LocationContactInfo,
} from '@/src/components/provider/LocationContactStep';
import { PhotosStep, PhotosInfo } from '@/src/components/provider/PhotosStep';
import { ServicesStep, ServicesInfo, Service } from '@/src/components/provider/ServicesStep';
import {
  OpeningHoursStep,
  OpeningHoursInfo,
} from '@/src/components/provider/OpeningHoursStep';
import { ReviewStep } from '@/src/components/provider/ReviewStep';
import { trpc } from '@/src/api/trpc';

const TOTAL_STEPS = 6;

export default function ProviderOnboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Form data state
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    serviceType: '',
    businessName: '',
    description: '',
    categoryId: '',
    categoryName: '',
  });

  const [locationContact, setLocationContact] = useState<LocationContactInfo>({
    latitude: null,
    longitude: null,
    address: '',
    contactNumber: '',
  });

  const [photos, setPhotos] = useState<PhotosInfo>({
    photos: [],
  });

  const [services, setServices] = useState<ServicesInfo>({
    services: [],
  });

  const [openingHours, setOpeningHours] = useState<OpeningHoursInfo>({
    monday: { open: '09:00', close: '18:00', closed: false },
    tuesday: { open: '09:00', close: '18:00', closed: false },
    wednesday: { open: '09:00', close: '18:00', closed: false },
    thursday: { open: '09:00', close: '18:00', closed: false },
    friday: { open: '09:00', close: '18:00', closed: false },
    saturday: { open: '09:00', close: '18:00', closed: false },
    sunday: { open: '09:00', close: '18:00', closed: true },
  });

  // Validation errors
  const [businessInfoErrors, setBusinessInfoErrors] = useState<
    Partial<Record<keyof BusinessInfo, string>>
  >({});
  const [locationContactErrors, setLocationContactErrors] = useState<
    Partial<Record<keyof LocationContactInfo, string>>
  >({});
  const [photosErrors, setPhotosErrors] = useState<Partial<Record<keyof PhotosInfo, string>>>({});
  const [servicesErrors, setServicesErrors] = useState<
    Partial<Record<keyof ServicesInfo, string>>
  >({});
  const [openingHoursErrors, setOpeningHoursErrors] = useState<
    Partial<Record<keyof OpeningHoursInfo, string>>
  >({});

  const utils = trpc.useUtils();
  const createProviderMutation = trpc.provider.create.useMutation();

  // Validation functions
  const validateBusinessInfo = (): boolean => {
    const errors: Partial<Record<keyof BusinessInfo, string>> = {};

    if (!businessInfo.serviceType) {
      errors.serviceType = 'Please select a service type';
    }

    if (!businessInfo.businessName.trim() || businessInfo.businessName.length < 2) {
      errors.businessName = 'Business name must be at least 2 characters';
    }

    if (!businessInfo.description.trim() || businessInfo.description.length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }

    if (!businessInfo.categoryId) {
      errors.categoryId = 'Please select a category';
    }

    setBusinessInfoErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateLocationContact = (): boolean => {
    const errors: Partial<Record<keyof LocationContactInfo, string>> = {};

    if (locationContact.latitude === null || locationContact.longitude === null) {
      errors.latitude = 'Location is required. Please enable location access';
    }

    if (!locationContact.address.trim()) {
      errors.address = 'Business address is required';
    }

    if (!locationContact.contactNumber.trim()) {
      errors.contactNumber = 'Contact number is required';
    }

    setLocationContactErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePhotos = (): boolean => {
    const errors: Partial<Record<keyof PhotosInfo, string>> = {};

    if (photos.photos.length === 0) {
      errors.photos = 'Please add at least 1 photo';
    }

    setPhotosErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateServices = (): boolean => {
    const errors: Partial<Record<keyof ServicesInfo, string>> = {};

    if (services.services.length === 0) {
      const itemType = businessInfo.serviceType === 'shop' ? 'product' : 'service';
      errors.services = `Please add at least 1 ${itemType}`;
    }

    setServicesErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateOpeningHours = (): boolean => {
    // Opening hours are optional with defaults, so always valid
    setOpeningHoursErrors({});
    return true;
  };

  const handleNext = () => {
    let isValid = false;

    switch (currentStep) {
      case 1:
        isValid = validateBusinessInfo();
        break;
      case 2:
        isValid = validateLocationContact();
        break;
      case 3:
        isValid = validatePhotos();
        break;
      case 4:
        isValid = validateServices();
        break;
      case 5:
        isValid = validateOpeningHours();
        break;
      case 6:
        // Review step - just move to submit
        handleSubmit();
        return;
    }

    if (isValid) {
      if (currentStep < TOTAL_STEPS) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      Alert.alert(
        'Exit Onboarding',
        'Are you sure you want to exit? Your progress will be lost.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Exit',
            style: 'destructive',
            onPress: () => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(auth)/welcome');
              }
            },
          },
        ]
      );
    }
  };

  const handleSubmit = async () => {
    try {
      // Convert opening hours to backend format
      const openingHoursFormatted = {
        monday: openingHours.monday,
        tuesday: openingHours.tuesday,
        wednesday: openingHours.wednesday,
        thursday: openingHours.thursday,
        friday: openingHours.friday,
        saturday: openingHours.saturday,
        sunday: openingHours.sunday,
      };

      // Convert services to backend format
      const servicesFormatted = services.services.map((service) => ({
        name: service.name,
        price: parseFloat(service.price),
        duration: service.duration ? parseInt(service.duration) : undefined,
        image: service.image,
        itemType: service.itemType,
      }));

      await createProviderMutation.mutateAsync({
        businessName: businessInfo.businessName,
        description: businessInfo.description,
        category: businessInfo.categoryId,
        serviceType: businessInfo.serviceType as 'shop' | 'personal',
        primaryBusinessType: businessInfo.serviceType === 'personal' ? 'service' : 'shop',
        latitude: locationContact.latitude!,
        longitude: locationContact.longitude!,
        address: locationContact.address,
        photos: photos.photos,
        contactNumber: locationContact.contactNumber,
        services: servicesFormatted,
        openingHours: openingHoursFormatted,
      });

      // Invalidate provider query cache to ensure fresh data is loaded on dashboard
      await utils.provider.getMyProfile.invalidate();

      // Navigate directly to provider dashboard
      router.replace('/(provider)/dashboard' as any);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create provider profile');
    }
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BusinessInfoStep
            data={businessInfo}
            onChange={setBusinessInfo}
            errors={businessInfoErrors}
          />
        );
      case 2:
        return (
          <LocationContactStep
            data={locationContact}
            onChange={setLocationContact}
            errors={locationContactErrors}
          />
        );
      case 3:
        return <PhotosStep data={photos} onChange={setPhotos} errors={photosErrors} />;
      case 4:
        return <ServicesStep data={services} onChange={setServices} errors={servicesErrors} businessType={businessInfo.serviceType as 'shop' | 'personal'} />;
      case 5:
        return (
          <OpeningHoursStep
            data={openingHours}
            onChange={setOpeningHours}
            errors={openingHoursErrors}
          />
        );
      case 6:
        return (
          <ReviewStep
            businessInfo={businessInfo}
            locationContact={locationContact}
            photos={photos}
            services={services}
            openingHours={openingHours}
            onEdit={goToStep}
          />
        );
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return 'Business Info';
      case 2:
        return 'Location & Contact';
      case 3:
        return 'Photos';
      case 4:
        return businessInfo.serviceType === 'shop' ? 'Products' : 'Services';
      case 5:
        return 'Opening Hours';
      case 6:
        return 'Review';
      default:
        return '';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{getStepTitle()}</Text>
          <Text style={styles.headerSubtitle}>
            Step {currentStep} of {TOTAL_STEPS}
          </Text>
        </View>

        <View style={styles.placeholder} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${(currentStep / TOTAL_STEPS) * 100}%` }]}
          />
        </View>
      </View>

      {/* Step Content */}
      <View style={styles.stepContainer}>{renderStep()}</View>

      {/* Footer */}
      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backFooterButton} onPress={handleBack}>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
            <Text style={styles.backFooterButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.nextButton, currentStep === 1 && styles.nextButtonFullWidth]}
          onPress={handleNext}
          disabled={createProviderMutation.isPending}
        >
          {createProviderMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.nextButtonText}>
                {currentStep === TOTAL_STEPS ? 'Complete Setup' : 'Continue'}
              </Text>
              {currentStep < TOTAL_STEPS && (
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              )}
            </>
          )}
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  stepContainer: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  backFooterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  backFooterButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
  },
  nextButtonFullWidth: {
    flex: 1,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

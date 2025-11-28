import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  useSharedValue,
  SharedValue,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Slide = {
  id: string;
  illustration: ImageSourcePropType;
  title: string;
  description: string;
  color: string;
  gradient: [string, string];
};

const slides: Slide[] = [
  {
    id: '1',
    illustration: require('../../assets/images/map.png'),
    title: 'Find Shops Nearby',
    description: 'Enable your location to instantly spot available buisnesses and personal services right in your neighborhood.',
    color: '#3B82F6',
    gradient: ['#3B82F6', '#2563EB'],
  },
  {
    id: '2',
    illustration: require('../../assets/images/services.png'),
    title: 'Expert Help at Your Doorstep',
    description: 'From home repairs to beauty treatments, book the skilled help you need to come directly to you.',
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
  },
  {
    id: '3',
    illustration:
     require('../../assets/images/verified.png'),
    title: 'Verified & Trusted Pros',
    description: 'Browse profiles, read real reviews, and hire background-checked providers with total confidence.',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
  },
];

// Enhanced slide item with image
const SlideItem = ({ item }: { item: (typeof slides)[0] }) => {
  return (
    <View style={styles.slide}>
      <Animated.View entering={FadeInUp.duration(800).springify()} style={styles.illustrationContainer}>
        <View style={[styles.imageWrapper, { borderColor: item.color }]}>
          <Image source={item.illustration} style={styles.illustration} resizeMode="stretch" />
          {/* Decorative elements */}
          <View style={[styles.decorCircle, styles.decorCircle1, { backgroundColor: `${item.color}30` }]} />
          <View style={[styles.decorCircle, styles.decorCircle2, { backgroundColor: `${item.color}20` }]} />
        </View>
      </Animated.View>

      <Animated.View 
        entering={FadeInDown.delay(200).duration(600)} 
        style={styles.textContainer}
      >
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </Animated.View>
    </View>
  );
};

// Enhanced pagination with modern design
const Pagination = ({ data, scrollX }: { data: any[]; scrollX: SharedValue<number> }) => {
  return (
    <View style={styles.pagination}>
      {data.map((_, i) => {
        const inputRange = [(i - 1) * SCREEN_WIDTH, i * SCREEN_WIDTH, (i + 1) * SCREEN_WIDTH];
        const animatedStyle = useAnimatedStyle(() => {
          const dotWidth = interpolate(scrollX.value, inputRange, [8, 32, 8], Extrapolate.CLAMP);
          const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolate.CLAMP);
          return {
            width: dotWidth,
            opacity,
            backgroundColor: slides[i].color,
          };
        });
        return <Animated.View key={i.toString()} style={[styles.dot, animatedStyle]} />;
      })}
    </View>
  );
};

export default function WelcomeScreen() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.push('/(auth)/role-selection');
    }
  };

  const handleSkip = () => {
    router.push('/(auth)/role-selection');
  };

  const onScroll = (event: any) => {
    scrollX.value = event.nativeEvent.contentOffset.x;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header with Skip button */}
      <View style={styles.header}>
        <Text style={styles.logoText}>LocalPro</Text>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={({ item }) => <SlideItem item={item} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        keyExtractor={(item) => item.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />

      <View style={styles.footer}>
        <Pagination data={slides} scrollX={scrollX} />

        <View style={styles.buttonContainer}>
          {currentIndex > 0 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => flatListRef.current?.scrollToIndex({ index: currentIndex - 1 })}
              activeOpacity={0.7}
            >
              <Text style={[styles.backButtonText, { color: slides[currentIndex].color }]}>
                Back
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.button, 
              { backgroundColor: slides[currentIndex].color },
              currentIndex === 0 && styles.buttonFullWidth
            ]}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              {currentIndex === slides.length - 1 ? "Get Started" : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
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
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
  },
  skipText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },
  slide: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  illustrationContainer: {
    marginBottom: 50,
    marginTop: 40,
  },
  imageWrapper: {
    width: 250,
    height: 250,
    borderRadius: 140,
    borderWidth: 3,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'visible',
  },
  illustration: {
    width: '100%',
    height: '100%',
    borderRadius: 132,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
  },
  decorCircle1: {
    width: 100,
    height: 100,
    top: -20,
    right: -30,
    zIndex: -1,
  },
  decorCircle2: {
    width: 80,
    height: 80,
    bottom: -10,
    left: -25,
    zIndex: -1,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 17,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 340,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 20,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    height: 30,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  backButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    minWidth: 100,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonFullWidth: {
    flex: 1,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
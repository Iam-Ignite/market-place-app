import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TimelineStage {
  stage: 'preparing' | 'onTheWay' | 'arrived';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  timestamp?: string;
}

interface OrderTimelineProps {
  currentStatus: string;
  createdAt: string;
  updatedAt: string;
  estimatedTime?: string; // e.g., "20 mins" or "04:00 PM"
}

export function OrderTimeline({ currentStatus, createdAt, updatedAt, estimatedTime }: OrderTimelineProps) {
  // Map backend statuses to simplified 3-stage timeline
  const getStageFromStatus = (status: string): 'preparing' | 'onTheWay' | 'arrived' | 'cancelled' | null => {
    const statusMap: Record<string, 'preparing' | 'onTheWay' | 'arrived' | 'cancelled' | null> = {
      'pending': 'preparing',
      'confirmed': 'preparing',
      'preparing': 'preparing',
      'ready': 'onTheWay',
      'completed': 'arrived',
      'cancelled': 'cancelled',
    };
    return statusMap[status] || null;
  };

  const currentStage = getStageFromStatus(currentStatus);

  // Handle invalid or unsupported statuses
  if (!currentStage) {
    return null;
  }

  // Handle cancelled status
  if (currentStage === 'cancelled') {
    return (
      <View style={styles.container}>
        <View style={styles.cancelledContainer}>
          <View style={styles.cancelledIconContainer}>
            <Ionicons name="close-circle" size={48} color="#EF4444" />
          </View>
          <Text style={styles.cancelledText}>Order Cancelled</Text>
          <Text style={styles.cancelledTime}>{formatTimestamp(updatedAt)}</Text>
        </View>
      </View>
    );
  }

  const stages: TimelineStage[] = [
    {
      stage: 'preparing',
      label: 'Preparing',
      icon: 'restaurant',
      timestamp: createdAt,
    },
    {
      stage: 'onTheWay',
      label: 'On the Way',
      icon: 'bicycle',
      timestamp: currentStage === 'onTheWay' || currentStage === 'arrived' ? updatedAt : undefined,
    },
    {
      stage: 'arrived',
      label: 'Arrived',
      icon: 'checkmark-circle',
      timestamp: currentStage === 'arrived' ? updatedAt : undefined,
    },
  ];

  const stageOrder: Array<'preparing' | 'onTheWay' | 'arrived'> = ['preparing', 'onTheWay', 'arrived'];

  function isCompleted(stage: 'preparing' | 'onTheWay' | 'arrived'): boolean {
    const currentIndex = stageOrder.indexOf(currentStage as any);
    const stageIndex = stageOrder.indexOf(stage);
    return currentIndex > stageIndex;
  }

  function isActive(stage: 'preparing' | 'onTheWay' | 'arrived'): boolean {
    return currentStage === stage;
  }

  function formatTimestamp(timestamp?: string): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  return (
    <View style={styles.container}>
      {/* Delivery Time Estimate */}
      {estimatedTime && currentStage !== 'arrived' && currentStage !== 'cancelled' && (
        <View style={styles.estimateContainer}>
          <Text style={styles.estimateLabel}>Estimated Delivery Time</Text>
          <Text style={styles.estimateTime}>{estimatedTime}</Text>
        </View>
      )}

      {/* Timeline Stages */}
      {stages.map((stage, index) => {
        const completed = isCompleted(stage.stage);
        const active = isActive(stage.stage);
        const hasNext = index < stages.length - 1;

        return (
          <View key={stage.stage} style={styles.stageContainer}>
            {/* Timeline Item */}
            <View style={styles.stageContent}>
              {/* Icon Container */}
              <View style={styles.iconColumn}>
                <View
                  style={[
                    styles.iconContainer,
                    completed && styles.iconContainerCompleted,
                    active && styles.iconContainerActive,
                  ]}
                >
                  <Ionicons
                    name={stage.icon}
                    size={18}
                    color={completed || active ? '#fff' : '#9CA3AF'}
                  />
                </View>
                {hasNext && (
                  <View
                    style={[
                      styles.connector,
                      completed && styles.connectorCompleted,
                    ]}
                  />
                )}
              </View>

              {/* Label and Time */}
              <View style={styles.labelColumn}>
                <Text
                  style={[
                    styles.stageLabel,
                    (completed || active) && styles.stageLabelActive,
                  ]}
                >
                  {stage.label}
                </Text>
                {stage.timestamp && (
                  <Text style={styles.stageTime}>
                    {formatTimestamp(stage.timestamp)}
                  </Text>
                )}
                {active && !completed && (
                  <View style={styles.currentBadge}>
                    <Text style={styles.currentBadgeText}>Current Stage</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
  },
  estimateContainer: {
    alignItems: 'center',
    marginBottom: 32,
    paddingVertical: 16,
  },
  estimateLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  estimateTime: {
    fontSize: 32,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: -0.5,
  },
  stageContainer: {
    marginBottom: 12,
  },
  stageContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconColumn: {
    alignItems: 'center',
    marginRight: 16,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  iconContainerCompleted: {
    backgroundColor: '#14B8A6',
    borderColor: '#14B8A6',
  },
  iconContainerActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  connector: {
    width: 2,
    height: 40,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  connectorCompleted: {
    backgroundColor: '#14B8A6',
  },
  labelColumn: {
    flex: 1,
    paddingTop: 4,
  },
  stageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  stageLabelActive: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '700',
  },
  stageTime: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  currentBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#3B82F6',
    marginTop: 6,
  },
  currentBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3B82F6',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelledContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  cancelledIconContainer: {
    marginBottom: 12,
  },
  cancelledText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF4444',
    marginBottom: 4,
  },
  cancelledTime: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
});

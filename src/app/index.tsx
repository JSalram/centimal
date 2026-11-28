import React, { useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddExpenseForm } from '../components/AddExpenseForm';
import { ExpenseList } from '../components/ExpenseList';
import { MonthlyComparisonCard } from '../components/MonthlyComparisonCard';
import { useExpenseForm } from '../hooks/useExpenseForm';
import { useMonthlyExpenses } from '../hooks/useMonthlyExpenses';

const HORIZONTAL_SWIPE_ACTIVATION_DX = 24;
const HORIZONTAL_SWIPE_TRIGGER_DX = 60;
const HORIZONTAL_SWIPE_FAST_DX = 35;
const HORIZONTAL_SWIPE_FAST_VX = 0.35;

export default function CentimalHomeScreen() {
  const {
    selectedYearMonth,
    isCurrentMonth,
    comparisonYearMonth,
    effectiveComparisonYearMonth,
    availableYearMonths,
    expenses,
    comparison,
    isLoading,
    isMutating,
    error,
    selectComparisonYearMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    addExpense,
    removeExpense,
    refresh,
    clearError,
  } = useMonthlyExpenses();

  const form = useExpenseForm();
  const [isFormVisible, setIsFormVisible] = useState<boolean>(false);

  const monthNavHandlersRef = useRef({
    goToPreviousMonth,
    goToNextMonth,
  });
  monthNavHandlersRef.current = {
    goToPreviousMonth,
    goToNextMonth,
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        const absDx = Math.abs(gestureState.dx);
        const absDy = Math.abs(gestureState.dy);
        return (
          absDx > HORIZONTAL_SWIPE_ACTIVATION_DX && absDx > absDy * 1.8
        );
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx, vx } = gestureState;
        const absDx = Math.abs(dx);
        const absVx = Math.abs(vx);

        const isValidSwipe =
          absDx >= HORIZONTAL_SWIPE_TRIGGER_DX ||
          (absDx >= HORIZONTAL_SWIPE_FAST_DX &&
            absVx >= HORIZONTAL_SWIPE_FAST_VX);

        if (!isValidSwipe) {
          return;
        }

        if (dx < 0) {
          monthNavHandlersRef.current.goToNextMonth();
        } else {
          monthNavHandlersRef.current.goToPreviousMonth();
        }
      },
    })
  ).current;

  const handleOpenForm = () => {
    setIsFormVisible(true);
  };

  const handleFormSuccess = () => {
    setIsFormVisible(false);
  };

  const handleFormCancel = () => {
    form.reset();
    setIsFormVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <View>
          <Text style={styles.appTitle}>Centimal</Text>
          <Text style={styles.appSubtitle}>Control de gastos mensual</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleOpenForm}
          style={({ pressed }) => [
            styles.primaryActionButton,
            pressed && styles.primaryActionButtonPressed,
          ]}
        >
          <Text style={styles.primaryActionText}>+ Gasto</Text>
        </Pressable>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorMessage}>{error}</Text>
          <Pressable onPress={clearError} hitSlop={8}>
            <Text style={styles.errorDismissText}>Cerrar</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.swipeContainer} {...panResponder.panHandlers}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => {
                void refresh();
              }}
              tintColor="#0F172A"
            />
          }
        >
          <MonthlyComparisonCard
            selectedYearMonth={selectedYearMonth}
            isCurrentMonth={isCurrentMonth}
            comparisonYearMonth={comparisonYearMonth}
            effectiveComparisonYearMonth={effectiveComparisonYearMonth}
            availableYearMonths={availableYearMonths}
            comparison={comparison}
            onPreviousMonth={goToPreviousMonth}
            onNextMonth={goToNextMonth}
            onGoToCurrentMonth={goToCurrentMonth}
            onSelectComparisonMonth={selectComparisonYearMonth}
          />

          <ExpenseList
            expenses={expenses}
            isLoading={isLoading}
            isMutating={isMutating}
            onDeleteExpense={removeExpense}
            onPressAddFirst={handleOpenForm}
          />
        </ScrollView>
      </View>

      <AddExpenseForm
        visible={isFormVisible}
        form={form}
        isSubmitting={isMutating}
        onCreateExpense={addExpense}
        onSuccess={handleFormSuccess}
        onCancel={handleFormCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  primaryActionButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  primaryActionButtonPressed: {
    opacity: 0.85,
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  errorMessage: {
    flex: 1,
    fontSize: 13,
    color: '#B91C1C',
    fontWeight: '500',
  },
  errorDismissText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#991B1B',
  },
  swipeContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 14,
  },
});
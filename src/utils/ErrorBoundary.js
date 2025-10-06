// src/utils/ErrorBoundary.js
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { colors, spacing, typography, scale, shadow } from './metrics';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught:', error);
    console.error('Component Stack:', errorInfo.componentStack);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback
        error={this.state.error}
        errorInfo={this.state.errorInfo}
        onReset={this.handleReset}
      />;
    }

    return this.props.children;
  }
}

function ErrorFallback({ error, errorInfo, onReset }) {
  const [showDetails, setShowDetails] = React.useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.errorIcon}>⚠️</Text>
        
        <Text style={styles.title}>Something Went Wrong</Text>
        
        <Text style={styles.message}>
          The app encountered an unexpected error. Don't worry - your data is safe.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={onReset}
          activeOpacity={0.7}
        >
          <Text style={styles.primaryButtonText}>Restart App</Text>
        </TouchableOpacity>

        {__DEV__ && (
          <>
            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() => setShowDetails(!showDetails)}
              activeOpacity={0.7}
            >
              <Text style={styles.detailsButtonText}>
                {showDetails ? 'Hide' : 'Show'} Error Details
              </Text>
            </TouchableOpacity>

            {showDetails && (
              <ScrollView style={styles.errorDetailsContainer}>
                <Text style={styles.errorDetailsTitle}>Error Message:</Text>
                <Text style={styles.errorDetailsText}>
                  {error?.toString()}
                </Text>
                
                {errorInfo?.componentStack && (
                  <>
                    <Text style={[styles.errorDetailsTitle, { marginTop: 16 }]}>
                      Component Stack:
                    </Text>
                    <Text style={styles.errorDetailsText}>
                      {errorInfo.componentStack}
                    </Text>
                  </>
                )}
              </ScrollView>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: scale(400),
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: scale(64),
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.h2,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.body1,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.lineHeight(typography.body1),
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: scale(8),
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadow(2),
  },
  primaryButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.text.primary,
  },
  detailsButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  detailsButtonText: {
    fontSize: typography.body2,
    color: colors.secondary,
    textDecorationLine: 'underline',
  },
  errorDetailsContainer: {
    marginTop: spacing.lg,
    width: '100%',
    maxHeight: scale(300),
    backgroundColor: colors.surface.default,
    borderRadius: scale(8),
    padding: spacing.md,
  },
  errorDetailsTitle: {
    fontSize: typography.body2,
    fontWeight: '600',
    color: colors.status.warning,
    marginBottom: spacing.xs,
  },
  errorDetailsText: {
    fontSize: typography.caption,
    color: colors.text.secondary,
    fontFamily: 'monospace',
  },
});

export default ErrorBoundary;
import React from 'react';
import { Platform, View } from 'react-native';
import type { ViewProps } from 'react-native';

export type VariableBlurDirection = 'blurredTopClearBottom' | 'blurredBottomClearTop';

export interface VariableBlurViewProps extends ViewProps {
  maxBlurRadius?: number;
  direction?: VariableBlurDirection;
  /** Small negative value (e.g. -0.1) starts blur from a higher radius, looks better with vertical lines */
  startOffset?: number;
}

let _NativeView: React.ComponentType<VariableBlurViewProps> | null = null;

function getNativeView(): React.ComponentType<VariableBlurViewProps> | null {
  if (Platform.OS !== 'ios') return null;
  if (!_NativeView) {
    try {
      const { requireNativeView } = require('expo');
      _NativeView = requireNativeView<VariableBlurViewProps>('VariableBlur');
    } catch {
      _NativeView = null;
    }
  }
  return _NativeView;
}

export function VariableBlurView({ style, ...props }: VariableBlurViewProps) {
  const NativeView = getNativeView();
  if (!NativeView) return <View style={style} pointerEvents="none" />;
  return <NativeView style={style} {...props} />;
}

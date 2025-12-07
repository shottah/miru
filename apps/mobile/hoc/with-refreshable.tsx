import React, { useState, useCallback, useRef } from 'react';
import { RefreshControl, RefreshControlProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

type RefreshFunction = () => void | Promise<void>;

export interface RefreshableProps {
  refreshing: boolean;
  refreshControl: React.ReactElement<RefreshControlProps>;
  registerRefresh: (fn: RefreshFunction) => void;
}

export function withRefreshable<P extends object>(
  WrappedComponent: React.ComponentType<P & RefreshableProps>
): React.ComponentType<Omit<P, keyof RefreshableProps>> {
  return function WithRefreshable(props: Omit<P, keyof RefreshableProps>) {
    const [refreshing, setRefreshing] = useState(false);
    const tintColor = useThemeColor({}, 'tint');
    const refreshFnRef = useRef<RefreshFunction | null>(null);

    const registerRefresh = useCallback((fn: RefreshFunction) => {
      refreshFnRef.current = fn;
    }, []);

    const handleRefresh = useCallback(async () => {
      if (!refreshFnRef.current) return;
      setRefreshing(true);
      try {
        await refreshFnRef.current();
      } finally {
        setRefreshing(false);
      }
    }, []);

    const refreshControl = (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={handleRefresh}
        tintColor={tintColor}
      />
    );

    return (
      <WrappedComponent
        {...(props as P)}
        refreshing={refreshing}
        refreshControl={refreshControl}
        registerRefresh={registerRefresh}
      />
    );
  };
}

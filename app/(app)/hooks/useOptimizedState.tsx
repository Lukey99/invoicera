import { useState, useCallback, useMemo, useRef, useEffect } from 'react';

// Hook pour gérer l'état avec des optimisations
export const useOptimizedState = <T,>(initialValue: T) => {
  const [state, setState] = useState<T>(initialValue);
  const previousState = useRef<T>(initialValue);
  const hasChanged = useRef<boolean>(false);

  const setOptimizedState = useCallback((newValue: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue =
        typeof newValue === 'function' ? (newValue as (prev: T) => T)(prev) : newValue;

      hasChanged.current = prev !== nextValue;
      previousState.current = prev;

      return nextValue;
    });
  }, []);

  const reset = useCallback(() => {
    setState(initialValue);
    previousState.current = initialValue;
    hasChanged.current = false;
  }, []);

  const isChanged = useMemo(() => hasChanged.current, [hasChanged.current]);

  return {
    state,
    setState: setOptimizedState,
    previousState: previousState.current,
    isChanged,
    reset,
  };
};

// Hook pour gérer l'état avec validation
export const useValidatedState = <T,>(initialValue: T, validator: (value: T) => boolean) => {
  const { state, setState, isChanged, reset } = useOptimizedState(initialValue);
  const [isValid, setIsValid] = useState(validator(initialValue));
  const [error, setError] = useState<string | null>(null);

  const setValidatedState = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setState(newValue);
    },
    [setState]
  );

  useEffect(() => {
    const valid = validator(state);
    setIsValid(valid);
    setError(valid ? null : 'Valeur invalide');
  }, [state, validator]);

  return {
    state,
    setState: setValidatedState,
    isValid,
    error,
    isChanged,
    reset,
  };
};

// Hook pour gérer l'état avec debounce
export const useDebouncedState = <T,>(initialValue: T, delay: number = 300) => {
  const { state, setState, isChanged, reset } = useOptimizedState(initialValue);
  const [debouncedState, setDebouncedState] = useState<T>(initialValue);
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const setDebouncedValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setState(newValue);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setDebouncedState(
          typeof newValue === 'function' ? (newValue as (prev: T) => T)(state) : newValue
        );
      }, delay);
    },
    [setState, state, delay]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    state,
    setState: setDebouncedValue,
    debouncedState,
    isChanged,
    reset,
  };
};

// Hook pour gérer l'état avec persistance locale
export const usePersistedState = <T,>(
  key: string,
  initialValue: T,
  storage: Storage = localStorage
) => {
  // Fonction pour obtenir la valeur initiale depuis le storage
  const getInitialValue = (): T => {
    try {
      const item = storage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  };

  const { state, setState, isChanged, reset } = useOptimizedState<T>(getInitialValue());

  const setPersistedState = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setState(prev => {
        const nextValue =
          typeof newValue === 'function' ? (newValue as (prev: T) => T)(prev) : newValue;

        try {
          storage.setItem(key, JSON.stringify(nextValue));
        } catch (error) {
          console.warn(`Error saving to localStorage key "${key}":`, error);
        }

        return nextValue;
      });
    },
    [setState, key, storage]
  );

  const clearPersistedState = useCallback(() => {
    try {
      storage.removeItem(key);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
    reset();
  }, [key, storage, reset]);

  return {
    state,
    setState: setPersistedState,
    isChanged,
    reset: clearPersistedState,
  };
};

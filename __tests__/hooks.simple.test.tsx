import React from 'react';
import { renderHook, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// Test simple pour les hooks principaux
describe('Hooks - Tests simples', () => {
  test('useState devrait fonctionner', () => {
    const { result } = renderHook(() => {
      const [count, setCount] = React.useState(0);
      return { count, setCount };
    });

    expect(result.current.count).toBe(0);

    act(() => {
      result.current.setCount(5);
    });

    expect(result.current.count).toBe(5);
  });

  test('useEffect devrait fonctionner', () => {
    const { result } = renderHook(() => {
      const [mounted, setMounted] = React.useState(false);
      
      React.useEffect(() => {
        setMounted(true);
      }, []);

      return mounted;
    });

    expect(result.current).toBe(true);
  });

  test('useCallback devrait fonctionner', () => {
    const { result } = renderHook(() => {
      const [count, setCount] = React.useState(0);
      
      const increment = React.useCallback(() => {
        setCount(prev => prev + 1);
      }, []);

      return { count, increment };
    });

    expect(result.current.count).toBe(0);

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  test('useMemo devrait fonctionner', () => {
    const { result } = renderHook(() => {
      const [count, setCount] = React.useState(0);
      
      const doubled = React.useMemo(() => {
        return count * 2;
      }, [count]);

      return { count, setCount, doubled };
    });

    expect(result.current.doubled).toBe(0);

    act(() => {
      result.current.setCount(5);
    });

    expect(result.current.doubled).toBe(10);
  });
});

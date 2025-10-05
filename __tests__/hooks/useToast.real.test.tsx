import React from 'react';
import { renderHook, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useToast } from '../../app/(app)/hooks/useToast';

describe('useToast - Tests réels', () => {
  test('devrait initialiser avec un tableau vide de toasts', () => {
    const { result } = renderHook(() => useToast());

    expect(result.current.toasts).toEqual([]);
    expect(result.current.toasts.length).toBe(0);
  });

  test('devrait ajouter un toast avec addToast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('success', 'Test Title', 'Test Message', 5000);
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'success',
      title: 'Test Title',
      message: 'Test Message',
      duration: 5000,
    });
    expect(result.current.toasts[0].id).toBeDefined();
  });

  test('devrait ajouter un toast sans message', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('error', 'Error Title');
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'error',
      title: 'Error Title',
      message: undefined,
      duration: undefined,
    });
  });

  test('devrait supprimer un toast avec removeToast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('info', 'Test Title', 'Test Message');
    });

    expect(result.current.toasts).toHaveLength(1);
    const toastId = result.current.toasts[0].id;

    act(() => {
      result.current.removeToast(toastId);
    });

    expect(result.current.toasts).toHaveLength(0);
  });

  test('devrait ajouter un toast success avec la méthode success', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Success Title', 'Success Message', 3000);
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'success',
      title: 'Success Title',
      message: 'Success Message',
      duration: 3000,
    });
  });

  test('devrait ajouter un toast error avec la méthode error', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.error('Error Title', 'Error Message');
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'error',
      title: 'Error Title',
      message: 'Error Message',
    });
  });

  test('devrait ajouter un toast warning avec la méthode warning', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.warning('Warning Title', 'Warning Message', 4000);
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'warning',
      title: 'Warning Title',
      message: 'Warning Message',
      duration: 4000,
    });
  });

  test('devrait ajouter un toast info avec la méthode info', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.info('Info Title', 'Info Message', 2000);
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      type: 'info',
      title: 'Info Title',
      message: 'Info Message',
      duration: 2000,
    });
  });

  test('devrait gérer plusieurs toasts', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Success 1');
      result.current.error('Error 1');
      result.current.warning('Warning 1');
    });

    expect(result.current.toasts).toHaveLength(3);
    expect(result.current.toasts[0].type).toBe('success');
    expect(result.current.toasts[1].type).toBe('error');
    expect(result.current.toasts[2].type).toBe('warning');
  });

  test('devrait supprimer le bon toast parmi plusieurs', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Success 1');
      result.current.error('Error 1');
      result.current.warning('Warning 1');
    });

    const errorToastId = result.current.toasts[1].id;

    act(() => {
      result.current.removeToast(errorToastId);
    });

    expect(result.current.toasts).toHaveLength(2);
    expect(result.current.toasts[0].type).toBe('success');
    expect(result.current.toasts[1].type).toBe('warning');
  });

  test('devrait générer des IDs uniques', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Toast 1');
      result.current.success('Toast 2');
      result.current.success('Toast 3');
    });

    const ids = result.current.toasts.map(toast => toast.id);
    const uniqueIds = new Set(ids);
    
    expect(uniqueIds.size).toBe(3);
    expect(ids).toHaveLength(3);
  });

  test('devrait retourner ToastContainer', () => {
    const { result } = renderHook(() => useToast());

    expect(result.current.ToastContainer).toBeDefined();
    expect(typeof result.current.ToastContainer).toBe('function');
  });

  test('devrait retourner toutes les méthodes nécessaires', () => {
    const { result } = renderHook(() => useToast());

    expect(result.current).toHaveProperty('toasts');
    expect(result.current).toHaveProperty('addToast');
    expect(result.current).toHaveProperty('removeToast');
    expect(result.current).toHaveProperty('success');
    expect(result.current).toHaveProperty('error');
    expect(result.current).toHaveProperty('warning');
    expect(result.current).toHaveProperty('info');
    expect(result.current).toHaveProperty('ToastContainer');
  });

  test('devrait gérer la suppression d\'un toast inexistant', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('success', 'Test Title');
    });

    const initialLength = result.current.toasts.length;

    act(() => {
      result.current.removeToast('non-existent-id');
    });

    expect(result.current.toasts.length).toBe(initialLength);
  });

  test('devrait maintenir l\'ordre des toasts lors de l\'ajout', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('success', 'First Toast');
      result.current.addToast('error', 'Second Toast');
      result.current.addToast('warning', 'Third Toast');
    });

    expect(result.current.toasts[0].title).toBe('First Toast');
    expect(result.current.toasts[1].title).toBe('Second Toast');
    expect(result.current.toasts[2].title).toBe('Third Toast');
  });

  test('devrait gérer l\'ajout rapide de toasts', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      for (let i = 0; i < 5; i++) {
        result.current.addToast('info', `Toast ${i}`);
      }
    });

    expect(result.current.toasts.length).toBe(5);
  });

  test('devrait gérer les toasts avec des durées différentes', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('success', 'Short Duration', 'Message', 1000);
      result.current.addToast('error', 'Long Duration', 'Message', 10000);
      result.current.addToast('warning', 'No Duration', 'Message');
    });

    expect(result.current.toasts[0].duration).toBe(1000);
    expect(result.current.toasts[1].duration).toBe(10000);
    expect(result.current.toasts[2].duration).toBeUndefined();
  });

  test('devrait gérer les toasts avec des messages vides', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.addToast('success', 'Title Only');
      result.current.addToast('error', 'Title', '');
    });

    expect(result.current.toasts[0].message).toBeUndefined();
    expect(result.current.toasts[1].message).toBe('');
  });
});

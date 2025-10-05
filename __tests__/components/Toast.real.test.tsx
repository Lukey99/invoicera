import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Toast from '../../app/(app)/components/Toast';

describe('Toast - Tests réels', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });
  test('devrait se rendre avec un message', () => {
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Test title')).toBeInTheDocument();
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  test('devrait se rendre sans message', () => {
    render(
      <Toast
        id="test-toast"
        title="Test title"
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Test title')).toBeInTheDocument();
    expect(screen.queryByText('Test message')).not.toBeInTheDocument();
  });

  test('devrait afficher le bon type de toast', () => {
    const { rerender } = render(
      <Toast
        id="success-toast"
        title="Success title"
        message="Success message"
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Success title')).toBeInTheDocument();
    expect(screen.getByText('Success message')).toBeInTheDocument();
    
    rerender(
      <Toast
        id="error-toast"
        title="Error title"
        message="Error message"
        type="error"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Error title')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  test('devrait appeler onClose quand on clique sur le bouton de fermeture', async () => {
    const onClose = jest.fn();
    
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={onClose}
      />
    );
    
    // Attendre que le toast soit visible
    await waitFor(() => {
      expect(screen.getByText('Test title')).toBeInTheDocument();
    });
    
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    
    // Attendre que la fonction onClose soit appelée
    await waitFor(() => {
      expect(onClose).toHaveBeenCalledWith('test-toast');
    });
  });

  test('devrait avoir les bonnes classes CSS selon le type', () => {
    const { container, rerender } = render(
      <Toast
        id="success-toast"
        title="Success title"
        message="Success message"
        type="success"
        onClose={() => {}}
      />
    );
    
    let toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-green-50', 'border-green-200');
    
    rerender(
      <Toast
        id="error-toast"
        title="Error title"
        message="Error message"
        type="error"
        onClose={() => {}}
      />
    );
    
    toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-red-50', 'border-red-200');
  });

  test('devrait être responsive', () => {
    const { container } = render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={() => {}}
      />
    );
    
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('max-w-sm', 'w-full', 'shadow-lg', 'rounded-lg');
  });

  test('devrait gérer les messages longs', () => {
    const longMessage = 'Ceci est un message très long qui devrait être géré correctement par le composant Toast et ne pas causer de problèmes d\'affichage';
    
    render(
      <Toast
        id="long-toast"
        title="Long title"
        message={longMessage}
        type="info"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });

  test('devrait se fermer automatiquement après la durée spécifiée', async () => {
    const onClose = jest.fn();
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        duration={100}
        onClose={onClose}
      />
    );
    
    // Avancer le temps pour déclencher la fermeture automatique
    jest.advanceTimersByTime(100);
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalledWith('test-toast');
    });
  });

  test('ne devrait pas se fermer automatiquement si duration est 0', async () => {
    const onClose = jest.fn();
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        duration={0}
        onClose={onClose}
      />
    );
    
    // Avancer le temps
    jest.advanceTimersByTime(10000);
    
    expect(onClose).not.toHaveBeenCalled();
  });

  test('devrait utiliser la durée par défaut de 5000ms', async () => {
    const onClose = jest.fn();
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={onClose}
      />
    );
    
    // Avancer le temps de 5000ms
    jest.advanceTimersByTime(5000);
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalledWith('test-toast');
    });
  });

  test('devrait afficher les icônes correctes pour chaque type', () => {
    const { rerender } = render(
      <Toast
        id="success-toast"
        title="Success title"
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('✅')).toBeInTheDocument();
    
    rerender(
      <Toast
        id="error-toast"
        title="Error title"
        type="error"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('❌')).toBeInTheDocument();
    
    rerender(
      <Toast
        id="warning-toast"
        title="Warning title"
        type="warning"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('⚠️')).toBeInTheDocument();
    
    rerender(
      <Toast
        id="info-toast"
        title="Info title"
        type="info"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('ℹ️')).toBeInTheDocument();
  });

  test('devrait avoir les classes d\'animation correctes', () => {
    const { container } = render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={() => {}}
      />
    );
    
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('transform', 'transition-all', 'duration-300', 'ease-in-out');
  });

  test('devrait gérer les messages vides', () => {
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message=""
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Test title')).toBeInTheDocument();
    // Vérifier qu'il n'y a pas de message affiché
    expect(screen.queryByText('Test message')).not.toBeInTheDocument();
  });

  test('devrait gérer les messages undefined', () => {
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message={undefined}
        type="success"
        onClose={() => {}}
      />
    );
    
    expect(screen.getByText('Test title')).toBeInTheDocument();
    expect(screen.queryByText('undefined')).not.toBeInTheDocument();
  });

  test('devrait avoir les attributs d\'accessibilité corrects', () => {
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={() => {}}
      />
    );
    
    const closeButton = screen.getByRole('button');
    // Vérifier que le bouton a un texte accessible
    expect(screen.getByText('Fermer')).toBeInTheDocument();
  });

  test('devrait nettoyer les timers au démontage', () => {
    const onClose = jest.fn();
    const { unmount } = render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        duration={1000}
        onClose={onClose}
      />
    );
    
    unmount();
    
    // Avancer le temps après le démontage
    jest.advanceTimersByTime(2000);
    
    expect(onClose).not.toHaveBeenCalled();
  });

  test('devrait gérer les fermetures multiples', async () => {
    const onClose = jest.fn();
    render(
      <Toast
        id="test-toast"
        title="Test title"
        message="Test message"
        type="success"
        onClose={onClose}
      />
    );
    
    const closeButton = screen.getByRole('button');
    
    // Cliquer plusieurs fois
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(3);
    });
  });
});

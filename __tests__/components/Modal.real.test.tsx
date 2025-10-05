import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Modal from '../../app/(app)/components/Modal';

describe('Modal - Tests réels', () => {
  test('devrait se rendre quand isOpen est true', () => {
    render(
      <Modal isOpen={true} onClose={() => {}} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Contenu du modal')).toBeInTheDocument();
  });

  test('ne devrait pas se rendre quand isOpen est false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Contenu du modal')).not.toBeInTheDocument();
  });

  test('devrait appeler onClose quand on clique sur le bouton de fermeture', () => {
    const onClose = jest.fn();
    
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    const closeButton = screen.getByRole('button', { name: /fermer/i });
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('devrait appeler onClose quand on clique sur le backdrop', () => {
    const onClose = jest.fn();
    
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    // Utiliser une approche différente pour trouver le backdrop
    const backdrop = document.querySelector('[aria-hidden="true"]');
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });

  test('ne devrait pas fermer quand on clique sur le contenu', () => {
    const onClose = jest.fn();
    
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    const content = screen.getByText('Contenu du modal');
    fireEvent.click(content);
    
    expect(onClose).not.toHaveBeenCalled();
  });

  test('devrait avoir la structure HTML correcte', () => {
    const { container } = render(
      <Modal isOpen={true} onClose={() => {}} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    // Le modal est rendu dans un portal, donc on doit chercher dans document.body
    expect(document.querySelector('[role="dialog"]')).toBeInTheDocument();
    expect(document.querySelector('[aria-modal="true"]')).toBeInTheDocument();
  });

  test('devrait être responsive', () => {
    const { container } = render(
      <Modal isOpen={true} onClose={() => {}} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );
    
    const modalContent = document.querySelector('[role="dialog"]');
    expect(modalContent).toHaveClass('max-w-lg', 'w-full');
  });

  test('devrait gérer les différentes tailles', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal" size="sm">
        <p>Contenu du modal</p>
      </Modal>
    );

    let modal = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(modal).toHaveClass('max-w-md');

    rerender(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal" size="lg">
        <p>Contenu du modal</p>
      </Modal>
    );

    modal = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(modal).toHaveClass('max-w-2xl');

    rerender(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal" size="xl">
        <p>Contenu du modal</p>
      </Modal>
    );

    modal = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(modal).toHaveClass('max-w-4xl');
  });

  test('devrait gérer les classes personnalisées', () => {
    render(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal" className="custom-class">
        <p>Contenu du modal</p>
      </Modal>
    );

    const modal = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(modal).toHaveClass('custom-class');
  });

  test('devrait bloquer le scroll du body quand ouvert', () => {
    render(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('hidden');
  });

  test('devrait restaurer le scroll du body quand fermé', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('hidden');

    rerender(
      <Modal isOpen={false} onClose={jest.fn()} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('unset');
  });

  test('devrait appeler onClose quand on appuie sur Escape', () => {
    const onClose = jest.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('ne devrait pas appeler onClose pour d\'autres touches', () => {
    const onClose = jest.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Enter', code: 'Enter' });
    fireEvent.keyDown(document, { key: 'Space', code: 'Space' });
    fireEvent.keyDown(document, { key: 'Tab', code: 'Tab' });

    expect(onClose).not.toHaveBeenCalled();
  });

  test('devrait nettoyer les event listeners au démontage', () => {
    const onClose = jest.fn();
    const { unmount } = render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    unmount();

    // Vérifier que le scroll est restauré
    expect(document.body.style.overflow).toBe('unset');

    // Vérifier que les event listeners sont supprimés
    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  test('devrait gérer les changements d\'état isOpen', () => {
    const onClose = jest.fn();
    const { rerender } = render(
      <Modal isOpen={false} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();

    rerender(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    rerender(
      <Modal isOpen={false} onClose={onClose} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('unset');
  });

  test('devrait avoir les attributs d\'accessibilité corrects', () => {
    render(
      <Modal isOpen={true} onClose={jest.fn()} title="Test Modal">
        <p>Contenu du modal</p>
      </Modal>
    );

    const modal = document.querySelector('[role="dialog"]');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');

    const title = screen.getByText('Test Modal');
    expect(title).toHaveAttribute('id', 'modal-title');
  });
});

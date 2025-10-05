import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import QuickActions from '../../app/(app)/components/QuickActions';

// Mock des hooks nécessaires
jest.mock('../../app/(app)/hooks/useToast', () => ({
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  })
}));

describe('QuickActions - Tests réels', () => {
  test('devrait se rendre correctement', () => {
    render(<QuickActions />);
    
    expect(screen.getByText('Actions rapides')).toBeInTheDocument();
  });

  test('devrait afficher toutes les actions rapides', () => {
    render(<QuickActions />);
    
    expect(screen.getByText('Nouvelle facture')).toBeInTheDocument();
    expect(screen.getByText('Nouveau ticket')).toBeInTheDocument();
    expect(screen.getByText('Nouveau client')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });

  test('devrait afficher les descriptions des actions', () => {
    render(<QuickActions />);
    
    expect(screen.getByText('Créer une facture Stripe')).toBeInTheDocument();
    expect(screen.getByText('Créer un ticket de livraison')).toBeInTheDocument();
    expect(screen.getByText('Ajouter un client')).toBeInTheDocument();
    expect(screen.getByText('Voir les statistiques')).toBeInTheDocument();
  });

  test('devrait afficher le widget de statut système', () => {
    render(<QuickActions />);
    
    expect(screen.getByText('Système opérationnel')).toBeInTheDocument();
    expect(screen.getByText('Toutes les fonctionnalités disponibles')).toBeInTheDocument();
    expect(screen.getByText('En ligne')).toBeInTheDocument();
    expect(screen.getByText('Config')).toBeInTheDocument();
  });

  test('devrait ouvrir le modal de création de client', () => {
    render(<QuickActions />);
    
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    expect(screen.getAllByText('Nouveau client')).toHaveLength(2); // Le titre du bouton et le titre du modal
    expect(screen.getByText('Nom du client *')).toBeInTheDocument();
  });

  test('devrait ouvrir le modal de création de livraison', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    expect(screen.getByText('Nouveau ticket de livraison')).toBeInTheDocument();
    expect(screen.getByText('Référence *')).toBeInTheDocument();
  });

  test('devrait fermer le modal de création de client', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    expect(screen.getAllByText('Nouveau client')).toHaveLength(2);
    
    // Fermer le modal
    const cancelButton = screen.getByText('Annuler');
    fireEvent.click(cancelButton);
    
    // Le modal devrait être fermé
    expect(screen.queryByText('Nom du client *')).not.toBeInTheDocument();
  });

  test('devrait fermer le modal de création de livraison', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    expect(screen.getByText('Nouveau ticket de livraison')).toBeInTheDocument();
    
    // Fermer le modal
    const cancelButton = screen.getByText('Annuler');
    fireEvent.click(cancelButton);
    
    // Le modal devrait être fermé
    expect(screen.queryByText('Référence *')).not.toBeInTheDocument();
  });

  test('devrait soumettre le formulaire de création de client', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    // Remplir le formulaire
    const nameInput = screen.getByPlaceholderText('Nom complet du client');
    fireEvent.change(nameInput, { target: { value: 'Test Client' } });
    
    const emailInput = screen.getByPlaceholderText('client@example.com');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    
    // Soumettre le formulaire
    const submitButton = screen.getByText('Créer le client');
    fireEvent.click(submitButton);
    
    // Le modal devrait être fermé après soumission
    expect(screen.queryByText('Nom du client *')).not.toBeInTheDocument();
  });

  test('devrait soumettre le formulaire de création de livraison', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Remplir le formulaire
    const referenceInput = screen.getByPlaceholderText('LIV-2024-0101-001');
    fireEvent.change(referenceInput, { target: { value: 'LIV-2024-0101-001' } });
    
    const clientNameInput = screen.getByPlaceholderText('Nom du client');
    fireEvent.change(clientNameInput, { target: { value: 'Test Client' } });
    
    const streetInput = screen.getByPlaceholderText('123 Rue de la Paix');
    fireEvent.change(streetInput, { target: { value: '123 Test Street' } });
    
    const cityInput = screen.getByPlaceholderText('Ville');
    fireEvent.change(cityInput, { target: { value: 'Test City' } });
    
    const postalCodeInput = screen.getByPlaceholderText('75001');
    fireEvent.change(postalCodeInput, { target: { value: '12345' } });
    
    // Soumettre le formulaire
    const submitButton = screen.getByText('Créer la livraison');
    fireEvent.click(submitButton);
    
    // Le modal devrait être fermé après soumission
    expect(screen.queryByText('Référence *')).not.toBeInTheDocument();
  });

  test('devrait générer une référence automatique', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Cliquer sur le bouton générer
    const generateButton = screen.getByText('Générer');
    fireEvent.click(generateButton);
    
    // Vérifier qu'une référence a été générée
    const referenceInput = screen.getByPlaceholderText('LIV-2024-0101-001') as HTMLInputElement;
    expect(referenceInput.value).toMatch(/^LIV-\d{4}-\d{4}-\d{3}$/);
  });

  test('devrait avoir des liens vers les pages externes', () => {
    render(<QuickActions />);
    
    const invoiceLink = screen.getByText('Nouvelle facture').closest('a');
    expect(invoiceLink).toHaveAttribute('href', '/stripe/invoices');
    
    const analyticsLink = screen.getByText('Analytics').closest('a');
    expect(analyticsLink).toHaveAttribute('href', '/dashboard');
  });

  test('devrait avoir la structure HTML correcte', () => {
    const { container } = render(<QuickActions />);
    
    // Vérifier la structure du composant
    expect(container.querySelector('.flex.flex-col.h-full')).toBeInTheDocument();
  });

  test('devrait être responsive', () => {
    const { container } = render(<QuickActions />);
    
    // Vérifier les classes CSS responsives
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass('flex', 'flex-col', 'h-full');
  });

  test('devrait gérer les changements de formulaire de client', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    // Tester les changements de formulaire
    const nameInput = screen.getByPlaceholderText('Nom complet du client');
    fireEvent.change(nameInput, { target: { value: 'Test Client' } });
    expect(nameInput).toHaveValue('Test Client');
    
    const phoneInput = screen.getByPlaceholderText('+33 1 23 45 67 89');
    fireEvent.change(phoneInput, { target: { value: '+33 1 23 45 67 89' } });
    expect(phoneInput).toHaveValue('+33 1 23 45 67 89');
  });

  test('devrait gérer les changements de formulaire de livraison', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Tester les changements de formulaire
    const clientNameInput = screen.getByPlaceholderText('Nom du client');
    fireEvent.change(clientNameInput, { target: { value: 'Test Client' } });
    expect(clientNameInput).toHaveValue('Test Client');
    
    const notesInput = screen.getByPlaceholderText('Instructions spéciales...');
    fireEvent.change(notesInput, { target: { value: 'Test notes' } });
    expect(notesInput).toHaveValue('Test notes');
    
    const prioritySelect = screen.getByDisplayValue('Normale');
    fireEvent.change(prioritySelect, { target: { value: 'high' } });
    expect(prioritySelect).toHaveValue('high');
  });

  // Tests supplémentaires pour une couverture complète
  test('devrait gérer les changements de formulaire client', () => {
    render(<QuickActions />);
    
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    // Tester tous les champs du formulaire client
    const nameInput = screen.getByPlaceholderText('Nom complet du client');
    const emailInput = screen.getByPlaceholderText('client@example.com');
    const phoneInput = screen.getByPlaceholderText('+33 1 23 45 67 89');
    
    fireEvent.change(nameInput, { target: { value: 'Test Client' } });
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '+33 1 23 45 67 89' } });
    
    expect(nameInput).toHaveValue('Test Client');
    expect(emailInput).toHaveValue('test@example.com');
    expect(phoneInput).toHaveValue('+33 1 23 45 67 89');
  });

  test('devrait gérer les changements d\'adresse dans le formulaire de livraison', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Tester les champs d'adresse
    const streetInput = screen.getByPlaceholderText('123 Rue de la Paix');
    const cityInput = screen.getByPlaceholderText('Ville');
    const postalCodeInput = screen.getByPlaceholderText('75001');
    
    fireEvent.change(streetInput, { target: { value: '456 New Street' } });
    fireEvent.change(cityInput, { target: { value: 'New City' } });
    fireEvent.change(postalCodeInput, { target: { value: '54321' } });
    
    expect(streetInput).toHaveValue('456 New Street');
    expect(cityInput).toHaveValue('New City');
    expect(postalCodeInput).toHaveValue('54321');
  });

  test('devrait gérer la génération de référence multiple fois', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    const generateButton = screen.getByText('Générer');
    const referenceInput = screen.getByPlaceholderText('LIV-2024-0101-001');
    
    // Générer plusieurs références
    fireEvent.click(generateButton);
    const firstReference = referenceInput.value;
    
    fireEvent.click(generateButton);
    const secondReference = referenceInput.value;
    
    // Les références devraient être différentes
    expect(firstReference).not.toBe(secondReference);
    expect(firstReference).toMatch(/^LIV-\d{4}-\d{4}-\d{3}$/);
    expect(secondReference).toMatch(/^LIV-\d{4}-\d{4}-\d{3}$/);
  });

  test('devrait gérer les validations de formulaire', () => {
    render(<QuickActions />);
    
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    // Essayer de soumettre sans remplir les champs requis
    const submitButton = screen.getByText('Créer le client');
    fireEvent.click(submitButton);
    
    // Le formulaire ne devrait pas se fermer car les champs requis ne sont pas remplis
    expect(screen.getAllByText('Nouveau client')).toHaveLength(2);
  });

  test('devrait gérer les validations de formulaire de livraison', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Essayer de soumettre sans remplir les champs requis
    const submitButton = screen.getByText('Créer la livraison');
    fireEvent.click(submitButton);
    
    // Le formulaire ne devrait pas se fermer car les champs requis ne sont pas remplis
    expect(screen.getByText('Nouveau ticket de livraison')).toBeInTheDocument();
  });

  test('devrait gérer les formulaires avec des données par défaut', () => {
    render(<QuickActions />);
    
    const clientButton = screen.getByText('Nouveau client');
    fireEvent.click(clientButton);
    
    // Vérifier que les champs ont des valeurs par défaut
    const nameInput = screen.getByPlaceholderText('Nom complet du client');
    const emailInput = screen.getByPlaceholderText('client@example.com');
    const phoneInput = screen.getByPlaceholderText('+33 1 23 45 67 89');
    
    expect(nameInput).toHaveValue('');
    expect(emailInput).toHaveValue('');
    expect(phoneInput).toHaveValue('');
  });

  test('devrait gérer les formulaires de livraison avec des données par défaut', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Vérifier que les champs ont des valeurs par défaut
    const referenceInput = screen.getByPlaceholderText('LIV-2024-0101-001');
    const clientNameInput = screen.getByPlaceholderText('Nom du client');
    const prioritySelect = screen.getByDisplayValue('Normale');
    
    expect(referenceInput).toHaveValue('');
    expect(clientNameInput).toHaveValue('');
    expect(prioritySelect).toHaveValue('normal');
  });

  test('devrait gérer les changements de priorité', () => {
    render(<QuickActions />);
    
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    const prioritySelect = screen.getByDisplayValue('Normale');
    fireEvent.change(prioritySelect, { target: { value: 'urgent' } });
    
    expect(prioritySelect).toHaveValue('urgent');
  });

  test('devrait gérer les clics sur les actions avec onClick', () => {
    render(<QuickActions />);
    
    // Tester les actions qui ont des onClick
    const deliveryButton = screen.getByText('Nouveau ticket');
    const clientButton = screen.getByText('Nouveau client');
    
    expect(deliveryButton).toBeInTheDocument();
    expect(clientButton).toBeInTheDocument();
    
    // Vérifier que les boutons sont cliquables
    fireEvent.click(deliveryButton);
    expect(screen.getByText('Nouveau ticket de livraison')).toBeInTheDocument();
    
    fireEvent.click(clientButton);
    expect(screen.getAllByText('Nouveau client')).toHaveLength(2);
  });

  test('devrait gérer les actions avec href', () => {
    render(<QuickActions />);
    
    // Tester les actions qui ont des href
    const invoiceAction = screen.getByText('Nouvelle facture').closest('a');
    const analyticsAction = screen.getByText('Analytics').closest('a');
    
    expect(invoiceAction).toHaveAttribute('href', '/stripe/invoices');
    expect(analyticsAction).toHaveAttribute('href', '/dashboard');
  });

  test('devrait afficher les icônes correctes', () => {
    render(<QuickActions />);
    
    // Vérifier que les icônes sont présentes (elles sont dans des divs avec des classes spécifiques)
    const actionButtons = screen.getAllByRole('button');
    const actionLinks = screen.getAllByRole('link');
    
    expect(actionButtons.length).toBeGreaterThan(0);
    expect(actionLinks.length).toBeGreaterThan(0);
  });

  test('devrait gérer la fermeture des modals avec onClose', () => {
    render(<QuickActions />);
    
    // Ouvrir le modal de livraison
    const deliveryButton = screen.getByText('Nouveau ticket');
    fireEvent.click(deliveryButton);
    
    // Vérifier que le modal est ouvert
    expect(screen.getByText('Nouveau ticket de livraison')).toBeInTheDocument();
    
    // Fermer avec le bouton annuler
    const cancelButton = screen.getByText('Annuler');
    fireEvent.click(cancelButton);
    
    // Vérifier que le modal est fermé
    expect(screen.queryByText('Nouveau ticket de livraison')).not.toBeInTheDocument();
  });
});

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmModal } from '../../src/views/components/ConfirmModal';

describe('ConfirmModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('does not render content when isOpen is false', () => {
    render(
      <ConfirmModal
        isOpen={false}
        title="Eliminar Producto"
        message="¿Estás seguro?"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.queryByText('Eliminar Producto')).toBeNull();
  });

  it('renders the title, message, and buttons when isOpen is true', () => {
    render(
      <ConfirmModal
        isOpen={true}
        title="Eliminar Producto"
        message="Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Volver"
        isDestructive={true}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByText('Eliminar Producto')).toBeTruthy();
    expect(screen.getByText('Esta acción no se puede deshacer.')).toBeTruthy();
    const confirmButton = screen.getByRole('button', { name: 'Eliminar' });
    expect(confirmButton.className).toContain('btn-modal-danger');
    expect(screen.getByRole('button', { name: 'Volver' })).toBeTruthy();
  });

  it('calls onConfirm when the confirm button is clicked', () => {
    const handleConfirm = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="Confirmar acción"
        message="¿Continuar?"
        onConfirm={handleConfirm}
        onCancel={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when cancel is clicked or Escape is pressed', () => {
    const handleCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="Confirmar acción"
        message="¿Continuar?"
        onConfirm={vi.fn()}
        onCancel={handleCancel}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleCancel).toHaveBeenCalledTimes(2);
  });
});

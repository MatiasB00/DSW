import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmModal } from '../../src/views/components/ConfirmModal';

describe('ConfirmModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('no renderiza contenido cuando isOpen es false', () => {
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

  it('muestra título, mensaje y botones cuando isOpen es true', () => {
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

  it('llama a onConfirm al hacer clic en el botón de confirmar', () => {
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

  it('llama a onCancel al cancelar o presionar Escape', () => {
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

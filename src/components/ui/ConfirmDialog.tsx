// FILE: src/components/ui/ConfirmDialog.tsx
import React, { useState } from 'react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  requireTypeToDelete?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  requireTypeToDelete = false,
}) => {
  const [confirmInput, setConfirmInput] = useState('');

  const handleConfirm = () => {
    if (requireTypeToDelete && confirmInput !== 'DELETE') return;
    onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-6">
        <p className="text-sm text-text-muted">{message}</p>
        
        {requireTypeToDelete && (
          <Input
            label="Type 'DELETE' to confirm"
            value={confirmInput}
            onChange={(e) => setConfirmInput(e.target.value)}
            placeholder="DELETE"
          />
        )}

        <div className="flex space-x-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={handleConfirm}
            disabled={requireTypeToDelete && confirmInput !== 'DELETE'}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

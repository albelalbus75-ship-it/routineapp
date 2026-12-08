import React from 'react';
import BahrSoftPortfolio from '../BahrSoftPortfolio';

export interface DeveloperContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLockScreen?: () => void;
}

export const DeveloperContactModal: React.FC<DeveloperContactModalProps> = ({
  isOpen,
  onClose,
  onOpenLockScreen,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#f8fafc]">
      <BahrSoftPortfolio
        backButtonLabel="العودة للنظام"
        onBack={onClose}
        onOpenLockScreen={onOpenLockScreen}
      />
    </div>
  );
};

export default DeveloperContactModal;

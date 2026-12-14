import Modal from './Modal.jsx';
import Button from './Button.jsx';
import useT from '../../state/useT.js';

export default function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, danger = false, onConfirm, onCancel }) {
  const t = useT();
  return (
    <Modal open={open} onClose={onCancel} title={title}
      footer={[
        <Button key="c" onClick={onCancel}>{cancelLabel || t('common.cancel')}</Button>,
        <Button key="o" variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel || t('common.confirm')}</Button>,
      ]}>
      <p>{message}</p>
    </Modal>
  );
}

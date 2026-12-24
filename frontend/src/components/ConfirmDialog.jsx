import Modal from './Modal.jsx';
import { Spinner } from './Loader.jsx';

export default function ConfirmDialog({ open, title = 'Please confirm', message, confirmText = 'Delete', loading, onConfirm, onCancel }) {
  return (
    <Modal
      open={open}
      size="sm"
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-light" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" style={{ borderRadius: 12 }} onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner /> : confirmText}
          </button>
        </>
      }
    >
      <p className="mb-0">{message}</p>
    </Modal>
  );
}

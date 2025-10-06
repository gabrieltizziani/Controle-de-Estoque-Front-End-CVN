import React from 'react';
import "./Modal.css";

const ModalConfirmacao = ({ isOpen, onClose, onConfirmar, mensagem }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <p>{mensagem}</p>
        <div className="modal-buttons">
          <button onClick={onConfirmar} className="confirmar">Sim</button>
          <button onClick={onClose} className="cancelar">Não</button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmacao;

import React, { useState, useEffect } from "react";
import "./ModalFuncionario.css";
import InputMask from "react-input-mask-next";

const ModalFuncionario = ({
  isOpen,
  onClose,
  onSubmit,
  modoEdicao,
  nomeFuncionario,
  setNomeFuncionario,
  telefone,
  setTelefone,
  cargo,
  setCargo,
}) => {
  const [erros, setErros] = useState({});

  // Limpa erros e campos ao fechar a modal (se não for edição)
  useEffect(() => {
    if (!isOpen) {
      setErros({});
      if (!modoEdicao) {
        setNomeFuncionario("");
        setCargo("");
        setTelefone("");
      }
    }
  }, [isOpen, modoEdicao, setNomeFuncionario, setCargo, setTelefone]);

  if (!isOpen) return null;

  const validarCampos = () => {
    const novosErros = {};
    if (!nomeFuncionario.trim()) {
      novosErros.nomeFuncionario = "Nome do funcionário é obrigatório.";
    }
    if (!cargo.trim()) {
      novosErros.cargo = "Cargo é obrigatório.";
    }
    return novosErros;
  };

  const handleSubmit = () => {
    const errosValidados = validarCampos();
    if (Object.keys(errosValidados).length > 0) {
      setErros(errosValidados);
      return;
    }
    setErros({});
    onSubmit();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-funcionario">
        <h2>{modoEdicao ? "Editar Funcionário" : "Cadastrar Funcionário"}</h2>

        <label>Nome do Funcionário: *</label>
        <input
          type="text"
          value={nomeFuncionario}
          onChange={(e) => setNomeFuncionario(e.target.value)}
        />
        {erros.nomeFuncionario && (
          <p className="erro">{erros.nomeFuncionario}</p>
        )}

        <label>Telefone:</label>
        <InputMask
          mask="(99) 99999-9999"
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />

        <label>Cargo: *</label>
        <select
          className="select-cargo"
          value={cargo}
          onChange={(e) => setCargo(e.target.value)}
        >
          <option value="" disabled hidden>
            Selecione um cargo
          </option>
          <option value="Gerente">Gerente</option>
          <option value="Marceneiro">Marceneiro</option>
          <option value="Ajudante marceneiro">Ajudante marceneiro</option>
          <option value="Representante">Representante</option>
          <option value="Ajudante">Ajudante</option>
        </select>
        {erros.cargo && <p className="erro">{erros.cargo}</p>}

        <span className="info-obrigatorio">* Campos obrigatórios</span>
        <div className="modal-botoes">
          <button className="btn-verde" onClick={handleSubmit}>
            {modoEdicao ? "Salvar" : "Cadastrar"}
          </button>
          <button className="btn-vermelho" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalFuncionario;

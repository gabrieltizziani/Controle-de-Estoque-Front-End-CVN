import React, { useState, useEffect } from "react";
import "./ModalFornecedor.css";
import { IMaskInput } from "react-imask";

const ModalFornecedor = ({
  isOpen,
  onClose,
  onSubmit,
  modoEdicao,
  nomeFornecedor,
  setNomeFornecedor,
  cnpj,
  setCnpj,
  telefone,
  setTelefone,
  gmail,
  setGmail,
}) => {
  const [erros, setErros] = useState({});

  useEffect(() => {
    if (!isOpen) {
      setErros({});
      if (!modoEdicao) {
        setNomeFornecedor("");
        setCnpj("");
        setTelefone("");
        setGmail("");
      }
    }
  }, [isOpen, modoEdicao, setNomeFornecedor, setCnpj, setTelefone, setGmail]);

  if (!isOpen) return null;

  const validarCampos = () => {
    const novosErros = {};

    if (!nomeFornecedor.trim()) {
      novosErros.nomeFornecedor = "Nome do fornecedor é obrigatório.";
    }

    // Agora vamos validar levando em conta a máscara
    if (
      cnpj &&
      !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cnpj) && // CPF
      !/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(cnpj) // CNPJ
    ) {
      novosErros.cnpj = "CNPJ/CPF deve estar no formato válido.";
    }

    return novosErros;
  };

  const handleSubmit = () => {
    const errosValidacao = validarCampos();
    if (Object.keys(errosValidacao).length > 0) {
      setErros(errosValidacao);
      return;
    }

    setErros({});

    const fornecedorData = {
      nomeFornecedor,
      cnpj,     // agora já vem com máscara
      telefone, // agora já vem com máscara
      gmail,
    };

    onSubmit(fornecedorData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-fornecedor">
        <h2>{modoEdicao ? "Editar Fornecedor" : "Cadastrar Fornecedor"}</h2>

        <label>Nome do Fornecedor: *</label>
        <input
          type="text"
          value={nomeFornecedor}
          onChange={(e) => setNomeFornecedor(e.target.value)}
        />
        {erros.nomeFornecedor && <p className="erro">{erros.nomeFornecedor}</p>}

        <label>CNPJ ou CPF:</label>
        <IMaskInput
          mask={[
            { mask: "000.000.000-00" }, // CPF
            { mask: "00.000.000/0000-00" }, // CNPJ
          ]}
          value={cnpj}
          onAccept={(value) => setCnpj(value)} // agora já com máscara
          lazy={false}   // <<< máscara aparece ao clicar
        />
        {erros.cnpj && <p className="erro">{erros.cnpj}</p>}

        <label>Telefone:</label>
        <IMaskInput
          mask="(00) 00000-0000"
          value={telefone}
          onAccept={(value) => setTelefone(value)} // agora já com máscara
          lasky={false} // mostra a máscara inteira já no início
        />

        <label>E-mail:</label>
        <input
          type="email"
          value={gmail}
          onChange={(e) => setGmail(e.target.value)}
        />

        <span className="info-obrigatorio">
          * Campos obrigatórios
        </span>

        <div className="modal-botoes">
          <button className="btn-verde" onClick={handleSubmit}>
            {modoEdicao ? "Salvar Alterações" : "Cadastrar"}
          </button>
          <button className="btn-vermelho" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalFornecedor;

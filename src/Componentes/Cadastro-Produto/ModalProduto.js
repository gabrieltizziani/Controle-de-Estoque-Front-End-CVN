import React, { useState, useEffect } from "react";
import "./ModalProduto.css";

const ModalProduto = ({
  isOpen,
  onClose,
  onSubmit,
  modoEdicao,
  nomeProduto,
  setNomeProduto,
  categoria,
  setCategoria,
  valor,
  setValor,
  quantidadeMinimaProduto,
  setQuantidadeMinimaProduto,
}) => {
  const [erros, setErros] = useState({});

  useEffect(() => {
    if (isOpen) setErros({});
  }, [isOpen]);

  const validarCampos = () => {
    const novosErros = {};

    if (!nomeProduto.trim()) {
      novosErros.nomeProduto = "Campo obrigatório";
    }

    const valorNumerico = parseFloat(valor.replace(",", "."));
    if (!valor.trim()) {
      novosErros.valor = "Campo obrigatório";
    } else if (isNaN(valorNumerico) || valorNumerico < 0.01) {
      novosErros.valor = "Valor deve ser maior que 0";
    }

    const quantidadeNumerica = parseFloat(
      quantidadeMinimaProduto.replace(",", ".")
    );
    if (!quantidadeMinimaProduto.trim()) {
      novosErros.quantidadeMinimaProduto = "Campo obrigatório";
    } else if (isNaN(quantidadeNumerica) || quantidadeNumerica < 0) {
      novosErros.quantidadeMinimaProduto = "Quantidade não pode ser negativa";
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleSubmit = () => {
    if (validarCampos()) {
      onSubmit();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-produto">
        <h2>{modoEdicao ? "Editar Produto" : "Cadastrar Produto"}</h2>

        <label>Nome do Produto: *</label>
        <input
          type="text"
          value={nomeProduto}
          onChange={(e) => setNomeProduto(e.target.value)}
        />
        {erros.nomeProduto && <p className="erro">{erros.nomeProduto}</p>}

        <label>Categoria:</label>
        <select className="select-categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
        <option value="" disabled hidden>
            Selecione uma categoria
          </option>
          <option value="Acessório">Acessório</option>
          <option value="Eletrônico">Eletrônico</option>
          <option value="Mesas">Mesas</option>
          <option value="Produção">Produção</option>
          <option value="Tacos">Tacos</option>
          
          
        </select>

        <label>Valor: *</label>
        <input
          type="text"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        {erros.valor && <p className="erro">{erros.valor}</p>}

        <label>Quantidade mínima no estoque: *</label>
        <input
          type="text"
          value={quantidadeMinimaProduto}
          onChange={(e) => setQuantidadeMinimaProduto(e.target.value)}
        />
        {erros.quantidadeMinimaProduto && (
          <p className="erro">{erros.quantidadeMinimaProduto}</p>
        )}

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

export default ModalProduto;

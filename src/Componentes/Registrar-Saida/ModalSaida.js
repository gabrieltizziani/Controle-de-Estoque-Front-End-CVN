import React, { useState, useEffect } from "react";
import Select from "react-select";
import "./ModalSaida.css";
import ModalProduto from "../Cadastro-Produto/ModalProduto";
import ModalFuncionario from "../Cadastro-Funcionario/ModalFuncionario";
import api from "../Login/axiosInstance";

const ModalSaida = ({
  isOpen,
  onClose,
  onSubmit,
  modoEdicao,
  data,
  setData,
  nomeProduto,
  setNomeProduto,
  nomeFuncionario,
  setNomeFuncionario,
  quantidade,
  setQuantidade,
  tipoProduto,
  setTipoProduto,
  motivo,
  setMotivo,
  produtos,
  funcionarios,
  atualizarProdutos,
  atualizarFuncionarios,
}) => {
  const [erros, setErros] = useState({});
  const [abrirModalProduto, setAbrirModalProduto] = useState(false);
  const [abrirModalFuncionario, setAbrirModalFuncionario] = useState(false);

  // listas locais
  const [listaProdutos, setListaProdutos] = useState(produtos || []);
  const [listaFuncionarios, setListaFuncionarios] = useState(
    funcionarios || []
  );

  useEffect(() => setListaProdutos(produtos), [produtos]);
  useEffect(() => setListaFuncionarios(funcionarios), [funcionarios]);

  // 👉 Define a data atual ao abrir o modal, caso não tenha sido informada
  useEffect(() => {
    if (isOpen && !data) {
      setData(new Date().toISOString().split("T")[0]);
    }
  }, [isOpen, data, setData]);

  // estados temporários do produto
  const [novoNomeProduto, setNovoNomeProduto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [valor, setValor] = useState("");
  const [quantidadeMinimaProduto, setQuantidadeMinimaProduto] = useState("");

  // estados temporários do funcionário
  const [novoNomeFuncionario, setNovoNomeFuncionario] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cargo, setCargo] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setErros({});
      resetProduto();
      resetFuncionario();
    }
  }, [isOpen]);

  // --- Validação ---
  const validarCampos = () => {
    const novosErros = {};
    if (!data) novosErros.data = "Data é obrigatória.";
    else if (new Date(data) > new Date())
      novosErros.data = "A data não pode ser futura.";

    if (!nomeProduto) novosErros.nomeProduto = "Produto é obrigatório.";
    if (!nomeFuncionario)
      novosErros.nomeFuncionario = "Funcionário é obrigatório.";
    if (!quantidade || parseFloat(quantidade) <= 0)
      novosErros.quantidade = "Quantidade deve ser maior que zero.";

    return novosErros;
  };

  const handleSubmit = () => {
    const errosValidos = validarCampos();
    if (Object.keys(errosValidos).length > 0) {
      setErros(errosValidos);
      return;
    }
    setErros({});
    onSubmit();
  };

  // --- Funções auxiliares ---
  const resetProduto = () => {
    setNovoNomeProduto("");
    setCategoria("");
    setValor("");
    setQuantidadeMinimaProduto("");
  };

  const resetFuncionario = () => {
    setNovoNomeFuncionario("");
    setTelefone("");
    setCargo("");
  };

  // 🚀 cadastrar produto
  const cadastrarProduto = async () => {
    try {
      const response = await api.post("/produtos", {
        nomeProduto: novoNomeProduto,
        precoProduto: parseFloat(valor.replace(",", ".")),
        categoria,
        quantidadeMinimaProduto: parseFloat(
          quantidadeMinimaProduto.replace(",", ".")
        ),
      });

      setListaProdutos((prev) => [...prev, response.data]);
      if (atualizarProdutos) await atualizarProdutos();

      setNomeProduto(response.data.nomeProduto);
      setAbrirModalProduto(false);
      resetProduto();
    } catch (error) {
      console.error("Erro ao cadastrar produto:", error);
      alert(
        error.response?.data?.message ||
          "Erro ao cadastrar produto. Verifique os campos."
      );
    }
  };

  // 🚀 cadastrar funcionário
  const cadastrarFuncionario = async () => {
    try {
      const response = await api.post("/funcionarios", {
        nomeFuncionario: novoNomeFuncionario,
        telefone,
        cargo,
      });

      setListaFuncionarios((prev) => [...prev, response.data]);
      if (atualizarFuncionarios) await atualizarFuncionarios();

      setNomeFuncionario(response.data.nomeFuncionario);
      setAbrirModalFuncionario(false);
      resetFuncionario();
    } catch (error) {
      console.error("Erro ao cadastrar funcionário:", error);
      alert(
        error.response?.data?.message ||
          "Erro ao cadastrar funcionário. Verifique os campos."
      );
    }
  };

  if (!isOpen) return null;

  // --- Opções para react-select ---
  const optionsProdutos = listaProdutos.map((p) => ({
    value: p.nomeProduto,
    label: p.nomeProduto,
  }));
  optionsProdutos.push({
    value: "novo-produto",
    label: "➕ Cadastrar novo produto",
  });

  const optionsFuncionarios = listaFuncionarios.map((f) => ({
    value: f.nomeFuncionario,
    label: f.nomeFuncionario,
  }));
  optionsFuncionarios.push({
    value: "novo-funcionario",
    label: "➕ Cadastrar novo funcionário",
  });

  return (
    <div className="modal-overlay">
      <div className="modal-saida">
        <h2>{modoEdicao ? "Editar Saída" : "Registrar Saída"}</h2>

        {/* Data */}
        <label>Data de Saída: *</label>
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          max={new Date().toISOString().split("T")[0]} // <- Limita datas futuras
        />
        {erros.data && <p className="erro">{erros.data}</p>}

        {/* Produto */}
        <label>Produto: *</label>
        <Select
          options={optionsProdutos}
          value={
            nomeProduto ? { value: nomeProduto, label: nomeProduto } : null
          }
          onChange={(option) => {
            if (!option) {
              setNomeProduto("");
              return;
            }
            if (option.value === "novo-produto") {
              setAbrirModalProduto(true);
              setNomeProduto("");
            } else {
              setNomeProduto(option.value);
            }
          }}
          isClearable
          placeholder="Digite ou selecione um produto"
        />
        {erros.nomeProduto && <p className="erro">{erros.nomeProduto}</p>}

        {/* Funcionário */}
        <label>Funcionário: *</label>
        <Select
          options={optionsFuncionarios}
          value={
            nomeFuncionario
              ? { value: nomeFuncionario, label: nomeFuncionario }
              : null
          }
          onChange={(option) => {
            if (!option) {
              setNomeFuncionario("");
              return;
            }
            if (option.value === "novo-funcionario") {
              setAbrirModalFuncionario(true);
              setNomeFuncionario("");
            } else {
              setNomeFuncionario(option.value);
            }
          }}
          isClearable
          placeholder="Digite ou selecione um funcionário"
        />
        {erros.nomeFuncionario && (
          <p className="erro">{erros.nomeFuncionario}</p>
        )}

        {/* Quantidade */}
        <label>Quantidade: *</label>
        <input
          type="number"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          min="0"
          step="any"
        />
        {erros.quantidade && <p className="erro">{erros.quantidade}</p>}

        {/* Tipo e Motivo */}
        <label>Tipo do produto:</label>
        <select
          className="select-tipo"
          value={tipoProduto || ""} // <- garante que vazio seja reconhecido
          onChange={(e) => setTipoProduto(e.target.value)}
        >
          <option value="">Selecione o tipo do produto</option>
          <option value="Dúzia(s)">Dúzia(s)</option>
          <option value="Jogo(s)">Jogo(s)</option>
          <option value="Metro(s)">Metro(s)</option>
          <option value="Unidade(s)">Unidade(s)</option>
        </select>

        <label>Motivo (opcional):</label>
        <input
          type="text"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />

        <span className="info-obrigatorio">* Campos obrigatórios</span>

        {/* Botões */}
        <div className="modal-botoes">
          <button className="btn-verde" onClick={handleSubmit}>
            {modoEdicao ? "Salvar" : "Cadastrar"}
          </button>
          <button className="btn-vermelho" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>

      {/* Modal Produto */}
      {abrirModalProduto && (
        <ModalProduto
          isOpen={abrirModalProduto}
          onClose={() => setAbrirModalProduto(false)}
          onSubmit={cadastrarProduto}
          modoEdicao={false}
          nomeProduto={novoNomeProduto}
          setNomeProduto={setNovoNomeProduto}
          categoria={categoria}
          setCategoria={setCategoria}
          valor={valor}
          setValor={setValor}
          quantidadeMinimaProduto={quantidadeMinimaProduto}
          setQuantidadeMinimaProduto={setQuantidadeMinimaProduto}
        />
      )}

      {/* Modal Funcionário */}
      {abrirModalFuncionario && (
        <ModalFuncionario
          isOpen={abrirModalFuncionario}
          onClose={() => setAbrirModalFuncionario(false)}
          onSubmit={cadastrarFuncionario}
          modoEdicao={false}
          nomeFuncionario={novoNomeFuncionario}
          setNomeFuncionario={setNovoNomeFuncionario}
          telefone={telefone}
          setTelefone={setTelefone}
          cargo={cargo}
          setCargo={setCargo}
        />
      )}
    </div>
  );
};

export default ModalSaida;

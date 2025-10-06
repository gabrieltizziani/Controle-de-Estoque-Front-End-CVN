import React, { useState, useEffect } from "react";
import Select from "react-select";
import "./ModalEntrada.css";
import ModalProduto from "../Cadastro-Produto/ModalProduto";
import ModalFornecedor from "../Cadastro-Fornecedor/ModalFornecedor";
import api from "../Login/axiosInstance";

const ModalEntrada = ({
  isOpen,
  onClose,
  onSubmit,
  modoEdicao,
  dataEntrada,
  setDataEntrada,
  nomeProduto,
  setNomeProduto,
  nomeFornecedor,
  setNomeFornecedor,
  quantidade,
  setQuantidade,
  tipoProduto,
  setTipoProduto,
  notaFiscal,
  setNotaFiscal,
  produtos,
  fornecedores,
  atualizarProdutos,
  atualizarFornecedores,
}) => {
  const [erros, setErros] = useState({});
  const [abrirModalProduto, setAbrirModalProduto] = useState(false);
  const [abrirModalFornecedor, setAbrirModalFornecedor] = useState(false);

  // listas locais
  const [listaProdutos, setListaProdutos] = useState(produtos || []);
  const [listaFornecedores, setListaFornecedores] = useState(
    fornecedores || []
  );

  useEffect(() => setListaProdutos(produtos), [produtos]);
  useEffect(() => setListaFornecedores(fornecedores), [fornecedores]);

  // 👉 Define a data atual apenas ao abrir o modal e somente se não for edição
  useEffect(() => {
    if (isOpen && !modoEdicao && !dataEntrada) {
      setDataEntrada(new Date().toISOString().split("T")[0]);
    }
  }, [isOpen, modoEdicao, dataEntrada, setDataEntrada]);

  // estados temporários do produto
  const [novoNomeProduto, setNovoNomeProduto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [valor, setValor] = useState("");
  const [quantidadeMinimaProduto, setQuantidadeMinimaProduto] = useState("");

  // estados temporários do fornecedor
  const [novoNomeFornecedor, setNovoNomeFornecedor] = useState("");
  const [novoCnpj, setNovoCnpj] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [novoGmail, setNovoGmail] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setErros({});
      resetProduto();
      resetFornecedor();
    }
  }, [isOpen]);

  // --- Validação ---
  const validarCampos = () => {
    const novosErros = {};
    if (!dataEntrada) novosErros.dataEntrada = "Data é obrigatória.";
    else if (new Date(dataEntrada) > new Date())
      novosErros.dataEntrada = "A data não pode ser futura.";

    if (!nomeProduto) novosErros.nomeProduto = "Produto é obrigatório.";
    if (!nomeFornecedor)
      novosErros.nomeFornecedor = "Fornecedor é obrigatório.";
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

  const resetFornecedor = () => {
    setNovoNomeFornecedor("");
    setNovoCnpj("");
    setNovoTelefone("");
    setNovoGmail("");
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

  // 🚀 cadastrar fornecedor
  const cadastrarFornecedor = async () => {
    try {
      const response = await api.post("/fornecedores", {
        nomeFornecedor: novoNomeFornecedor,
        cnpj: novoCnpj,
        telefone: novoTelefone,
        gmail: novoGmail,
      });

      setListaFornecedores((prev) => [...prev, response.data]);
      if (atualizarFornecedores) await atualizarFornecedores();

      setNomeFornecedor(response.data.nomeFornecedor);
      setAbrirModalFornecedor(false);
      resetFornecedor();
    } catch (error) {
      console.error("Erro ao cadastrar fornecedor:", error);
      alert(
        error.response?.data?.message ||
          "Erro ao cadastrar fornecedor. Verifique os campos."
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

  const optionsFornecedores = listaFornecedores.map((f) => ({
    value: f.nomeFornecedor,
    label: f.nomeFornecedor,
  }));
  optionsFornecedores.push({
    value: "novo-fornecedor",
    label: "➕ Cadastrar novo fornecedor",
  });

  return (
    <div className="modal-overlay">
      <div className="modal-entrada">
        <h2>{modoEdicao ? "Editar Entrada" : "Registrar Entrada"}</h2>

        {/* Data */}
        <label>Data de Entrada: *</label>
        <input
          type="date"
          value={dataEntrada}
          onChange={(e) => setDataEntrada(e.target.value)}
          max={new Date().toISOString().split("T")[0]} // impede datas futuras
        />

        {erros.dataEntrada && <p className="erro">{erros.dataEntrada}</p>}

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

        {/* Fornecedor */}
        <label>Fornecedor: *</label>
        <Select
          options={optionsFornecedores}
          value={
            nomeFornecedor
              ? { value: nomeFornecedor, label: nomeFornecedor }
              : null
          }
          onChange={(option) => {
            if (!option) {
              setNomeFornecedor("");
              return;
            }
            if (option.value === "novo-fornecedor") {
              setAbrirModalFornecedor(true);
              setNomeFornecedor("");
            } else {
              setNomeFornecedor(option.value);
            }
          }}
          isClearable
          placeholder="Digite ou selecione um fornecedor"
        />
        {erros.nomeFornecedor && <p className="erro">{erros.nomeFornecedor}</p>}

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

        <label>Tipo do produto:</label>
        <select
          className="select-tipo"
          value={tipoProduto}
          onChange={(e) => setTipoProduto(e.target.value)}
        >
          <option value="" disabled hidden>
            Selecione o tipo do produto
          </option>
          <option value="Dúzia(s)">Dúzia(s)</option>
          <option value="Jogo(s)">Jogo(s)</option>
          <option value="Metro(s)">Metro(s)</option>
          <option value="Unidade(s)">Unidade(s)</option>
        </select>

        <label>Nota Fiscal:</label>
        <input
          type="text"
          value={notaFiscal}
          onChange={(e) => setNotaFiscal(e.target.value)}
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

      {/* Modal Fornecedor */}
      {abrirModalFornecedor && (
        <ModalFornecedor
          isOpen={abrirModalFornecedor}
          onClose={() => setAbrirModalFornecedor(false)}
          onSubmit={cadastrarFornecedor}
          modoEdicao={false}
          nomeFornecedor={novoNomeFornecedor}
          setNomeFornecedor={setNovoNomeFornecedor}
          cnpj={novoCnpj}
          setCnpj={setNovoCnpj}
          telefone={novoTelefone}
          setTelefone={setNovoTelefone}
          gmail={novoGmail}
          setGmail={setNovoGmail}
        />
      )}
    </div>
  );
};

export default ModalEntrada;

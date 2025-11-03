import React, { useEffect, useState } from "react";
import "./Registrar-Entrada.css";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import Modal from "../Modal/Modal";
import ModalConfirmacao from "../Modal/ModalConfirmacao";
import ModalEntrada from "./ModalEntrada";
import api from "../Login/axiosInstance";

const RegistrarEntrada = () => {
  const [dataEntrada, setDataEntrada] = useState("");
  const [nomeProduto, setNomeProduto] = useState("");
  const [nomeFornecedor, setNomeFornecedor] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [tipoProduto, setTipoProduto] = useState("");
  const [notaFiscal, setNotaFiscal] = useState("");
  const [entradas, setEntradas] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalMensagemAberto, setModalMensagemAberto] = useState(false);
  const [modalMensagemTitulo, setModalMensagemTitulo] = useState("");
  const [modalMensagemTexto, setModalMensagemTexto] = useState("");
  const [modalConfirmacaoAberto, setModalConfirmacaoAberto] = useState(false);
  const [entradaParaExcluir, setEntradaParaExcluir] = useState(null);

  useEffect(() => {
    carregarEntradas(paginaAtual);
  }, [paginaAtual]);

  useEffect(() => {
    const buscarProdutos = async () => {
      try {
        const response = await api.get(
          "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos?size=1000"
        );
        setProdutos(response.data.content || response.data);
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
      }
    };

    const buscarFornecedores = async () => {
      try {
        const response = await api.get(
          "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/fornecedores?size=1000"
        );
        setFornecedores(response.data.content || response.data);
      } catch (error) {
        console.error("Erro ao buscar fornecedores:", error);
      }
    };

    buscarProdutos();
    buscarFornecedores();
  }, []);

  const carregarEntradas = async (pagina) => {
    try {
      const response = await api.get(
        `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/entradas?page=${pagina}&size=10`
      );
      setEntradas(response.data.content);
      setTotalPaginas(response.data.page.totalPages);
    } catch (error) {
      console.error("Erro ao carregar entradas:", error);
    }
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}-${mes}-${ano}`;
  };

  const reverterData = (dataBR) => {
    const [dia, mes, ano] = dataBR.split("-");
    return `${ano}-${mes}-${dia}`;
  };

  const limparCampos = () => {
    setDataEntrada("");
    setNomeProduto("");
    setNomeFornecedor("");
    setQuantidade("");
    setTipoProduto("");
    setNotaFiscal("");
    setModoEdicao(false);
    setIdEditando(null);
  };

  const abrirCadastro = () => {
    limparCampos();
    setModalCadastroAberto(true);
  };

  const iniciarEdicao = (entrada) => {
    setModoEdicao(true);
    setIdEditando(entrada.id);
    setDataEntrada(reverterData(entrada.dataEntrada));
    setNomeProduto(entrada.nomeProduto);
    setNomeFornecedor(entrada.nomeFornecedor);
    setQuantidade(entrada.quantidade);
    setTipoProduto(entrada.tipoProduto || "");
    setNotaFiscal(entrada.notaFiscal || "");
    setModalCadastroAberto(true);
  };

  const handleCadastrar = async () => {
    try {
      await api.post("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/entradas", {
        dataEntrada: formatarData(dataEntrada),
        nomeProduto,
        nomeFornecedor,
        quantidade: parseFloat(quantidade),
        tipoProduto,
        notaFiscal,
      });
      setModalMensagemTitulo("Sucesso");
      setModalMensagemTexto("Entrada registrada com sucesso!");
      setModalMensagemAberto(true);
      limparCampos();
      carregarEntradas(paginaAtual);
      setModalCadastroAberto(false);
    } catch (error) {
      setModalMensagemTitulo("Erro");
      setModalMensagemTexto(
        error.response?.data?.mensagem || "Erro ao registrar entrada."
      );
      setModalMensagemAberto(true);
      console.error(error);
    }
  };

  const handleEditar = async () => {
    try {
      await api.put("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/entradas", {
        id: idEditando,
        dataEntrada: formatarData(dataEntrada),
        nomeProduto,
        nomeFornecedor,
        quantidade: parseFloat(quantidade),
        tipoProduto,
        notaFiscal,
      });
      setModalMensagemTitulo("Sucesso");
      setModalMensagemTexto("Entrada atualizada com sucesso!");
      setModalMensagemAberto(true);
      limparCampos();
      carregarEntradas(paginaAtual);
      setModalCadastroAberto(false);
    } catch (error) {
      setModalMensagemTitulo("Erro");
      setModalMensagemTexto(
        error.response?.data?.mensagem || "Erro ao editar entrada."
      );
      setModalMensagemAberto(true);
      console.error(error);
    }
  };

  const confirmarExclusao = (id) => {
    setEntradaParaExcluir(id);
    setModalConfirmacaoAberto(true);
  };

  const excluirEntrada = async () => {
    try {
      await api.delete(`https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/entradas/${entradaParaExcluir}`);
      setModalMensagemTitulo("Sucesso");
      setModalMensagemTexto("Entrada excluída com sucesso!");
      setModalMensagemAberto(true);
      carregarEntradas(paginaAtual);
    } catch (error) {
      setModalMensagemTitulo("Erro");
      setModalMensagemTexto(
        error.response?.data?.mensagem || "Erro ao excluir entrada."
      );
      setModalMensagemAberto(true);
      console.error(error);
    } finally {
      setModalConfirmacaoAberto(false);
      setEntradaParaExcluir(null);
    }
  };

  const mudarPagina = (novaPagina) => {
    if (novaPagina >= 0 && novaPagina < totalPaginas) {
      setPaginaAtual(novaPagina);
    }
  };

  const getPaginasExibicao = () => {
    const paginas = [];
    const totalExibir = 2; 
    const inicio = Math.max(1, paginaAtual + 1 - totalExibir);
    const fim = Math.min(totalPaginas, paginaAtual + 1 + totalExibir);

    if (inicio > 1) {
      paginas.push(1);
      if (inicio > 2) paginas.push("...");
    }

    for (let i = inicio; i <= fim; i++) {
      paginas.push(i);
    }

    if (fim < totalPaginas) {
      if (fim < totalPaginas - 1) paginas.push("...");
      paginas.push(totalPaginas);
    }

    return paginas;
  };

  return (
    <div id="registrar-entrada">
      <h1 className="titulo">Registrar Entrada</h1>

      <div className="sub-titulo">
        {modoEdicao ? "Alterar entrada" : "Registrar nova entrada: "}
      </div>

      <div className="topo-produto">
        <button className="btn-verde" onClick={abrirCadastro}>
          {modoEdicao ? "Editar Entrada" : "Registrar Entrada"}
        </button>
      </div>

      <table className="tabela-entradas">
        <thead>
          <tr>
            <th>Data</th>
            <th>Produto</th>
            <th>Fornecedor</th>
            <th>Quantidade</th>
            <th>Tipo</th>
            <th>Nota Fiscal</th>
            <th>Valor Total</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {entradas.map((entrada) => (
            <tr key={entrada.id}>
              <td>{entrada.dataEntrada}</td>
              <td>{entrada.nomeProduto}</td>
              <td>{entrada.nomeFornecedor}</td>
              <td>{entrada.quantidade}</td>
              <td>{entrada.tipoProduto || "-"}</td>
              <td>{entrada.notaFiscal || "-"}</td>
              <td>
                {entrada.valorTotal !== undefined && entrada.valorTotal !== null
                  ? `R$ ${parseFloat(entrada.valorTotal).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "-"}
              </td>
              <td>
                <span className="icon" onClick={() => iniciarEdicao(entrada)}>
                  <FaEdit />
                </span>
                <span
                  className="icon"
                  onClick={() => confirmarExclusao(entrada.id)}
                >
                  <FaTrashAlt />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="paginacao">
        <button
          onClick={() => mudarPagina(paginaAtual - 1)}
          disabled={paginaAtual === 0}
        >
          «
        </button>

        {getPaginasExibicao().map((p, i) => (
          <button
            key={i}
            className={p === paginaAtual + 1 ? "pagina-ativa" : ""}
            onClick={() => typeof p === "number" && mudarPagina(p - 1)}
            disabled={p === "..."}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => mudarPagina(paginaAtual + 1)}
          disabled={paginaAtual === totalPaginas - 1}
        >
          »
        </button>
      </div>

      <ModalEntrada
        isOpen={modalCadastroAberto}
        onClose={() => {
          limparCampos();
          setModalCadastroAberto(false);
        }}
        onSubmit={modoEdicao ? handleEditar : handleCadastrar}
        modoEdicao={modoEdicao}
        dataEntrada={dataEntrada}
        setDataEntrada={setDataEntrada}
        nomeProduto={nomeProduto}
        setNomeProduto={setNomeProduto}
        nomeFornecedor={nomeFornecedor}
        setNomeFornecedor={setNomeFornecedor}
        quantidade={quantidade}
        setQuantidade={setQuantidade}
        tipoProduto={tipoProduto}
        setTipoProduto={setTipoProduto}
        notaFiscal={notaFiscal}
        setNotaFiscal={setNotaFiscal}
        produtos={produtos}
        fornecedores={fornecedores}
      />

      <Modal
        isOpen={modalMensagemAberto}
        title={modalMensagemTitulo}
        message={modalMensagemTexto}
        onClose={() => setModalMensagemAberto(false)}
      />

      <ModalConfirmacao
        isOpen={modalConfirmacaoAberto}
        onClose={() => setModalConfirmacaoAberto(false)}
        onConfirmar={excluirEntrada}
        mensagem="Tem certeza que deseja excluir esta entrada?"
      />
    </div>
  );
};

export default RegistrarEntrada;

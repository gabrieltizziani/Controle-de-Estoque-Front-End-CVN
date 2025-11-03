import React, { useEffect, useState } from "react";
import "./Registrar-Saida.css";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import Modal from "../Modal/Modal";
import ModalConfirmacao from "../Modal/ModalConfirmacao";
import ModalSaida from "./ModalSaida";
import api from "../Login/axiosInstance";

const RegistrarSaida = () => {
  const [saidas, setSaidas] = useState([]);
  const [data, setData] = useState("");
  const [nomeProduto, setNomeProduto] = useState("");
  const [nomeFuncionario, setNomeFuncionario] = useState("");
  const [tipoProduto, setTipoProduto] = useState("");
  const [motivo, setMotivo] = useState("");
  const [quantidade, setQuantidade] = useState("");

  const [produtos, setProdutos] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);

  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);

  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [modalTitulo, setModalTitulo] = useState("");
  const [modalMensagem, setModalMensagem] = useState("");

  const [modalConfirmacaoAberto, setModalConfirmacaoAberto] = useState(false);
  const [saidaParaExcluir, setSaidaParaExcluir] = useState(null);

  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);

  useEffect(() => {
    carregarSaidas(paginaAtual);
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

    const buscarFuncionarios = async () => {
      try {
        const response = await api.get(
          "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/funcionarios?size=1000"
        );
        setFuncionarios(response.data.content || response.data);
      } catch (error) {
        console.error("Erro ao buscar funcionários:", error);
      }
    };

    buscarProdutos();
    buscarFuncionarios();
  }, []);

  const carregarSaidas = async (pagina) => {
    try {
      const response = await api.get(
        `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/saidas?page=${pagina}&size=10`
      );
      setSaidas(response.data.content);
      setTotalPaginas(response.data.page.totalPages);
    } catch (error) {
      console.error("Erro ao carregar saídas:", error);
    }
  };

  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalAberto(true);
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}-${mes}-${ano}`;
  };

  const handleCadastrar = async () => {
     try {
       const response = await api.post("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/saidas", {
         data: formatarData(data),
         nomeProduto,
         nomeFuncionario,
         quantidade: parseFloat(quantidade),
         tipoProduto,
         motivo,
       });

       exibirModal("Sucesso", response.data || "Saída registrada com sucesso!");
       limparCampos();
       carregarSaidas(paginaAtual);
       setModalCadastroAberto(false);
     } catch (error) {
      const erroMsg = error.response?.data || "Erro ao registrar saída.";
       exibirModal("Erro", erroMsg);
       console.error(error);
     }
   };


  const handleEditar = async () => {
    try {
      await api.put("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/saidas", {
        id: idEditando,
        data: formatarData(data),
        nomeProduto,
        nomeFuncionario,
        quantidade: parseFloat(quantidade),
        tipoProduto,
        motivo,
      });

      exibirModal("Sucesso", "Saída atualizada com sucesso!");
      limparCampos();
      setModoEdicao(false);
      setIdEditando(null);
      carregarSaidas(paginaAtual);
      setModalCadastroAberto(false);
    } catch (error) {
      const erroMsg = error.response?.data?.mensagem || "Erro ao editar saída.";
      exibirModal("Erro", erroMsg);
      console.error(error);
    }
  };

  const iniciarEdicao = (saida) => {
    setModoEdicao(true);
    setIdEditando(saida.id);
    setData(reverterData(saida.data));
    setNomeProduto(saida.nomeProduto);
    setNomeFuncionario(saida.nomeFuncionario);
    setQuantidade(saida.quantidade);
    setTipoProduto(saida.tipoProduto || "");
    setMotivo(saida.motivo || "");
    setModalCadastroAberto(true);
  };

  const reverterData = (dataBR) => {
    const [dia, mes, ano] = dataBR.split("-");
    return `${ano}-${mes}-${dia}`;
  };

  const confirmarExclusao = (id) => {
    setSaidaParaExcluir(id);
    setModalConfirmacaoAberto(true);
  };

  const excluirSaida = async () => {
    try {
      await api.delete(`https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/saidas/${saidaParaExcluir}`);
      exibirModal("Sucesso", "Saída excluída com sucesso!");
      carregarSaidas(paginaAtual);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        "Erro ao excluir saída. Verifique se ela está em uso.";
      exibirModal("Erro", erroMsg);
      console.error(error);
    } finally {
      setModalConfirmacaoAberto(false);
    }
  };

  const limparCampos = () => {
    setData("");
    setNomeProduto("");
    setNomeFuncionario("");
    setQuantidade("");
    setTipoProduto("");
    setMotivo("");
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
    <div id="registrar-saida">
      <h1 className="titulo-saida">Registrar Saída</h1>

      <p className="sub-tituloSaida">
        {modoEdicao ? "Alterar a saída:" : "Registrar nova saída:"}
      </p>

      <div className="topo-produto">
        <button
          className="btn-verde"
          onClick={() => setModalCadastroAberto(true)}
        >
          {modoEdicao ? "Editar Saída" : "Registrar Saída"}
        </button>
      </div>

      <table className="tabela-saidas">
        <thead>
          <tr>
            <th>Data</th>
            <th>Funcionário</th>
            <th>Produto</th>
            <th>Quantidade</th>
            <th>Tipo</th>
            <th>Motivo</th>
            <th>Valor Total</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {saidas.map((saida) => (
            <tr key={saida.id}>
              <td>{saida.data}</td>
              <td>{saida.nomeFuncionario}</td>
              <td>{saida.nomeProduto}</td>
              <td>{saida.quantidade}</td>
              <td>{saida.tipoProduto || "-"}</td>
              <td>{saida.motivo || "-"}</td>
              <td>
                {saida.valorTotal !== undefined && saida.valorTotal !== null
                  ? `R$ ${parseFloat(saida.valorTotal).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "-"}
              </td>
              <td>
                <span className="icon" onClick={() => iniciarEdicao(saida)}>
                  <FaEdit />
                </span>
                <span
                  className="icon"
                  onClick={() => confirmarExclusao(saida.id)}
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

      <Modal
        isOpen={modalAberto}
        title={modalTitulo}
        message={modalMensagem}
        onClose={() => setModalAberto(false)}
      />

      <ModalConfirmacao
        isOpen={modalConfirmacaoAberto}
        onClose={() => setModalConfirmacaoAberto(false)}
        onConfirmar={excluirSaida}
        mensagem="Tem certeza que deseja excluir esta saída?"
      />

      <ModalSaida
        isOpen={modalCadastroAberto}
        onClose={() => {
          limparCampos();
          setModalCadastroAberto(false);
          setModoEdicao(false);
          setIdEditando(null);
        }}
        onSubmit={modoEdicao ? handleEditar : handleCadastrar}
        modoEdicao={modoEdicao}
        data={data}
        setData={setData}
        nomeProduto={nomeProduto}
        setNomeProduto={setNomeProduto}
        nomeFuncionario={nomeFuncionario}
        setNomeFuncionario={setNomeFuncionario}
        quantidade={quantidade}
        setQuantidade={setQuantidade}
        tipoProduto={tipoProduto}
        setTipoProduto={setTipoProduto}
        motivo={motivo}
        setMotivo={setMotivo}
        produtos={produtos}
        funcionarios={funcionarios}
      />
    </div>
  );
};

export default RegistrarSaida;

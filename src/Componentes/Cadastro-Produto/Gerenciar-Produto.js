import React, { useState, useEffect, useCallback } from "react";
import "./Gerenciar-Produto.css";
import { FaTrashAlt, FaEdit, FaFilter } from "react-icons/fa";
import Modal from "../Modal/Modal";
import ModalConfirmacao from "../Modal/ModalConfirmacao";
import ModalProduto from "./ModalProduto";
import api from "../Login/axiosInstance";

const GerenciarProduto = () => {
  const [nomeProduto, setNomeProduto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [valor, setValor] = useState("");
  const [quantidadeMinimaProduto, setQuantidadeMinimaProduto] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState("semFiltro");
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [modalConfirmacaoAberta, setModalConfirmacaoAberta] = useState(false);
  const [modalExclusaoAberto, setModalExclusaoAberto] = useState(false);
  const [modalTitulo, setModalTitulo] = useState("");
  const [modalMensagem, setModalMensagem] = useState("");
  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);

  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalConfirmacaoAberta(true);
  };

  const confirmarExclusao = (id) => {
    setProdutoParaExcluir(id);
    setModalExclusaoAberto(true);
  };

  const construirUrl = useCallback(
    (pagina = 0) => {
      let url = `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos?page=${pagina}&size=10`;

      switch (filtroAtivo) {
        case "precoCrescente":
          url += "&ordenarPor=precoProduto&direcao=asc";
          break;
        case "precoDecrescente":
          url += "&ordenarPor=precoProduto&direcao=desc";
          break;
        case "produtoNovo":
          url += "&ordenarPor=id&direcao=desc";
          break;
        case "produtoAntigo":
          url += "&ordenarPor=id&direcao=asc";
          break;
        default:
          url += "&sort=nomeProduto";
          break;
      }

      return url;
    },
    [filtroAtivo]
  );

  const buscarProdutos = useCallback(
    async (pagina = 0) => {
      try {
        const url = construirUrl(pagina);
        const response = await api.get(url);
        setProdutos(response.data.content || []);
        setTotalPaginas(
          response.data.totalPages ?? response.data.page?.totalPages ?? 0
        );
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
      }
    },
    [construirUrl]
  );

  const pesquisarProduto = useCallback(async () => {
    try {
      const r = await api.get(
        `/produtos/pesquisar?nomeProduto=${termoPesquisa}`
      );
      setProdutos(r.data);
      setTotalPaginas(1);
      setPaginaAtual(0);
    } catch (e) {
      const mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Nenhum produto encontrado.";
      exibirModal("Erro", mensagem);
      console.error(e);
    }
  }, [termoPesquisa]);

  const aplicarFiltro = (tipo) => {
    setFiltroAtivo(tipo);
    setPaginaAtual(0);
    setFiltroAberto(false);
  };

  const handleCadastrar = async () => {
    try {
      await api.post("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos", {
        nomeProduto,
        precoProduto: parseFloat(valor.replace(",", ".")),
        categoria: categoria || null,
        quantidadeMinimaProduto: parseFloat(
          quantidadeMinimaProduto.replace(",", ".")
        ),
      });
      exibirModal("Sucesso", "Produto cadastrado com sucesso!");
      cancelar();
      buscarProdutos(0);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        "Erro ao cadastrar produto. Verifique os campos obrigatórios!";
      exibirModal("Erro", erroMsg);
      console.error(error);
    } finally {
      setModalCadastroAberto(false);
    }
  };

  const handleEditar = async () => {
    try {
      await api.put("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos", {
        id: idEditando,
        nomeProduto,
        precoProduto: parseFloat(valor.replace(",", ".")),
        categoria: categoria || null,
        quantidadeMinimaProduto: parseFloat(
          quantidadeMinimaProduto.replace(",", ".")
        ),
      });
      exibirModal("Sucesso", "Produto editado com sucesso!");
      cancelar();
      buscarProdutos(paginaAtual);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        "Erro ao editar produto. Verifique os dados!";
      exibirModal("Erro", erroMsg);
      console.error(error);
    } finally {
      setModalCadastroAberto(false);
    }
  };

  const excluirProduto = async () => {
    try {
      await api.delete(`https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/${produtoParaExcluir}`);
      exibirModal("Sucesso", "Produto excluído com sucesso!");
      if (produtos.length === 1 && paginaAtual > 0) {
        setPaginaAtual(paginaAtual - 1);
      } else {
        buscarProdutos(paginaAtual);
      }
    } catch (error) {
      exibirModal(
        "Erro",
        "Erro ao excluir produto, verifique se ele está em uso."
      );
      console.error(error);
    } finally {
      setModalExclusaoAberto(false);
      setProdutoParaExcluir(null);
    }
  };

  const iniciarEdicao = (produto) => {
    setModoEdicao(true);
    setIdEditando(produto.id);
    setNomeProduto(produto.nomeProduto);
    setCategoria(produto.categoria);
    setValor(produto.precoProduto.toString().replace(".", ","));
    setQuantidadeMinimaProduto(
      produto.quantidadeMinimaProduto.toString().replace(".", ",")
    );
    setModalCadastroAberto(true);
  };

  const cancelar = () => {
    setNomeProduto("");
    setCategoria("");
    setValor("");
    setQuantidadeMinimaProduto("");
    setModoEdicao(false);
    setIdEditando(null);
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

  useEffect(() => {
    if (termoPesquisa.trim() !== "") {
      const delay = setTimeout(() => {
        pesquisarProduto();
      }, 500);
      return () => clearTimeout(delay);
    } else {
      buscarProdutos(paginaAtual);
    }
  }, [
    paginaAtual,
    filtroAtivo,
    termoPesquisa,
    buscarProdutos,
    pesquisarProduto,
  ]);

  return (
    <div id="gerenciar-produto">
      <h1 className="titulo">Gerenciar Produto</h1>

      <div className="sub-titulo">
        {modoEdicao ? "Alterar produto" : "Cadastrar novo produto:"}
      </div>

      <div className="topo-produto">
        <button
          className="btn-verde"
          onClick={() => {
            cancelar();
            setModalCadastroAberto(true);
          }}
        >
          {modoEdicao ? "Editar Produto" : "Cadastrar Produto"}
        </button>
      </div>

      <div className="area-pesquisa">
        <div className="input-container">
          <input
            type="text"
            placeholder="Pesquisar Produto"
            value={termoPesquisa}
            onChange={(e) => setTermoPesquisa(e.target.value)}
          />
        </div>

        <div className="filtro-dropdown">
          <button
            className="btn-filtro"
            onClick={() => setFiltroAberto(!filtroAberto)}
            aria-haspopup="true"
            aria-expanded={filtroAberto}
          >
            <FaFilter /> Ordenar <span>▼</span>
          </button>
          {filtroAberto && (
            <div className="filtro-opcoes" role="menu">
              <p onClick={() => aplicarFiltro("semFiltro")}>
                • Nome do produto
              </p>
              <p onClick={() => aplicarFiltro("precoCrescente")}>
                • Preço Crescente
              </p>
              <p onClick={() => aplicarFiltro("precoDecrescente")}>
                • Preço Decrescente
              </p>
              <p onClick={() => aplicarFiltro("produtoNovo")}>
                • Produtos Novos
              </p>
              <p onClick={() => aplicarFiltro("produtoAntigo")}>
                • Produtos Antigos
              </p>
            </div>
          )}
        </div>
      </div>

      <table className="tabela-produtos">
        <thead>
          <tr>
            <th>Nome do Produto</th>
            <th>Valor</th>
            <th>Categoria</th>
            <th>Quantidade Mínima no Estoque</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => (
            <tr key={produto.id}>
              <td>{produto.nomeProduto}</td>
              <td>R${produto.precoProduto.toFixed(2).replace(".", ",")}</td>
              <td>{produto.categoria || "-"}</td>
              <td>{produto.quantidadeMinimaProduto}</td>
              <td>
                <span
                  className="icon"
                  onClick={() => confirmarExclusao(produto.id)}
                >
                  <FaTrashAlt />
                </span>
                <span className="icon" onClick={() => iniciarEdicao(produto)}>
                  <FaEdit />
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
        isOpen={modalConfirmacaoAberta}
        title={modalTitulo}
        message={modalMensagem}
        onClose={() => setModalConfirmacaoAberta(false)}
      />

      <ModalConfirmacao
        isOpen={modalExclusaoAberto}
        onClose={() => setModalExclusaoAberto(false)}
        onConfirmar={excluirProduto}
        mensagem="Tem certeza que deseja excluir este produto?"
      />

      <ModalProduto
        isOpen={modalCadastroAberto}
        onClose={() => {
          cancelar();
          setModalCadastroAberto(false);
        }}
        onSubmit={modoEdicao ? handleEditar : handleCadastrar}
        modoEdicao={modoEdicao}
        nomeProduto={nomeProduto}
        setNomeProduto={setNomeProduto}
        categoria={categoria}
        setCategoria={setCategoria}
        valor={valor}
        setValor={setValor}
        quantidadeMinimaProduto={quantidadeMinimaProduto}
        setQuantidadeMinimaProduto={setQuantidadeMinimaProduto}
      />
    </div>
  );
};

export default GerenciarProduto;

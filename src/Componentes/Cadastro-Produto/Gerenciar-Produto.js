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
  const [filtroAtivo, setFiltroAtivo] = useState(null);
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalTitulo, setModalTitulo] = useState("");
  const [modalMensagem, setModalMensagem] = useState("");
  const [modalConfirmacaoAberta, setModalConfirmacaoAberta] = useState(false);
  const [modalExclusaoAberto, setModalExclusaoAberto] = useState(false);
  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);

  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalConfirmacaoAberta(true);
  };

  const confirmarExclusao = (id) => {
    setProdutoParaExcluir(id);
    setModalExclusaoAberto(true);
  };

  const buscarProdutos = useCallback(async (pagina) => {
    try {
      const response = await api.get(
        `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos?page=${pagina}&size=10&sort=nomeProduto`
      );
      setProdutos(response.data.content);
      setTotalPaginas(
        response.data.totalPages ?? response.data.page?.totalPages ?? 0
      );
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao buscar produtos.";
      exibirModal("Erro", erroMsg);
      console.error("Erro ao buscar produtos:", error);
    }
  }, []);

  const pesquisarProduto = useCallback(async () => {
    try {
      const response = await api.get(
        `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/pesquisar?nomeProduto=${termoPesquisa}&sort=nomeProduto`
      );
      setProdutos(response.data);
      setTotalPaginas(1);
      setPaginaAtual(0);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao pesquisar produto.";
      exibirModal("Erro", erroMsg);
      console.error("Erro ao pesquisar produto:", error);
    }
  }, [termoPesquisa]);

  const aplicarFiltro = useCallback(async (tipo, pagina = 0) => {
    let url = `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos?page=${pagina}&size=10&`;

    switch (tipo) {
      case "semFiltro":
        url += "sort=nomeProduto";
        break;
      case "precoCrescente":
        url += "ordenarPor=precoProduto&direcao=asc";
        break;
      case "precoDecrescente":
        url += "ordenarPor=precoProduto&direcao=desc";
        break;
      case "produtoNovo":
        url += "ordenarPor=id&direcao=desc";
        break;
      case "produtoAntigo":
        url += "ordenarPor=id&direcao=asc";
        break;
      default:
        url += "sort=nomeProduto";
        break;
    }

    try {
      const response = await api.get(url);
      setProdutos(response.data.content);
      setTotalPaginas(
        response.data.totalPages || response.data.page?.totalPages || 0
      );
      setPaginaAtual(pagina);
      setFiltroAtivo(tipo);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao aplicar filtro.";
      exibirModal("Erro", erroMsg);
      console.error("Erro ao aplicar filtro:", error);
    }
  }, []);

  const handleCadastrar = async () => {
    try {
      await api.post(
        "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos",
        {
          nomeProduto,
          precoProduto: parseFloat(valor.replace(",", ".")),
          categoria,
          quantidadeMinimaProduto: parseFloat(
            quantidadeMinimaProduto.replace(",", ".")
          ),
        }
      );
      exibirModal("Sucesso", "Produto cadastrado com sucesso!");
      cancelar();
      buscarProdutos(paginaAtual);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao cadastrar produto. Verifique os campos obrigatórios!";
      exibirModal("Erro", erroMsg);
      console.error(error);
    } finally {
      setModalCadastroAberto(false);
    }
  };

  const handleEditar = async () => {
    try {
      await api.put(
        "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos",
        {
          id: idEditando,
          nomeProduto,
          precoProduto: parseFloat(valor.replace(",", ".")),
          categoria,
          quantidadeMinimaProduto: parseFloat(
            quantidadeMinimaProduto.replace(",", ".")
          ),
        }
      );
      exibirModal("Sucesso", "Produto editado com sucesso!");
      cancelar();
      buscarProdutos(paginaAtual);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao editar produto. Verifique os dados!";
      exibirModal("Erro", erroMsg);
      console.error(error);
    } finally {
      setModalCadastroAberto(false);
    }
  };

  const excluirProduto = async () => {
    try {
      await api.delete(
        `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/${produtoParaExcluir}`
      );
      exibirModal("Sucesso", "Produto excluído com sucesso!");
      buscarProdutos(paginaAtual);
    } catch (error) {
      const erroMsg =
        error.response?.data?.mensagem ||
        error.response?.data?.message ||
        "Erro ao excluir produto.";
      exibirModal("Erro", erroMsg);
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

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (termoPesquisa.trim() === "") {
        setPaginaAtual(0);
        setFiltroAtivo(null);
        buscarProdutos(0);
      } else {
        pesquisarProduto();
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [termoPesquisa, pesquisarProduto, buscarProdutos]);

  useEffect(() => {
    if (termoPesquisa.trim() === "") {
      if (filtroAtivo && filtroAtivo !== "semFiltro") {
        aplicarFiltro(filtroAtivo, paginaAtual);
      } else {
        buscarProdutos(paginaAtual);
      }
    }
  }, [paginaAtual, filtroAtivo, termoPesquisa, aplicarFiltro, buscarProdutos]);

  const mudarPagina = (novaPagina) => {
    if (termoPesquisa.trim() !== "") return;
    if (novaPagina >= 0 && novaPagina < totalPaginas) {
      setPaginaAtual(novaPagina);
    }
  };

  return (
    <div id="gerenciar-produto">
      <h1 className="titulo">Gerenciar Produto</h1>

      <div className="sub-titulo">
        {modoEdicao ? "Alterar produto:" : "Cadastrar novo produto:"}
      </div>

      <div className="topo-produto">
        <button
          className="btn-verde"
          onClick={() => {
            cancelar();
            setModoEdicao(false);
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
          >
            <FaFilter /> Ordenar <span>▼</span>
          </button>
          {filtroAberto && (
            <div className="filtro-opcoes">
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
            <th>Nome</th>
            <th>Valor</th>
            <th>Categoria</th>
            <th>Qtd. Mínima</th>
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
                <FaEdit className="icon" onClick={() => iniciarEdicao(produto)} />
                <FaTrashAlt
                  className="icon"
                  onClick={() => confirmarExclusao(produto.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="paginacao">
        <button
          onClick={() => mudarPagina(paginaAtual - 1)}
          disabled={paginaAtual === 0 || termoPesquisa.trim() !== ""}
        >
          «
        </button>
        {[...Array(totalPaginas)].map((_, i) => (
          <button
            key={i}
            onClick={() => mudarPagina(i)}
            disabled={termoPesquisa.trim() !== ""}
            className={i === paginaAtual ? "pagina-ativa" : ""}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => mudarPagina(paginaAtual + 1)}
          disabled={
            paginaAtual === totalPaginas - 1 || termoPesquisa.trim() !== ""
          }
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

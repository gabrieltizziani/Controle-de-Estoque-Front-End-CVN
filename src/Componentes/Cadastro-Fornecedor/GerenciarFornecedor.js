import React, { useState, useEffect, useCallback} from "react";
import "./GerenciarFornecedor.css";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import api from "../Login/axiosInstance";
import ModalFornecedor from "./ModalFornecedor";
import Modal from "../Modal/Modal";
import ModalConfirmacao from "../Modal/ModalConfirmacao";

const GerenciarFornecedor = () => {
  const [nomeFornecedor, setNomeFornecedor] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [telefone, setTelefone] = useState("");
  const [gmail, setGmail] = useState("");
  const [fornecedores, setFornecedores] = useState([]);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [termoPesquisa, setTermoPesquisa] = useState("");

  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalTitulo, setModalTitulo] = useState("");
  const [modalMensagem, setModalMensagem] = useState("");
  const [modalConfirmacaoAberta, setModalConfirmacaoAberta] = useState(false);
  const [modalExclusaoAberto, setModalExclusaoAberto] = useState(false);
  const [fornecedorParaExcluir, setFornecedorParaExcluir] = useState(null);

  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalConfirmacaoAberta(true);
  };

  const confirmarExclusao = (id) => {
    setFornecedorParaExcluir(id);
    setModalExclusaoAberto(true);
  };

    const pesquisarFornecedor = useCallback(async () => {
    try {
      const r = await api.get(
        `/fornecedores/pesquisar?nomeFornecedor=${termoPesquisa}`
      );
      setFornecedores(r.data);
      setTotalPaginas(1);
      setPaginaAtual(0);
    } catch (e) {
      const mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Nenhum fornecedor encontrado.";
      exibirModal("Erro", mensagem);
      console.error(e);
    }
  }, [termoPesquisa]);
  
  useEffect(() => {
    carregarFornecedores(paginaAtual);
  }, [paginaAtual]);

  useEffect(() => {
    const delay = setTimeout(() => {
      termoPesquisa.trim()
        ? pesquisarFornecedor()
        : carregarFornecedores(paginaAtual);
    }, 500);
    return () => clearTimeout(delay);
  }, [termoPesquisa, paginaAtual, pesquisarFornecedor]);

  const carregarFornecedores = async (pag) => {
    try {
      const r = await api.get(
        `/fornecedores?page=${pag}&size=10&sort=nomeFornecedor`
      );
      setFornecedores(r.data.content);
      setTotalPaginas(r.data.page.totalPages);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSalvar = async () => {
    try {
      if (modoEdicao) {
        await api.put("/fornecedores", {
          id: idEditando,
          nomeFornecedor,
          cnpj,
          telefone,
          gmail,
        });
        exibirModal("Sucesso", "Fornecedor editado com sucesso!");
      } else {
        await api.post("/fornecedores", {
          nomeFornecedor,
          cnpj,
          telefone,
          gmail,
        });
        exibirModal("Sucesso", "Fornecedor cadastrado com sucesso!");
      }
      fecharCadastro();
      carregarFornecedores(paginaAtual);
    } catch (e) {
      const mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Falha ao salvar fornecedor. Verifique os dados e tente novamente.";
      exibirModal("Erro", mensagem);
      console.error(e);
    }
  };

  const handleExcluir = async () => {
    try {
      await api.delete(`/fornecedores/${fornecedorParaExcluir}`);
      exibirModal("Sucesso", "Fornecedor excluído com sucesso!");
      carregarFornecedores(paginaAtual);
    } catch (e) {
      let mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Erro ao excluir fornecedor.";

      if (
        mensagem.includes("integridade") ||
        mensagem.includes("constraint") ||
        mensagem.includes("foreign")
      ) {
        mensagem = "Erro ao excluir fornecedor. Verifique se ele está em uso.";
      }

      exibirModal("Erro", mensagem);
      console.error(e);
    } finally {
      setModalExclusaoAberto(false);
      setFornecedorParaExcluir(null);
    }
  };

  const iniciarEdicao = (f) => {
    setModoEdicao(true);
    setIdEditando(f.id);
    setNomeFornecedor(f.nomeFornecedor);
    setCnpj(f.cnpj);
    setTelefone(f.telefone);
    setGmail(f.gmail);
    setModalCadastroAberto(true);
  };

  const fecharCadastro = () => {
    setModoEdicao(false);
    setIdEditando(null);
    setNomeFornecedor("");
    setCnpj("");
    setTelefone("");
    setGmail("");
    setModalCadastroAberto(false);
  };

  return (
    <div id="gerenciar-fornecedor">
      <h1 className="titulo">Gerenciar Fornecedor</h1>

      <div className="sub-titulo">
        {modoEdicao ? "Alterar fornecedor" : "Cadastrar novo fornecedor:"}
      </div>
      <button
        className="btn-verde"
        onClick={() => {
          fecharCadastro();
          setModalCadastroAberto(true);
        }}
      >
        {modoEdicao ? "Editar Fornecedor" : "Cadastrar Fornecedor"}
      </button>

      <div className="area-pesquisa">
        <div className="input-container">
          <input
            type="text"
            placeholder="Pesquisar Fornecedor"
            value={termoPesquisa}
            onChange={(e) => setTermoPesquisa(e.target.value)}
          />
        </div>
      </div>

      <table className="tabela-fornecedor">
        <thead>
          <tr>
            <th>Nome</th>
            <th>CNPJ</th>
            <th>Telefone</th>
            <th>E-mail</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {fornecedores.map((f) => (
            <tr key={f.id}>
              <td>{f.nomeFornecedor}</td>
              <td>{f.cnpj || "-"}</td>
              <td>{f.telefone || "-"}</td>
              <td>{f.gmail || "-"}</td>
              <td>
                <FaEdit className="icon" onClick={() => iniciarEdicao(f)} />
                <FaTrashAlt
                  className="icon"
                  onClick={() => confirmarExclusao(f.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="paginacao">
        <button
          onClick={() => setPaginaAtual(paginaAtual - 1)}
          disabled={paginaAtual === 0}
        >
          «
        </button>
        {[...Array(totalPaginas)].map((_, i) => (
          <button
            key={i}
            className={i === paginaAtual ? "pagina-ativa" : ""}
            onClick={() => setPaginaAtual(i)}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => setPaginaAtual(paginaAtual + 1)}
          disabled={paginaAtual === totalPaginas - 1}
        >
          »
        </button>
      </div>

      <ModalFornecedor
        isOpen={modalCadastroAberto}
        onClose={fecharCadastro}
        onSubmit={handleSalvar}
        modoEdicao={modoEdicao}
        nomeFornecedor={nomeFornecedor}
        setNomeFornecedor={setNomeFornecedor}
        cnpj={cnpj}
        setCnpj={setCnpj}
        telefone={telefone}
        setTelefone={setTelefone}
        gmail={gmail}
        setGmail={setGmail}
      />

      <Modal
        isOpen={modalConfirmacaoAberta}
        title={modalTitulo}
        message={modalMensagem}
        onClose={() => setModalConfirmacaoAberta(false)}
      />

      <ModalConfirmacao
        isOpen={modalExclusaoAberto}
        onClose={() => setModalExclusaoAberto(false)}
        onConfirmar={handleExcluir}
        mensagem="Tem certeza que deseja excluir este fornecedor?"
      />
    </div>
  );
};

export default GerenciarFornecedor;

import React, { useState, useEffect, useCallback } from "react";
import "./GerenciarFuncionario.css";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import api from "../Login/axiosInstance";
import ModalFuncionario from "./ModalFuncionario";
import Modal from "../Modal/Modal";
import ModalConfirmacao from "../Modal/ModalConfirmacao";

const GerenciarFuncionario = () => {
  const [nomeFuncionario, setNomeFuncionario] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cargo, setCargo] = useState("");
  const [funcionarios, setFuncionarios] = useState([]);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [emPesquisa, setEmPesquisa] = useState(false);

  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalTitulo, setModalTitulo] = useState("");
  const [modalMensagem, setModalMensagem] = useState("");
  const [modalConfirmacaoAberta, setModalConfirmacaoAberta] = useState(false);
  const [modalExclusaoAberto, setModalExclusaoAberto] = useState(false);
  const [funcionarioParaExcluir, setFuncionarioParaExcluir] = useState(null);

  // Função para exibir modal de confirmação
  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalConfirmacaoAberta(true);
  };

  // Confirmação antes de excluir funcionário
  const confirmarExclusao = (id) => {
    setFuncionarioParaExcluir(id);
    setModalExclusaoAberto(true);
  };

  // 🔹 Função de pesquisa (memoizada)
  const pesquisarFuncionario = useCallback(async () => {
    try {
      const r = await api.get(
        `/funcionarios/pesquisar?nomeFuncionario=${termoPesquisa}`
      );
      setFuncionarios(r.data);
      setTotalPaginas(1);
      setPaginaAtual(0);
    } catch (e) {
      console.error(e);
    }
  }, [termoPesquisa]);

  // 🔹 Função para carregar funcionários (memoizada)
  const carregarFuncionarios = useCallback(async (pag) => {
    try {
      const r = await api.get(
        `/funcionarios?page=${pag}&size=10&sort=nomeFuncionario`
      );
      setFuncionarios(r.data.content);
      setTotalPaginas(r.data.page.totalPages);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // 🔹 Atualiza lista ao mudar de página
  useEffect(() => {
    if (!emPesquisa) {
      carregarFuncionarios(paginaAtual);
    }
  }, [paginaAtual, emPesquisa, carregarFuncionarios]);

  // 🔹 Efeito de busca com delay (debounce)
  useEffect(() => {
    const delay = setTimeout(() => {
      if (termoPesquisa.trim()) {
        setEmPesquisa(true);
        pesquisarFuncionario();
      } else {
        setEmPesquisa(false);
        carregarFuncionarios(paginaAtual);
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [termoPesquisa, paginaAtual, pesquisarFuncionario, carregarFuncionarios]);

  // 🔹 Salvar funcionário (cadastro ou edição)
  const handleSalvar = async () => {
    try {
      if (modoEdicao) {
        await api.put("/funcionarios", {
          id: idEditando,
          nomeFuncionario,
          telefone,
          cargo,
        });
        exibirModal("Sucesso", "Funcionário editado com sucesso!");
      } else {
        await api.post("/funcionarios", { nomeFuncionario, telefone, cargo });
        exibirModal("Sucesso", "Funcionário cadastrado com sucesso!");
      }
      fecharCadastro();
      carregarFuncionarios(paginaAtual);
    } catch (e) {
      exibirModal("Erro", "Falha ao salvar funcionário.");
      console.error(e);
    }
  };

  // 🔹 Excluir funcionário
  const handleExcluir = async () => {
    try {
      await api.delete(`/funcionarios/${funcionarioParaExcluir}`);
      exibirModal("Sucesso", "Funcionário excluído com sucesso!");
      carregarFuncionarios(paginaAtual);
    } catch (e) {
      exibirModal("Erro", "Erro ao excluir funcionário.");
      console.error(e);
    } finally {
      setModalExclusaoAberto(false);
      setFuncionarioParaExcluir(null);
    }
  };

  // 🔹 Iniciar modo de edição
  const iniciarEdicao = (f) => {
    setModoEdicao(true);
    setIdEditando(f.id);
    setNomeFuncionario(f.nomeFuncionario);
    setTelefone(f.telefone);
    setCargo(f.cargo);
    setModalCadastroAberto(true);
  };

  // 🔹 Fechar modal de cadastro
  const fecharCadastro = () => {
    setModoEdicao(false);
    setIdEditando(null);
    setNomeFuncionario("");
    setTelefone("");
    setCargo("");
    setModalCadastroAberto(false);
  };

  return (
    <div id="gerenciar-funcionario">
      <h1 className="titulo">Gerenciar Funcionário</h1>

      <div className="sub-titulo">
        {modoEdicao ? "Alterar funcionário" : "Cadastrar novo funcionário:"}
      </div>

      <button
        className="btn-verde"
        onClick={() => {
          fecharCadastro();
          setModalCadastroAberto(true);
        }}
      >
        {modoEdicao ? "Editar Funcionário" : "Cadastrar Funcionário"}
      </button>

      {/* 🔹 Campo de pesquisa */}
      <div className="area-pesquisa">
        <div className="input-container">
          <input
            type="text"
            placeholder="Pesquisar Funcionário"
            value={termoPesquisa}
            onChange={(e) => setTermoPesquisa(e.target.value)}
          />
        </div>
      </div>

      {/* 🔹 Tabela de funcionários */}
      <table className="tabela-funcionarios">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Telefone</th>
            <th>Cargo</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {funcionarios.map((f) => (
            <tr key={f.id}>
              <td>{f.nomeFuncionario}</td>
              <td>{f.telefone || "-"}</td>
              <td>{f.cargo}</td>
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

      {/* 🔹 Paginação */}
      <div className="paginacao">
        <button
          onClick={() => setPaginaAtual(paginaAtual - 1)}
          disabled={paginaAtual === 0 || emPesquisa}
        >
          «
        </button>
        {!emPesquisa &&
          [...Array(totalPaginas)].map((_, i) => (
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
          disabled={paginaAtual === totalPaginas - 1 || emPesquisa}
        >
          »
        </button>
      </div>

      {/* 🔹 Modal de cadastro */}
      <ModalFuncionario
        isOpen={modalCadastroAberto}
        onClose={fecharCadastro}
        onSubmit={handleSalvar}
        modoEdicao={modoEdicao}
        nomeFuncionario={nomeFuncionario}
        setNomeFuncionario={setNomeFuncionario}
        telefone={telefone}
        setTelefone={setTelefone}
        cargo={cargo}
        setCargo={setCargo}
      />

      {/* 🔹 Modal de mensagem */}
      <Modal
        isOpen={modalConfirmacaoAberta}
        title={modalTitulo}
        message={modalMensagem}
        onClose={() => setModalConfirmacaoAberta(false)}
      />

      {/* 🔹 Modal de exclusão */}
      <ModalConfirmacao
        isOpen={modalExclusaoAberto}
        onClose={() => setModalExclusaoAberto(false)}
        onConfirmar={handleExcluir}
        mensagem="Tem certeza que deseja excluir este funcionário?"
      />
    </div>
  );
};

export default GerenciarFuncionario;

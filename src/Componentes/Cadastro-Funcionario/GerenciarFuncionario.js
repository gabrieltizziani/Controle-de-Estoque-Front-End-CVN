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

  const exibirModal = (titulo, mensagem) => {
    setModalTitulo(titulo);
    setModalMensagem(mensagem);
    setModalConfirmacaoAberta(true);
  };

  const confirmarExclusao = (id) => {
    setFuncionarioParaExcluir(id);
    setModalExclusaoAberto(true);
  };

    const pesquisarFuncionario = useCallback(async () => {
    try {
      const r = await api.get(
        `/funcionarios/pesquisar?nomeFuncionario=${termoPesquisa}`
      );
      setFuncionarios(r.data);
      setTotalPaginas(1);
      setPaginaAtual(0);
    } catch (e) {
      const mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Nenhum funcionário encontrado.";
      exibirModal("Erro", mensagem);
      console.error(e);
    }
  }, [termoPesquisa]);

  useEffect(() => {
    if (!emPesquisa) {
      carregarFuncionarios(paginaAtual);
    }
  }, [paginaAtual, emPesquisa]);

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
  }, [termoPesquisa, paginaAtual, pesquisarFuncionario]);

  const carregarFuncionarios = async (pag) => {
    try {
      const r = await api.get(
        `/funcionarios?page=${pag}&size=10&sort=nomeFuncionario`
      );
      setFuncionarios(r.data.content);
      setTotalPaginas(r.data.page.totalPages);
    } catch (e) {
      console.error(e);
    }
  };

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
      const mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Falha ao salvar funcionário.";
      exibirModal("Erro", mensagem);
      console.error(e);
    }
  };

  const handleExcluir = async () => {
    try {
      await api.delete(`/funcionarios/${funcionarioParaExcluir}`);
      exibirModal("Sucesso", "Funcionário excluído com sucesso!");
      carregarFuncionarios(paginaAtual);
    } catch (e) {
      let mensagem =
        e.response?.data?.mensagem ||
        e.response?.data?.message ||
        "Erro ao excluir funcionário.";

      if (
        mensagem.includes("integridade") ||
        mensagem.includes("constraint") ||
        mensagem.includes("foreign")
      ) {
        mensagem = "Erro ao excluir funcionário. Verifique se ele está em uso.";
      }

      exibirModal("Erro", mensagem);
      console.error(e);
    } finally {
      setModalExclusaoAberto(false);
      setFuncionarioParaExcluir(null);
    }
  };

  const iniciarEdicao = (f) => {
    setModoEdicao(true);
    setIdEditando(f.id);
    setNomeFuncionario(f.nomeFuncionario);
    setTelefone(f.telefone);
    setCargo(f.cargo);
    setModalCadastroAberto(true);
  };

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
        mensagem="Tem certeza que deseja excluir este funcionário?"
      />
    </div>
  );
};

export default GerenciarFuncionario;

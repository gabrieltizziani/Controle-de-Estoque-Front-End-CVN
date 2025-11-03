import React, { useState, useEffect } from "react";
import api from "../Login/axiosInstance";
import "./Relatorio.css";

const Relatorio = () => {
  const [dataInicial, setDataInicial] = useState("");
  const [dataFinal, setDataFinal] = useState("");
  const [tipoRelatorio, setTipoRelatorio] = useState("entrada");
  const [nomeFiltro, setNomeFiltro] = useState("");
  const [linhas, setLinhas] = useState([]);
  const [erro, setErro] = useState(null);
  const [valorTotalEntrada, setValorTotalEntrada] = useState(0);
  const [valorTotalSaida, setValorTotalSaida] = useState(0);
  const [fornecedores, setFornecedores] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);

  useEffect(() => {
    const buscarDados = async () => {
      try {
        const resFornecedores = await api.get("/fornecedores?size=1000");
        setFornecedores(resFornecedores.data.content || resFornecedores.data);

        const resFuncionarios = await api.get("/funcionarios?size=1000");
        setFuncionarios(resFuncionarios.data.content || resFuncionarios.data);
      } catch (err) {
        console.error("Erro ao buscar fornecedores/funcionários:", err);
      }
    };

    buscarDados();
  }, []);

  const formatDateToDDMMYYYY = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split("-");
    return `${day}-${month}-${year}`;
  };

  const formatDateForDisplay = (isoDateStr) => {
    if (!isoDateStr) return "";
    const [year, month, day] = isoDateStr.split("-");
    return `${day}-${month}-${year}`;
  };

  const gerarRelatorio = async () => {
    setErro(null);

    if (!dataInicial || !dataFinal) {
      setErro("Por favor, preencha as datas inicial e final.");
      return;
    }

    if (new Date(dataInicial) > new Date(dataFinal)) {
      setErro("A data inicial deve ser menor ou igual à data final.");
      return;
    }

    try {
      const response = await api.post("/relatorios", {
        dataInicial: formatDateToDDMMYYYY(dataInicial),
        dataFinal: formatDateToDDMMYYYY(dataFinal),
        tipoRelatorio,
        nomeFornecedorOuFuncionario:
          nomeFiltro.trim() === "" ? null : nomeFiltro.trim(),
      });

      setLinhas(response.data.linhas || []);

      if (tipoRelatorio === "entrada") {
        setValorTotalEntrada(response.data.valorTotalFinal || 0);
        setValorTotalSaida(0); 
      } else {
        setValorTotalSaida(response.data.valorTotalFinal || 0);
        setValorTotalEntrada(0);
      }
    } catch (err) {
      console.error("Erro ao gerar relatório:", err);

      if (err.response?.data?.mensagem) {
        setErro(err.response.data.mensagem);
      } else if (err.response?.data) {
        setErro(JSON.stringify(err.response.data));
      } else {
        setErro("Erro ao gerar relatório. Tente novamente.");
      }
    }
  };

  return (
    <div className="relatorio-container">
      <h1 className="titulo">Relatório</h1>

      <div className="filtros">
        <label>
          Data Inicial:
          <input
            type="date"
            value={dataInicial}
            onChange={(e) => setDataInicial(e.target.value)}
          />
        </label>

        <label>
          Data Final:
          <input
            type="date"
            value={dataFinal}
            onChange={(e) => setDataFinal(e.target.value)}
          />
        </label>

        <label>
          Tipo de Relatório:
          <select
            value={tipoRelatorio}
            onChange={(e) => {
              setTipoRelatorio(e.target.value);
              setNomeFiltro("");
              setLinhas([]); 
              setValorTotalEntrada(0);
              setValorTotalSaida(0);
            }}
          >
            <option value="entrada">Entrada</option>
            <option value="saida">Saída</option>
          </select>
        </label>

        {tipoRelatorio === "entrada" && (
          <label>
            Fornecedor:
            <select
              value={nomeFiltro}
              onChange={(e) => setNomeFiltro(e.target.value)}
            >
              <option value="">Todos</option>
              {fornecedores.map((f) => (
                <option key={f.id} value={f.nomeFornecedor}>
                  {f.nomeFornecedor}
                </option>
              ))}
            </select>
          </label>
        )}

        {tipoRelatorio === "saida" && (
          <label>
            Funcionário:
            <select
              value={nomeFiltro}
              onChange={(e) => setNomeFiltro(e.target.value)}
            >
              <option value="">Todos</option>
              {funcionarios.map((f) => (
                <option key={f.id} value={f.nomeFuncionario}>
                  {f.nomeFuncionario}
                </option>
              ))}
            </select>
          </label>
        )}

        <button className="btn-relatorio" onClick={gerarRelatorio}>
          Gerar Relatório
        </button>
      </div>

      {erro && <p className="erro-relatorio">{erro}</p>}

      {linhas.length > 0 && (
        <div className="resultado-relatorio">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Produto</th>
                <th>
                  {tipoRelatorio === "entrada" ? "Fornecedor" : "Funcionário"}
                </th>
                <th>Quantidade</th>
                <th>Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha, index) => (
                <tr key={index}>
                  <td>{formatDateForDisplay(linha.data)}</td>
                  <td>{linha.nomeProduto}</td>
                  <td>{linha.fornecedorOuFuncionario}</td>
                  <td>{linha.quantidade}</td>
                  <td>
                    R${" "}
                    {Number(linha.valorTotal).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {tipoRelatorio === "entrada" && (
            <h3 className="total-relatorio">
              Valor Total de Entradas: R${" "}
              {Number(valorTotalEntrada).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </h3>
          )}

          {tipoRelatorio === "saida" && (
            <h3 className="total-relatorio">
              Valor Total de Saídas: R${" "}
              {Number(valorTotalSaida).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </h3>
          )}
        </div>
      )}
    </div>
  );
};

export default Relatorio;

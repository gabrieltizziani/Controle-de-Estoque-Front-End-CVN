import React, { useEffect, useState } from "react";
import api from "../Login/axiosInstance";
import "./Pagina-Inicial.css";
import {
  FaBox,
  FaUserTie,
  FaTruck,
  FaArrowDown,
  FaArrowUp,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const PaginaInicial = () => {
  const [dados, setDados] = useState({
    produtos: 0,
    funcionarios: 0,
    fornecedores: 0,
    entradas: 0,
    saidas: 0,
  });

  const [graficoData, setGraficoData] = useState([]);
  const [tipoRelatorio, setTipoRelatorio] = useState("semana");
  const [anoSelecionado, setAnoSelecionado] = useState(
    new Date().getFullYear()
  );
  const [exibirGrafico, setExibirGrafico] = useState(true);

  useEffect(() => {
    const verificarTamanhoTela = () => {
      setExibirGrafico(window.innerWidth > 768);
    };

    verificarTamanhoTela();
    window.addEventListener("resize", verificarTamanhoTela);
    return () => window.removeEventListener("resize", verificarTamanhoTela);
  }, []);

  useEffect(() => {
    const buscarDados = async () => {
      try {
        const [produtos, funcionarios, fornecedores, entradas, saidas] =
          await Promise.all([
            api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/quantidade"),
            api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/funcionarios/quantidade"),
            api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/fornecedores/quantidade"),
            api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/entradas/quantidade"),
            api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/saidas/quantidade"),
          ]);

        setDados({
          produtos: produtos.data,
          funcionarios: funcionarios.data,
          fornecedores: fornecedores.data,
          entradas: entradas.data,
          saidas: saidas.data,
        });

        let relatorio;
        if (tipoRelatorio === "semana") {
          relatorio = await api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/relatorios/semana");
          const entradasSemana = relatorio.data.entradas;
          const saidasSemana = relatorio.data.saidas;

          const dadosGrafico = entradasSemana.map((entradaDia) => {
            const saidaDia = saidasSemana.find(
              (s) => s.data === entradaDia.data
            ) || { quantidade: 0 };
            return {
              data: new Date(entradaDia.data + "T00:00:00").toLocaleDateString(
                "pt-BR",
                { weekday: "short" }
              ),
              entradas: entradaDia.quantidade,
              saidas: saidaDia.quantidade,
            };
          });
          setGraficoData(dadosGrafico);
        } else if (tipoRelatorio === "meses") {
          relatorio = await api.get(
            `https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/relatorios/meses/${anoSelecionado}`
          );
          const entradasMes = relatorio.data.entradas;
          const saidasMes = relatorio.data.saidas;

          const dadosGrafico = entradasMes.map((entradaMes) => {
            const saidaMes = saidasMes.find(
              (s) => s.mes === entradaMes.mes
            ) || { quantidade: 0 };
            return {
              data: entradaMes.mes,
              entradas: entradaMes.quantidade,
              saidas: saidaMes.quantidade,
            };
          });
          setGraficoData(dadosGrafico);
        } else if (tipoRelatorio === "anos") {
          relatorio = await api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/relatorios/anos");
          const entradasAno = relatorio.data.entradas;
          const saidasAno = relatorio.data.saidas;

          const dadosGrafico = entradasAno.map((entradaAno) => {
            const saidaAno = saidasAno.find(
              (s) => s.ano === entradaAno.ano
            ) || { quantidade: 0 };
            return {
              data: entradaAno.ano,
              entradas: entradaAno.quantidade,
              saidas: saidaAno.quantidade,
            };
          });
          setGraficoData(dadosGrafico);
        }
      } catch (error) {
        console.error("Erro ao buscar os dados:", error);
      }
    };

    buscarDados();
  }, [tipoRelatorio, anoSelecionado]);

  return (
    <div id="pagina-inicial">
      <h1 className="t-inicial">Dashboard</h1>

      <div className="dashboard-resumo">
        <div className="card card-produtos">
          <FaBox className="card-icon" />
          <h3>Produtos</h3>
          <p>{dados.produtos}</p>
        </div>
        <div className="card card-funcionarios">
          <FaUserTie className="card-icon" />
          <h3>Funcionários</h3>
          <p>{dados.funcionarios}</p>
        </div>
        <div className="card card-fornecedores">
          <FaTruck className="card-icon" />
          <h3>Fornecedor</h3>
          <p>{dados.fornecedores}</p>
        </div>
        <div className="card card-entradas">
          <FaArrowDown className="card-icon" />
          <h3>Entradas</h3>
          <p>{dados.entradas}</p>
        </div>
        <div className="card card-saidas">
          <FaArrowUp className="card-icon" />
          <h3>Saídas</h3>
          <p>{dados.saidas}</p>
        </div>
      </div>

      {exibirGrafico && (
        <>
          <div style={{ marginTop: 30, marginBottom: 20, marginLeft: 50 }}>
            <label>Visualizar por: </label>
            <select
              className="select-relatorio"
              value={tipoRelatorio}
              onChange={(e) => setTipoRelatorio(e.target.value)}
            >
              <option value="semana">Semana</option>
              <option value="meses">Meses</option>
              <option value="anos">Anos</option>
            </select>

            {tipoRelatorio === "meses" && (
              <input
                type="number"
                value={anoSelecionado}
                onChange={(e) => setAnoSelecionado(e.target.value)}
                style={{ marginLeft: 10, width: 80 }}
              />
            )}
          </div>

          <div style={{ width: "100%", height: 500 }}>
            <ResponsiveContainer>
              <BarChart data={graficoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="data" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="entradas" fill="#22c55e" />
                <Bar dataKey="saidas" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default PaginaInicial;

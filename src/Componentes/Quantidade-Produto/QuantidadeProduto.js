import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../Login/axiosInstance";
import "./QuantidadeProduto.css";

const QuantidadeProduto = () => {
  const [quantidades, setQuantidades] = useState([]);
  const [erro, setErro] = useState(null);
  const [pesquisa, setPesquisa] = useState("");

  useEffect(() => {
    carregarQuantidades();
  }, []);

  const carregarQuantidades = async () => {
    try {
      const response = await api.get(
        "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/estoque"
      );
      setQuantidades(response.data);
    } catch (error) {
      console.error("Erro ao carregar quantidade de produtos:", error);
      setErro("Não foi possível carregar os dados.");
    }
  };

  const somaTotal = quantidades.reduce(
    (acc, item) => acc + Number(item.valorTotalEstoque),
    0
  );

  const produtosFiltrados = quantidades.filter((item) =>
    item.nome.toLowerCase().includes(pesquisa.toLowerCase())
  );

  // 📄 Função para gerar o PDF
  const gerarPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Relatório de Quantidade de Produtos", 14, 20);

    const tabela = produtosFiltrados.map((item) => [
      item.nome,
      item.quantidadeDisponivel.toString(),
      `R$ ${Number(item.valorTotalEstoque).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`,
    ]);

    // ✅ Agora chamamos diretamente a função importada:
    autoTable(doc, {
      head: [["Produto", "Quantidade", "Valor Total"]],
      body: tabela,
      startY: 30,
    });

    const yFinal = doc.lastAutoTable.finalY + 10;
    doc.text(
      `Total em estoque: R$ ${Number(somaTotal).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`,
      14,
      yFinal
    );

    doc.save("quantidade_produtos.pdf");
  };

  return (
    <div id="quantidade-produto">
      <div className="header-quantidade">
        <h1 className="titulo">Quantidade de Produtos</h1>
      </div>

      {erro && <p className="erro">{erro}</p>}

      <table className="tabela-quantidades" id="tabela-produtos">
        <thead>
          <tr>
            <th>Nome do Produto</th>
            <th>Quantidade</th>
            <th>Valor total</th>
          </tr>
          <tr className="linha-pesquisa">
            <th>
              <input
                type="text"
                placeholder="Pesquisar produto..."
                value={pesquisa}
                onChange={(e) => setPesquisa(e.target.value)}
              />
            </th>
            <th></th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {produtosFiltrados.map((item) => (
            <tr key={item.nome}>
              <td>{item.nome}</td>
              <td>{item.quantidadeDisponivel.toString()}</td>
              <td>
                R${" "}
                {Number(item.valorTotalEstoque).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td></td>
            <td>
              R${" "}
              {Number(somaTotal).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </td>
          </tr>
        </tfoot>
      </table>
       <div className="botao-pdf-container">
        <button className="btn-pdf" onClick={gerarPDF}>
          📄 Baixar PDF
        </button>
      </div>
    </div>
  );
};

export default QuantidadeProduto;

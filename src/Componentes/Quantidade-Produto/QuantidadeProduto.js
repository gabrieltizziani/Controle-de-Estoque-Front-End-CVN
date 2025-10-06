import React, { useEffect, useState } from "react";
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
      const response = await api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/estoque");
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

  return (
    <div id="quantidade-produto">
      <h1 className="titulo">Quantidade de Produtos</h1>

      {erro && <p className="erro">{erro}</p>}

      <table className="tabela-quantidades">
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
              R$ {Number(somaTotal).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default QuantidadeProduto;

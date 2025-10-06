import React, { useEffect, useState } from "react";
import api from "../Login/axiosInstance";
import "./RealizarPedido.css";

const RealizarPedido = () => {
  const [produtosCriticos, setProdutosCriticos] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    carregarProdutosCriticos();
  }, []);

  const carregarProdutosCriticos = async () => {
    try {
      const response = await api.get("https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com/produtos/estoque/critico");
      setProdutosCriticos(response.data);
    } catch (error) {
      console.error("Erro ao carregar produtos críticos:", error);
      setErro("Não foi possível carregar os dados.");
    }
  };

  return (
    <div id="produtos-criticos">
      <h1 className="titulo">Produtos com baixo estoque</h1>

      {erro && <p className="erro">{erro}</p>}

      {produtosCriticos.length === 0 ? (
        <p className="sem-dados">Todos os produtos estão com estoque suficiente.</p>
      ) : (
        <table className="tabela-criticos">
          <thead>
            <tr>
              <th>Nome do Produto</th>
              <th>Quantidade Disponível</th>
              <th>Quantidade Mínima</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {produtosCriticos.map((item) => (
              <tr key={item.id}>
                <td>{item.nomeProduto}</td>
                <td>{item.quantidadeDisponivel.toString()}</td>
                <td>{item.quantidadeMinimaProduto}</td>
                <td className={item.status.includes("urgência") ? "urgente" : "alerta"}>
                  {item.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

};

export default RealizarPedido;

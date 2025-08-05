import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { Chamado } from "../../types";

const ChamadoDetalhe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchChamado = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/Chamado/${id}`);
        setChamado(res.data.dados); 
      } catch (err) {
        console.error("Erro ao buscar chamado:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchChamado();
  }, [id]);

  if (loading) return <p className="p-6 text-gray-500">Carregando...</p>;

  if (!chamado)
    return (
      <div className="p-6">
        <p className="text-red-500 mb-4">Chamado não encontrado.</p>
        <button
          onClick={() => navigate("/chamados")}
          className="px-3 py-1 bg-gray-300 rounded"
        >
          Voltar
        </button>
      </div>
    );

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Detalhes do Chamado</h1>
      <p>
        <strong>ID:</strong> {chamado.id}
      </p>
      <p>
        <strong>Endereço:</strong> {chamado.endereco}
      </p>
      <p>
        <strong>Status:</strong>{" "}
        {typeof chamado.status === "string"
          ? chamado.status
          : chamado.status?.label}
      </p>

      <p>
        <strong>Data Cadastro:</strong>{" "}
        {new Date(chamado.dataCadastro).toLocaleString("pt-BR")}
      </p>
      <p>
        <strong>Data Respondido:</strong>{" "}
        {chamado.dataRespondido
          ? new Date(chamado.dataRespondido).toLocaleString("pt-BR")
          : "Não respondido"}
      </p>
      <button
        onClick={() => navigate("/chamados")}
        className="px-3 py-1 bg-gray-300 rounded"
      >
        Voltar
      </button>
    </div>
  );
};

export default ChamadoDetalhe;

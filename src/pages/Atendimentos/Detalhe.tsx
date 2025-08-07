import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { Dado } from "../../types";

const AtendimentoDetalhe = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [atendimento, setAtendimento] = useState<Dado | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAtendimentoDetalhe = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await api.get(`/Atendimento/${id}`);
      setAtendimento(response.data.dados);
    } catch (error) {
      console.error("Erro ao buscar detalhes do atendimento", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAtendimentoDetalhe();
  }, [id]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4 py-6 sm:py-8">
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
        >
          Voltar
        </button>

        {loading ? (
          <p className="text-gray-700">Carregando detalhes...</p>
        ) : atendimento ? (
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-800 mb-6">
              Detalhes do Atendimento #{atendimento.id}
            </h1>

            <div className="flex flex-col gap-4">
              <div className="p-4 border rounded-lg shadow-sm">
                <h2 className="text-lg font-semibold text-gray-700 mb-2">
                  Informações Gerais
                </h2>
                <p>
                  <strong>Status:</strong>{" "}
                  {atendimento.status?.label ??
                    atendimento.status?.value ??
                    "-"}
                </p>
                <p>
                  <strong>Data Cadastro:</strong>{" "}
                  {new Date(atendimento.dataCadastro).toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="p-4 border rounded-lg shadow-sm">
                <h2 className="text-lg font-semibold text-gray-700 mb-2">
                  Pessoa Assistida
                </h2>
                <p>
                  <strong>Nome:</strong> {atendimento.pessoaAssistida.nome}
                </p>
                <p>
                  <strong>CPF:</strong> {atendimento.pessoaAssistida.cpf}
                </p>
                <p>
                  <strong>Telefone:</strong>{" "}
                  {atendimento.pessoaAssistida.telefone}
                </p>
                <p>
                  <strong>Email:</strong> {atendimento.pessoaAssistida.email}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-700">Nenhum detalhe encontrado.</p>
        )}
      </div>
    </div>
  );
};

export default AtendimentoDetalhe;

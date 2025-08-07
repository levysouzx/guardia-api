import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { Chamado } from "../../types";
import { MapPin, Hash, ClipboardList, Calendar, CheckCircle } from "lucide-react";

const ChamadoDetalhe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChamado = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/Chamado/${id}`);
        setChamado(res.data.dados);
      } catch (err) {
        console.error("Erro ao buscar chamado:", err);
        setError("Chamado não encontrado ou erro ao carregar.");
        setChamado(null);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchChamado();
    else setError("ID do chamado não fornecido.");
  }, [id]);

  const getLabel = (field: string | { label: string; value: string }) =>
    typeof field === "object" ? field.label : field;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4 py-8">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        {loading ? (
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4 animate-pulse" />
            <div className="h-5 bg-gray-200 rounded w-full animate-pulse" />
            <div className="h-5 bg-gray-200 rounded w-full animate-pulse" />
            <div className="h-5 bg-gray-200 rounded w-full animate-pulse" />
            <div className="h-5 bg-gray-200 rounded w-full animate-pulse" />
            <div className="h-5 bg-gray-200 rounded w-full animate-pulse" />
            <div className="h-10 bg-gray-200 rounded w-1/4 animate-pulse" />
          </div>
        ) : error ? (
          <div className="text-center">
            <p className="text-red-600 text-lg mb-4">{error}</p>
            <button
              onClick={() => navigate("/chamados")}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              Voltar para Chamados
            </button>
          </div>
        ) : (
          chamado && (
            <div className="space-y-6">
              <h1 className="text-3xl font-extrabold text-blue-800 mb-4 text-center">
                Detalhes do Chamado #{chamado.id}
              </h1>

              <div className="flex flex-col gap-5 text-gray-800">
                <div className="flex items-center gap-3">
                  <Hash className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="font-semibold text-gray-700">ID</p>
                    <p className="text-lg">{chamado.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="font-semibold text-gray-700">Endereço</p>
                    <p className="text-lg">{chamado.endereco}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ClipboardList className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="font-semibold text-gray-700">Status</p>
                    <p className="text-lg">{getLabel(chamado.status)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="font-semibold text-gray-700">Data Cadastro</p>
                    <p className="text-lg">
                      {new Date(chamado.dataCadastro).toLocaleString("pt-BR")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="font-semibold text-gray-700">Data Respondido</p>
                    <p className="text-lg">
                      {chamado.dataRespondido
                        ? new Date(chamado.dataRespondido).toLocaleString("pt-BR")
                        : "Não respondido"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate("/chamados")}
                className="w-full mt-6 px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
              >
                Voltar para Chamados
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default ChamadoDetalhe;

import { useEffect, useState } from "react";
import { api } from "../../api/api";
import type { Chamado } from "../../types";
import { useNavigate } from "react-router-dom";

const ChamadosList = () => {
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchChamados = async (page: number) => {
    setLoading(true);
    try {
      const res = await api.post("/Chamado/listagem", {
        currentPage: page,
        pageSize,
      });
      setChamados(res.data.dados.dados || []);
      setTotalPages(res.data.dados.totalPages || 1);
    } catch (err) {
      console.error("Erro ao buscar chamados:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChamados(currentPage);
  }, [currentPage]);

  const nextPage = () =>
    currentPage < totalPages && setCurrentPage((p) => p + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage((p) => p - 1);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4 py-6 sm:py-8">
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-6xl">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-800 text-center sm:text-left">
            Chamados
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              onClick={() => navigate("/chamados/novo")}
              className="w-full sm:w-auto px-4 py-2 bg-pink-700 text-white rounded-lg font-semibold hover:bg-pink-800 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all duration-200"
            >
              Novo Chamado
            </button>
            <button
              onClick={() => navigate("/atendimentos")}
              className="w-full sm:w-auto px-4 py-2 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              Atendimentos
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: pageSize }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="w-full border-collapse text-sm sm:text-base">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200">
                  <th className="p-3 sm:p-4 text-left font-semibold text-gray-700">
                    ID
                  </th>
                  <th className="p-3 sm:p-4 text-left font-semibold text-gray-700">
                    Bairro
                  </th>
                  <th className="p-3 sm:p-4 text-left font-semibold text-gray-700">
                    Data Cadastro
                  </th>
                  <th className="p-3 sm:p-4 text-left font-semibold text-gray-700">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {chamados.length > 0 ? (
                  chamados.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-gray-100 cursor-pointer text-gray-800"
                      onClick={() => navigate(`/chamados/${c.id}`)}
                    >
                      <td className="border p-2 sm:p-3">{c.id}</td>
                      <td className="border p-2 sm:p-3">
                        {typeof c.bairro === "object"
                          ? c.bairro.label
                          : c.bairro}
                      </td>
                      <td className="border p-2 sm:p-3">
                        {new Date(c.dataCadastro).toLocaleString("pt-BR")}
                      </td>
                      <td className="border p-2 sm:p-3">
                        {typeof c.status === "object"
                          ? c.status.label
                          : c.status}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center p-4 text-gray-500">
                      Nenhum chamado encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-6">
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Anterior
          </button>
          <span className="text-sm font-medium text-gray-700">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Próximo
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChamadosList;

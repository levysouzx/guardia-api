import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { AtendimentoListagemResponse, Dado } from "../../types";

const AtendimentosList = () => {
  const [atendimentos, setAtendimentos] = useState<Dado[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchAtendimentos = async (page: number) => {
    setLoading(true);
    try {
      const filtro = {
        currentPage: page,
        pageSize,
      };

      const response = await api.post<AtendimentoListagemResponse>(
        "/Atendimento/listagem",
        filtro
      );

      setAtendimentos(response.data.dados.dados);
      setTotalPages(response.data.dados.totalPages || 1);
    } catch (error) {
      console.error("Erro ao buscar atendimentos", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAtendimentos(currentPage);
  }, [currentPage]);

  const nextPage = () =>
    currentPage < totalPages && setCurrentPage((p) => p + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage((p) => p - 1);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-500 via-black to-indigo-700 px-4 py-8">
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-6xl">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-800 text-center sm:text-left">
            Atendimentos
          </h1>
          <button
            onClick={() => navigate("/atendimentos/novo")}
            className="px-4 py-2 bg-pink-800 text-white rounded-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200"
          >
            Novo Atendimento
          </button>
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
                    Pessoa Assistida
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
                {atendimentos.length > 0 ? (
                  atendimentos.map((a) => (
                    <tr
                      key={a.id}
                      className="hover:bg-gray-100 cursor-pointer text-gray-800"
                      onClick={() => navigate(`/atendimentos/${a.id}`)}
                    >
                      <td className="border p-2 sm:p-3">{a.id}</td>
                      <td className="border p-2 sm:p-3">{a.pessoaAssistida.nome}</td>
                      <td className="border p-2 sm:p-3">{a.bairro}</td>
                      <td className="border p-2 sm:p-3">
                        {new Date(a.dataCadastro).toLocaleString("pt-BR")}
                      </td>
                      <td className="border p-2 sm:p-3">
                        {a.status?.label ?? a.status?.value ?? "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center p-4 text-gray-500">
                      Nenhum atendimento encontrado.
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

export default AtendimentosList;

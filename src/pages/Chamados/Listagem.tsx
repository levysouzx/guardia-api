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
      console.log("Resposta bruta API:", res.data);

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
  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Chamados</h1>
        <button
          onClick={() => navigate("/chamados/novo")}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Novo Chamado
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">ID</th>
              <th className="border p-2">Bairro</th>
              <th className="border p-2">Data Cadastro</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {chamados.length > 0 ? (
              chamados.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-gray-100 cursor-pointer"
                  onClick={() => navigate(`/chamados/${c.id}`)}
                >
                  <td className="border p-2">{c.id}</td>
                  <td className="border p-2">
                    {typeof c.bairro === "object" ? c.bairro.label : c.bairro}
                  </td>
                  <td className="border p-2">
                    {new Date(c.dataCadastro).toLocaleString("pt-BR")}
                  </td>
                  <td className="border p-2">
                    {typeof c.status === "object" ? c.status.label : c.status}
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
      )}

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Anterior
        </button>
        <span>
          Página {currentPage} de {totalPages}
        </span>
        <button
          onClick={nextPage}
          disabled={currentPage === totalPages}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Próximo
        </button>
      </div>
    </div>
  );
};

export default ChamadosList;

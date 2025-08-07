import { useState, useEffect } from "react";
import { api } from "../../api/api";
import { useNavigate } from "react-router-dom";

interface Option {
  id: number;
  descricao: string;
}

const AtendimentoNovo = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    pessoaAssistidaId: 0,
    chamadoId: 0,
    viaturaId: 0,
    responsavelId: 0,
    tipoAtendimentoId: 0,
    observacao: "",
  });

  const [options, setOptions] = useState({
    pessoas: [] as Option[],
    chamados: [] as Option[],
    viaturas: [] as Option[],
    responsaveis: [] as Option[],
    tipos: [] as Option[],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllOptions = async () => {
    try {
      const [pessoas, chamados, viaturas, responsaveis, tipos] =
        await Promise.all([
          api.post("/PessoaAssistida/Select", { pesquisa: "" }),
          api.post("/Chamado/listagem", {
            pesquisa: "",
            pagina: 1,
            quantidade: 100,
          }),
          api.post("/Viatura/Select", { pesquisa: "" }),
          api.post("/Usuario/Select", { pesquisa: "" }),
          api.post("/AtendimentoTipo/select", { pesquisa: "" }),
        ]);

      setOptions({
        pessoas: Array.isArray(pessoas.data.dados) ? pessoas.data.dados : [],
        chamados: Array.isArray(chamados.data.dados?.dados)
          ? chamados.data.dados.dados
          : [],
        viaturas: Array.isArray(viaturas.data.dados) ? viaturas.data.dados : [],
        responsaveis: Array.isArray(responsaveis.data.dados)
          ? responsaveis.data.dados
          : [],
        tipos: Array.isArray(tipos.data.dados)
          ? tipos.data.dados
          : Array.isArray(tipos.data)
          ? tipos.data
          : [],
      });
    } catch (err) {
      console.error("Erro ao carregar opções:", err);
      setError("Erro ao carregar opções.");
    }
  };

  useEffect(() => {
    fetchAllOptions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setLoading(true);
      await api.post("/Atendimento", form);
      navigate("/atendimentos");
    } catch (err: any) {
      console.error("Erro ao criar atendimento:", err);
      setError(err.response?.data?.message || "Erro ao criar atendimento");
    } finally {
      setLoading(false);
    }
  };

  const renderRadioGroup = (
    label: string,
    field: keyof typeof form,
    list: Option[]
  ) => (
    <div className="mb-4">
      <label className="block font-semibold mb-1">{label}</label>
      <div className="space-y-1 border rounded p-2 max-h-40 overflow-y-auto">
        {list.map((opt) => (
          <label key={opt.id} className="flex items-center gap-2">
            <input
              type="radio"
              name={field}
              value={opt.id}
              checked={form[field] === opt.id}
              onChange={() => setForm({ ...form, [field]: opt.id })}
            />
            <span>{opt.descricao}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-500 via-black to-indigo-700 px-4 py-8">
      <form
  onSubmit={handleSubmit}
  className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-xl space-y-8"
  noValidate
>
  <h1 className="text-3xl font-extrabold text-center text-blue-800">
    Novo Atendimento
  </h1>

  {error && (
    <div
      role="alert"
      className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"
    >
      {error}
    </div>
  )}

  {renderRadioGroup("Pessoa Assistida", "pessoaAssistidaId", options.pessoas)}
  {renderRadioGroup("Chamado", "chamadoId", options.chamados)}
  {renderRadioGroup("Viatura", "viaturaId", options.viaturas)}
  {renderRadioGroup("Responsável", "responsavelId", options.responsaveis)}
  {renderRadioGroup("Tipo de Atendimento", "tipoAtendimentoId", options.tipos)}

  <label
    htmlFor="observacao"
    className="block font-semibold text-md  mb-2"
  >
    Observação
  </label>
  <textarea
    id="observacao"
    placeholder="Digite sua observação aqui..."
    value={form.observacao}
    onChange={(e) => setForm({ ...form, observacao: e.target.value })}
    className="w-full p-3 border border-gray-300 rounded-md resize-y min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
  />

  <button
    type="submit"
    disabled={loading}
    className="w-full bg-blue-700 text-white py-3 rounded-lg hover:bg-blue-800 transition disabled:opacity-60 disabled:cursor-not-allowed font-semibold"
  >
    {loading ? "Salvando..." : "Salvar Atendimento"}
  </button>
</form>

    </div>
  );
};

export default AtendimentoNovo;

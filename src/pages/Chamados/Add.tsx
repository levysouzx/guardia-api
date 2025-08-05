import { useState } from "react";
import { api } from "../../api/api";
import { useNavigate } from "react-router-dom";

const ChamadoNovo = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    pessoaAssistida: "",
    bairro: "",
    rua: "",
    numero: "",
    cep: "",
    cidade: "",
    estado: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/Chamado", form);
      navigate("/chamados");
    } catch (err) {
      console.error("Erro ao criar chamado:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Novo Chamado</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        {["pessoaAssistida", "bairro", "rua", "numero", "cep", "cidade", "estado"].map((field) => (
          <input
            key={field}
            name={field}
            value={(form as any)[field]}
            onChange={handleChange}
            placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
            className="border w-full p-2 rounded"
          />
        ))}
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          {loading ? "Salvando..." : "Salvar"}
        </button>
      </form>
    </div>
  );
};

export default ChamadoNovo;

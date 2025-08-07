import { useState, useEffect } from "react";
import { api } from "../../api/api";
import { useNavigate } from "react-router-dom";

interface PessoaAssistidaOption {
  id: number;
  descricao: string;
}

interface BairroOption {
  descricao: string;
}

interface ChamadoFormData {
  pessoaAssistidaId: number;
  bairroDescricao: string;
  rua: string;
  numero: string;
  cep: string;
  cidade: string;
  estado: string;
}

const ChamadoNovo = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState<ChamadoFormData>({
    pessoaAssistidaId: 0,
    bairroDescricao: "",
    rua: "",
    numero: "",
    cep: "",
    cidade: "",
    estado: "",
  });

  const [pessoaQuery, setPessoaQuery] = useState("");
  const [pessoasOptions, setPessoasOptions] = useState<PessoaAssistidaOption[]>(
    []
  );
  const [bairroQuery, setBairroQuery] = useState("");
  const [bairroOptions, setBairroOptions] = useState<BairroOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = (): string | null => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Token não encontrado. Faça login novamente.");
      return null;
    }
    return token;
  };

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const requestInterceptor = api.interceptors.request.use((config) => {
      config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          setError("Sessão expirada. Faça login novamente.");
          localStorage.removeItem("token");
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  const buscarPessoas = async (query: string) => {
    if (query.length < 3) {
      setPessoasOptions([]);
      return;
    }

    try {
      setError(null);
      const response = await api.post("/PessoaAssistida/Select", {
        pesquisa: query,
      });

      const pessoas = response.data?.dados || [];
      setPessoasOptions(pessoas);

      if (pessoas.length === 1) {
        setForm((prev) => ({ ...prev, pessoaAssistidaId: pessoas[0].id }));
        setPessoaQuery(pessoas[0].descricao);
        setPessoasOptions([]);
      }
    } catch (error: any) {
      console.error("Erro ao buscar pessoas:", error);
      setError("Erro ao buscar pessoas assistidas");
      setPessoasOptions([]);
    }
  };

  const buscarBairros = async (query: string) => {
    if (query.length < 2) {
      setBairroOptions([]);
      return;
    }

    try {
      setError(null);
      console.log("Buscando bairros com query:", query);

      let response;
      try {
        response = await api.post("/Chamado/select/bairro", {
          pesquisa: query.toLowerCase().trim(),
        });
      } catch (apiError: any) {
        console.log(
          "Erro na busca específica, tentando busca geral...",
          apiError
        );

        if (apiError.response?.status === 500) {
          try {
            response = await api.post("/Chamado/select/bairro", {
              pesquisa: "",
            });
          } catch (fallbackError) {
            console.error("Erro também na busca geral:", fallbackError);
            throw fallbackError;
          }
        } else {
          throw apiError;
        }
      }

      console.log("Resposta da API:", response.data);

      if (response.data.sucesso && response.data.dados) {
        const bairrosFiltrados = response.data.dados.filter((bairro: any) =>
          bairro.descricao.toLowerCase().includes(query.toLowerCase())
        );

        const bairrosComId = bairrosFiltrados.map((bairro: any) => ({
          id: bairro.id,
          descricao: bairro.descricao,
        }));

        setBairroOptions(bairrosComId);
        console.log("Bairros encontrados:", bairrosComId.length);
      } else {
        console.log("Nenhum bairro retornado pela API");
        setBairroOptions([]);
      }
    } catch (error: any) {
      console.error("Erro ao buscar bairros:", error);

      const errorMessage =
        error.response?.status === 500
          ? "Erro interno no servidor. Tente novamente ou contate o suporte."
          : "Erro ao buscar bairros. Verifique sua conexão.";

      setError(errorMessage);
      setBairroOptions([]);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => buscarPessoas(pessoaQuery), 300);
    return () => clearTimeout(timeoutId);
  }, [pessoaQuery]);

  useEffect(() => {
    const timeoutId = setTimeout(() => buscarBairros(bairroQuery), 500);
    return () => clearTimeout(timeoutId);
  }, [bairroQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePessoaSelect = (pessoa: PessoaAssistidaOption) => {
    setForm((prev) => ({ ...prev, pessoaAssistidaId: pessoa.id }));
    setPessoaQuery(pessoa.descricao);
    setPessoasOptions([]);
  };

  const handleBairroSelect = (bairro: BairroOption) => {
    setForm((prev) => ({ ...prev, bairroDescricao: bairro.descricao }));
    setBairroQuery(bairro.descricao);
    setBairroOptions([]);
  };

  const validarFormulario = (): string | null => {
    if (!form.pessoaAssistidaId) {
      return "Selecione uma Pessoa Assistida válida";
    }
    if (!form.bairroDescricao.trim()) {
      return "Selecione um bairro válido";
    }
    if (!form.rua.trim()) {
      return "Campo 'Rua' é obrigatório";
    }
    if (form.rua.trim().toLowerCase() === "sem rua") {
      return "Por favor, informe um nome de rua válido";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const erroValidacao = validarFormulario();
    if (erroValidacao) {
      setError(erroValidacao);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        pessoaAssistidaId: Number(form.pessoaAssistidaId),
        bairroDescricao: form.bairroDescricao.trim(),
        rua: form.rua.trim(),
        numero: form.numero.trim() || null,
        cep: form.cep.trim() || null,
        cidade: form.cidade.trim() || null,
        estado: form.estado.trim() || null,
        latitude: -3.123456,
        longitude: -39.123456,
      };

      console.log("Enviando payload:", payload);

      if (!payload.pessoaAssistidaId || payload.pessoaAssistidaId <= 0) {
        throw new Error("ID da pessoa assistida inválido");
      }
      if (!payload.bairroDescricao) {
        throw new Error("Descrição do bairro é obrigatória");
      }
      if (!payload.rua) {
        throw new Error("Nome da rua é obrigatório");
      }

      const response = await api.post("/Chamado", payload);
      console.log("Chamado criado:", response.data);

      navigate("/chamados");
    } catch (error: any) {
      console.error("Erro ao criar chamado:", error);

      let errorMessage = "Erro ao criar chamado";

      if (error.response?.status === 400) {
        if (error.response?.data?.mensagem) {
          errorMessage = error.response.data.mensagem;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.errors) {
          const errors = Object.entries(error.response.data.errors)
            .map(
              ([field, messages]) =>
                `${field}: ${
                  Array.isArray(messages) ? messages.join(", ") : messages
                }`
            )
            .join(" | ");
          errorMessage = `Erro de validação: ${errors}`;
        } else {
          errorMessage = "Dados inválidos. Verifique os campos obrigatórios.";
        }
      } else if (error.response?.status === 401) {
        errorMessage = "Sessão expirada. Faça login novamente.";
      } else if (error.response?.status === 500) {
        errorMessage = "Erro interno do servidor. Tente novamente.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const OptionsList = ({
    options,
    onSelect,
    keyPrefix,
  }: {
    options: any[];
    onSelect: (option: any) => void;
    keyPrefix: string;
  }) => (
    <ul className="absolute max-h-40 overflow-auto bg-white border w-full z-10 rounded shadow-lg">
      {options.map((option, index) => (
        <li
          key={`${keyPrefix}-${option.id}-${index}`}
          className="p-2 cursor-pointer hover:bg-gray-200 border-b border-gray-100"
          onClick={() => onSelect(option)}
        >
          {option.descricao}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4 py-8">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-blue-800">Novo Chamado</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Pessoa Assistida"
              value={pessoaQuery}
              onChange={(e) => setPessoaQuery(e.target.value)}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            {pessoasOptions.length > 0 && (
              <OptionsList
                options={pessoasOptions}
                onSelect={handlePessoaSelect}
                keyPrefix="pessoa"
              />
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Bairro (digite pelo menos 2 caracteres)"
              value={bairroQuery}
              onChange={(e) => setBairroQuery(e.target.value)}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            {bairroQuery.length >= 2 && bairroOptions.length > 0 && (
              <OptionsList
                options={bairroOptions}
                onSelect={handleBairroSelect}
                keyPrefix="bairro"
              />
            )}
            {bairroQuery.length >= 2 &&
              bairroOptions.length === 0 &&
              !error && (
                <div className="absolute bg-white border w-full z-10 rounded shadow-lg p-2 text-gray-500 text-sm">
                  Nenhum bairro encontrado para "{bairroQuery}"
                </div>
              )}
          </div>

          <input
            name="rua"
            value={form.rua}
            onChange={handleInputChange}
            placeholder="Rua *"
            className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />

          {[
            { name: "numero", label: "Número" },
            { name: "cep", label: "CEP" },
            { name: "cidade", label: "Cidade" },
            { name: "estado", label: "Estado" },
          ].map(({ name, label }) => (
            <input
              key={name}
              name={name}
              value={(form as any)[name]}
              onChange={handleInputChange}
              placeholder={label}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Salvando..." : "Salvar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChamadoNovo;

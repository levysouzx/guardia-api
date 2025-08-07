import { useState, useEffect } from "react";
import { api } from "../../api/api";
import { useNavigate } from "react-router-dom";

interface PessoaAssistidaOption {
  id: number;
  descricao: string;
}

interface BairroOption {
  id: number;
  descricao: string;
  originalId?: number;
  tempId?: number;
}

interface GeoLocation {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
}

const ChamadoNovo = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    pessoaAssistidaId: 0,
    bairroId: 0,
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
  const [allBairros, setAllBairros] = useState<BairroOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [, setError] = useState<string | null>(null);

  const [geoLocation, setGeoLocation] = useState<GeoLocation>({
    latitude: null,
    longitude: null,
    error: null,
  });
  const [geoLoading, setGeoLoading] = useState(false);

  const getValidToken = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Token não encontrado. Faça login novamente.");
      return null;
    }
    return token;
  };

  const getCurrentLocation = () => {
    setGeoLoading(true);
    setGeoLocation((prev) => ({ ...prev, error: null }));

    if (!navigator.geolocation) {
      setGeoLocation({
        latitude: null,
        longitude: null,
        error: "Geolocalização não é suportada pelo navegador",
      });
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
        });
        setGeoLoading(false);
      },
      (error) => {
        let errorMessage = "Erro ao obter localização";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Permissão de localização negada";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Localização não disponível";
            break;
          case error.TIMEOUT:
            errorMessage = "Timeout ao obter localização";
            break;
        }
        setGeoLocation({
          latitude: null,
          longitude: null,
          error: errorMessage,
        });
        setGeoLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    const token = getValidToken();
    if (token) {
      const interceptor = api.interceptors.request.use(
        (config) => {
          config.headers.Authorization = `Bearer ${token}`;
          return config;
        },
        (error) => Promise.reject(error)
      );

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
        api.interceptors.request.eject(interceptor);
        api.interceptors.response.eject(responseInterceptor);
      };
    }
  }, []);

  useEffect(() => {
    if (pessoaQuery.length < 3) {
      setPessoasOptions([]);
      return;
    }

    const fetchPessoas = async () => {
      try {
        setError(null);
        const res = await api.post("/PessoaAssistida/Select", {
          pesquisa: pessoaQuery,
        });
        const dados = res.data?.dados || [];
        setPessoasOptions(dados);

        if (dados.length === 1) {
          setForm((prev) => ({ ...prev, pessoaAssistidaId: dados[0].id }));
          setPessoaQuery(dados[0].descricao);
        }
      } catch (error: any) {
        console.error("Erro ao buscar pessoas assistidas:", error);
        setError(
          `Erro ao buscar pessoas: ${
            error.response?.data?.message || error.message
          }`
        );
      }
    };

    const timeoutId = setTimeout(fetchPessoas, 300);
    return () => clearTimeout(timeoutId);
  }, [pessoaQuery]);

  useEffect(() => {
    const loadAllBairros = async () => {
      const token = getValidToken();
      if (!token) return;

      try {
        console.log("Carregando todos os bairros no início...");
        const res = await api.post("/Chamado/select/bairro", { pesquisa: "" });

        if (res.data.sucesso && res.data.dados) {
          const dadosComIds = res.data.dados.map((item: any) => ({
            id: item.id,
            descricao: item.descricao,
          }));

          setAllBairros(dadosComIds);
          console.log("Todos os bairros carregados:", dadosComIds.length);
        }
      } catch (error) {
        console.log("Erro ao carregar todos os bairros:", error);
      }
    };

    loadAllBairros();
  }, []);

  useEffect(() => {
    if (bairroQuery.length < 2) {
      setBairroOptions([]);
      return;
    }

    const fetchBairros = async () => {
      const token = getValidToken();
      if (!token) return;

      try {
        setError(null);
        console.log("Buscando bairros com query:", bairroQuery);

        let res;
        try {
          res = await api.post("/Chamado/select/bairro", {
            pesquisa: bairroQuery.toLowerCase().trim(),
          });
        } catch {
          res = await api.post("/Chamado/select/bairro", { pesquisa: "" });
        }

        console.log("Resposta completa dos bairros:", res.data);

        if (res.data.sucesso && res.data.dados) {
          const dadosFiltrados = res.data.dados.filter((item: any) =>
            item.descricao.toLowerCase().includes(bairroQuery.toLowerCase())
          );

          const dadosComIds = dadosFiltrados.map((item: any) => ({
            id: item.id,
            descricao: item.descricao,
          }));

          setBairroOptions(dadosComIds);
        } else {
          setError(res.data.mensagem || "Nenhum bairro encontrado");
          setBairroOptions([]);
        }
      } catch (error: any) {
        console.error("Erro ao buscar bairros:", error);

        if (allBairros.length > 0) {
          const bairrosFiltrados = allBairros.filter((item) =>
            item.descricao.toLowerCase().includes(bairroQuery.toLowerCase())
          );
          setBairroOptions(bairrosFiltrados);
          return;
        }

        setError(
          error.response?.data?.mensagem ||
            (error.response?.status === 500
              ? "Erro interno no servidor. Backend com problema."
              : "Erro ao buscar bairros")
        );
      }
    };

    const timeoutId = setTimeout(fetchBairros, 500);
    return () => clearTimeout(timeoutId);
  }, [bairroQuery, allBairros]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePessoaSelect = (pessoa: PessoaAssistidaOption) => {
    setForm((prev) => ({ ...prev, pessoaAssistidaId: pessoa.id }));
    setPessoaQuery(pessoa.descricao);
    setPessoasOptions([]);
  };

  const handleBairroSelect = (bairro: BairroOption) => {
    console.log("Bairro selecionado:", bairro, "ID para envio:", bairro.id);

    setForm((prev) => ({
      ...prev,
      bairroId: bairro.id,
    }));
    setBairroQuery(bairro.descricao);
    setBairroOptions([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (geoLocation.latitude === null || geoLocation.longitude === null) {
      setError(
        "Localização necessária. Clique no botão para obter sua localização."
      );
      return;
    }

    try {
      if (!form.pessoaAssistidaId) {
        const res = await api.post("/PessoaAssistida/Select", {
          pesquisa: pessoaQuery,
        });
        const pessoa = (res.data?.dados || []).find(
          (p: PessoaAssistidaOption) =>
            p.descricao.toLowerCase() === pessoaQuery.trim().toLowerCase()
        );
        if (!pessoa) return setError("Selecione uma Pessoa Assistida válida");
        setForm((prev) => ({ ...prev, pessoaAssistidaId: pessoa.id }));
      }

      if (!form.bairroId && !bairroQuery.trim())
        return setError("Selecione um bairro válido");
      if (!form.rua.trim()) return setError("Campo 'Rua' é obrigatório");

      setLoading(true);

      const payload = {
        pessoaAssistidaId: Number(form.pessoaAssistidaId),
        latitude: geoLocation.latitude?.toString() || "0",
        longitude: geoLocation.longitude?.toString() || "0",
        cidade: form.cidade.trim() || "",
        estado: form.estado.trim() || "",
        bairro: bairroQuery.trim() || "",
        rua: form.rua.trim(),
        numero: form.numero.trim() || "",
        cep: form.cep.trim() || "",
      };

      console.log("Enviando payload:", payload);

      const response = await api.post("/Chamado", payload);
      console.log("Chamado criado com sucesso:", response.data);

      navigate("/chamados");
    } catch (err: any) {
      console.error("Erro ao criar chamado:", err);
      console.log("Resposta completa do erro:", err.response?.data);
      console.log("Status do erro:", err.response?.status);
      console.log("Headers da resposta:", err.response?.headers);

      let errorMessage = "Erro ao criar chamado";

      if (err.response?.data?.mensagem) {
        errorMessage = err.response.data.mensagem;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.errors) {
        const errors = Object.values(err.response.data.errors).flat();
        errorMessage = errors.join(", ");
      } else if (err.response?.data?.title) {
        errorMessage = err.response.data.title;
      } else if (err.response?.statusText) {
        errorMessage = err.response.statusText;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4 py-8">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-blue-800">Novo Chamado</h1>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Localização:
            </span>
            <button
              type="button"
              onClick={getCurrentLocation}
              disabled={geoLoading}
              className="text-xs bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {geoLoading ? "Obtendo..." : "Atualizar"}
            </button>
          </div>

          {geoLocation.latitude && geoLocation.longitude ? (
            <div className="text-xs text-green-600">
              ✓ Localização obtida: {geoLocation.latitude.toFixed(6)},{" "}
              {geoLocation.longitude.toFixed(6)}
            </div>
          ) : geoLocation.error ? (
            <div className="text-xs text-red-600">✗ {geoLocation.error}</div>
          ) : (
            <div className="text-xs text-yellow-600">
              ⚠ Obtendo localização...
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              name="pessoaAssistidaNome"
              placeholder="Pessoa Assistida"
              value={pessoaQuery}
              onChange={(e) => setPessoaQuery(e.target.value)}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoComplete="off"
              required
            />
            {pessoasOptions.length > 0 && (
              <ul className="absolute max-h-40 overflow-auto bg-white border w-full z-10 rounded shadow-lg">
                {pessoasOptions.map((p) => (
                  <li
                    key={`pessoa-${p.id}`}
                    className="p-2 cursor-pointer hover:bg-gray-200 border-b border-gray-100"
                    onClick={() => handlePessoaSelect(p)}
                  >
                    {p.descricao}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              name="bairro"
              placeholder="Bairro (digite pelo menos 2 caracteres)"
              value={bairroQuery}
              onChange={(e) => setBairroQuery(e.target.value)}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoComplete="off"
              required
            />
            {bairroQuery.length >= 2 && bairroOptions.length > 0 && (
              <ul className="absolute max-h-40 overflow-auto bg-white border w-full z-10 rounded shadow-lg">
                {bairroOptions.map((b, index) => (
                  <li
                    key={`bairro-${b.id}-${index}`}
                    className="p-2 cursor-pointer hover:bg-gray-200 border-b border-gray-100"
                    onClick={() => handleBairroSelect(b)}
                    title={`ID: ${b.id}`}
                  >
                    {b.descricao}
                  </li>
                ))}
              </ul>
            )}
            {bairroQuery.length >= 2 &&
              bairroOptions.length === 0 &&
              form.bairroId === 0 && (
                <div className="absolute bg-white border w-full z-10 rounded shadow-lg p-2 text-gray-500 text-sm">
                  Nenhum bairro encontrado
                </div>
              )}
          </div>

          <input
            name="rua"
            value={form.rua}
            onChange={handleChange}
            placeholder="Rua *"
            className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />

          {["numero", "cep", "cidade", "estado"].map((field) => (
            <input
              key={field}
              name={field}
              value={(form as any)[field]}
              onChange={handleChange}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              className="border w-full p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          ))}

          <button
            type="submit"
            disabled={
              loading || !geoLocation.latitude || !geoLocation.longitude
            }
            className="flex px-4 py-2 bg-blue-600 items-center justify-center text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mx-auto w-full"
          >
            {loading ? "Salvando..." : "Salvar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChamadoNovo;

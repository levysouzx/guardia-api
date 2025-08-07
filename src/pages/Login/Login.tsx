import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";

const Login = () => {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("estagiario@box3.work");
  const [senha, setSenha] = useState("Estagio@Box3");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const jwt = await login(email, senha);
    if (jwt) {
      console.log("Login bem-sucedido, token:", jwt);
      navigate("/chamados", { replace: true });
    } else {
      console.warn("Falha no login: token não recebido");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-500 via-black to-blue-600 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 md:p-10 lg:p-12 rounded-xl shadow-2xl w-full max-w-sm sm:max-w-md md:max-w-lg border border-gray-200"
      >
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-6 text-center text-blue-800">
          Login
        </h1>

        <div className="mb-4 relative">
          <Mail className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
          <input
            type="email"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-200 text-gray-800 text-sm sm:text-base"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
        </div>

        <div className="mb-6 relative">
          <Lock className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
          <input
            type="password"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-200 text-gray-800 text-sm sm:text-base"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
};

export default Login;

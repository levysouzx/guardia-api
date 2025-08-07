import type { ReactNode } from "react";

export interface Chamado {
  endereco: ReactNode;
  dataRespondido: any;
  id: number;
  bairro: string | { value: string; label: string; type?: string };
  dataCadastro: string;
  status: string | { value: string; label: string; type?: string };
}

export interface ChamadoListagemResponse {
  sucesso: boolean;
  mensagem: string;
  tipo: string;
  dados: {
    currentPage: number;
    dados: Chamado[];
    pageSize: number;
    totalPages: number;
    totalRegisters: number;
  };
}
export interface LoginResponse {
  sucesso: boolean;
  mensagem: string;
  dados: Dados;
  tipo: string;
}

export interface Dados {
  nome: string;
  email: string;
  token: string;
}
export interface Root {
  sucesso: boolean;
  mensagem: string;
  dados: Dados;
  tipo: string;
}

export interface Dados {
  dados: Dado[];
  totalPages: number;
  currentPage: number;
  pageSize: number;
  totalRegisters: number;
}

export interface Dado {
  pessoaAssistidaId: number;
  pessoaAssistida: PessoaAssistida;
  atendimentoId?: number;
  atendimento?: Atendimento;
  dispositivo: Dispositivo;
  dataRespondido: string;
  enderecoValido: EnderecoValido;
  latitude: string;
  longitude: string;
  status: Status;
  cidade: string;
  estado: string;
  bairro: string;
  rua: string;
  numero: string;
  cep: string;
  id: number;
  dataUltimaAlteracao: string;
  usuarioUltimaAlteracao: string;
  dataCadastro: string;
  usuarioCadastro: string;
}

export interface PessoaAssistida {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  cep: string;
  rua: string;
  bairro: string;
  cidade: string;
  estado: string;
  ativo: boolean;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: string;
  usuarioEdicao: string;
}

export interface Atendimento {
  pessoaAssistidaId: number;
  pessoaAssistida: PessoaAssistida2;
  chamadoId: number;
  chamado: Chamado;
  viaturaId: number;
  viatura: any;
  responsavelId: number;
  responsavel: any;
  atendimentoTipoId: any;
  atendimentoTipo: any;
  observacao: string;
  dataInicio: string;
  dataFim: string;
  dataDocumentacao: any;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: string;
  usuarioEdicao: string;
}
export interface AtendimentoListagemResponse {
  sucesso: boolean;
  mensagem: string;
  tipo: string;
  dados: {
    currentPage: number;
    dados: Dado[];
    pageSize: number;
    totalPages: number;
    totalRegisters: number;
  };
}

export interface PessoaAssistida2 {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  cep: string;
  rua: string;
  bairro: string;
  cidade: string;
  estado: string;
  ativo: boolean;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: string;
  usuarioEdicao: string;
}

export interface Chamado {
  pessoaAssistidaId: number;
  pessoaAssistida: PessoaAssistida3;
  enderecoValido: EnderecoValido;
  cidade: string;
  estado: string;
  bairro: string | { value: string; label: string; type?: string };
  rua: string;
  numero: string;
  cep: string;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: any;
  usuarioEdicao: string;
}

export interface PessoaAssistida3 {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  cep: string;
  rua: string;
  bairro: string;
  cidade: string;
  estado: string;
  ativo: boolean;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: string;
  usuarioEdicao: string;
}

export interface Dispositivo {
  identificador: string;
  marca: string;
  modelo: string;
  id: number;
  dataCadastro: string;
  usuarioCadastro: string;
  dataEdicao: any;
  usuarioEdicao: string;
}

export interface EnderecoValido {
  value: string;
  label: string;
  type: string;
}

export interface Status {
  value: string;
  label: string;
  type: string;
}

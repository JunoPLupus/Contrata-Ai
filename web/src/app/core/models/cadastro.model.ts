// Define qual rota de cadastro chamar: 'cliente' (só cliente) ou 'prestador' (cliente+prestador). Integração com a API pendente.
export type PerfilCadastro = 'cliente' | 'prestador';

export interface CadastroPayload {
  nome: string;
  email: string;
  whatsapp?: string;  // opcional: sem ele, o número é pedido no primeiro pedido ou orçamento
  senha: string;
  perfilEscolhido: PerfilCadastro;
}

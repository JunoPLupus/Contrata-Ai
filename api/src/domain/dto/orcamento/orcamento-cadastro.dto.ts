import { Orcamento } from "../../entities/orcamento/orcamento.entity";

export type OrcamentoCadastroDTO = Pick<Orcamento, 'idSolicitacao' | 'idPrestador' | 'valorEstimado' | 'descricao' | 'prazoEstimadoHoras'> & {
    /** Id do usuário logado (perfil de cliente do prestador): confere o WhatsApp dele e barra orçamento na própria solicitação. */
    idClienteLogado: string
}

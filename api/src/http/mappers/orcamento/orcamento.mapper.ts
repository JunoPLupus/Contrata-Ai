import { OrcamentoRespostaDTO } from "../../dto/orcamento/orcamento-resposta.dto";
import { OrcamentoComNomePrestador } from "../../../domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case";

export class OrcamentoMapper {
    public static paraRespostaDTO(orcamento: OrcamentoComNomePrestador): OrcamentoRespostaDTO {
        return {
            id: orcamento.id,
            idSolicitacao: orcamento.idSolicitacao,
            idPrestador: orcamento.idPrestador,
            valorEstimado: orcamento.valorEstimado,
            descricao: orcamento.descricao,
            prazoEstimadoHoras: orcamento.prazoEstimadoHoras,
            status: orcamento.status,
            dataCriacao: orcamento.dataCriacao,
            dataAceite: orcamento.dataAceite,
            nomePrestador: orcamento.nomePrestador
        }
    }

    public static paraListaRespostaDTO(orcamentos: OrcamentoComNomePrestador[]): OrcamentoRespostaDTO[] {
        return orcamentos.map(OrcamentoMapper.paraRespostaDTO)
    }
}

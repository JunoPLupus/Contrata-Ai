import { PipelineStage, Types } from "mongoose";

import { IOrcamentoRepository } from "../../../domain/repositories/orcamento.repository";
import { Orcamento } from "../../../domain/entities/orcamento/orcamento.entity";
import { IOrcamentoDocument, OrcamentoModel } from "../../models/orcamento/orcamento.model";
import { OrcamentoMapper } from "./orcamento.mapper";

export class OrcamentoMongodbRepositoryImpl implements IOrcamentoRepository {
    public async buscarPorId(id: string): Promise<Orcamento | null> {
        const documento = await OrcamentoModel.findById(id)
        if (!documento) return null

        return OrcamentoMapper.paraEntidade(documento)
    }

    public async buscarPorIdPrestador(idPrestador: string): Promise<Orcamento[]> {
        const documentos = await OrcamentoModel.find({ id_prestador: idPrestador })

        return documentos.map(doc => OrcamentoMapper.paraEntidade(doc))
    }

    public async buscarPorIdSolicitacao(idSolicitacao: string): Promise<Orcamento[]> {
        const documentos = await OrcamentoModel.find({ id_solicitacao: idSolicitacao })

        return documentos.map(doc => OrcamentoMapper.paraEntidade(doc))
    }

    public async contarPorIdsSolicitacao(idsSolicitacao: string[]): Promise<Map<string, number>> {
        // O aggregate não converte tipos como o find: os ids precisam virar ObjectId para casar com id_solicitacao
        const pipeline: PipelineStage[] = [
            { $match: { id_solicitacao: { $in: idsSolicitacao.map(id => new Types.ObjectId(id)) } } },
            { $group: { _id: '$id_solicitacao', quantidade: { $sum: 1 } } }
        ]

        const contagens = await OrcamentoModel.aggregate<{ _id: Types.ObjectId, quantidade: number }>(pipeline)

        return new Map(contagens.map(contagem => [contagem._id.toString(), contagem.quantidade]))
    }

    public async inserir(orcamento: Orcamento): Promise<Orcamento> {
        const documento: IOrcamentoDocument = OrcamentoMapper.paraDocumento(orcamento)
        const documentoInserido = await OrcamentoModel.create(documento)

        return OrcamentoMapper.paraEntidade(documentoInserido)
    }

    public async atualizar(orcamento: Orcamento): Promise<Orcamento> {
        const orcamentoDocumento: IOrcamentoDocument = OrcamentoMapper.paraDocumento(orcamento)
        // O Mongoose ignora chaves `undefined` no update; campos opcionais removidos na entidade viram $unset
        const camposRemovidos = Object.keys(orcamentoDocumento)
            .filter(campo => orcamentoDocumento[campo as keyof IOrcamentoDocument] === undefined)

        const documento = await OrcamentoModel.findByIdAndUpdate(
            orcamento.id,
            { ...orcamentoDocumento, $unset: Object.fromEntries(camposRemovidos.map(campo => [campo, 1])) },
            { new: true }
        )

        return OrcamentoMapper.paraEntidade(documento!)
    }
}

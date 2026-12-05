import { Types } from "mongoose";

import { Orcamento } from "../domain/entities/orcamento/orcamento.entity";
import { OrcamentoFactory } from "../domain/factories/orcamento.factory";
import { OrcamentoCadastroDTO } from "../domain/dto/orcamento/orcamento-cadastro.dto";
import { IOrcamentoRepository } from "../domain/repositories/orcamento.repository";
import { StatusOrcamento, StatusOrcamentoTipo } from "../domain/value-objects/orcamento/status/status.vo";

export class OrcamentoMother {
    public static criarValido(dados?: Partial<{
        id: string
        idSolicitacao: string
        idPrestador: string
        valorEstimado: number
        descricao: string
        prazoEstimadoHoras: number
        status: StatusOrcamentoTipo
        dataCriacao: Date
        dataAceite: Date
    }>): Orcamento {
        return OrcamentoFactory.criar({
            id: dados?.id ?? new Types.ObjectId().toString(),
            idSolicitacao: dados?.idSolicitacao ?? new Types.ObjectId().toString(),
            idPrestador: dados?.idPrestador ?? new Types.ObjectId().toString(),
            valorEstimado: dados?.valorEstimado ?? 250,
            descricao: dados?.descricao,
            prazoEstimadoHoras: dados?.prazoEstimadoHoras ?? 360,
            status: dados?.status ?? StatusOrcamento.PENDENTE,
            dataCriacao: dados?.dataCriacao ?? new Date(),
            dataAceite: dados?.dataAceite
        })
    }

    public static criarDTO(dados?: Partial<OrcamentoCadastroDTO & { idCategoria?: string }>): OrcamentoCadastroDTO {
        return {
            idSolicitacao: dados?.idSolicitacao ?? new Types.ObjectId().toString(),
            idPrestador: dados?.idPrestador ?? new Types.ObjectId().toString(),
            idClienteLogado: dados?.idClienteLogado ?? new Types.ObjectId().toString(),
            valorEstimado: dados?.valorEstimado ?? 250,
            descricao: dados?.descricao,
            prazoEstimadoHoras: dados?.prazoEstimadoHoras ?? 360
        }
    }

    public static criarRepositoryMock(): jest.Mocked<IOrcamentoRepository> {
        return {
            buscarPorId: jest.fn(),
            buscarPorIdPrestador: jest.fn(),
            buscarPorIdSolicitacao: jest.fn(),
            contarPorIdsSolicitacao: jest.fn(),
            inserir: jest.fn(),
            atualizar: jest.fn()
        }
    }
}

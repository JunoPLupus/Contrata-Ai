import { Types } from "mongoose";

import { CadastrarSolicitacaoUseCase } from "./cadastrar-solicitacao.use-case";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { ICategoriaRepository } from "../../../repositories/categoria.repository";
import { IPrestadorRepository } from "../../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../../repositories/usuario.repository";
import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { CategoriaMother } from "../../../../test-helpers/categoria.mother";
import { PrestadorMother } from "../../../../test-helpers/prestador.mother";
import { UsuarioMother } from "../../../../test-helpers/usuario.mother";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { OperacaoNaoPermitidaError } from "../../../errors/operacao-nao-permitida.error";

describe('Testes unitários do Use-Case: Cadastrar Solicitação', () => {
    let useCase: CadastrarSolicitacaoUseCase
    let solicitacaoRepositoryMock: jest.Mocked<ISolicitacaoRepository>
    let categoriaRepositoryMock: jest.Mocked<ICategoriaRepository>
    let prestadorRepositoryMock: jest.Mocked<IPrestadorRepository>
    let usuarioRepositoryMock: jest.Mocked<IUsuarioRepository>

    beforeEach(() => {
        solicitacaoRepositoryMock = SolicitacaoMother.criarRepositoryMock()
        categoriaRepositoryMock = CategoriaMother.criarRepositoryMock()
        prestadorRepositoryMock = PrestadorMother.criarRepositoryMock()
        usuarioRepositoryMock = UsuarioMother.criarRepositoryMock()
        // Por padrão, a cliente logada tem WhatsApp (CA-24 cobre quem não tem).
        usuarioRepositoryMock.buscarPorId.mockResolvedValue(UsuarioMother.criarUsuarioValido({ whatsapp: '(63) 99999-1234' }))
        useCase = new CadastrarSolicitacaoUseCase(
            solicitacaoRepositoryMock,
            categoriaRepositoryMock,
            prestadorRepositoryMock,
            usuarioRepositoryMock
        )
    })

    it('deve cadastrar uma solicitação geral com dados válidos', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO()
        const solicitacaoMock = SolicitacaoMother.criarValido(dto)
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(CategoriaMother.criarValido({ idCategoriaPai: 'id-categoria-pai' }))
        solicitacaoRepositoryMock.inserir.mockResolvedValue(solicitacaoMock)
        // Act
        const resultado = await useCase.execute(dto)
        // Assert
        expect(categoriaRepositoryMock.buscarPorId).toHaveBeenCalledWith(dto.idCategoria)
        expect(solicitacaoRepositoryMock.inserir).toHaveBeenCalled()
        expect(resultado).toBeInstanceOf(Solicitacao)
        expect(resultado.idCliente).toBe(dto.idCliente)
        expect(resultado.status).toBe('aberta')
    })

    it('deve cadastrar uma solicitação direta com prestador válido', async () => {
        // Arrange
        const idPrestadorDireto = new Types.ObjectId().toString()
        const dto = SolicitacaoMother.criarDTO({ idPrestadorDireto })
        const solicitacaoMock = SolicitacaoMother.criarValido({ ...dto, idPrestadorDireto })
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(CategoriaMother.criarValido({ idCategoriaPai: 'id-categoria-pai' }))
        prestadorRepositoryMock.buscarPorId.mockResolvedValue(PrestadorMother.criarValido())
        solicitacaoRepositoryMock.inserir.mockResolvedValue(solicitacaoMock)
        // Act
        const resultado = await useCase.execute(dto)
        // Assert
        expect(prestadorRepositoryMock.buscarPorId).toHaveBeenCalledWith(idPrestadorDireto)
        expect(resultado).toBeInstanceOf(Solicitacao)
    })

    it('deve recusar categoria pai sem inserir a solicitação (CA-03)', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO()
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(CategoriaMother.criarValido())
        // Act & Assert
        await expect(useCase.execute(dto))
            .rejects.toThrow(new OperacaoNaoPermitidaError('Escolha uma subcategoria: as categorias principais só agrupam outras.'))
        expect(solicitacaoRepositoryMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError quando categoria não existir', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO()
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(null)
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(new RecursoNaoEncontradoError('Categoria'))
        expect(solicitacaoRepositoryMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError quando prestador direto não existir', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO({ idPrestadorDireto: new Types.ObjectId().toString() })
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(CategoriaMother.criarValido({ idCategoriaPai: 'id-categoria-pai' }))
        prestadorRepositoryMock.buscarPorId.mockResolvedValue(null)
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(new RecursoNaoEncontradoError('Prestador'))
        expect(solicitacaoRepositoryMock.inserir).not.toHaveBeenCalled()
    })

    it('deve recusar o pedido de quem não tem WhatsApp sem inserir (CA-24)', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO()
        usuarioRepositoryMock.buscarPorId.mockResolvedValue(UsuarioMother.criarUsuarioValido({ whatsapp: undefined }))
        categoriaRepositoryMock.buscarPorId.mockResolvedValue(CategoriaMother.criarValido({ idCategoriaPai: 'id-categoria-pai' }))
        // Act & Assert
        await expect(useCase.execute(dto))
            .rejects.toThrow(new OperacaoNaoPermitidaError('Cadastre um número de WhatsApp antes de fazer um pedido.'))
        expect(usuarioRepositoryMock.buscarPorId).toHaveBeenCalledWith(dto.idCliente)
        expect(solicitacaoRepositoryMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError quando a cliente logada não existir', async () => {
        // Arrange
        const dto = SolicitacaoMother.criarDTO()
        usuarioRepositoryMock.buscarPorId.mockResolvedValue(null)
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(new RecursoNaoEncontradoError('Cliente'))
        expect(solicitacaoRepositoryMock.inserir).not.toHaveBeenCalled()
    })
})

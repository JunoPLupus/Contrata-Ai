import bcrypt from "bcrypt";

import { CadastrarClienteUseCase } from "./cadastrar-cliente.use-case";
import { IUsuarioRepository } from "../../../../repositories/usuario.repository";
import { Usuario } from "../../../../entities/usuario/usuario.entity";
import { UsuarioMother } from "../../../../../test-helpers/usuario.mother";
import { FormatoInvalidoError } from "../../../../errors/formato-invalido.error";

jest.mock('bcrypt', () => ({
    hash: jest.fn().mockResolvedValue('senha_hash_mockada'),
    compare: jest.fn()
}))

describe('CadastrarClienteUseCase', () => {
    let cadastrarUsuarioUseCase: CadastrarClienteUseCase
    let usuarioRepositoryMock : jest.Mocked<IUsuarioRepository>

    beforeEach(() => {
        usuarioRepositoryMock = UsuarioMother.criarRepositoryMock()
        cadastrarUsuarioUseCase = new CadastrarClienteUseCase(usuarioRepositoryMock)
    })

    it('deve criar usuário com dados válidos', async () => {
        // Arrange
        const dtoMock = UsuarioMother.criarDTOValido()
        const usuarioMock = UsuarioMother.criarUsuarioValido()
        usuarioRepositoryMock.inserir.mockResolvedValue(usuarioMock)
        // Act
        const usuarioCadastrado = await cadastrarUsuarioUseCase.execute(dtoMock)
        // Assert
        expect(bcrypt.hash).toHaveBeenCalledWith(dtoMock.senha, 10)
        expect(usuarioRepositoryMock.buscarPorEmail).not.toHaveBeenCalled()
        expect(usuarioRepositoryMock.inserir).toHaveBeenCalledWith(
            expect.objectContaining({
                email: usuarioMock.email,
                ativo: usuarioMock.ativo,
                reputacao_flag_cancelamento: usuarioMock.reputacao_flag_cancelamento
            })
        )
        expect(usuarioCadastrado).not.toBeNull()
        expect(usuarioCadastrado).toBeInstanceOf(Usuario)
    })

    it('deve guardar o WhatsApp informado no cadastro (CA-22)', async () => {
        // Arrange
        const dto = UsuarioMother.criarDTOValido({ whatsapp: '(63) 98888-7777' })
        usuarioRepositoryMock.inserir.mockImplementation(async usuario => usuario)
        // Act
        await cadastrarUsuarioUseCase.execute(dto)
        // Assert
        const inserido = usuarioRepositoryMock.inserir.mock.calls[0][0]
        expect(inserido.whatsapp).toBe('(63) 98888-7777')
    })

    it('deve concluir o cadastro sem WhatsApp (CA-22)', async () => {
        // Sem o campo, vazio e só com espaços: os três contam como "sem WhatsApp".
        usuarioRepositoryMock.inserir.mockImplementation(async usuario => usuario)
        for (const whatsapp of [undefined, '', '   ']) {
            // Arrange
            const dto = UsuarioMother.criarDTOValido({ whatsapp })
            // Act
            const usuario = await cadastrarUsuarioUseCase.execute(dto)
            // Assert
            expect(usuario.whatsapp).toBeUndefined()
        }
        expect(usuarioRepositoryMock.inserir).toHaveBeenCalledTimes(3)
    })

    it('deve recusar o cadastro com WhatsApp em formato inválido sem inserir o usuário', async () => {
        // Arrange
        const dto = UsuarioMother.criarDTOValido({ whatsapp: '1234' })
        // Act / Assert
        await expect(cadastrarUsuarioUseCase.execute(dto)).rejects.toBeInstanceOf(FormatoInvalidoError)
        expect(usuarioRepositoryMock.inserir).not.toHaveBeenCalled()
    })
})
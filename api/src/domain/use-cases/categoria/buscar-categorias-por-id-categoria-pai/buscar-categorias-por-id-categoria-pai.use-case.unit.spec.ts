import { Categoria } from "../../../entities/categoria/categoria.entity";
import { ICategoriaRepository } from "../../../repositories/categoria.repository";
import { BuscarCategoriasPorIdCategoriaPaiUseCase } from "./buscar-categorias-por-id-categoria-pai.use-case";
import { CategoriaMother } from "../../../../test-helpers/categoria.mother";

describe('Testes unitários do Use-Case: Buscar categorias por idCategoriaPai', () => {
    let useCase : BuscarCategoriasPorIdCategoriaPaiUseCase
    let categoriaRepositoryMock : jest.Mocked<ICategoriaRepository>
    const categoriaMock : Categoria = CategoriaMother.criarValido()
    let categoriasMock : Categoria[]

    beforeEach(()=> {
        categoriaRepositoryMock = CategoriaMother.criarRepositoryMock()
        useCase = new BuscarCategoriasPorIdCategoriaPaiUseCase(categoriaRepositoryMock)

        categoriasMock = CategoriaMother.criarLista(3, { idCategoriaPai: categoriaMock.id })
    })

    it('deve retornar as categorias filhas de uma categoria', async () => {
        // Arrange
        categoriaRepositoryMock.buscarPorIdCategoriaPai.mockResolvedValue(categoriasMock)
        // Act
        const filhasEncontradas = await useCase.execute(<string>categoriaMock.id)
        // Assert
        expect(filhasEncontradas).toHaveLength(3)
        expect(filhasEncontradas.every(c => c.idCategoriaPai === categoriaMock.id)).toBe(true)
    })

    it('deve retornar uma lista vazia quando nenhuma categoria for encontrada', async () => {
        // Arrange
        categoriaRepositoryMock.buscarPorIdCategoriaPai.mockResolvedValue([])
        // Act
        const categoriasFilhasEncontradas = await useCase.execute(<string>categoriaMock.id)
        // Assert
        expect(categoriasFilhasEncontradas).toHaveLength(0)
    })
})
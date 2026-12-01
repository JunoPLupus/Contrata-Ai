import { Categoria } from "../../../entities/categoria/categoria.entity";
import { ICategoriaRepository } from "../../../repositories/categoria.repository";

export class BuscarCategoriasPorIdCategoriaPaiUseCase {
    constructor(private readonly categoriaRepository : ICategoriaRepository) {}

    async execute(idCategoriaPai: string): Promise<Categoria[] > {
        return await this.categoriaRepository.buscarPorIdCategoriaPai(idCategoriaPai)
    }
}
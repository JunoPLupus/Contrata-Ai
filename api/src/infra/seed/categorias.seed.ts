import { CategoriaModel } from "../models/categoria/categoria.model";

// Lista fixa de categorias em 2 níveis: pai → subcategorias (folhas).
// Serviços e solicitações referenciam sempre a subcategoria; o pai só agrupa a navegação.
// Cada pai termina com "Outros", para o cliente que não acha a subcategoria certa.
export const CATEGORIAS_SEED: Record<string, string[]> = {
    'Reformas e construção': ['Pedreiro', 'Pintura', 'Eletricista', 'Encanador', 'Gesso e drywall', 'Outros'],
    'Manutenção e reparos': ['Montagem de móveis', 'Chaveiro', 'Ar-condicionado', 'Conserto de eletrodomésticos', 'Pequenos reparos', 'Outros'],
    'Limpeza e conservação': ['Diarista', 'Limpeza pós-obra', 'Jardinagem', 'Limpeza de piscina', 'Dedetização', 'Outros'],
    'Beleza e bem-estar': ['Cabeleireiro', 'Manicure e pedicure', 'Maquiagem', 'Estética', 'Massagem', 'Outros'],
    'Aulas e reforço': ['Reforço escolar', 'Idiomas', 'Música', 'Informática', 'Outros'],
    'Tecnologia': ['Conserto de computador', 'Conserto de celular', 'Redes e internet', 'Outros'],
    'Eventos': ['Fotografia', 'Buffet e salgados', 'Decoração', 'Som e DJ', 'Outros'],
    'Transporte e mudança': ['Fretes e mudanças', 'Entregas', 'Outros'],
    'Pets': ['Banho e tosa', 'Passeador', 'Adestramento', 'Outros'],
}

// Upsert por (nome, pai): cria o que falta e mantém os ids do que já existe.
// Nunca apaga: categoria fora da lista pode ter serviços e solicitações apontando para ela.
export async function semearCategorias(categorias: Record<string, string[]> = CATEGORIAS_SEED): Promise<number> {
    let total = 0

    for (const [nomePai, subcategorias] of Object.entries(categorias)) {
        const pai = await CategoriaModel.findOneAndUpdate(
            { nome: nomePai, id_categoria_pai: { $exists: false } },
            { $setOnInsert: { nome: nomePai } },
            { upsert: true, returnDocument: 'after' }
        )
        total++

        for (const nome of subcategorias) {
            await CategoriaModel.updateOne(
                { nome, id_categoria_pai: pai._id },
                { $setOnInsert: { nome, id_categoria_pai: pai._id } },
                { upsert: true }
            )
            total++
        }
    }

    return total
}

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { CategoriaModel } from "../models/categoria/categoria.model";
import { CATEGORIAS_SEED, semearCategorias } from "./categorias.seed";

describe('Testes de Integração do Seed: Categorias', () => {

    let mongod: MongoMemoryServer

    const totalPais = Object.keys(CATEGORIAS_SEED).length
    const totalSubcategorias = Object.values(CATEGORIAS_SEED).flat().length

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create()
        await mongoose.connect(mongod.getUri())
    })
    afterAll(async () => {
        await mongoose.disconnect()
        await mongod.stop()
    })
    afterEach(async () => {
        await CategoriaModel.deleteMany({})
    })

    it('deve criar os pais e as subcategorias ligadas ao seu pai (CA-01)', async () => {
        // Act
        const total = await semearCategorias()
        // Assert
        const pais = await CategoriaModel.find({ id_categoria_pai: { $exists: false } })
        expect(pais.map(p => p.nome).sort()).toEqual(Object.keys(CATEGORIAS_SEED).sort())
        expect(total).toBe(totalPais + totalSubcategorias)

        for (const pai of pais) {
            const filhas = await CategoriaModel.find({ id_categoria_pai: pai._id })
            expect(filhas.map(f => f.nome).sort()).toEqual([...CATEGORIAS_SEED[pai.nome]].sort())
            expect(filhas.map(f => f.nome)).toContain('Outros')
        }
        expect(await CategoriaModel.countDocuments({ nome: 'Outros' })).toBe(totalPais)
        expect(await CategoriaModel.countDocuments()).toBe(totalPais + totalSubcategorias)
    })

    it('deve gravar id_categoria_pai nas subcategorias (CA-03)', async () => {
        // Act
        await semearCategorias()
        // Assert
        const colecao = CategoriaModel.collection
        expect(await colecao.countDocuments({ id_categoria_pai: { $exists: true } })).toBe(totalSubcategorias)
        expect(await colecao.countDocuments({ categoria_pai_id: { $exists: true } })).toBe(0)
    })

    it('deve manter os ids sem duplicar nem apagar ao rodar de novo (CA-02)', async () => {
        // Arrange
        await semearCategorias()
        const avulsa = await CategoriaModel.create({ nome: 'Categoria fora da lista' })
        const idsAntes = (await CategoriaModel.find().sort({ _id: 1 })).map(c => c.id)
        // Act
        await semearCategorias()
        // Assert
        const idsDepois = (await CategoriaModel.find().sort({ _id: 1 })).map(c => c.id)
        expect(idsDepois).toEqual(idsAntes)
        expect(idsDepois).toContain(avulsa.id)
        expect(idsDepois).toHaveLength(totalPais + totalSubcategorias + 1)
    })
})

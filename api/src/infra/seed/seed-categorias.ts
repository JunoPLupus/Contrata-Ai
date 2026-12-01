import 'dotenv/config'
import mongoose from 'mongoose'
import { semearCategorias } from './categorias.seed'

// Uso (dentro de api/): npm run seed — grava no banco do MONGODB_URI do .env.
const dbUri : string = process.env.MONGODB_URI || 'mongodb://localhost:27017'

async function main() {
    await mongoose.connect(dbUri)
    const total = await semearCategorias()
    console.log(`Seed concluído: ${total} categorias conferidas (criadas as que faltavam).`)
}

main()
    .catch((error) => {
        console.error('Erro ao semear as categorias:', error)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())

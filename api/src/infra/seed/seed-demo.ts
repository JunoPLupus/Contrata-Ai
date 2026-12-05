import 'dotenv/config'
import mongoose from 'mongoose'
import { semearCategorias } from './categorias.seed'
import { DEMO, semearDemo, validarAmbienteDemo } from './demo.seed'

// Uso (dentro de api/): npm run seed:demo — volta o banco de dev ao estado inicial da apresentação.
// Só roda num MONGODB_URI cujo banco termina em -dev e com DEMO_SENHA definida no .env.
const dbUri = process.env.MONGODB_URI
const senha = process.env.DEMO_SENHA

async function main() {
    // Valida antes de conectar: recusado, não grava nem apaga nada.
    validarAmbienteDemo(dbUri, senha)

    await mongoose.connect(dbUri!)
    await semearCategorias()
    const resumo = await semearDemo(senha!)

    console.log('Seed de demo concluído:')
    console.log(`- cliente:   ${DEMO.cliente.email} (id ${resumo.idCliente})`)
    console.log(`- prestador: ${DEMO.prestador.email} (id do prestador ${resumo.idPrestador})`)
    console.log(`- sem WhatsApp (cliente e prestador): ${DEMO.semWhatsapp.email} (id do prestador ${resumo.idPrestadorSemWhatsapp})`)
    console.log(`- solicitação aberta em "${DEMO.categoria}": ${resumo.idSolicitacao}`)
    console.log(`- orçamento pendente: ${resumo.idOrcamento}`)
    for (const contrato of resumo.contratos) console.log(`- contrato ${contrato.status}: ${contrato.id}`)
    console.log('As três contas entram com a DEMO_SENHA do .env.')
}

main()
    .catch((error) => {
        console.error('Erro no seed de demo:', error instanceof Error ? error.message : error)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())

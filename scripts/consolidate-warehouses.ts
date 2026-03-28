import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    console.log('--- Iniciando Consolidação de Armazéns ---')

    const warehouses = await prisma.warehouse.findMany({
        where: { name: 'Armazém Principal' }
    })

    if (warehouses.length <= 1) {
        console.log('Apenas um ou nenhum "Armazém Principal" encontrado. Nada para consolidar.')
        return
    }

    const [target, ...duplicates] = warehouses
    const duplicateIds = duplicates.map(d => d.id)

    console.log(`Mantendo Armazém ID: ${target.id}`)
    console.log(`Removendo e fundindo IDs: ${duplicateIds.join(', ')}`)

    // 1. Mover StockMovements
    const movedMovements = await prisma.stockMovement.updateMany({
        where: { warehouseId: { in: duplicateIds } },
        data: { warehouseId: target.id }
    })
    console.log(`${movedMovements.count} movimentações de estoque movidas.`)

    // 2. Consolidar StockLevels
    for (const dupId of duplicateIds) {
        const levelsToMerge = await prisma.stockLevel.findMany({
            where: { warehouseId: dupId }
        })

        for (const level of levelsToMerge) {
            // Tentar encontrar o nível correspondente no alvo
            const targetLevel = await prisma.stockLevel.findUnique({
                where: {
                    productId_warehouseId: {
                        productId: level.productId,
                        warehouseId: target.id
                    }
                }
            })

            if (targetLevel) {
                // Se já existe, somar e deletar o antigo
                await prisma.stockLevel.update({
                    where: { id: targetLevel.id },
                    data: { quantity: targetLevel.quantity + level.quantity }
                })
                await prisma.stockLevel.delete({ where: { id: level.id } })
            } else {
                // Se não existe, apenas mover
                await prisma.stockLevel.update({
                    where: { id: level.id },
                    data: { warehouseId: target.id }
                })
            }
        }
    }
    console.log('Níveis de estoque consolidados.')

    // 3. Remover armazéns duplicados
    const removedCount = await prisma.warehouse.deleteMany({
        where: { id: { in: duplicateIds } }
    })
    console.log(`${removedCount.count} armazéns duplicados removidos.`)

    console.log('--- Consolidação Concluída com Sucesso ---')
}

main()
    .catch(e => {
        console.error('Erro na consolidação:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

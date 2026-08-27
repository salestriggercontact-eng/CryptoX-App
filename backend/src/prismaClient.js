const { PrismaClient } = require('@prisma/client');

// Reuse a single Prisma instance across the app (best practice for Node/Express)
const prisma = new PrismaClient();

module.exports = prisma;

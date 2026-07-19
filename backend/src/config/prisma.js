// const { PrismaClient } = require("../../generated/prisma/client");

// const prisma = new PrismaClient();

// module.exports = prisma;




const { PrismaClient } = require('../../generated/prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

module.exports = prisma
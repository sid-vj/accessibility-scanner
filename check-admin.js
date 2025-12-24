
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAdminUser() {
    try {
        const email = 'venturelyft@gmail.com';
        const user = await prisma.user.findUnique({
            where: { email: email },
        });
        console.log('User found:', user);

        if (user) {
            console.log('User Email:', user.email);
            console.log('Is Admin (manual check):', ['venturelyft@gmail.com'].includes(user.email.toLowerCase()));
        } else {
            console.log('User with email venturelyft@gmail.com NOT found.');
            // List all users to see what's there
            const allUsers = await prisma.user.findMany({ select: { email: true } });
            console.log('All user emails:', allUsers.map(u => u.email));
        }
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

checkAdminUser();

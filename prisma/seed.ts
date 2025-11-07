import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const adminEmail = process.env.ADMIN_EMAIL || "admin@connectsphere.local";
const adminName = process.env.ADMIN_NAME || "Administrador";
const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

async function ensureAdminUser() {
  let user = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!user) {
    await auth.api.signUpEmail({
      body: { email: adminEmail, name: adminName, password: adminPassword },
    });
    user = await prisma.user.findUnique({ where: { email: adminEmail } });
  }

  if (!user) throw new Error("Falha ao criar localizar usuário admin.");

  if (user.role !== "ADMIN") {
    await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  }

  const existingMember = await prisma.member.findUnique({ where: { userId: user.id } });

  if (!existingMember) {
    const byEmail = await prisma.member.findUnique({ where: { email: adminEmail } });
    if (byEmail && !byEmail.userId) {
      await prisma.member.update({
        where: { id: byEmail.id },
        data: { userId: user.id, name: byEmail.name || user.name || adminEmail },
      });
    } else if (!byEmail) {
      await prisma.member.create({
        data: { userId: user.id, name: user.name || adminEmail, email: adminEmail, status: "ACTIVE" },
      });
    }
  }

  console.log("Admin seed concluído.");
}

async function ensureMemberUser(params: {
  email: string;
  name: string;
  password: string;
  company?: string | null;
}) {
  const { email, name, password, company = null } = params;

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    await auth.api.signUpEmail({ body: { email, name, password } });
    user = await prisma.user.findUnique({ where: { email } });
  }
  if (!user) throw new Error(`Falha ao criar/obter usuário ${email}`);

  if (user.role !== "ADMIN" && user.role !== "MEMBER") {
    await prisma.user.update({ where: { id: user.id }, data: { role: "MEMBER" } });
  }

  // Vincula/Cria Member
  const existingMember = await prisma.member.findUnique({ where: { userId: user.id } });
  if (!existingMember) {
    const byEmail = await prisma.member.findUnique({ where: { email } });
    if (byEmail && !byEmail.userId) {
      await prisma.member.update({
        where: { id: byEmail.id },
        data: { userId: user.id, name: byEmail.name || name, company: byEmail.company ?? company ?? undefined },
      });
    } else if (!byEmail) {
      await prisma.member.create({
        data: {
          userId: user.id,
          name,
          email,
          company: company ?? undefined,
          status: "ACTIVE",
        },
      });
    }
  }

  console.log(`Member seed OK: ${email}`);
}

export async function main() {
  await ensureAdminUser();

  await ensureMemberUser({
    email: "alice@connectsphere.local",
    name: "Alice Andrade",
    password: "member123",
    company: "ACME Ltda",
  });

  await ensureMemberUser({
    email: "bruno@connectsphere.local",
    name: "Bruno Barros",
    password: "member123",
    company: "Globex Corp",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});



import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import prisma from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findFirst({
          where: {
            email: email.toLowerCase(),
            deletedAt: null,
            isActive: true,
          },
          include: {
            miembros: {
              where: { deletedAt: null, isActive: true },
              include: { condominio: true },
              orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
            },
          },
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        // Obtener membresía activa (default o primera)
        const membresia =
          user.miembros.find((m) => m.isDefault) ?? user.miembros[0];

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: membresia?.role ?? Role.RESIDENTE,
          condominioId: membresia?.condominioId ?? null,
          condominioSlug: membresia?.condominio.slug ?? null,
          condominioNombre: membresia?.condominio.nombre ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = (user.role as Role) ?? Role.RESIDENTE;
        token.condominioId = user.condominioId ?? null;
        token.condominioSlug = user.condominioSlug ?? null;
        token.condominioNombre = user.condominioNombre ?? null;
      }

      // Actualizar tenant al cambiar condominio activo
      if (trigger === "update" && session) {
        if (session.condominioId !== undefined) {
          token.condominioId = session.condominioId;
        }
        if (session.condominioSlug !== undefined) {
          token.condominioSlug = session.condominioSlug;
        }
        if (session.condominioNombre !== undefined) {
          token.condominioNombre = session.condominioNombre;
        }
        if (session.role !== undefined) {
          token.role = session.role;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.condominioId = token.condominioId as string | null;
        session.user.condominioSlug = token.condominioSlug as string | null;
        session.user.condominioNombre = token.condominioNombre as string | null;
      }
      return session;
    },
  },
});

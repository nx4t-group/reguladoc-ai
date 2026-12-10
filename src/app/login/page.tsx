"use client";

import * as React from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Activity,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  FileText,
  Info,
  Loader2,
  Lock,
  Mail,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { toast } from "sonner";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Nx4tLogo, RegulaDocWordmark } from "@/components/brand/reguladoc-brand";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { waitForSession } from "@/lib/auth-client";
import { ClassicLoginView } from "./classic-login";

const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const TEST_ACCOUNTS = [
  { name: "Admin Teste", email: "admin@demo.com", role: "Admin SaaS" },
  { name: "Gestor Teste", email: "gestor@demo.com", role: "Gestor da Comissária" },
  { name: "Analista Teste", email: "analista@demo.com", role: "Analista Regulatório" },
];

export default function LoginPage() {
  const { identity, colorMode, toggleColorMode, setIdentity } = useVisualTheme();
  const [loading, setLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [activeAccount, setActiveAccount] = React.useState<string>("analista@demo.com");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "analista@demo.com", password: "demo1234" },
  });

  async function onSubmit(values: LoginFormValues) {
    setLoading(true);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    setLoading(false);

    if (!result || result.error) {
      toast.error("Credenciais inválidas. Verifique o e-mail e a senha.");
      return;
    }

    await waitForSession();
    window.location.assign("/painel");
  }

  function fillCredentials(email: string) {
    setActiveAccount(email);
    form.setValue("email", email, { shouldDirty: true });
    form.setValue("password", "demo1234", { shouldDirty: true });
  }

  if (identity === "classic") {
    return (
      <ClassicLoginView
        form={form}
        loading={loading}
        activeAccount={activeAccount}
        testAccounts={TEST_ACCOUNTS}
        onSubmit={onSubmit}
        onFillCredentials={fillCredentials}
        onSwitchToNx4t={() => setIdentity("nx4t")}
      />
    );
  }

  return (
    <section
      aria-label="Acesso ao RegulaDoc AI"
      className="min-h-[100svh] grid grid-cols-1 lg:grid-cols-[1.04fr_1fr] bg-[#f1f4f8] dark:bg-[#0b1220] lg:p-5 text-[#1c293a] dark:text-[#e5edf7] antialiased transition-colors"
    >
      {/* ── PAINEL EDITORIAL ESQUERDO (NX4T NAVY) ── */}
      <aside className="nx4t-login-story hidden lg:flex flex-col justify-between rounded-[24px] px-10 xl:px-16 py-10 text-white min-h-[calc(100svh-40px)]">
        <RegulaDocWordmark onDark />

        <div className="my-auto max-w-[520px] py-12">
          <div className="mb-6 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#c9d5e4]">
            <span className="h-[2px] w-8 bg-[#71ae29]" />
            <span>INTELIGÊNCIA REGULATÓRIA</span>
          </div>

          <h1 className="text-[42px] xl:text-[58px] font-medium leading-[1.09] tracking-[-0.04em] text-white">
            Inteligência para
            <br />
            <span className="inline-block">
              cada decisão.
              <span className="mt-6 block h-1 w-[74px] rounded-full bg-[#71ae29]" />
            </span>
          </h1>

          <p className="mt-6 text-[15px] leading-[1.85] text-[#afc3dd]">
            Documentos conectados. Evidências organizadas.
            <br />O controle da operação nas suas mãos.
          </p>

          {/* Flow Preview Card */}
          <div
            aria-label="Fluxo: documentos, análise e revisão humana"
            className="mt-9 max-w-[470px] rounded-[15px] border border-white/15 bg-white/[0.04] p-5 backdrop-blur-md"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="grid h-11 w-10 shrink-0 place-items-center rounded-[7px] border border-[#8eb568]/30 bg-[#71ae29]/10 text-[#c4de9f]">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <strong className="block text-[14px] font-medium text-white">Do documento à evidência</strong>
                <small className="text-[12px] text-[#a9bdd6]">A decisão continua com você.</small>
              </div>
              <ShieldCheck className="ml-auto h-5 w-5 text-[#71ae29]" />
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <div className="flex flex-1 flex-col items-center gap-2 text-[11px] text-[#c7d1df]">
                <span className="grid h-[30px] w-[30px] place-items-center rounded-full border border-[#71ae29]/30 bg-[#71ae29]/10 text-[#b8d894]">
                  <FileText className="h-3.5 w-3.5" />
                </span>
                <span>Documentos</span>
              </div>
              <span className="mb-5 h-px w-8 bg-[#7a986b]/50" />
              <div className="flex flex-1 flex-col items-center gap-2 text-[11px] text-[#c7d1df]">
                <span className="grid h-[30px] w-[30px] place-items-center rounded-full border border-[#71ae29]/30 bg-[#71ae29]/10 text-[#b8d894]">
                  <Activity className="h-3.5 w-3.5" />
                </span>
                <span>Análise inteligente</span>
              </div>
              <span className="mb-5 h-px w-8 bg-[#7a986b]/50" />
              <div className="flex flex-1 flex-col items-center gap-2 text-[11px] text-[#c7d1df]">
                <span className="grid h-[30px] w-[30px] place-items-center rounded-full border border-[#71ae29]/30 bg-[#71ae29]/10 text-[#b8d894]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>Revisão humana</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-4 pt-2">
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a8b9ce]">
              DESENVOLVIDO POR
            </span>
            <Nx4tLogo variant="clara-tagline" width={200} />
          </div>
          <span className="hidden xl:block text-right text-[12px] leading-[1.8] text-[#9db3cf]">
            Comércio exterior
            <br />
            com mais clareza.
          </span>
        </footer>
      </aside>

      {/* ── PAINEL DIREITO (CARTÃO DE ACESSO FLUTUANTE) ── */}
      <main className="relative flex flex-col items-center justify-center px-5 py-16 sm:px-8">
        {/* Ações superiores: Portal do cliente + Tema + Reverter visual */}
        <div className="absolute right-5 top-5 flex items-center gap-2.5 text-[11px] text-[#6e7d91] dark:text-[#a6b4c8]">
          <span className="hidden sm:inline-flex items-center gap-1.5 mr-1">
            <ShieldCheck className="h-4 w-4 text-[#71ae29]" />
            <span>Portal do cliente</span>
          </span>

          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={colorMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            title={colorMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] text-[#1c293a] dark:text-[#e5edf7] hover:bg-[#eef1f5] dark:hover:bg-[#1d2d43] transition cursor-pointer"
          >
            {colorMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIdentity("classic")}
            title="Retornar ao formato visual anterior"
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-2.5 text-[11px] font-medium text-[#6b7686] dark:text-[#a6b4c8] hover:text-[#1c293a] dark:hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Visual anterior</span>
          </button>
        </div>

        {/* Cartão de Login */}
        <div className="w-full max-w-[432px] my-6 rounded-[21px] border border-[#e1e7ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] p-7 sm:p-9 shadow-[0_12px_45px_rgba(8,38,82,0.06)] dark:shadow-[0_16px_50px_rgba(0,0,0,0.3)]">
          {/* Marca mobile */}
          <div className="mb-6 border-b border-[#edf0f5] dark:border-[#2a3a50] pb-5 lg:hidden">
            <RegulaDocWordmark onDark={false} />
          </div>

          <div className="hidden lg:grid mb-5 h-[45px] w-[45px] place-items-center rounded-[13px] border border-[#e4eaf2] dark:border-[#35475f] bg-[#f0f4f9] dark:bg-[#0e1929] text-[#082652] dark:text-[#a1d16b]">
            <Lock className="h-5 w-5" />
          </div>

          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#708093] dark:text-[#a6b4c8] mb-2">
            SEU WORKSPACE REGULATÓRIO
          </p>
          <h2 className="text-[28px] font-semibold tracking-[-0.03em] leading-tight text-[#1c293a] dark:text-[#e5edf7]">
            Acesse sua operação.
          </h2>
          <p className="mt-2 mb-6 text-[13px] text-[#788699] dark:text-[#a6b4c8]">
            Bem-vindo de volta. Vamos continuar?
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[12px] font-semibold text-[#415269] dark:text-[#a6b4c8]">
                      E-mail profissional
                    </FormLabel>
                    <FormControl>
                      <div className="relative flex items-center">
                        <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#91a1b5]" />
                        <Input
                          type="email"
                          placeholder="analista@demo.com"
                          autoComplete="username"
                          className="h-[48px] rounded-[9px] border-[#dde5ee] dark:border-[#35475f] bg-[#fafbfd] dark:bg-[#0e1929] pl-10 pr-4 text-[14px] text-[#1c293a] dark:text-[#e5edf7] focus-visible:border-[#7c9cc4] dark:focus-visible:border-[#a1d16b] focus-visible:bg-white dark:focus-visible:bg-[#0e1929] focus-visible:ring-2 focus-visible:ring-[#082652]/10 dark:focus-visible:ring-[#a1d16b]/20"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[12px] font-semibold text-[#415269] dark:text-[#a6b4c8]">
                      Senha
                    </FormLabel>
                    <FormControl>
                      <div className="relative flex items-center">
                        <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#91a1b5]" />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          autoComplete="current-password"
                          className="h-[48px] rounded-[9px] border-[#dde5ee] dark:border-[#35475f] bg-[#fafbfd] dark:bg-[#0e1929] pl-10 pr-11 text-[14px] text-[#1c293a] dark:text-[#e5edf7] focus-visible:border-[#7c9cc4] dark:focus-visible:border-[#a1d16b] focus-visible:bg-white dark:focus-visible:bg-[#0e1929] focus-visible:ring-2 focus-visible:ring-[#082652]/10 dark:focus-visible:ring-[#a1d16b]/20"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                          className="absolute right-2 grid h-8 w-8 place-items-center rounded-md text-[#7d8895] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between pt-0.5 text-[12px]">
                <label className="flex items-center gap-2 cursor-pointer text-[#616c7b] dark:text-[#a6b4c8]">
                  <input
                    defaultChecked
                    type="checkbox"
                    className="h-4 w-4 rounded accent-[#082652] dark:accent-[#a1d16b]"
                  />
                  <span>Lembrar meu e-mail</span>
                </label>
                <span className="font-semibold text-[#082652] dark:text-[#a1d16b] cursor-pointer hover:underline">
                  Esqueci minha senha
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-[50px] w-full items-center justify-between rounded-[9px] bg-[#082652] hover:bg-[#123966] dark:bg-[#a1d16b] dark:hover:bg-[#b0de7d] px-4 text-[13px] font-semibold text-white dark:text-[#102018] shadow-[0_5px_12px_rgba(8,38,82,0.12)] transition-all disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <span className="flex w-full items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Entrando na plataforma…</span>
                  </span>
                ) : (
                  <>
                    <span>Entrar na plataforma</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </Form>

          <p className="mt-5 text-center text-[12px] text-[#6b7686] dark:text-[#a6b4c8]">
            Ainda não tem uma conta?{" "}
            <Link
              href="/onboarding"
              className="font-semibold text-[#082652] dark:text-[#a1d16b] hover:underline ml-1"
            >
              Criar conta
            </Link>
          </p>

          <div className="my-5 h-px bg-[#edf1f5] dark:bg-[#2a3a50]" />

          {/* Ambiente de Teste */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#415269] dark:text-[#a6b4c8]">
                Ambiente de Teste
              </span>
              <span className="rounded bg-[#eef1f5] dark:bg-[#24364c] px-2 py-0.5 text-[11px] font-semibold text-[#1c293a] dark:text-[#e5edf7]">
                demo1234
              </span>
            </div>

            <div className="space-y-1.5">
              {TEST_ACCOUNTS.map((acc) => {
                const isSelected = activeAccount === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillCredentials(acc.email)}
                    className={`w-full flex items-center justify-between rounded-[9px] border px-3 py-2 text-left transition cursor-pointer ${
                      isSelected
                        ? "border-[#71ae29]/60 bg-[#edf6ef]/70 dark:border-[#a1d16b]/50 dark:bg-[#203d32]/60"
                        : "border-[#e5e9ef] dark:border-[#2a3a50] bg-[#fafbfd] dark:bg-[#0e1929] hover:border-[#71ae29]/40"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          isSelected ? "bg-[#71ae29] dark:bg-[#a1d16b]" : "bg-[#94a3b8]"
                        }`}
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-[12px] font-semibold text-[#1c293a] dark:text-[#e5edf7]">
                          {acc.name}
                        </span>
                        <span className="block truncate text-[10px] text-[#6b7686] dark:text-[#a6b4c8]">
                          {acc.email}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#082652] dark:text-[#a1d16b]">
                      {acc.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-[1.6] text-[#7c8a9c] dark:text-[#a6b4c8]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>Sistema de apoio à decisão — não substitui a análise do especialista humano.</span>
          </p>
        </div>

        {/* Rodapé com marca oficial NX4T */}
        <footer className="mt-4 flex items-center justify-center gap-5 text-[11px] text-[#7d8b9d] dark:text-[#a6b4c8]">
          <Nx4tLogo
            variant={colorMode === "dark" ? "branca-verde" : "azul-verde"}
            width={96}
          />
          <span>© 2026 · RegulaDoc AI</span>
        </footer>
      </main>
    </section>
  );
}

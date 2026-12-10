"use client";

import * as React from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Moon, ShieldCheck, Sun } from "lucide-react";
import { toast } from "sonner";

import { Nx4tLogo, RegulaDocWordmark } from "@/components/brand/reguladoc-brand";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { waitForSession } from "@/lib/auth-client";
import { registerOrganization } from "@/server/actions/auth";

const onboardingSchema = z.object({
  organizationName: z.string().min(2, "Informe o nome da organização."),
  cnpj: z.string().optional(),
  userName: z.string().min(2, "Informe seu nome."),
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres."),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export default function OnboardingPage() {
  const { identity, colorMode, toggleColorMode } = useVisualTheme();
  const [loading, setLoading] = React.useState(false);

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { organizationName: "", cnpj: "", userName: "", email: "", password: "" },
  });

  async function onSubmit(values: OnboardingFormValues) {
    setLoading(true);
    try {
      const result = await registerOrganization(values);
      if (!result.ok) {
        toast.error(result.error ?? "Não foi possível criar a organização.");
        return;
      }
      const signInResult = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (!signInResult || signInResult.error) {
        toast.error("Organização criada, mas não foi possível entrar automaticamente. Faça login.");
        window.location.assign("/login");
        return;
      }
      toast.success("Organização criada com sucesso.");
      await waitForSession();
      window.location.assign("/painel");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={identity === "nx4t" ? "min-h-screen bg-[#f5f7fa] dark:bg-[#0b1220] text-[#1c293a] dark:text-[#e5edf7]" : "flex min-h-screen items-center justify-center bg-muted/30 px-6 py-12"}>
      {identity === "nx4t" && (
        <header className="flex h-[70px] items-center justify-between border-b border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-6 lg:px-10">
          <Link href="/login" aria-label="RegulaDoc AI — voltar ao login">
            <RegulaDocWordmark onDark={false} />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-[#082652] dark:text-[#a1d16b] hover:underline"
            >
              Voltar ao login
            </Link>
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={colorMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
              className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-transparent text-[#1c293a] dark:text-[#e5edf7] hover:bg-[#eef1f5] dark:hover:bg-[#1d2d43] cursor-pointer"
            >
              {colorMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>
      )}

      <div className={identity === "nx4t" ? "mx-auto flex max-w-lg flex-col justify-center px-6 py-12 space-y-6" : "w-full max-w-lg space-y-6"}>
        <div className="text-center">
          {identity === "classic" && (
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
          )}
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">
            {identity === "nx4t" ? "Sua operação, em um só lugar." : "Configurar nova organização"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Crie sua comissária/despachante no RegulaDoc AI. Você será o administrador inicial.
          </p>
        </div>

        <Card className={identity === "nx4t" ? "rounded-[16px] border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] shadow-none" : undefined}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" /> Dados da organização
            </CardTitle>
            <CardDescription>Usados nos cabeçalhos de relatórios e na trilha de auditoria.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="organizationName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da organização</FormLabel>
                      <FormControl>
                        <Input placeholder="Comissária Brasil Ltda." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cnpj"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CNPJ (opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="00.000.000/0001-00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />
                <p className="text-sm font-medium">Sua conta de administrador</p>

                <FormField
                  control={form.control}
                  name="userName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Seu nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Maria Silva" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="voce@empresa.com" {...field} />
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
                      <FormLabel>Senha</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Mínimo 8 caracteres" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Criando organização…" : "Criar organização e continuar"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Já tem uma conta?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Entrar
          </Link>
        </p>

        {identity === "nx4t" && (
          <div className="flex flex-col items-center gap-2 pt-4 text-[10px] tracking-[0.14em] text-[#7d8b9d] dark:text-[#a6b4c8]">
            <span>TECNOLOGIA PARA CONECTAR NEGÓCIOS</span>
            <Nx4tLogo variant={colorMode === "dark" ? "branca-verde" : "azul-verde"} width={108} />
          </div>
        )}
      </div>
    </div>
  );
}

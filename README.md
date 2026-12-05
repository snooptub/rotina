# Rotina

Aplicativo de monitoramento de hábitos para a disciplina **Desenvolvimento Front-end, Etapa 2 (Univale)**.

A pessoa cadastrada cria hábitos, define metas e registra a evolução de cada dia. O administrador acompanha os indicadores gerais, mantém as categorias e vê todas as contas. O usuário comum só mexe no que é dele. Essa diferença vale na tela e nas políticas de Row Level Security do Postgres.

## Stack

- React, TypeScript e Vite
- React Router
- TanStack Query
- Tailwind CSS
- Supabase: Authentication, PostgreSQL e RLS

Não há API em Node, Express nem MySQL.

## Tabelas

- `perfis` — `id_perfil`, `user_id`, `nome`, `perfil` (`admin` ou `usuario`), `created_at`
- `categorias_habitos` — `id_categoria_habito`, `nome`, `descricao`, `ativo`
- `habitos` — `id_habito`, `id_categoria_habito`, `user_id`, `nome`, `descricao`, `frequencia`, `ativo`
- `metas_habitos` — `id_meta_habito`, `id_habito`, `meta_quantidade`, `periodo`, `data_inicio`, `data_fim`, `status`
- `registros_habitos` — `id_registro_habito`, `id_habito`, `data_registro`, `concluido`, `valor_realizado`, `observacao`

O script `supabase/schema.sql` cria essas tabelas, os gatilhos, o RLS e as categorias Saúde, Estudos, Finanças e Bem-estar.

## Como rodar

```bash
npm install
cp .env.example .env
npm run dev
```

O servidor sobe em [http://127.0.0.1:4317](http://127.0.0.1:4317).

Sem o `.env`, a tela de configuração aparece. O aplicativo não quebra.

Preencha o `.env` com a URL do projeto e a chave **anon / publicável**:

```bash
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

Não use a chave `service_role` no frontend. Ela ignora o RLS.

## Banco

1. Crie um projeto no [Supabase](https://supabase.com).
2. Abra o **SQL Editor** e execute o arquivo `supabase/schema.sql` inteiro.
3. Em **Authentication → Providers → Email**, deixe o e-mail ativo. Para entrar logo depois do cadastro, desative **Confirm email**.
4. Reinicie o `npm run dev`.

A primeira conta criada vira **Administrador**. As seguintes nascem como **Usuário comum**.

Para promover alguém pelo SQL Editor:

```sql
update public.perfis
set perfil = 'admin'
where nome = 'Caio';
```

Ninguém altera o próprio perfil pela aplicação. O gatilho do banco também bloqueia isso.

## Perfis

| Ação | Usuário comum | Administrador |
| --- | --- | --- |
| Ver e editar o próprio nome | Sim | Sim |
| Ver as outras pessoas e mudar o perfil delas | Não | Sim |
| CRUD dos próprios hábitos, metas e registros | Sim | Sim |
| Ver e alterar hábitos, metas e registros de outra pessoa | Não | Sim |
| Ler categorias | Sim | Sim |
| Criar, editar e apagar categorias | Não | Sim |
| Ver os indicadores gerais | Não | Sim |

## Pastas

```text
src/components   componentes reutilizáveis (ui, layout, hábitos, metas, registros)
src/pages        telas ligadas às rotas
src/services     chamadas ao Supabase
src/context      sessão e perfil
src/hooks        useAuth e aviso vindo da navegação
src/lib          datas, validação, erros, cliente do Supabase
src/types        tipos do domínio
supabase         schema.sql com tabelas, gatilhos e RLS
```

## Rotas

- `/entrar` e `/cadastro` — públicas. Quem já entrou segue para a área interna.
- `/` — o administrador vai para os indicadores; o usuário comum vai para os hábitos.
- `/habitos`, `/habitos/novo`, `/habitos/:id`, `/habitos/:id/editar` — exigem login.
- `/perfil` — exige login.
- `/admin/indicadores`, `/admin/categorias` e `/admin/usuarios` — exigem login e perfil administrador.

## Publicar

O frontend pode ir para a Vercel. O arquivo `vercel.json` devolve `index.html` nas rotas do React Router.

Na Vercel, defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` antes do build. Não envie o arquivo `.env`.

O repositório no GitHub, a URL publicada e o vídeo ficam em branco no `ENTREGA.txt` até você concluir essa parte.

## Scripts

```bash
npm run dev      # desenvolvimento
npm run build    # typecheck e build de produção
npm run preview  # servir o build
npm run lint     # oxlint
```

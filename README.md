# FarmaStock

Sistema completo para gerenciamento de estoque de medicamentos em farmácias.

## Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Como Rodar Localmente](#como-rodar-localmente)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Deploy](#deploy)
- [Domínio Personalizado](#domínio-personalizado)

## Sobre o Projeto

O FarmaStock é uma aplicação web desenvolvida para facilitar o controle de estoque, movimentação, alertas e relatórios de medicamentos em farmácias, com autenticação de usuários e integração com Supabase.

## Tecnologias Utilizadas

- [Vite](https://vitejs.dev/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Supabase](https://supabase.com/)
- [@tanstack/react-query](https://tanstack.com/query/latest)
- [Radix UI](https://www.radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)
- [ESLint](https://eslint.org/)

## Estrutura do Projeto

```
.
├── public/                # Arquivos estáticos (favicon, robots.txt, etc)
├── src/
│   ├── assets/            # Imagens e outros assets
│   ├── components/        # Componentes reutilizáveis
│   │   ├── alerts/        # Componentes de alertas
│   │   ├── reports/       # Relatórios (estoque, vencimento, etc)
│   │   ├── ui/            # Componentes de UI (card, button, sidebar, etc)
│   │   ├── MedicationForm.tsx
│   │   └── StockUpdateForm.tsx
│   ├── hooks/             # Hooks customizados (ex: useMedications, use-mobile)
│   ├── integrations/      # Integrações externas (ex: supabase)
│   ├── lib/               # Funções utilitárias
│   ├── pages/             # Páginas principais (Index, Auth, NotFound)
│   ├── App.tsx            # Componente principal da aplicação
│   ├── main.tsx           # Ponto de entrada da aplicação
│   └── index.css          # Estilos globais e design system
├── supabase/              # Configurações e migrações do Supabase
├── package.json           # Dependências e scripts
├── tailwind.config.ts     # Configuração do Tailwind CSS
├── vite.config.ts         # Configuração do Vite
├── tsconfig*.json         # Configurações do TypeScript
└── README.md
```

## Como Rodar Localmente

1. **Clone o repositório:**
   ```sh
   git clone <URL_DO_REPO>
   cd <NOME_DA_PASTA>
   ```

2. **Instale as dependências:**
   ```sh
   npm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```sh
   npm run dev
   ```

4. **Acesse:**  
   Abra [http://localhost:8080](http://localhost:8080) no navegador.

## Scripts Disponíveis

- `npm run dev` — Inicia o servidor de desenvolvimento com hot reload.
- `npm run build` — Gera a build de produção.
- `npm run preview` — Visualiza a build de produção localmente.
- `npm run lint` — Executa o ESLint para análise de código.

## Deploy

Você pode publicar o projeto diretamente pelo [Lovable](https://lovable.dev/projects/3fcef80e-b72e-4e10-84e0-ab2fc3567845) ou configurar um deploy manual em qualquer serviço que suporte aplicações React/Vite.

## Domínio Personalizado

Para conectar um domínio personalizado, acesse o painel do Lovable em Project > Settings > Domains e siga as instruções.

---

Projeto desenvolvido com ❤️ para facilitar o controle de estoque em farmácias.

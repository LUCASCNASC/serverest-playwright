# ServeRest Playwright

**Idiomas / Languages:** Português | [English](README.md)

Este projeto automatiza testes de interface do ServeRest usando Playwright + TypeScript, com clientes de API para preparar e verificar dados.

O objetivo principal é validar cenários reais como login, cadastro, navegação e acessibilidade, sem depender de usuários fixos ou dados manuais.

## O que o projeto cobre

- testes de login
- testes de cadastro de usuário
- testes de cadastro de usuários pela área administrativa, incluindo a confirmação do perfil na listagem
- validação dos campos obrigatórios no cadastro de produtos
- exclusão de registros próprios, persistência de sessão e logout
- pesquisa e detalhes de produtos e lista de compras
- acesso à home após autenticação
- clientes de API para suporte aos testes E2E; a suíte independente de API ainda não foi implementada
- testes de acessibilidade com Axe e navegação por teclado
- relatórios e evidências de falha

## Requisitos

- Node.js 22.20.0 (mesma versão usada na CI)
- npm
- navegador Chromium instalado pelo Playwright
- acesso à internet para as URLs do frontend e da API
- terminal PowerShell no Windows ou shell equivalente em Linux/macOS

Verifique as versões:

```powershell
node --version
npm --version
```
 
## Instalação rápida

Na raiz do projeto, execute:

```powershell
npm ci
npx playwright install chromium
```

## Configuração de ambiente

O projeto usa duas URLs principais:

```text
WEB_BASE_URL=https://front.serverest.dev
API_BASE_URL=https://serverest.dev
```

Crie um arquivo `.env` na raiz do projeto usando o PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux/macOS:

```sh
cp .env.example .env
```

Importante:

- o arquivo `.env` é local e não deve entrar no Git
- ajuste as URLs no `.env` somente se for necessário usar outro ambiente
- não salve credenciais reais, tokens ou dados sensíveis
- o projeto lê esse arquivo automaticamente

## Estrutura do projeto

```text
serverest-playwright/
├── .github/workflows/         # CI do projeto
├── docs/                      # documentação de apoio
├── scripts/                   # utilitários de relatórios e suporte
├── src/
│   ├── api/                   # clientes de API usados nos testes
│   ├── config/                # configuração de ambiente
│   ├── data/                  # factories e dados dinâmicos
│   ├── fixtures/              # fixtures compartilhadas do Playwright
│   └── pages/                 # Page Objects da interface
├── tests/
│   ├── api/                   # reservado para futuros testes de API
│   ├── e2e/                   # testes de interface organizados por fluxo
│   └── fixtures/              # testes de limpeza das fixtures compartilhadas
├── .env.example               # modelo de configuração local
├── eslint.config.js           # configuração do ESLint
├── playwright.config.ts       # configuração do Playwright
├── package.json               # scripts e dependências
├── tsconfig.json              # configuração do TypeScript
├── playwright-report/         # relatório HTML gerado
├── test-results/              # evidências de falha e artefatos
├── README.md                  # documentação principal em inglês
└── README.pt-BR.md            # documentação em português
```

## Como o projeto evita dados frágeis

Os testes não usam usuários fixos gravados no sistema.

Quando um teste usa a fixture `user`, ela cria um usuário novo com papel de `normal` ou `admin` e tenta removê-lo pelo ID ao final. As fixtures `trackUser` e `trackProduct` rastreiam dados de teste gerados e tentam remover os registros correspondentes após o cenário; os testes de gestão e catálogo reutilizam os registros preparados em `src/fixtures/test-records.ts`.

O ambiente externo apaga os dados à noite, inclusive usuários. A limpeza de cada teste evita dependência do reset noturno; esse reset é apenas uma proteção adicional para registros que não puderam ser removidos, por exemplo após interrupção abrupta.

Os testes que verificam diretamente o ciclo de vida das fixtures ficam em `tests/fixtures`; a implementação compartilhada fica em `src/fixtures`.

Essa estratégia deixa os testes:

- independentes da ordem de execução
- mais estáveis
- menos propensos a falhar por resets de dados

## Comandos principais

### Executar tudo

```powershell
npm test
```

### Executar testes E2E

```powershell
npm run test:e2e
```

### Executar testes de login

```powershell
npm run test:login
```

### Executar testes de cadastro de usuários

```powershell
npm run test:register:user
```

### Validar campos obrigatórios no cadastro de produtos

```powershell
npm run test:register:product
```

### Executar testes de acessibilidade

```powershell
npm run test:a11y
```

### Testar scripts de suporte

```powershell
npm run test:scripts
```

Ainda não há testes independentes em `tests/api`.

### Atualizar o inventário HTML

Edite `docs/INVENTARIO_CENARIOS.md`, depois execute `npm run inventory`. Use `npm run inventory:check` para verificar a sincronização.

### Rodar com navegador visível

```powershell
npm run test:headed
```

### Abrir a interface do Playwright

```powershell
npm run test:ui
```

### Rodar somente no Chromium

```powershell
npm run test:chromium
```

### Validar TypeScript

```powershell
npm run typecheck
```

### Validar lint

```powershell
npm run lint
```

### Auditoria de vulnerabilidades

```powershell
npm run audit
```

### Abrir relatório HTML

```powershell
npm run report
```

## Relatórios e evidências

Ao rodar os testes, o projeto gera:

- relatório HTML em `playwright-report/`
- evidências em `test-results/`
- screenshots de falhas
- traces e contextos de erro

Esses artefatos ajudam a entender o que falhou antes de alterar o código dos testes.

## CI e qualidade

O workflow em `.github/workflows/playwright.yml` executa qualidade, auditoria de dependências e health check em jobs separados. O job `test` exige o sucesso dos três, executa o Playwright com um worker e publica os relatórios por sete dias.

A CI tenta novamente os testes que falham uma vez para diagnóstico, mas reprova a execução se um teste passar somente na nova tentativa.

As evidências podem conter dados exibidos pela aplicação, inclusive dados de outros usuários no ambiente compartilhado. Restrinja o acesso aos artefatos conforme a política do repositório e não use credenciais reais nos testes. Falhas esperadas aparecem separadamente no resumo e não representam defeitos corrigidos.

Alguns cenários estão marcados como falhas esperadas (`test.fail()`) para documentar defeitos conhecidos no frontend externo. Isso não significa que esses defeitos foram corrigidos nem que todos os cenários passaram.

## Dicas de solução de problemas

### O site não está acessível

Verifique as URLs manualmente:

```powershell
Invoke-WebRequest https://front.serverest.dev/login
Invoke-WebRequest https://serverest.dev/usuarios
```

### O navegador não foi instalado

```powershell
npx playwright install chromium
```

### Um teste falha de forma instável

Verifique:

- o relatório HTML
- o screenshot em `test-results/`
- o erro contextual
- a disponibilidade da API externa
- a criação do usuário dinâmico

## Mais informações

Consulte o guia detalhado em português em [docs/QA_GUIDE.md](docs/QA_GUIDE.md) para conhecer melhor a estrutura, as fixtures, os Page Objects e a estratégia de acessibilidade.

O [inventário de cenários](docs/INVENTARIO_CENARIOS.md) também está disponível em português.

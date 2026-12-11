# Inventário de cenários — ServeRest Playwright

**Referência dos cenários:** 07/12/2026.

**Escopo:** estrutura local e cenários automatizados disponíveis no projeto.

## Resumo

O projeto automatiza a interface do ServeRest usando Playwright e TypeScript. São **92 testes Playwright**: 90 E2E organizados em onze arquivos e dois testes de limpeza de fixtures, configurados para Chromium. Há ainda **3 testes de scripts** executados separadamente: **95 testes automatizados ao todo**.

## Relação dos testes com as partes do sistema

Cada teste E2E é contado uma única vez pela parte que valida principalmente. Fluxos podem passar por outras telas, como login e home, sem serem contados novamente.

| Parte do sistema | Testes E2E | Relação com a funcionalidade |
|---|---:|---|
| Login e sessão | 19 | 13 de login, 2 de acessibilidade e 4 de sessão e logout. |
| Cadastro público de usuários | 20 | 17 de cadastro e validação; 3 de acessibilidade nessa tela. |
| Cadastro administrativo de usuários | 17 | Cadastro, validação e conferência dos dados e perfil na lista de usuários. |
| Acesso administrativo de usuários | 3 | Proteção do cadastro e da lista para visitantes sem sessão ou usuários comuns. |
| Cadastro e acesso a produtos | 24 | Formulário, validações, listagem, imagem, teclado, exclusão e proteção de acesso. |
| Manutenção de usuários | 1 | Exclusão de um usuário criado pelo teste. |
| Pesquisa e lista de compras | 2 | Detalhes do produto e inclusão e limpeza da lista. |
| Home | 4 | 2 de acesso após login e 2 de acessibilidade na home. |
| **Total E2E** | **90** | Interface do ServeRest. |

O teste de navegação por teclado do formulário de produto está incluído nos testes de produtos. Alguns testes de listagem fazem parte dos fluxos de cadastro.

Além dos testes E2E, há **2 testes de fixtures** de limpeza, executados pelo Playwright, e **3 testes de scripts** para os relatórios e o inventário, executados pelo Node.js. Eles validam a automação, não uma tela do sistema. Não há testes independentes de API, compra ou carrinho.

## Distribuição por arquivo e tipo

| Área | Arquivo | Testes |
|---|---|---:|
| Login | [login.spec.ts](../tests/e2e/login.spec.ts) | 13 |
| Home | [home.spec.ts](../tests/e2e/home.spec.ts) | 2 |
| Cadastro público de usuários | [register-user.spec.ts](../tests/e2e/register-user.spec.ts) | 17 |
| Cadastro administrativo de usuários | [register-user-admin.spec.ts](../tests/e2e/register-user-admin.spec.ts) | 17 |
| Acesso administrativo de usuários | [register-user-access.spec.ts](../tests/e2e/register-user-access.spec.ts) | 3 |
| Cadastro de produtos | [register-product.spec.ts](../tests/e2e/register-product.spec.ts) e [register-product-access.spec.ts](../tests/e2e/register-product-access.spec.ts) | 22 |
| Acessibilidade | [accessibility.spec.ts](../tests/e2e/accessibility.spec.ts) | 7 |
| Gestão administrativa | [management.spec.ts](../tests/e2e/management.spec.ts) | 2 |
| Sessão e acesso | [session-and-access.spec.ts](../tests/e2e/session-and-access.spec.ts) | 5 |
| Pesquisa e lista de compras | [product-discovery-and-shopping-list.spec.ts](../tests/e2e/product-discovery-and-shopping-list.spec.ts) | 2 |
| Limpeza da fixture de usuário | [user-cleanup.spec.ts](../tests/fixtures/user-cleanup.spec.ts) | 1 |
| Limpeza de cadastros rastreados | [registration-cleanup.spec.ts](../tests/fixtures/registration-cleanup.spec.ts) | 1 |
| **Total** | | **92** |

**Implementado não significa aprovado.** Na execução local completa com configuração de CI e sem retries, iniciada em **07/12/2026 às 20h45 (UTC−3)**, 84 testes passaram e 8 apresentaram falhas esperadas, sem falhas inesperadas. Em uma repetição anterior, a API retornou HTTP 401 durante a preparação de um novo cenário; a causa não foi confirmada. Falhas esperadas não significam que os defeitos foram corrigidos.

| Área | Passaram | Falhas esperadas |
|---|---:|---:|
| Login | 13 | 0 |
| Home | 2 | 0 |
| Cadastro público de usuários | 17 | 0 |
| Cadastro administrativo de usuários | 17 | 0 |
| Acesso administrativo de usuários | 1 | 2 |
| Cadastro de produtos | 20 | 2 |
| Acessibilidade | 3 | 4 |
| Gestão, sessão e catálogo | 9 | 0 |
| Limpeza da fixture de usuário | 1 | 0 |
| Limpeza de cadastros rastreados | 1 | 0 |
| **Total** | **84** | **8** |

## Organização do projeto

| Local | Responsabilidade |
|---|---|
| [tests/e2e](../tests/e2e) | Cenários de interface, navegação e acessibilidade, organizados por funcionalidade. |
| [tests/api](../tests/api) | Pasta reservada para testes de API; atualmente contém apenas um README, sem arquivos de teste. |
| [tests/fixtures](../tests/fixtures) | Testes do ciclo de vida e da limpeza das fixtures compartilhadas; não são a implementação das fixtures. |
| [src/pages](../src/pages) | Page Objects que centralizam seletores e ações de login, home, cadastro de usuários, listagem de usuários e cadastro de produtos. |
| [src/fixtures/test.ts](../src/fixtures/test.ts) | Fixtures `user`, `trackUser` e `trackProduct`, responsáveis por preparar e limpar registros de teste. |
| [src/fixtures/test-records.ts](../src/fixtures/test-records.ts) | Fixtures compartilhadas `shopper` e `product` para cenários de gestão e catálogo. |
| [src/api/users.api.ts](../src/api/users.api.ts) | Cliente que cria usuários via `POST /usuarios` para preparar dados. É suporte aos testes E2E, não uma suíte de testes de API. |
| [src/api/products.api.ts](../src/api/products.api.ts) | Cliente para consultar produtos usados nas verificações E2E. |
| [src/data](../src/data) | Factories para gerar dados de usuários e produtos. O e-mail do usuário e o nome do produto usam UUID. |
| [src/config/env.ts](../src/config/env.ts) | Configuração das URLs da aplicação e da API. |
| [playwright.config.ts](../playwright.config.ts) | Configura navegador, workers, timeouts, retries e relatórios. |
| [.github/workflows/playwright.yml](../.github/workflows/playwright.yml) | Pipeline de verificação dos serviços e execução dos testes. |
| [scripts/generate-github-summary.mjs](../scripts/generate-github-summary.mjs) | Produz um resumo dos resultados no GitHub Actions. |
| [scripts/generate-github-summary.test.mjs](../scripts/generate-github-summary.test.mjs) | Testa separadamente a classificação dos resultados no resumo. |
| [docs/QA_GUIDE.md](QA_GUIDE.md) | Guia de instalação, execução e manutenção dos testes. |

### Dados e reset noturno

O ambiente ServeRest é externo e **apaga os dados à noite, inclusive usuários**. Os testes usam dados gerados para cada execução; não devem depender de contas ou produtos de dias anteriores. As fixtures tentam limpar os registros próprios por ID, inclusive os cadastros rastreados pela interface, e fecham seus contextos mesmo em caso de falha. Uma interrupção abrupta ou uma criação concluída depois da consulta de limpeza pode deixar registros até o reset.

## Cenários implementados

### 1. Login — 13 testes

Fonte: [login.spec.ts](../tests/e2e/login.spec.ts).

1. Login de usuário normal e navegação para a home.
2. Login de administrador e navegação para a home.
3. Login com e-mail e senha vazios, verificando os alertas dos dois campos.
4. Login com e-mail vazio, verificando o alerta correspondente.
5. Login com senha vazia, verificando o alerta correspondente.
6. Tentativa com e-mail e senha inválidos.
7. Tentativa com e-mail inválido e senha de um usuário criado para o teste.
8. Tentativa com e-mail de um usuário criado para o teste e senha inválida.
9. Exibição da tela de login e dos controles esperados.
10. Tipos dos campos de e-mail e senha.
11. Tentativa com formato de e-mail inválido.
12. Preservação dos valores dos campos após tentativa malsucedida.
13. Envio das credenciais com a tecla Enter.

Credenciais inválidas são verificadas pela mensagem de erro e pela permanência na rota; o formato inválido é verificado pela validação nativa do campo.

### 2. Home — 2 testes

Fonte: [home.spec.ts](../tests/e2e/home.spec.ts).

1. Usuário normal alcança a home após login.
2. Administrador alcança a home após login.

Esses testes validam a rota da home. Existem testes de login semelhantes, mas eles são contabilizados separadamente pelo runner.

### 3. Cadastro público de usuários — 17 testes

Fonte: [register-user.spec.ts](../tests/e2e/register-user.spec.ts).

1. Cadastro de usuário normal com redirecionamento para a home.
2. Login com usuário normal recém-cadastrado.
3. Cadastro de administrador com redirecionamento para a home.
4. Cadastro com nome contendo acentos e caracteres especiais, verificando a navegação para a home.
5. Exibição da tela de cadastro e dos controles esperados.
6. Tipos e atributos `name` dos campos.
7. Todos os campos vazios, com os alertas de nome, e-mail e senha.
8. Nome vazio, com o alerta correspondente.
9. E-mail vazio, com o alerta correspondente.
10. Senha vazia, com o alerta correspondente.
11. Formato de e-mail inválido, verificando a validação nativa do campo.
12. E-mail duplicado, verificando a mensagem apresentada.
13. Preservação dos valores submetidos após erro de e-mail duplicado.
14. Marcar e desmarcar a opção de administrador.
15. Navegação para a tela de login.
16. Envio do formulário com Enter.
17. Campo de senha com tipo `password`.

O teste de nome acentuado da tela pública confirma o redirecionamento; ele não consulta a persistência exata do nome.

### 4. Cadastro de usuários pela área administrativa — 17 testes

Fonte: [register-user-admin.spec.ts](../tests/e2e/register-user-admin.spec.ts).

1. Cadastrar usuário normal e verificar seus dados na listagem.
2. Cadastrar administrador e verificar seus dados e perfil na listagem.
3. Cadastrar nome acentuado e verificar sua preservação na listagem.
4. Fazer login com usuário normal recém-cadastrado.
5. Exibir os controles da tela administrativa de cadastro.
6. Verificar tipos e atributos `name` dos campos.
7. Todos os campos vazios, com os alertas de nome, e-mail e senha.
8. Nome vazio, com o alerta correspondente.
9. E-mail vazio, com o alerta correspondente.
10. Senha vazia, com o alerta correspondente.
11. Formato de e-mail inválido, verificando a validação nativa do campo.
12. E-mail duplicado, verificando a mensagem apresentada.
13. Preservação dos valores após erro de e-mail duplicado, incluindo a opção de administrador.
14. Marcar e desmarcar a opção de administrador.
15. Navegar do cadastro administrativo para a lista de usuários.
16. Enviar o formulário com Enter e verificar o usuário na lista.
17. Campo de senha com tipo `password`.

Nos cadastros bem-sucedidos validados na lista, [UsersListPage](../src/pages/users-list.page.ts) verifica a rota, o cabeçalho e a linha correspondente ao e-mail, incluindo nome, e-mail, senha e valor `true` ou `false` da coluna Administrador. A coluna Ações não é validada.

### 5. Acesso às rotas administrativas de usuários — 3 testes

Fonte: [register-user-access.spec.ts](../tests/e2e/register-user-access.spec.ts).

1. Sem autenticação, acessar diretamente as rotas administrativas de cadastro e listagem e verificar redirecionamento para login.
2. Com usuário normal, verificar que o formulário administrativo de cadastro não é exposto — **falha esperada**.
3. Com usuário normal, verificar que a lista administrativa de usuários não é exposta — **falha esperada**.

As duas últimas expectativas estão marcadas com `test.fail()` após login e navegação: o frontend público permitiu os acessos indevidos. As falhas esperadas não reprovam a execução e não indicam que os defeitos foram corrigidos.

### 6. Cadastro de produtos — 22 testes

Fontes: [register-product.spec.ts](../tests/e2e/register-product.spec.ts) e [register-product-access.spec.ts](../tests/e2e/register-product-access.spec.ts).

Os cinco cenários de campos obrigatórios autenticam um administrador criado para o próprio teste e verificam a permanência na rota de cadastro.

1. Todos os campos obrigatórios vazios: verificar os quatro alertas de nome, preço, descrição e quantidade.
2. Nome vazio, com os demais valores preenchidos: esperar somente o alerta de nome obrigatório.
3. Preço vazio, com os demais valores preenchidos: esperar somente o alerta de preço obrigatório.
4. Descrição vazia, com os demais valores preenchidos: esperar somente o alerta de descrição obrigatória.
5. Quantidade vazia, com os demais valores preenchidos: esperar somente o alerta de quantidade obrigatória.

6. Cadastro sem imagem e verificação dos dados na listagem.
7. Cadastro com imagem e verificação do nome do arquivo após atualizar a listagem.
8. Cadastro com preço mínimo de 1 e quantidade zero.
9. Preservação de acentos no nome e na descrição.
10. Navegação para o formulário pelo cartão da home; os demais cenários administrativos usam o menu.
11. Nome duplicado: alerta, preservação dos valores e ausência de outro registro.
12. Correção do nome ausente e tentativa de concluir o cadastro — **falha esperada**.
13. Rejeição de preço zero.
14. Rejeição de preço negativo.
15. Rejeição de quantidade negativa.
16. Rejeição de preço decimal pela validação nativa.
17. Rejeição de quantidade decimal pela validação nativa.
18. Envio do formulário com Enter.
19. Duplo clique no envio sem criação de produto duplicado.
20. Rótulos e ordem de navegação por teclado nos controles do formulário.
21. Acesso sem autenticação redirecionado para login.
22. Usuário normal não deve ter acesso ao formulário administrativo — **falha esperada**.

Na execução de 24/11/2026, **20 passaram e 2 falharam**: ao corrigir o nome, o formulário apresentou alertas de outros campos que continuavam visualmente preenchidos; um usuário normal conseguiu abrir o formulário administrativo. Ambas as falhas foram reproduzidas e os cenários foram posteriormente marcados com `test.fail()`. Nessa execução, os cinco cenários de obrigatoriedade passaram.

O teste de imagem verifica apenas o nome do arquivo exibido na listagem, não o armazenamento ou a recuperação do conteúdo. Formatos e limites de imagem não foram especificados. Unicidade do nome e limites numéricos seguem o contrato publicado em `https://serverest.dev/swagger.json`.

### 7. Acessibilidade — 7 testes

Fonte: [accessibility.spec.ts](../tests/e2e/accessibility.spec.ts).

1. Análise automatizada Axe WCAG 2.0 A/AA na tela de login — marcada com `test.fail()` por violações conhecidas.
2. Análise Axe WCAG 2.0 A/AA no cadastro público — marcada com `test.fail()`.
3. Análise Axe WCAG 2.0 A/AA na home autenticada — marcada com `test.fail()`.
4. Nomes acessíveis e alcance por teclado dos controles de login.
5. Nomes acessíveis e alcance por teclado dos controles de cadastro público.
6. Home autenticada: verificar que pelo menos um controle é alcançado por teclado.
7. Acesso por teclado ao controle de login na tela de cadastro — marcado com `test.fail()` porque o frontend foi identificado sem elemento focável para esse controle.

`test.fail()` significa que o Playwright **espera que o cenário falhe**; não significa que a aplicação passou na verificação. Além desses testes de acessibilidade, quatro cenários de autorização e produtos também estão marcados como falhas esperadas. Se um cenário marcado passar, o Playwright reporta sucesso inesperado.

### 8. Gestão, sessão e catálogo — 9 testes

1. Excluir pela listagem administrativa um usuário criado para o teste e confirmar sua ausência na API.
2. Excluir pela listagem administrativa um produto criado para o teste e confirmar sua ausência na API.
3. Manter a sessão de um usuário normal ao atualizar a home.
4. Fazer logout como usuário normal e confirmar que a lista administrativa de produtos exige login.
5. Manter a sessão de um administrador ao atualizar a home.
6. Fazer logout como administrador e confirmar que a lista administrativa de produtos exige login.
7. Redirecionar uma visita sem sessão à lista administrativa de produtos para o login.
8. Pesquisar um produto próprio e verificar nome, preço, quantidade e descrição em seus detalhes.
9. Adicionar um produto próprio à lista de compras e limpar a lista.

Os registros são criados durante o teste e removidos pelas fixtures; os testes não excluem registros de terceiros.

- Cenários 1–2: [management.spec.ts](../tests/e2e/management.spec.ts).
- Cenários 3–7: [session-and-access.spec.ts](../tests/e2e/session-and-access.spec.ts).
- Cenários 8–9: [product-discovery-and-shopping-list.spec.ts](../tests/e2e/product-discovery-and-shopping-list.spec.ts).

### 9. Limpeza das fixtures — 2 testes Playwright

Fontes: [user-cleanup.spec.ts](../tests/fixtures/user-cleanup.spec.ts) e [registration-cleanup.spec.ts](../tests/fixtures/registration-cleanup.spec.ts).

1. Criar um usuário pela fixture e verificar pela API, após o teste, que ele foi removido.
2. Criar usuário e produto rastreados, rejeitar identificadores fora do padrão e verificar sua remoção após o teste.

### 10. Testes de scripts — 3 testes

Fontes: [generate-github-summary.test.mjs](../scripts/generate-github-summary.test.mjs) e [generate-inventory.test.mjs](../scripts/generate-inventory.test.mjs).

1. Verificar que o resumo contabiliza separadamente aprovação, falha esperada, sucesso inesperado, falha, flaky e teste ignorado.
2. Verificar que o inventário é renderizado com navegação, tabelas, cenários expansíveis e conteúdo HTML escapado.
3. Garantir que o inventário gerado seja o mesmo com quebras de linha de Windows ou Unix.

Esses testes usam o runner nativo do Node.js. **Não fazem parte dos 92 testes Playwright** nem são executados por `npm test`; são executados separadamente na CI por `npm run test:scripts`.

## Configuração, execução e CI

- **Navegador:** Chromium, em um único projeto do Playwright.
- **Concorrência:** um worker local e na CI.
- **Timeouts:** 30 segundos por teste, 5 segundos por asserção, 10 segundos por ação e 15 segundos para navegação.
- **CI:** uma nova tentativa em caso de falha; um teste que passa apenas após retry é tratado como flaky e faz a execução falhar.
- **Evidências:** saída em lista, HTML, JUnit e JSON; screenshot em falhas e trace na primeira tentativa repetida.
- **Pipeline:** jobs independentes de qualidade, auditoria de dependências e health check; o job `test` exige os três, usa Node 22.20.0, instala Chromium, executa os testes e publica o resumo e as evidências.
- **Segurança:** actions fixadas por SHA, checkout sem credenciais persistentes e health check sem imprimir o corpo das respostas. Os artefatos são retidos por sete dias e podem conter dados da aplicação compartilhada; o acesso deve ser restrito conforme a política do repositório.
- **Concorrência entre execuções:** um worker limita apenas cada execução; branches e PRs diferentes ainda podem usar o serviço ao mesmo tempo.
- **Inventário:** este Markdown é a fonte; `npm run inventory` atualiza o HTML e `npm run inventory:check` verifica se ele está sincronizado.
- **Resumo da pipeline:** falhas esperadas são contabilizadas separadamente dos testes aprovados e das falhas inesperadas.
- **Dependências externas:** a execução requer acesso ao frontend e à API configurados; uma verificação de disponibilidade não garante que todas as operações de cadastro funcionarão.

Comandos na raiz do projeto:

| Objetivo | Comando |
|---|---|
| Todos os testes | `npm test` |
| Testes E2E | `npm run test:e2e` |
| Login | `npm run test:login` |
| Cadastro de usuários e acesso administrativo | `npm run test:register:user` |
| Cadastro de produtos | `npm run test:register:product` |
| Acessibilidade | `npm run test:a11y` |
| Verificar tipos / lint | `npm run typecheck` / `npm run lint` |
| Abrir relatório HTML | `npm run report` |
| Testar scripts separadamente | `npm run test:scripts` |
| Gerar / verificar inventário HTML | `npm run inventory` / `npm run inventory:check` |

A pasta [tests/api](../tests/api) não contém cenários executáveis. Os clientes de API são usados como suporte aos testes E2E.

## Limitações e próximos pontos de atenção

- A suíte depende do ambiente público compartilhado; indisponibilidade, concorrência de outras execuções e o reset noturno podem afetar os resultados.
- O acesso de usuário normal às três rotas administrativas e a correção de formulário de produto falharam em 24/11/2026; os quatro cenários estão marcados como falhas esperadas, sem corrigir a aplicação.
- Uma falha diferente ocorrida depois de uma marcação `test.fail()` também pode ser classificada como esperada; examine as evidências do relatório.
- Regras de borda de cadastro de usuários, como limites de tamanho e tratamento de espaços, dependem de requisitos confirmados e não estão cobertas aqui.
- Não há neste inventário cenários de compra ou carrinho implementados.
- A análise Axe automatizada não garante, por si só, conformidade integral de acessibilidade.

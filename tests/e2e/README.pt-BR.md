# Testes E2E

**Idiomas / Languages:** Português | [English](README.md)

Organize os cenários de navegador por funcionalidade e fluxo, usando nomes como `register-user.spec.ts`, `register-user-admin.spec.ts` e `register-user-access.spec.ts`. Use os Page Objects de `src/pages` e crie dados dinamicamente pela API, sem depender de usuários persistentes.

## Page Object Model

O Page Object concentra os seletores e as interações com a interface. Um spec deve descrever o comportamento validado, sem repetir detalhes dos locators.

Page Objects atuais:

- `LoginPage`: abre a tela de login, envia credenciais pelo botão ou teclado e verifica a rota de login.
- `RegisterPage`: abre o cadastro, cadastra usuários comuns ou administradores e navega para o login.
- `AdminRegisterPage`: envia cadastros pela área administrativa.
- `UsersListPage`: verifica na listagem o nome, e-mail, senha e perfil do usuário cadastrado pelo administrador.
- `ProductRegisterPage`: preenche o cadastro de produtos e valida erros de campos obrigatórios.
- `ProductsListPage`: verifica os dados de um produto na listagem administrativa.
- `HomePage`: abre as telas de cadastro administrativo a partir da home.

Ao adicionar uma tela:

1. Crie um Page Object em `src/pages`.
2. Mantenha os locators privados na classe.
3. Use nomes que representem ações do usuário, como `open`, `submit` ou `goToLogin`.
4. Mantenha as asserções no spec, exceto quando representarem o estado de carregamento do Page Object.
5. Prefira `data-testid`, papéis acessíveis e placeholders estáveis a classes CSS ou posições no DOM.

## Organização dos testes

Mantenha cada spec focado em uma funcionalidade ou fluxo:

- `management.spec.ts`: exclusão administrativa de usuários e produtos de teste.
- `session-and-access.spec.ts`: persistência de sessão, logout e acesso sem autenticação.
- `product-discovery-and-shopping-list.spec.ts`: detalhes de produtos e comportamento da lista de compras.

Os registros compartilhados desses cenários são preparados por `src/fixtures/test-records.ts`. As implementações das fixtures ficam em `src/fixtures`; os testes que verificam sua limpeza ficam em `tests/fixtures`.

## Dados de teste

Use `createUserData()` nos cenários de cadastro. Use a fixture `user` quando um teste precisar de um usuário já existente, como no login ou na validação de e-mail duplicado.

Não compartilhe credenciais entre testes. Cada teste deve criar ou receber seus próprios dados para evitar dependência da ordem de execução e dos workers.

Os testes de cadastro pela área administrativa usam uma fixture que cria um administrador e usuários gerados dinamicamente; eles verificam os cadastros bem-sucedidos na listagem, incluindo o valor de `Administrador`. Usuários e produtos criados pela interface são rastreados e removidos pelas fixtures de limpeza. Os cenários de produto criam um novo administrador e dados de produto únicos.

O ambiente externo apaga os dados à noite, inclusive usuários. Não dependa do reset para a limpeza rotineira: as fixtures tentam remover apenas os registros criados pelo teste; o reset noturno é uma proteção adicional para registros deixados por uma execução interrompida.

Ao testar um campo ausente, os demais valores são válidos e apenas o alerta obrigatório desse campo é esperado. Alertas de validação inesperados fazem o cenário falhar, em vez de serem ignorados.

O cenário de imagem verifica o nome do arquivo exibido após atualizar a listagem, não o conteúdo armazenado. A unicidade do nome do produto e os limites numéricos seguem o contrato OpenAPI público do ServeRest.

## Validação de cadastro e autorização

Os cenários de campos obrigatórios verificam as mensagens visíveis correspondentes, e e-mails malformados são verificados pela validação nativa do navegador. As rotas administrativas de cadastro e listagem também são testadas sem sessão e com usuário comum.

O frontend público do ServeRest permite que um usuário comum abra as rotas administrativas de cadastro e listagem de usuários. Os dois cenários de autorização são marcados com `test.fail()` após login e navegação. Não tente criar um administrador por esse caminho não autorizado nos testes.

Em 24/11/2026, os testes de produto também identificaram que o formulário de cadastro era exposto a um usuário comum e que o cadastro não era concluído após corrigir um nome ausente. Ambos os cenários são marcados com `test.fail()` após a preparação; o teste de autorização não envia um produto como usuário comum. Falhas esperadas não corrigem os defeitos nem reprovam a execução. Remova as marcações quando a aplicação for corrigida; o Playwright informa um sucesso inesperado se o cenário marcado passar.

## Asserções e estabilidade

- Prefira asserções do Playwright que aguardam o estado da interface, como `toHaveURL`, `toBeVisible` e `toHaveValue`.
- Verifique rotas completas, incluindo um limite de caminho, para evitar aprovação em uma rota diferente com um trecho coincidente.
- Evite `waitForTimeout`; aguarde um estado observável.
- Valide o resultado de negócio, não apenas a conclusão de um clique.
- Deixe explícito qual campo ou combinação é inválida nos cenários negativos.
- Se um teste depender da API externa, verifique se a falha ocorreu na preparação dos dados ou no fluxo de interface.
- Mantenha um worker enquanto os testes compartilharem o ambiente público do ServeRest. A CI tenta novamente uma vez para diagnóstico, mas falha se um teste passar apenas na nova tentativa; retries podem criar usuários temporários adicionais antes do reset noturno.

## Cenários de acessibilidade

As verificações de acessibilidade ficam em `accessibility.spec.ts`. Elas combinam regras Axe com verificações de teclado e nomes acessíveis. Não remova uma asserção que falha apenas para fazer a pipeline passar; identifique primeiro se o defeito pertence a este projeto de testes ou ao frontend externo.

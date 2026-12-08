# TaskFlow — Gerenciador de Tarefas

> Projeto acadêmico individual de Front-End (Atividade 08) — HTML5, CSS3 e JavaScript puro.

O **TaskFlow** é um gerenciador de tarefas simples, moderno e responsivo, criado para organizar
compromissos do dia a dia. Tudo acontece no navegador: não há servidor, banco de dados ou
dependências externas.

---

## 1. Objetivo

Permitir que o usuário:

- cadastre tarefas com título, descrição e prioridade;
- conclua, edite e exclua tarefas com segurança;
- filtre e pesquise a lista rapidamente;
- acompanhe o progresso por meio de contadores e barra de progresso;
- mantenha suas tarefas salvas no navegador, mesmo após fechar a aba.

---

## 2. Tecnologias utilizadas

| Tecnologia | Uso no projeto |
|------------|----------------|
| **HTML5** | Estrutura semântica: `header`, `main`, `section`, `form`, `ul`, `dialog`, rótulos (`label`) e atributos de acessibilidade (`aria-*`). |
| **CSS3** | Variáveis CSS, temas claro/escuro, `flexbox` e `grid`, animações, layout responsivo com *media queries* e suporte a `prefers-reduced-motion`. |
| **JavaScript puro (ES5+)** | Manipulação do DOM, eventos, `LocalStorage`, validação de campos e renderização dinâmica da interface. |

**Não foram utilizados:** frameworks (React, Vue, Bootstrap...), bibliotecas externas, banco de dados
ou qualquer backend. O projeto funciona abrindo o `index.html` diretamente no navegador.

---

## 3. Funcionalidades

### Obrigatórias
- **Adicionar tarefas** por meio do formulário principal.
- **Visualizar tarefas** em uma lista dinâmica.
- **Concluir tarefas** marcando a caixa de seleção ao lado do título.
- **Excluir tarefas** com confirmação antes da remoção.
- **Atualização dinâmica da interface**: qualquer ação reflete na tela sem recarregar a página.

### Adicionais
- **Editar tarefas** (título e prioridade) pelo botão de lápis.
- **Prioridades**: baixa, média e alta, cada uma com selo colorido próprio.
- **Filtros**: Todas, Pendentes e Concluídas.
- **Pesquisa** em tempo real por título ou descrição.
- **Contadores**: total, pendentes e concluídas.
- **Barra de progresso** com o percentual de tarefas concluídas.
- **Salvamento com LocalStorage**, mantendo as tarefas ao recarregar a página.
- **Tema claro e escuro**, com a preferência também salva no navegador.
- **Validação de campos vazios**, com mensagem de erro acessível (`role="alert"`).
- **Confirmação de exclusão** por meio do elemento nativo `<dialog>`.

---

## 4. Estrutura do projeto

```
TaskFlow/
├── index.html      # Estrutura semântica da página
├── style.css       # Estilos, temas e layout responsivo
├── script.js       # Toda a lógica da aplicação
├── README.md       # Documentação do projeto
└── assets/
    └── favicon.svg # Ícone da aplicação (SVG)
```

---

## 5. Como executar

### Opção 1 — Abrir diretamente (mais simples)
1. Baixe/clique nos arquivos do projeto.
2. Dê duplo clique em `index.html`.
3. O projeto abre diretamente no navegador padrão.

### Opção 2 — Servidor local (recomendado para testar o LocalStorage)
Abra um terminal dentro da pasta do projeto e execute:

```bash
# Python 3
python -m http.server 8000

# ou Node.js
npx serve .
```

Depois acesse `http://localhost:8000` no navegador.

### Opção 3 — GitHub Pages
1. Envie os arquivos para um repositório no GitHub (na raiz ou em uma pasta).
2. Em **Settings → Pages**, escolha a branch e a pasta (`/root` ou `/docs`).
3. O site será publicado em `https://<usuario>.github.io/<repositorio>/`.

> O projeto usa apenas caminhos **relativos** (`style.css`, `script.js`, `assets/favicon.svg`),
> portanto funciona nas páginas do GitHub sem ajustes adicionais.

---

## 6. Como funciona (principais funções do `script.js`)

| Função | Responsabilidade |
|--------|------------------|
| `iniciar()` | Ponto de entrada: carrega o tema, as tarefas salvas e registra os eventos. |
| `carregarTarefas()` / `salvarTarefas()` | Lê e grava o array de tarefas no `LocalStorage` (chave `taskflow.tarefas`), com `try/catch` para tolerar bloqueios de armazenamento. |
| `alternarTema()` / `aplicarTema()` | Troca o atributo `data-theme` do `<html>`, alternando entre as variáveis CSS dos temas claro e escuro. |
| `adicionarTarefa()` | Valida o título, cria o objeto da tarefa e a insere no topo da lista. |
| `mostrarErroTitulo()` / `limparErroTitulo()` | Controlam a mensagem de erro do campo obrigatório. |
| `renderizar()` | Redesenha a lista inteira (padrão simples e previsível para iniciantes). |
| `obterTarefasVisiveis()` | Aplica o filtro e a pesquisa antes de desenhar os itens. |
| `criarItemTarefa()` | Monta o `<li>` de cada tarefa: checkbox, título, descrição, selo de prioridade e botões. |
| `alternarConclusao()` | Marca/desmarca a tarefa e salva a alteração. |
| `abrirEdicao()` / `salvarEdicao()` | Abre o formulário inline de edição e grava as mudanças. |
| `solicitarExclusao()` / `removerTarefa()` | Abre o `<dialog>` de confirmação e remove a tarefa quando o usuário confirma. |
| `atualizarContadores()` | Atualiza os números e a largura da barra de progresso. |
| `atualizarEstadoVazio()` | Mostra a mensagem de "nenhuma tarefa" com textos diferentes para lista vazia, filtro ou pesquisa sem resultados. |
| `gerarId()` / `formatarData()` | Funções auxiliares para identificar tarefas e exibir datas em `pt-BR`. |

### Segurança na exibição de textos

Todo texto digitado pelo usuário (título e descrição) é inserido com **`textContent`**, nunca com
`innerHTML`. Isso impede que um conteúdo como `<script>...</script>` ou HTML malicioso seja
interpretado pelo navegador. O `innerHTML` aparece apenas em dois ícones SVG **fixos**, escritos
pelo desenvolvedor dentro do próprio código.

---

## 7. Acessibilidade e boas práticas

- Link “Pular para o conteúdo principal” e `aria-label` em todos os botões de ícone.
- Formulário com `label` ligado a cada campo e mensagens de erro com `role="alert"`.
- Filtros com `aria-pressed` para informar o estado ativo aos leitores de tela.
- Barra de progresso com `role="progressbar"` e `aria-valuenow` atualizado.
- Regionais de contadores e lista com `aria-live="polite"`.
- Foco visível (`outline`) em todos os elementos interativos e suporte a `prefers-reduced-motion`.
- Diálogo nativo `<dialog>`, que já oferece foco preso, fechamento com `Esc` e papel acessível.

---

## 8. Testes realizados

Os testes abaixo foram executados de forma automatizada com o **Chrome headless** (via DevTools
Protocol, sem instalar nada no projeto) e conferidos com capturas de tela em desktop e celular.

- [x] Página carrega com o título correto e todos os elementos principais presentes.
- [x] Bloqueio de campos vazios: mensagem de erro exibida e nenhum item criado.
- [x] Cadastro de tarefas com título, descrição e as três prioridades.
- [x] Selos de prioridade e ordem da lista (tarefa mais recente no topo).
- [x] Textos do usuário exibidos com segurança (`textContent`): um título contendo
      `<img src=x onerror=alert(1)>` **não** cria elementos HTML no DOM.
- [x] Conclusão e reabertura de tarefas (checkbox).
- [x] Edição de título e prioridade; edição com título vazio é bloqueada.
- [x] Exclusão com confirmação: **Cancelar** mantém a tarefa e **Confirmar** remove a tarefa.
- [x] Filtros “Todas”, “Pendentes” e “Concluídas” com indicação do filtro ativo (`aria-pressed`).
- [x] Pesquisa por título e por descrição, incluindo busca sem resultado (estado vazio).
- [x] Contadores e barra de progresso coerentes (ex.: 3 tarefas = 33%).
- [x] Persistência no `LocalStorage` após recarregar a página (tarefas, contadores e tema).
- [x] Alternância de tema claro/escuro e persistência da preferência.
- [x] Nenhum erro de JavaScript no console durante todos os testes.
- [x] Layout sem rolagem horizontal em 375 px (celular) e 1024 px (tablet).
- [x] Conferência visual das telas escura, clara, móvel e do diálogo de confirmação.

### Testes que ainda exigem verificação manual

- [ ] Navegação completa por teclado (Tab, Enter, Espaço e `Esc` no diálogo) em cada navegador.
- [ ] Teste em navegadores antigos sem suporte a `<dialog>` e `color-mix()`.
- [ ] Leitores de tela (NVDA, VoiceOver) em Windows, macOS, Android e iOS.
- [ ] Abertura direta por `file://` em navegadores que restringem o `LocalStorage` (a aplicação
      exibe um aviso e continua funcionando durante a sessão).
- [ ] Publicação no GitHub Pages e conferência dos caminhos dos arquivos após o deploy.
- [ ] Teste com zoom do navegador em 200% e em diferentes densidades de tela.

---

## 9. Autor

Projeto desenvolvido como atividade acadêmica individual de Front-End (Atividade 08).

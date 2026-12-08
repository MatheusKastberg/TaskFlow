/* =========================================================================
   TaskFlow — Gerenciador de Tarefas
   script.js — toda a lógica da aplicação em JavaScript puro.

   Organização do arquivo:
   1. Constantes e estado da aplicação
   2. Inicialização (eventos)
   3. Armazenamento (LocalStorage)
   4. Tema claro/escuro
   5. Formulário: adicionar e validar tarefas
   6. Listagem e renderização das tarefas
   7. Ações: concluir, editar e excluir
   8. Filtros e pesquisa
   9. Estatísticas e barra de progresso
   10. Funções auxiliares (datas, ícones, IDs)
   ========================================================================= */

'use strict';

/* ---------- 1. CONSTANTES E ESTADO ------------------------------------ */

/* Chaves usadas no LocalStorage. Prefixar com o nome do app evita conflitos. */
const CHAVE_TAREFAS = 'taskflow.tarefas';
const CHAVE_TEMA = 'taskflow.tema';

/* Objeto que guarda tudo que a interface precisa saber.
   Um único lugar para o estado facilita entender e manter o código. */
const estado = {
  tarefas: [],       // Lista de tarefas carregada do LocalStorage
  filtro: 'todas',   // 'todas' | 'pendentes' | 'concluidas'
  busca: '',         // Texto digitado no campo de pesquisa
  idParaExcluir: null // ID da tarefa que está aguardando confirmação
};

/* Referências dos elementos do HTML usados pelo JavaScript.
   Busca uma única vez e evita repetir document.getElementById.
   Observação: o script é carregado com o atributo "defer" no index.html,
   por isso o HTML já está pronto quando estas linhas são executadas. */
const elementos = {
  formulario: document.getElementById('formularioTarefa'),
  campoTitulo: document.getElementById('campoTitulo'),
  campoDescricao: document.getElementById('campoDescricao'),
  campoPrioridade: document.getElementById('campoPrioridade'),
  erroTitulo: document.getElementById('erroTitulo'),
  botaoTema: document.getElementById('botaoTema'),
  listaTarefas: document.getElementById('listaTarefas'),
  estadoVazio: document.getElementById('estadoVazio'),
  estadoVazioTitulo: document.getElementById('estadoVazioTitulo'),
  estadoVazioTexto: document.getElementById('estadoVazioTexto'),
  contadorTotal: document.getElementById('contadorTotal'),
  contadorPendentes: document.getElementById('contadorPendentes'),
  contadorConcluidas: document.getElementById('contadorConcluidas'),
  contadorExibidas: document.getElementById('contadorExibidas'),
  barraProgresso: document.getElementById('barraProgresso'),
  preenchimentoProgresso: document.getElementById('preenchimentoProgresso'),
  textoProgresso: document.getElementById('textoProgresso'),
  campoBusca: document.getElementById('campoBusca'),
  avisoArmazenamento: document.getElementById('avisoArmazenamento'),
  dialogoExclusao: document.getElementById('dialogoExclusao'),
  nomeTarefaDialogo: document.getElementById('nomeTarefaDialogo')
};

/* Nomes e textos exibidos para cada prioridade. */
const PRIORIDADES = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta'
};

/* Ícones em SVG (conteúdo fixo, escrito pelo desenvolvedor — nunca dados do usuário). */
const ICONES = {
  editar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
          'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>',
  excluir: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
           'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
           '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path>' +
           '<path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>'
};

/* ---------- 2. INICIALIZAÇÃO ------------------------------------------ */

/* Função executada quando a página termina de carregar (script tem "defer"). */
function iniciar() {
  aplicarTema(carregarTema());
  estado.tarefas = carregarTarefas();
  registrarEventos();
  renderizar();
}

/* Registra todos os ouvintes de eventos da aplicação. */
function registrarEventos() {
  // Envio do formulário de nova tarefa
  elementos.formulario.addEventListener('submit', adicionarTarefa);

  // Troca de tema
  elementos.botaoTema.addEventListener('click', alternarTema);

  // Botões de filtro (Todas / Pendentes / Concluídas)
  const botoesFiltro = document.querySelectorAll('.filtro');
  botoesFiltro.forEach(function (botao) {
    botao.addEventListener('click', function () {
      aplicarFiltro(botao.dataset.filtro);
    });
  });

  // Pesquisa em tempo real
  elementos.campoBusca.addEventListener('input', function (evento) {
    estado.busca = evento.target.value.trim().toLowerCase();
    renderizar();
  });

  // Confirmação de exclusão (o <dialog> devolve o valor do botão clicado)
  elementos.dialogoExclusao.addEventListener('close', function (evento) {
    if (evento.target.returnValue === 'confirmar' && estado.idParaExcluir) {
      removerTarefa(estado.idParaExcluir);
    }
    estado.idParaExcluir = null;
  });

  // Limpa o alerta de erro quando o usuário começa a digitar
  elementos.campoTitulo.addEventListener('input', function () {
    limparErroTitulo();
  });
}

/* ---------- 3. ARMAZENAMENTO (LOCALSTORAGE) -------------------------- */

/* Lê as tarefas salvas no navegador. Se houver erro, devolve uma lista vazia. */
function carregarTarefas() {
  try {
    const dados = localStorage.getItem(CHAVE_TAREFAS);
    if (!dados) {
      return [];
    }
    const tarefas = JSON.parse(dados);
    // Garante que o que volta do armazenamento é realmente uma lista de tarefas
    return Array.isArray(tarefas) ? tarefas : [];
  } catch (erro) {
    console.warn('Não foi possível ler as tarefas salvas.', erro);
    mostrarAvisoArmazenamento();
    return [];
  }
}

/* Salva a lista atual de tarefas no navegador. */
function salvarTarefas() {
  try {
    localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(estado.tarefas));
    return true;
  } catch (erro) {
    console.warn('Não foi possível salvar as tarefas.', erro);
    mostrarAvisoArmazenamento();
    return false;
  }
}

/* Mostra um aviso amigável quando o navegador bloqueia o armazenamento. */
function mostrarAvisoArmazenamento() {
  if (elementos.avisoArmazenamento) {
    elementos.avisoArmazenamento.hidden = false;
  }
}

/* ---------- 4. TEMA CLARO/ESCURO -------------------------------------- */

/* Recupera o tema salvo; se não houver, usa o escuro como padrão. */
function carregarTema() {
  try {
    return localStorage.getItem(CHAVE_TEMA) || 'dark';
  } catch (erro) {
    return 'dark';
  }
}

/* Aplica o tema escolhido na página (atributo data-theme no <html>). */
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  const temaEscuro = tema === 'dark';
  elementos.botaoTema.setAttribute('aria-label', temaEscuro ? 'Alternar para o tema claro' : 'Alternar para o tema escuro');
}

/* Alterna entre os temas e salva a preferência. */
function alternarTema() {
  const temaAtual = document.documentElement.getAttribute('data-theme');
  const novoTema = temaAtual === 'dark' ? 'light' : 'dark';
  aplicarTema(novoTema);
  try {
    localStorage.setItem(CHAVE_TEMA, novoTema);
  } catch (erro) {
    console.warn('Não foi possível salvar a preferência de tema.', erro);
  }
}

/* ---------- 5. FORMULÁRIO: ADICIONAR E VALIDAR ------------------------ */

/* Valida os campos e cria a tarefa quando o formulário é enviado. */
function adicionarTarefa(evento) {
  evento.preventDefault();

  const titulo = elementos.campoTitulo.value.trim();
  const descricao = elementos.campoDescricao.value.trim();
  const prioridade = elementos.campoPrioridade.value;

  // Validação: o título é obrigatório
  if (titulo === '') {
    mostrarErroTitulo('Informe o título da tarefa.');
    elementos.campoTitulo.focus();
    return;
  }
  limparErroTitulo();

  const novaTarefa = {
    id: gerarId(),
    titulo: titulo,
    descricao: descricao,
    prioridade: PRIORIDADES[prioridade] ? prioridade : 'media',
    concluida: false,
    criadaEm: new Date().toISOString()
  };

  estado.tarefas.unshift(novaTarefa); // unshift coloca a nova tarefa no topo da lista
  salvarTarefas();
  renderizar();

  // Limpa o formulário e devolve o foco para o próximo cadastro
  elementos.formulario.reset();
  elementos.campoPrioridade.value = 'media';
  elementos.campoTitulo.focus();
}

/* Exibe a mensagem de erro abaixo do campo do título. */
function mostrarErroTitulo(mensagem) {
  elementos.erroTitulo.textContent = mensagem;
  elementos.erroTitulo.hidden = false;
  elementos.campoTitulo.closest('.formulario__campo').classList.add('campo--erro');
  elementos.campoTitulo.setAttribute('aria-invalid', 'true');
}

/* Remove a mensagem de erro. */
function limparErroTitulo() {
  elementos.erroTitulo.textContent = '';
  elementos.erroTitulo.hidden = true;
  elementos.campoTitulo.closest('.formulario__campo').classList.remove('campo--erro');
  elementos.campoTitulo.removeAttribute('aria-invalid');
}

/* ---------- 6. LISTAGEM E RENDERIZAÇÃO -------------------------------- */

/* Função principal: redesenha a lista, o estado vazio e os contadores. */
function renderizar() {
  const tarefasVisiveis = obterTarefasVisiveis();
  elementos.listaTarefas.innerHTML = ''; // limpa a lista antes de redesenhar

  tarefasVisiveis.forEach(function (tarefa) {
    elementos.listaTarefas.appendChild(criarItemTarefa(tarefa));
  });

  atualizarEstadoVazio(tarefasVisiveis.length);
  atualizarContadores();
}

/* Devolve as tarefas que devem aparecer na lista conforme filtro e busca. */
function obterTarefasVisiveis() {
  return estado.tarefas.filter(function (tarefa) {
    // 1) Filtro por situação (todas / pendentes / concluídas)
    const passaFiltro =
      estado.filtro === 'todas' ||
      (estado.filtro === 'pendentes' && !tarefa.concluida) ||
      (estado.filtro === 'concluidas' && tarefa.concluida);

    if (!passaFiltro) {
      return false;
    }

    // 2) Pesquisa por título ou descrição (sem diferenciar maiúsculas de minúsculas)
    if (estado.busca === '') {
      return true;
    }
    const alvo = (tarefa.titulo + ' ' + (tarefa.descricao || '')).toLowerCase();
    return alvo.indexOf(estado.busca) !== -1;
  });
}

/* Monta o elemento <li> de uma tarefa, com texto, prioridade e botões. */
function criarItemTarefa(tarefa) {
  const item = document.createElement('li');
  item.className = 'tarefa';
  item.dataset.id = tarefa.id;
  if (tarefa.concluida) {
    item.classList.add('tarefa--concluida');
  }

  /* --- Caixa de conclusão (checkbox + label acessível) --- */
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.className = 'tarefa__check';
  caixa.id = 'concluir-' + tarefa.id;
  caixa.checked = tarefa.concluida;
  caixa.addEventListener('change', function () {
    alternarConclusao(tarefa.id);
  });

  const rotulo = document.createElement('label');
  rotulo.className = 'tarefa__rotulo';
  rotulo.setAttribute('for', caixa.id);
  rotulo.appendChild(caixa);

  /* --- Conteúdo textual --- */
  const conteudo = document.createElement('div');
  conteudo.className = 'tarefa__conteudo';

  const titulo = document.createElement('span');
  titulo.className = 'tarefa__titulo';
  // textContent é usado para mostrar textos digitados pelo usuário com segurança
  // (evita que HTML ou scripts sejam interpretados pelo navegador).
  titulo.textContent = tarefa.titulo;
  conteudo.appendChild(titulo);

  if (tarefa.descricao) {
    const descricao = document.createElement('p');
    descricao.className = 'tarefa__descricao';
    descricao.textContent = tarefa.descricao;
    conteudo.appendChild(descricao);
  }

  /* --- Selo de prioridade + data de criação --- */
  const meta = document.createElement('div');
  meta.className = 'tarefa__meta';

  const selo = document.createElement('span');
  selo.className = 'selo selo--' + tarefa.prioridade;
  selo.textContent = PRIORIDADES[tarefa.prioridade] || 'Média';
  meta.appendChild(selo);

  const data = document.createElement('span');
  data.className = 'tarefa__data';
  data.textContent = 'Criada em ' + formatarData(tarefa.criadaEm);
  meta.appendChild(data);

  conteudo.appendChild(meta);
  rotulo.appendChild(conteudo);
  item.appendChild(rotulo);

  /* --- Botões de ação --- */
  const acoes = document.createElement('div');
  acoes.className = 'tarefa__acoes';

  const botaoEditar = document.createElement('button');
  botaoEditar.type = 'button';
  botaoEditar.className = 'icone-botao icone-botao--editar';
  botaoEditar.title = 'Editar tarefa';
  botaoEditar.setAttribute('aria-label', 'Editar tarefa: ' + tarefa.titulo);
  botaoEditar.innerHTML = ICONES.editar; // HTML fixo do desenvolvedor (sem dados do usuário)
  botaoEditar.addEventListener('click', function () {
    abrirEdicao(item, tarefa);
  });

  const botaoExcluir = document.createElement('button');
  botaoExcluir.type = 'button';
  botaoExcluir.className = 'icone-botao icone-botao--excluir';
  botaoExcluir.title = 'Excluir tarefa';
  botaoExcluir.setAttribute('aria-label', 'Excluir tarefa: ' + tarefa.titulo);
  botaoExcluir.innerHTML = ICONES.excluir; // HTML fixo do desenvolvedor (sem dados do usuário)
  botaoExcluir.addEventListener('click', function () {
    solicitarExclusao(tarefa);
  });

  acoes.appendChild(botaoEditar);
  acoes.appendChild(botaoExcluir);
  item.appendChild(acoes);

  /* --- Formulário de edição (aparece somente quando o usuário edita) --- */
  item.appendChild(criarFormularioEdicao(tarefa));

  return item;
}

/* Cria o formulário inline usado para editar título, descrição e prioridade. */
function criarFormularioEdicao(tarefa) {
  const formularioEdicao = document.createElement('form');
  formularioEdicao.className = 'tarefa__edicao';
  formularioEdicao.hidden = true;

  const campoTexto = document.createElement('input');
  campoTexto.type = 'text';
  campoTexto.className = 'tarefa__edicao-titulo';
  campoTexto.value = tarefa.titulo;
  campoTexto.maxLength = 120;
  campoTexto.setAttribute('aria-label', 'Novo título da tarefa');

  const campoPrioridade = document.createElement('select');
  campoPrioridade.className = 'tarefa__edicao-prioridade';
  campoPrioridade.setAttribute('aria-label', 'Nova prioridade da tarefa');
  ['baixa', 'media', 'alta'].forEach(function (nivel) {
    const opcao = document.createElement('option');
    opcao.value = nivel;
    opcao.textContent = PRIORIDADES[nivel];
    if (nivel === tarefa.prioridade) {
      opcao.selected = true;
    }
    campoPrioridade.appendChild(opcao);
  });

  const botaoSalvar = document.createElement('button');
  botaoSalvar.type = 'submit';
  botaoSalvar.className = 'botao botao--primario';
  botaoSalvar.textContent = 'Salvar';

  const botaoCancelar = document.createElement('button');
  botaoCancelar.type = 'button';
  botaoCancelar.className = 'botao botao--secundario';
  botaoCancelar.textContent = 'Cancelar';

  // Cancelar apenas esconde o formulário (nada é alterado)
  botaoCancelar.addEventListener('click', function () {
    formularioEdicao.hidden = true;
  });

  // Salvar aplica as mudanças
  formularioEdicao.addEventListener('submit', function (evento) {
    evento.preventDefault();
    const novoTitulo = campoTexto.value.trim();
    if (novoTitulo === '') {
      campoTexto.setAttribute('aria-invalid', 'true');
      campoTexto.focus();
      return;
    }
    salvarEdicao(tarefa.id, novoTitulo, campoPrioridade.value);
  });

  formularioEdicao.appendChild(campoTexto);
  formularioEdicao.appendChild(campoPrioridade);
  formularioEdicao.appendChild(botaoSalvar);
  formularioEdicao.appendChild(botaoCancelar);

  return formularioEdicao;
}

/* ---------- 7. AÇÕES: CONCLUIR, EDITAR E EXCLUIR ----------------------- */

/* Marca ou desmarca uma tarefa como concluída. */
function alternarConclusao(id) {
  const tarefa = encontrarTarefa(id);
  if (!tarefa) {
    return;
  }
  tarefa.concluida = !tarefa.concluida;
  salvarTarefas();
  renderizar();
}

/* Exibe o formulário de edição dentro do item da tarefa. */
function abrirEdicao(item, tarefa) {
  const formularioEdicao = item.querySelector('.tarefa__edicao');
  if (!formularioEdicao) {
    return;
  }
  formularioEdicao.hidden = false;
  const campo = formularioEdicao.querySelector('.tarefa__edicao-titulo');
  campo.focus();
  campo.select();
}

/* Grava as alterações feitas no formulário de edição. */
function salvarEdicao(id, novoTitulo, novaPrioridade) {
  const tarefa = encontrarTarefa(id);
  if (!tarefa) {
    return;
  }
  tarefa.titulo = novoTitulo;
  tarefa.prioridade = PRIORIDADES[novaPrioridade] ? novaPrioridade : 'media';
  salvarTarefas();
  renderizar();
}

/* Abre a caixa de confirmação antes de excluir uma tarefa. */
function solicitarExclusao(tarefa) {
  estado.idParaExcluir = tarefa.id;
  elementos.nomeTarefaDialogo.textContent = tarefa.titulo; // textContent = exibição segura
  elementos.dialogoExclusao.showModal();
  elementos.dialogoExclusao.returnValue = 'cancelar';
}

/* Remove definitivamente a tarefa confirmada pelo usuário. */
function removerTarefa(id) {
  estado.tarefas = estado.tarefas.filter(function (tarefa) {
    return tarefa.id !== id;
  });
  salvarTarefas();
  renderizar();
}

/* Procura uma tarefa pelo identificador. */
function encontrarTarefa(id) {
  return estado.tarefas.find(function (tarefa) {
    return tarefa.id === id;
  });
}

/* ---------- 8. FILTROS E PESQUISA ------------------------------------- */

/* Altera o filtro ativo e redesenha a lista. */
function aplicarFiltro(filtro) {
  estado.filtro = filtro;

  const botoes = document.querySelectorAll('.filtro');
  botoes.forEach(function (botao) {
    const ativo = botao.dataset.filtro === filtro;
    botao.classList.toggle('filtro--ativo', ativo);
    botao.setAttribute('aria-pressed', ativo ? 'true' : 'false');
  });

  renderizar();
}

/* ---------- 9. ESTATÍSTICAS E BARRA DE PROGRESSO ---------------------- */

/* Atualiza os contadores, a barra de progresso e o texto de resultados. */
function atualizarContadores() {
  const total = estado.tarefas.length;
  const concluidas = estado.tarefas.filter(function (tarefa) {
    return tarefa.concluida;
  }).length;
  const pendentes = total - concluidas;
  const visiveis = obterTarefasVisiveis().length;

  elementos.contadorTotal.textContent = total;
  elementos.contadorPendentes.textContent = pendentes;
  elementos.contadorConcluidas.textContent = concluidas;

  // Texto que informa quantas tarefas estão visíveis com o filtro/busca atual
  elementos.contadorExibidas.textContent =
    visiveis === 1 ? '1 tarefa exibida' : visiveis + ' tarefas exibidas';

  // Percentual concluído (0% quando não há tarefas)
  const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);
  elementos.textoProgresso.textContent = percentual + '%';
  elementos.preenchimentoProgresso.style.width = percentual + '%';
  elementos.barraProgresso.setAttribute('aria-valuenow', percentual);
}

/* Mostra ou oculta a mensagem de estado vazio, ajustando o texto conforme o caso. */
function atualizarEstadoVazio(quantidadeVisivel) {
  if (quantidadeVisivel > 0) {
    elementos.estadoVazio.hidden = true;
    return;
  }

  elementos.estadoVazio.hidden = false;

  if (estado.tarefas.length === 0) {
    elementos.estadoVazioTitulo.textContent = 'Nenhuma tarefa por aqui';
    elementos.estadoVazioTexto.textContent = 'Adicione sua primeira tarefa usando o formulário acima.';
  } else if (estado.busca !== '') {
    elementos.estadoVazioTitulo.textContent = 'Nenhum resultado encontrado';
    elementos.estadoVazioTexto.textContent = 'Nenhuma tarefa corresponde à sua pesquisa. Tente outro termo.';
  } else {
    elementos.estadoVazioTitulo.textContent = 'Nada para mostrar neste filtro';
    elementos.estadoVazioTexto.textContent = 'Não há tarefas neste status. Selecione outro filtro para ver a lista.';
  }
}

/* ---------- 10. FUNÇÕES AUXILIARES ------------------------------------ */

/* Gera um identificador único para cada tarefa. */
function gerarId() {
  // crypto.randomUUID existe em navegadores modernos; o código alternativo cobre navegadores antigos.
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'tarefa-' + Date.now() + '-' + Math.random().toString(16).slice(2, 10);
}

/* Formata a data de criação no padrão brasileiro. */
function formatarData(dataIso) {
  const data = new Date(dataIso);
  if (isNaN(data.getTime())) {
    return 'data desconhecida';
  }
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* Inicia a aplicação assim que o script é carregado (com "defer" o DOM já está pronto). */
iniciar();

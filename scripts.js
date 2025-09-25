
  // Dados de exemplo para demonstração
  const talentosPossiveis = ["Música", "Dança", "Fotografia", "Culinária", "Programação", "Design", "Esportes", "Teatro", "Escrita", "Idiomas"];
  let historico = JSON.parse(localStorage.getItem('historicoPesquisas')) || [];
  let usuarioLogado = false;

  // Inicialização
  document.addEventListener('DOMContentLoaded', function() {
    // Configurar toggle de senha
    document.querySelectorAll('.toggle-password').forEach(button => {
      button.addEventListener('click', function() {
        const input = this.parentElement.querySelector('input');
        if (input.type === 'password') {
          input.type = 'text';
          this.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
          input.type = 'password';
          this.innerHTML = '<i class="fas fa-eye"></i>';
        }
      });
    });

    // Configurar formulários
    document.getElementById('login-form').addEventListener('submit', fazerLogin);
    document.getElementById('cadastro-form').addEventListener('submit', criarConta);
    document.getElementById('recuperar-form').addEventListener('submit', recuperarSenha);
    document.getElementById('perfil-form').addEventListener('submit', salvarPerfil);

    // Configurar tema claro/escuro
    document.getElementById('themeToggle').addEventListener('click', toggleTema);

    // Verificar se há preferência de tema salva
    if (localStorage.getItem('temaEscuro') === 'true') {
      document.body.classList.add('dark-mode');
      document.getElementById('themeToggle').innerHTML = '<i class="fas fa-sun"></i>';
    } else {
      document.getElementById('themeToggle').innerHTML = '<i class="fas fa-moon"></i>';
    }

    // Atualizar histórico se existir
    if (historico.length > 0) {
      atualizarHistorico();
    }

    // Verificar se há usuário logado
    verificarLogin();
  });

  function toggleTema() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
      localStorage.setItem('temaEscuro', 'true');
      document.getElementById('themeToggle').innerHTML = '<i class="fas fa-sun"></i>';
    } else {
      localStorage.setItem('temaEscuro', 'false');
      document.getElementById('themeToggle').innerHTML = '<i class="fas fa-moon"></i>';
    }
  }

  function verificarAcesso(aba) {
    if (!usuarioLogado) {
      mostrarNotificacao('Você precisa fazer login para acessar esta funcionalidade.', 'error');
      mostrarAba('login');
      return false;
    }
    mostrarAba(aba);
    return true;
  }

  function mostrarAba(aba) {
    // Atualizar botões de navegação
    document.querySelectorAll('nav button').forEach(btn => {
      btn.classList.remove('active');
    });
    document.getElementById(`btn-${aba}`).classList.add('active');

    // Mostrar a aba selecionada
    document.querySelectorAll('.container').forEach(div => div.classList.remove('active'));
    document.getElementById(aba).classList.add('active');

    // Rolar para o topo
    window.scrollTo(0, 0);
  }

  function atualizarEstadoLogin() {
    if (usuarioLogado) {
      // Habilitar botões para áreas logadas
      document.getElementById('btn-perfil').classList.remove('disabled');
      document.getElementById('btn-pesquisa').classList.remove('disabled');
      document.getElementById('btn-historico').classList.remove('disabled');
      document.getElementById('user-status').textContent = "Logado";
    } else {
      // Desabilitar botões para áreas logadas
      document.getElementById('btn-perfil').classList.add('disabled');
      document.getElementById('btn-pesquisa').classList.add('disabled');
      document.getElementById('btn-historico').classList.add('disabled');
      document.getElementById('user-status').textContent = "Não logado";
      
      // Garantir que a aba ativa seja a de login
      if (!document.getElementById('login').classList.contains('active') &&
          !document.getElementById('cadastro').classList.contains('active') &&
          !document.getElementById('recuperar').classList.contains('active')) {
        mostrarAba('login');
      }
    }
  }

  function verificarLogin() {
    const userData = localStorage.getItem('usuarioKolai');
    if (userData) {
      usuarioLogado = true;
      const usuario = JSON.parse(userData);
      
      // Preencher dados do perfil se estiver logado
      document.getElementById('perfil-nome').value = usuario.nome || '';
      document.getElementById('perfil-bio').value = usuario.bio || '';
      document.getElementById('profile-name').textContent = usuario.nome || '';
      document.getElementById('profile-bio').textContent = usuario.bio || '';
      document.getElementById('perfil-talentos').value = usuario.talentos ? usuario.talentos.join(', ') : '';
      
      if (usuario.foto) {
        document.getElementById('perfil-foto').src = usuario.foto;
      }
    }
    atualizarEstadoLogin();
  }

  function fazerLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const senha = document.getElementById('login-senha').value;
    
    // Verificação simples para demonstração
    const users = JSON.parse(localStorage.getItem('usuariosKolai')) || [];
    const user = users.find(u => u.email === email && u.senha === senha);
    
    if (user) {
      localStorage.setItem('usuarioKolai', JSON.stringify(user));
      usuarioLogado = true;
      atualizarEstadoLogin();
      mostrarNotificacao('Login realizado com sucesso!', 'success');
      mostrarAba('perfil');
    } else {
      mostrarNotificacao('Email ou senha incorretos.', 'error');
    }
  }

  function criarConta(e) {
    e.preventDefault();
    const nome = document.getElementById('cadastro-nome').value;
    const email = document.getElementById('cadastro-email').value;
    const senha = document.getElementById('cadastro-senha').value;
    const confirmar = document.getElementById('cadastro-confirmar').value;
    
    if (senha !== confirmar) {
      mostrarNotificacao('As senhas não coincidem.', 'error');
      return;
    }
    
    // Verificar se email já existe
    const users = JSON.parse(localStorage.getItem('usuariosKolai')) || [];
    if (users.some(u => u.email === email)) {
      mostrarNotificacao('Este email já está em uso.', 'error');
      return;
    }
    
    // Criar novo usuário
    const novoUsuario = {
      nome,
      email,
      senha,
      bio: '',
      talentos: [],
      foto: 'https://via.placeholder.com/150'
    };
    
    users.push(novoUsuario);
    localStorage.setItem('usuariosKolai', JSON.stringify(users));
    localStorage.setItem('usuarioKolai', JSON.stringify(novoUsuario));
    usuarioLogado = true;
    atualizarEstadoLogin();
    
    mostrarNotificacao('Conta criada com sucesso!', 'success');
    mostrarAba('perfil');
  }

  function recuperarSenha(e) {
    e.preventDefault();
    const email = document.getElementById('recuperar-email').value;
    
    // Simulação de envio de email
    setTimeout(() => {
      mostrarNotificacao(`Instruções de recuperação enviadas para ${email}`, 'success');
      mostrarAba('login');
    }, 1000);
  }

  function salvarPerfil(e) {
    e.preventDefault();
    
    if (!usuarioLogado) {
      mostrarNotificacao('Você precisa estar logado para salvar o perfil.', 'error');
      mostrarAba('login');
      return;
    }
    
    const nome = document.getElementById('perfil-nome').value;
    const bio = document.getElementById('perfil-bio').value;
    const talentos = document.getElementById('perfil-talentos').value.split(',').map(t => t.trim()).filter(t => t);
    
    // Atualizar usuário
    const userData = JSON.parse(localStorage.getItem('usuarioKolai'));
    userData.nome = nome;
    userData.bio = bio;
    userData.talentos = talentos;
    
    // Simular upload de foto (não implementado completamente por ser frontend)
    const fileInput = document.getElementById('perfil-foto-input');
    if (fileInput.files.length > 0) {
      const reader = new FileReader();
      reader.onload = function(e) {
        userData.foto = e.target.result;
        document.getElementById('perfil-foto').src = e.target.result;
        localStorage.setItem('usuarioKolai', JSON.stringify(userData));
        
        // Atualizar também na lista de usuários
        const users = JSON.parse(localStorage.getItem('usuariosKolai'));
        const userIndex = users.findIndex(u => u.email === userData.email);
        if (userIndex !== -1) {
          users[userIndex] = userData;
          localStorage.setItem('usuariosKolai', JSON.stringify(users));
        }
        
        mostrarNotificacao('Perfil atualizado com sucesso!', 'success');
      };
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      localStorage.setItem('usuarioKolai', JSON.stringify(userData));
      
      // Atualizar também na lista de usuários
      const users = JSON.parse(localStorage.getItem('usuariosKolai'));
      const userIndex = users.findIndex(u => u.email === userData.email);
      if (userIndex !== -1) {
        users[userIndex] = userData;
        localStorage.setItem('usuariosKolai', JSON.stringify(users));
      }
      
      mostrarNotificacao('Perfil atualizado com sucesso!', 'success');
    }
  }

  function pesquisar() {
    if (!verificarAcesso('pesquisa')) return;
    
    const termo = document.getElementById('inputPesquisa').value.trim();
    if (!termo) {
      mostrarNotificacao('Digite algo para pesquisar!', 'error');
      return;
    }

    // Adicionar ao histórico (evitando duplicatas)
    if (!historico.includes(termo)) {
      historico.push(termo);
      localStorage.setItem('historicoPesquisas', JSON.stringify(historico));
      atualizarHistorico();
    }

    // Mostrar indicador de carregamento
    document.getElementById('resultadoPesquisa').innerHTML = `
      <div class="loading">
        <i class="fas fa-spinner"></i>
        <p>Buscando talentos...</p>
      </div>
    `;

    // Simular tempo de busca
    setTimeout(() => {
      // Gerar resultados de exemplo
      const perfisFalsos = [
        { 
          nome: "Ana Souza", 
          bio: `Apaixonada por ${termo} e sempre buscando aprender mais.`, 
          foto: "https://via.placeholder.com/150/ff7f7f/ffffff?text=A", 
          talentos: selecionarTalentosAleatorios() 
        },
        { 
          nome: "Carlos Oliveira", 
          bio: `${termo} é minha vida e minha maior paixão.`, 
          foto: "https://via.placeholder.com/150/77dd77/000000?text=C", 
          talentos: selecionarTalentosAleatorios() 
        },
        { 
          nome: "Juliana Mendes", 
          bio: `Explorando novas formas de ${termo} e compartilhando conhecimento.`, 
          foto: "https://via.placeholder.com/150/779ecb/ffffff?text=J", 
          talentos: selecionarTalentosAleatorios() 
        }
      ];

      let resultadosHTML = "<h3>Perfis Encontrados</h3>";
      
      if (perfisFalsos.length === 0) {
        resultadosHTML += `<p>Nenhum perfil encontrado para "${termo}". Tente outro termo.</p>`;
      } else {
        perfisFalsos.forEach((p) => {
          resultadosHTML += `
            <div class="perfil-card" onclick="abrirPerfil('${p.nome}', '${p.bio}', '${p.foto}', '${p.talentos.join(', ')}')">
              <img src="${p.foto}" alt="${p.nome}" class="card-img">
              <div class="card-content">
                <h4>${p.nome}</h4>
                <p>${p.bio}</p>
                <div class="talentos-list">
                  ${p.talentos.map(talento => `<span class="talento-tag">${talento}</span>`).join('')}
                </div>
              </div>
            </div>`;
        });
      }

      document.getElementById('resultadoPesquisa').innerHTML = resultadosHTML;
    }, 1500);
  }

  function selecionarTalentosAleatorios() {
    let selecionados = [];
    let copia = [...talentosPossiveis];
    const qtd = Math.floor(Math.random() * 3) + 2; // Entre 2 e 4 talentos
    
    for (let i = 0; i < qtd; i++) {
      let idx = Math.floor(Math.random() * copia.length);
      selecionados.push(copia[idx]);
      copia.splice(idx, 1);
    }
    return selecionados;
  }

  function atualizarHistorico() {
    const lista = document.getElementById('listaHistorico');
    lista.innerHTML = "";
    
    if (historico.length === 0) {
      lista.innerHTML = "<li>Nenhuma pesquisa realizada ainda.</li>";
      return;
    }
    
    // Mostrar do mais recente para o mais antigo
    historico.slice().reverse().forEach(item => {
      const li = document.createElement('li');
      li.innerHTML = `<span style="cursor:pointer;" onclick="pesquisarHistorico('${item}')"><i class="fas fa-search" style="margin-right: 8px;"></i>${item}</span>`;
      lista.appendChild(li);
    });
  }

  function pesquisarHistorico(termo) {
    document.getElementById('inputPesquisa').value = termo;
    mostrarAba('pesquisa');
    pesquisar();
  }

  function limparHistorico() {
    historico = [];
    localStorage.removeItem('historicoPesquisas');
    atualizarHistorico();
    mostrarNotificacao('Histórico limpo com sucesso!', 'success');
  }

  function abrirPerfil(nome, bio, foto, talentos) {
    document.getElementById("nomeUsuario").textContent = nome;
    document.getElementById("bioUsuario").textContent = bio;
    document.getElementById("fotoUsuario").src = foto;
    document.getElementById("talentosCount").textContent = talentos.split(', ').length;
    
    // Formatando os talentos
    const talentosContainer = document.getElementById("talentosUsuario");
    talentosContainer.innerHTML = "";
    talentos.split(', ').forEach(talento => {
      talentosContainer.innerHTML += `<span class="talento-tag">${talento}</span>`;
    });
    
    mostrarAba("perfilUsuario");
  }

  function sair() {
    localStorage.removeItem('usuarioKolai');
    usuarioLogado = false;
    atualizarEstadoLogin();
    mostrarNotificacao('Você saiu da sua conta.', 'success');
    mostrarAba('login');
  }

  function mostrarNotificacao(mensagem, tipo) {
    const notification = document.getElementById('notification');
    notification.textContent = mensagem;
    notification.className = `notification ${tipo}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
      notification.style.display = 'none';
    }, 5000);
  }
  // --- substituir mostrarAba existente por esta versão segura ---
function mostrarAba(aba) {
  // remover active de todos os botões (se houver)
  document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
  // ativar o botão apenas se existir (evita erro quando não há botão correspondente)
  const navBtn = document.getElementById(`btn-${aba}`);
  if (navBtn) navBtn.classList.add('active');

  // esconder todas as containers e mostrar a solicitada (se existir)
  document.querySelectorAll('.container').forEach(div => div.classList.remove('active'));
  const target = document.getElementById(aba);
  if (target) target.classList.add('active');

  // rolar para o topo da página
  window.scrollTo(0, 0);
}

// --- substituir a função pesquisar por esta versão (usa event listeners nos cards) ---
function pesquisar() {
  if (!verificarAcesso('pesquisa')) return;

  const termo = document.getElementById('inputPesquisa').value.trim();
  if (!termo) {
    mostrarNotificacao('Digite algo para pesquisar!', 'error');
    return;
  }

  // Adicionar ao histórico (evitando duplicatas)
  if (!historico.includes(termo)) {
    historico.push(termo);
    localStorage.setItem('historicoPesquisas', JSON.stringify(historico));
    atualizarHistorico();
  }

  // Indicador de carregamento
  const resultadoPesquisaEl = document.getElementById('resultadoPesquisa');
  resultadoPesquisaEl.innerHTML = `
    <div class="loading">
      <i class="fas fa-spinner"></i>
      <p>Buscando talentos...</p>
    </div>
  `;

  // Simular busca
  setTimeout(() => {
    const perfisFalsos = [
      { 
        nome: "Ana Souza", 
        bio: `Apaixonada por ${termo} e sempre buscando aprender mais.`, 
        foto:  Image ='c:\Users\Aluno\Downloads\rudo.jfif', 
        talentos: selecionarTalentosAleatorios() 
      },
      { 
        nome: "Carlos Oliveira", 
        bio: `${termo} é minha vida e minha maior paixão.`, 
        foto: "https://via.placeholder.com/150/77dd77/000000?text=C", 
        talentos: selecionarTalentosAleatorios() 
      },
      { 
        nome: "Juliana Mendes", 
        bio: `Explorando novas formas de ${termo} e compartilhando conhecimento.`, 
        foto: "https://via.placeholder.com/150/779ecb/ffffff?text=J", 
        talentos: selecionarTalentosAleatorios() 
      }
    ];

    // montar container de resultados como DOM (mais seguro que innerHTML com onclick)
    resultadoPesquisaEl.innerHTML = `<h3>Perfis Encontrados</h3><div id="resultadoLista"></div>`;
    const listaDiv = document.getElementById('resultadoLista');

    if (perfisFalsos.length === 0) {
      listaDiv.innerHTML = `<p>Nenhum perfil encontrado para "${termo}". Tente outro termo.</p>`;
      return;
    }

    perfisFalsos.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'perfil-card';
      card.innerHTML = `
        <img src="${p.foto}" alt="${p.nome}" class="card-img">
        <div class="card-content">
          <h4>${p.nome}</h4>
          <p>${p.bio}</p>
          <div class="talentos-list">
            ${p.talentos.map(talento => `<span class="talento-tag">${talento}</span>`).join('')}
          </div>
        </div>
      `;
      // anexar listener (chama abrirPerfil com o objeto do perfil)
      card.addEventListener('click', () => abrirPerfil(p));
      listaDiv.appendChild(card);
    });
  }, 1500);
}

// --- substituir abrirPerfil existente por esta versão que recebe o objeto do perfil ---
function abrirPerfil(perfil) {
  // perfil pode ser objeto contendo { nome, bio, foto, talentos }
  const nome = perfil.nome || '';
  const bio = perfil.bio || '';
  const foto = perfil.foto || 'https://via.placeholder.com/150';
  // garantir array de talentos
  let talentosArr = [];
  if (Array.isArray(perfil.talentos)) {
    talentosArr = perfil.talentos;
  } else if (typeof perfil.talentos === 'string') {
    talentosArr = perfil.talentos.split(',').map(t => t.trim()).filter(Boolean);
  }

  document.getElementById("nomeUsuario").textContent = nome;
  document.getElementById("bioUsuario").textContent = bio;
  document.getElementById("fotoUsuario").src = foto;
  document.getElementById("talentosCount").textContent = talentosArr.length;

  const talentosContainer = document.getElementById("talentosUsuario");
  talentosContainer.innerHTML = "";
  talentosArr.forEach(tal => {
    talentosContainer.innerHTML += `<span class="talento-tag">${tal}</span>`;
  });

  // abrir a aba do perfil do usuário (sem erro mesmo se não houver botão correspondente)
  mostrarAba("perfilUsuario");
}

  //  Atualiza talentos do perfil principal em tempo real (ao digitar no input)
  function atualizarTalentos() {
    const talentosInput = document.getElementById('perfil-talentos');
    if (!talentosInput) return;

    const talentosArray = talentosInput.value
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const talentosCountElement = document.querySelector("#perfil .profile-stats .count");
    if (talentosCountElement) {
      talentosCountElement.textContent = talentosArray.length.toString().padStart(2, '0');
    }
  }

  //  Função genérica para atualizar talentos em qualquer perfil
  function atualizarContagemTalentos(inputTalentos, elementoContagem, listaExibicao = null) {
    let talentos = inputTalentos.split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    // Atualiza a contagem
    elementoContagem.textContent = talentos.length.toString().padStart(2, '0');

    // Atualiza as tags (se tiver container)
    if (listaExibicao) {
      listaExibicao.innerHTML = "";
      talentos.forEach(t => {
        let span = document.createElement("span");
        span.classList.add("talento-tag");
        span.textContent = t;
        listaExibicao.appendChild(span);
      });
    }
  }

  //  Salvar perfil (nome, bio, foto e talentos)
  function salvarPerfil(e) {
    e.preventDefault();

    // Nome e bio
    const nome = document.getElementById('perfil-nome').value;
    const bio = document.getElementById('perfil-bio').value;

    document.getElementById('profile-name').textContent = nome;
    document.getElementById('profile-bio').textContent = bio;

    // Foto
    const fotoInput = document.getElementById('perfil-foto-input');
    if (fotoInput.files && fotoInput.files[0]) {
      const reader = new FileReader();
      reader.onload = function(e) {
        document.getElementById('perfil-foto').src = e.target.result;
      };
      reader.readAsDataURL(fotoInput.files[0]);
    }

    // Talentos
    atualizarContagemTalentos(
      document.getElementById("perfil-talentos").value,
      document.querySelector("#perfil .profile-stats .count"),
      document.getElementById("profile-talentos") // container de tags
    );

    // Notificação
    mostrarNotificacao("Perfil atualizado com sucesso!", "success");
  }

  //  Exibir perfil de outro usuário
  function mostrarPerfilUsuario(dadosUsuario) {
    document.getElementById("nomeUsuario").textContent = dadosUsuario.nome;
    document.getElementById("bioUsuario").textContent = dadosUsuario.bio;
    document.getElementById("fotoUsuario").src = dadosUsuario.foto;

    atualizarContagemTalentos(
      dadosUsuario.talentos,
      document.getElementById("talentosCount"),
      document.getElementById("talentosUsuario")
    );

    document.getElementById("perfilUsuario").style.display = "block";
  }

  //  Notificação
  function mostrarNotificacao(mensagem, tipo) {
    const notification = document.getElementById('notification');
    notification.textContent = mensagem;
    notification.className = "notification " + tipo;
    notification.style.display = "block";
    setTimeout(() => notification.style.display = "none", 3000);
  }
  // Variáveis globais para edição do perfil
let editMode = false;
let talentosUsuario = [];

// Função para alternar o formulário de edição
function toggleEditForm() {
    const editForm = document.getElementById('profile-edit-form');
    editMode = !editMode;
    
    if (editMode) {
        editForm.style.display = 'block';
        carregarDadosPerfil();
    } else {
        editForm.style.display = 'none';
    }
}

// Carregar dados atuais no formulário de edição
function carregarDadosPerfil() {
    const userData = JSON.parse(localStorage.getItem('usuarioKolai')) || {};
    
    document.getElementById('perfil-nome').value = userData.nome || '';
    document.getElementById('perfil-bio-input').value = userData.bio || '';
    
    // Carregar talentos
    talentosUsuario = userData.talentos || [];
    atualizarTalentosSelecionados();
    
    // Carregar interesses
    if (userData.interesses) {
        const select = document.getElementById('perfil-interesses');
        userData.interesses.forEach(interesse => {
            const option = select.querySelector(`option[value="${interesse}"]`);
            if (option) option.selected = true;
        });
    }
    
    // Atualizar contagem de talentos
    document.getElementById('talentos-count').textContent = 
        talentosUsuario.length.toString().padStart(2, '0');
}

// Adicionar novo talento
function adicionarTalento() {
    const input = document.getElementById('novo-talento');
    const talento = input.value.trim();
    
    if (talento && !talentosUsuario.includes(talento)) {
        talentosUsuario.push(talento);
        atualizarTalentosSelecionados();
        input.value = '';
        
        // Atualizar contagem em tempo real
        document.getElementById('talentos-count').textContent = 
            talentosUsuario.length.toString().padStart(2, '0');
    }
}

// Remover talento
function removerTalento(index) {
    talentosUsuario.splice(index, 1);
    atualizarTalentosSelecionados();
    
    // Atualizar contagem em tempo real
    document.getElementById('talentos-count').textContent = 
        talentosUsuario.length.toString().padStart(2, '0');
}

// Atualizar display dos talentos selecionados
function atualizarTalentosSelecionados() {
    const container = document.getElementById('talentos-selecionados');
    container.innerHTML = '';
    
    talentosUsuario.forEach((talento, index) => {
        const tag = document.createElement('span');
        tag.className = 'talento-tag';
        tag.innerHTML = `
            ${talento}
            <span class="remove-tag" onclick="removerTalento(${index})">
                <i class="fas fa-times"></i>
            </span>
        `;
        container.appendChild(tag);
    });
}

// Preview da imagem selecionada
function previewImage(input) {
    const preview = document.getElementById('image-preview');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview da foto">`;
        }
        
        reader.readAsDataURL(input.files[0]);
    } else {
        preview.innerHTML = '';
    }
}

// Substituir a função salvarPerfil existente
function salvarPerfil(e) {
    e.preventDefault();
    
    if (!usuarioLogado) {
        mostrarNotificacao('Você precisa estar logado para salvar o perfil.', 'error');
        return;
    }
    
    const userData = JSON.parse(localStorage.getItem('usuarioKolai')) || {};
    
    // Atualizar dados básicos
    userData.nome = document.getElementById('perfil-nome').value;
    userData.bio = document.getElementById('perfil-bio-input').value;
    userData.talentos = talentosUsuario;
    
    // Atualizar interesses
    const interessesSelect = document.getElementById('perfil-interesses');
    userData.interesses = Array.from(interessesSelect.selectedOptions).map(opt => opt.value);
    
    // Processar foto se houver
    const fileInput = document.getElementById('perfil-foto-input');
    if (fileInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            userData.foto = e.target.result;
            finalizarSalvamento(userData);
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        finalizarSalvamento(userData);
    }
}

// Finalizar processo de salvamento
function finalizarSalvamento(userData) {
    // Atualizar localStorage
    localStorage.setItem('usuarioKolai', JSON.stringify(userData));
    
    // Atualizar também na lista de usuários
    const users = JSON.parse(localStorage.getItem('usuariosKolai')) || [];
    const userIndex = users.findIndex(u => u.email === userData.email);
    if (userIndex !== -1) {
        users[userIndex] = userData;
        localStorage.setItem('usuariosKolai', JSON.stringify(users));
    }
    
    // Atualizar exibição do perfil
    atualizarExibicaoPerfil(userData);
    
    // Fechar formulário de edição
    toggleEditForm();
    
    mostrarNotificacao('Perfil atualizado com sucesso!', 'success');
}

// Atualizar a exibição do perfil
function atualizarExibicaoPerfil(userData) {
    document.getElementById('profile-name').textContent = userData.nome;
    document.getElementById('profile-bio').textContent = userData.bio;
    document.getElementById('talentos-count').textContent = 
        (userData.talentos ? userData.talentos.length : 0).toString().padStart(2, '0');
    
    if (userData.foto) {
        document.getElementById('perfil-foto').src = userData.foto;
    }
}

// Atualizar a função verificarLogin para usar o novo sistema
function verificarLogin() {
    const userData = localStorage.getItem('usuarioKolai');
    if (userData) {
        usuarioLogado = true;
        const usuario = JSON.parse(userData);
        atualizarExibicaoPerfil(usuario);
    }
    atualizarEstadoLogin();
}

// Permitir adicionar talentos pressionando Enter
document.addEventListener('DOMContentLoaded', function() {
    const talentoInput = document.getElementById('novo-talento');
    if (talentoInput) {
        talentoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                adicionarTalento();
            }
        });
    }
});

// ---- Funções de seguir e conectar ----
function seguirUsuario(emailAlvo) {
  if (!usuarioLogado) {
    mostrarNotificacao('Você precisa estar logado para seguir alguém.', 'error');
    return;
  }

  const usuarioLogadoData = JSON.parse(localStorage.getItem('usuarioKolai'));
  let usuarios = JSON.parse(localStorage.getItem('usuariosKolai')) || [];
  const alvoIndex = usuarios.findIndex(u => u.email === emailAlvo);

  if (alvoIndex === -1) {
    mostrarNotificacao('Usuário não encontrado.', 'error');
    return;
  }

  if (!usuarios[alvoIndex].seguidores) usuarios[alvoIndex].seguidores = [];
  if (!usuarios[alvoIndex].seguidores.includes(usuarioLogadoData.email)) {
    usuarios[alvoIndex].seguidores.push(usuarioLogadoData.email);
    localStorage.setItem('usuariosKolai', JSON.stringify(usuarios));
    mostrarNotificacao(`Agora você segue ${usuarios[alvoIndex].nome}!`, 'success');
  } else {
    mostrarNotificacao('Você já segue este usuário.', 'info');
  }
}

function conectarUsuario(emailAlvo) {
  if (!usuarioLogado) {
    mostrarNotificacao('Você precisa estar logado para se conectar.', 'error');
    return;
  }

  let usuarios = JSON.parse(localStorage.getItem('usuariosKolai')) || [];
  const usuarioLogadoData = JSON.parse(localStorage.getItem('usuarioKolai'));

  const alvoIndex = usuarios.findIndex(u => u.email === emailAlvo);
  const logadoIndex = usuarios.findIndex(u => u.email === usuarioLogadoData.email);

  if (alvoIndex === -1 || logadoIndex === -1) {
    mostrarNotificacao('Usuário não encontrado.', 'error');
    return;
  }

  if (!usuarios[alvoIndex].conexoes) usuarios[alvoIndex].conexoes = [];
  if (!usuarios[logadoIndex].conexoes) usuarios[logadoIndex].conexoes = [];

  if (!usuarios[alvoIndex].conexoes.includes(usuarioLogadoData.email)) {
    usuarios[alvoIndex].conexoes.push(usuarioLogadoData.email);
  }
  if (!usuarios[logadoIndex].conexoes.includes(usuarios[alvoIndex].email)) {
    usuarios[logadoIndex].conexoes.push(usuarios[alvoIndex].email);
  }

  localStorage.setItem('usuariosKolai', JSON.stringify(usuarios));
  localStorage.setItem('usuarioKolai', JSON.stringify(usuarios[logadoIndex]));

  mostrarNotificacao(`Você e ${usuarios[alvoIndex].nome} agora estão conectados!`, 'success');
}


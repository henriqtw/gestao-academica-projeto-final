import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

const CURSOS_FALLBACK = [
  {
    id: 'ds',
    nome: 'Desenvolvimento de Sistemas',
    sala: '2º DS',
    periodo: '2º Semestre',
    turno: 'Noite',
  },
  {
    id: 'adm',
    nome: 'Administração',
    sala: '2º ADM',
    periodo: '2º Semestre',
    turno: 'Manhã',
  },
  {
    id: 'eletro',
    nome: 'Eletrotécnica',
    sala: '2º ELE',
    periodo: '2º Semestre',
    turno: 'Tarde',
  },
];

const CONFIG_PADRAO = {
  curso: 'Desenvolvimento de Sistemas',
  periodo: '2º Semestre',
  turno: 'Noite',
  exibirNotasInicio: true,
  lembretesAtividades: true,
  exibirMediaGeral: true,
  exibirFrequencia: true,
  notifEmail: true,
  avisarNovasNotas: true,
  lembreteAtividadesNotif: true,
  avisoFaltas: true,
  horarioNotificacao: '08:00',
  tema: 'Claro',
  idioma: 'Português (BR)',
  fusoHorario: '(GMT-03:00) Brasília',
};

const MAPA_IDIOMA_PARA_COD = {
  'Português (BR)': 'pt',
  'English (US)': 'en',
  'Español': 'es',
};

const MAPA_COD_PARA_IDIOMA = {
  pt: 'Português (BR)',
  en: 'English (US)',
  es: 'Español',
};

function Configuracoes({
  usuarioLogado,
  setUsuarioLogado,
  usuarios,
  setUsuarios,
  alunos = [],
  setAlunos,
  disciplinas = [],
  setDisciplinas,
  notas = [],
  setNotas,
  semestre,
  setSemestre,
  cursos,
  setCursos,
  cursoAtivoId,
  setCursoAtivoId,
}) {
  const { idioma, setIdioma, t, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const isAdmin = usuarioLogado?.tipo === 'Admin';
  const [abaAtiva, setAbaAtiva] = useState('geral');
  const [mensagem, setMensagem] = useState('');

  const [cursosLocais, setCursosLocais] = useState(() => {
    const salvos = localStorage.getItem('saber_cursos');
    return salvos ? JSON.parse(salvos) : CURSOS_FALLBACK;
  });
  const [cursoAtivoLocal, setCursoAtivoLocal] = useState(
    () => localStorage.getItem('saber_curso_ativo') || 'ds'
  );

  const listaCursos = cursos && cursos.length > 0 ? cursos : cursosLocais;
  const atualizarCursos = setCursos || setCursosLocais;
  const idCursoAtual = cursoAtivoId || cursoAtivoLocal;
  const atualizarCursoAtivo = setCursoAtivoId || setCursoAtivoLocal;

  const cursoPadraoId = listaCursos[0]?.id || 'ds';
  const cursoSelecionado =
    listaCursos.find((c) => c.id === idCursoAtual) || listaCursos[0];

  // Formulário para adicionar novo curso
  const [novoCursoNome, setNovoCursoNome] = useState('');
  const [novoCursoSala, setNovoCursoSala] = useState('');
  const [novoCursoPeriodo, setNovoCursoPeriodo] = useState('1º Semestre');
  const [novoCursoTurno, setNovoCursoTurno] = useState('Manhã');

  // Edição inline de curso existente
  const [editandoCursoId, setEditandoCursoId] = useState(null);
  const [editNome, setEditNome] = useState('');
  const [editSala, setEditSala] = useState('');
  const [editPeriodo, setEditPeriodo] = useState('1º Semestre');
  const [editTurno, setEditTurno] = useState('Manhã');

  const [config, setConfig] = useState(() => {
    const salva = localStorage.getItem('saber_config');
    const temaSalvo = localStorage.getItem('saber_tema');
    const base = salva ? { ...CONFIG_PADRAO, ...JSON.parse(salva) } : CONFIG_PADRAO;
    return {
      ...base,
      tema: temaSalvo === 'dark' ? 'Escuro' : temaSalvo === 'light' ? 'Claro' : base.tema,
      idioma: MAPA_COD_PARA_IDIOMA[idioma] || base.idioma,
      curso: cursoSelecionado?.nome || base.curso,
      periodo: cursoSelecionado?.periodo || base.periodo,
      turno: cursoSelecionado?.turno || base.turno,
    };
  });

  const [nome, setNome] = useState(usuarioLogado?.nome || '');
  const [matricula, setMatricula] = useState(usuarioLogado?.matricula || '20251234');
  const [foto, setFoto] = useState(usuarioLogado?.foto || '');
  const [novaSenha, setNovaSenha] = useState('');

  useEffect(() => {
    if (!setCursos) {
      localStorage.setItem('saber_cursos', JSON.stringify(cursosLocais));
    }
  }, [cursosLocais, setCursos]);

  useEffect(() => {
    if (!setCursoAtivoId) {
      localStorage.setItem('saber_curso_ativo', cursoAtivoLocal);
    }
  }, [cursoAtivoLocal, setCursoAtivoId]);

  useEffect(() => {
    if (cursoSelecionado) {
      setConfig((prev) => ({
        ...prev,
        curso: cursoSelecionado.nome,
        periodo: cursoSelecionado.periodo || prev.periodo,
        turno: cursoSelecionado.turno || prev.turno,
      }));
    }
  }, [cursoSelecionado]);

  useEffect(() => {
    localStorage.setItem('saber_config', JSON.stringify(config));
    if (config.tema === 'Escuro') {
      document.body.classList.add('dark-theme');
      localStorage.setItem('saber_tema', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('saber_tema', 'light');
    }
  }, [config]);

  const selecionarCurso = (novoId) => {
    const alvo = listaCursos.find((c) => c.id === novoId);
    if (!alvo) return;

    atualizarCursoAtivo(alvo.id);
    setConfig((prev) => ({
      ...prev,
      curso: alvo.nome,
      periodo: alvo.periodo || prev.periodo,
      turno: alvo.turno || prev.turno,
    }));

    const atualizado = {
      ...usuarioLogado,
      cursoId: alvo.id,
      curso: alvo.nome,
      turma: !isAdmin && alvo.sala ? alvo.sala : usuarioLogado?.turma,
    };
    setUsuarioLogado(atualizado);
    setUsuarios(usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u)));

    setMensagem(
      tr(
        `Curso ativo alterado para "${alvo.nome}". Alunos e disciplinas atualizados!`,
        `Active course switched to "${alvo.nome}". Students and subjects updated!`,
        `Curso activo cambiado a "${alvo.nome}". ¡Alumnos y asignaturas actualizados!`
      )
    );
  };

  const atualizarCampoConfig = (campo, valor) => {
    setConfig((prev) => ({ ...prev, [campo]: valor }));

    if (campo === 'idioma') {
      const cod = MAPA_IDIOMA_PARA_COD[valor] || 'pt';
      setIdioma(cod);
    }

    if ((campo === 'periodo' || campo === 'turno') && cursoSelecionado) {
      atualizarCursos((prev) =>
        prev.map((c) =>
          c.id === cursoSelecionado.id ? { ...c, [campo]: valor } : c
        )
      );
    }
  };

  const handleAdicionarCurso = (e) => {
    e.preventDefault();
    const nomeLimpo = novoCursoNome.trim();
    if (!nomeLimpo) {
      setMensagem(
        tr(
          'Erro: Informe o nome do curso.',
          'Error: Enter the course name.',
          'Error: Ingresa el nombre del curso.'
        )
      );
      return;
    }

    const jaExiste = listaCursos.some(
      (c) => c.nome.toLowerCase() === nomeLimpo.toLowerCase()
    );
    if (jaExiste) {
      setMensagem(
        tr(
          'Erro: Já existe um curso com esse nome.',
          'Error: A course with this name already exists.',
          'Error: Ya existe un curso con ese nombre.'
        )
      );
      return;
    }

    const novoCurso = {
      id: `curso-${Date.now()}`,
      nome: nomeLimpo,
      sala: novoCursoSala.trim() || tr('Turma A', 'Class A', 'Grupo A'),
      periodo: novoCursoPeriodo,
      turno: novoCursoTurno,
    };

    atualizarCursos((prev) => [...prev, novoCurso]);
    atualizarCursoAtivo(novoCurso.id);

    setNovoCursoNome('');
    setNovoCursoSala('');
    setNovoCursoPeriodo('1º Semestre');
    setNovoCursoTurno('Manhã');

    setMensagem(
      tr(
        `Curso "${novoCurso.nome}" adicionado e ativado! Cadastre os alunos e matérias dele nas respectivas abas.`,
        `Course "${novoCurso.nome}" added and activated! Add its students and subjects in their respective tabs.`,
        `¡Curso "${novoCurso.nome}" agregado y activado! Registra sus alumnos y materias en sus respectivas pestañas.`
      )
    );
  };

  const iniciarEdicaoCurso = (curso) => {
    setEditandoCursoId(curso.id);
    setEditNome(curso.nome);
    setEditSala(curso.sala || '');
    setEditPeriodo(curso.periodo || '1º Semestre');
    setEditTurno(curso.turno || 'Manhã');
  };

  const handleSalvarEdicaoCurso = (cursoId) => {
    const nomeLimpo = editNome.trim();
    if (!nomeLimpo) {
      setMensagem(
        tr(
          'Erro: O nome do curso não pode ficar vazio.',
          'Error: Course name cannot be empty.',
          'Error: El nombre del curso no puede estar vacío.'
        )
      );
      return;
    }

    const salaLimpa = editSala.trim() || tr('Turma A', 'Class A', 'Grupo A');

    atualizarCursos((prev) =>
      prev.map((c) =>
        c.id === cursoId
          ? {
              ...c,
              nome: nomeLimpo,
              sala: salaLimpa,
              periodo: editPeriodo,
              turno: editTurno,
            }
          : c
      )
    );

    if (setAlunos) {
      setAlunos((prev) =>
        prev.map((a) =>
          (a.cursoId || cursoPadraoId) === cursoId
            ? { ...a, curso: nomeLimpo }
            : a
        )
      );
    }

    if (setDisciplinas) {
      setDisciplinas((prev) =>
        prev.map((d) =>
          (d.cursoId || cursoPadraoId) === cursoId
            ? { ...d, curso: nomeLimpo }
            : d
        )
      );
    }

    if (cursoId === idCursoAtual) {
      const atualizado = { ...usuarioLogado, curso: nomeLimpo };
      setUsuarioLogado(atualizado);
      setUsuarios(usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u)));
    }

    setEditandoCursoId(null);
    setMensagem(
      tr(
        'Curso atualizado com sucesso!',
        'Course updated successfully!',
        '¡Curso actualizado con éxito!'
      )
    );
  };

  const handleRemoverCurso = (curso) => {
    if (listaCursos.length <= 1) {
      setMensagem(
        tr(
          'Erro: É necessário manter pelo menos 1 curso cadastrado.',
          'Error: At least 1 course must remain registered.',
          'Error: Debe permanecer al menos 1 curso registrado.'
        )
      );
      return;
    }

    const restantes = listaCursos.filter((c) => c.id !== curso.id);
    atualizarCursos(restantes);

    if (setAlunos) {
      setAlunos((prev) =>
        prev.filter((a) => (a.cursoId || cursoPadraoId) !== curso.id)
      );
    }
    if (setDisciplinas) {
      setDisciplinas((prev) =>
        prev.filter((d) => (d.cursoId || cursoPadraoId) !== curso.id)
      );
    }
    if (setNotas) {
      setNotas((prev) =>
        prev.filter((n) => (n.cursoId || cursoPadraoId) !== curso.id)
      );
    }

    if (curso.id === idCursoAtual && restantes[0]) {
      atualizarCursoAtivo(restantes[0].id);
    }

    setMensagem(
      tr(
        `Curso "${curso.nome}" e seus dados de alunos/matérias foram removidos.`,
        `Course "${curso.nome}" and its students/subjects data were removed.`,
        `El curso "${curso.nome}" y sus datos de alumnos/materias fueron eliminados.`
      )
    );
  };

  const handleTrocarFoto = (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      const base64 = leitor.result;
      setFoto(base64);
      const atualizado = { ...usuarioLogado, foto: base64 };
      setUsuarioLogado(atualizado);
      setUsuarios(usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u)));
      setMensagem(
        tr(
          'Foto de perfil atualizada!',
          'Profile picture updated!',
          '¡Foto de perfil actualizada!'
        )
      );
    };
    leitor.readAsDataURL(arquivo);
  };

  const handleSalvarGeral = (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const atualizado = {
      ...usuarioLogado,
      nome: nome.trim(),
      matricula: matricula.trim(),
      cursoId: cursoSelecionado?.id || idCursoAtual,
      curso: cursoSelecionado?.nome || config.curso,
      foto,
    };

    setUsuarioLogado(atualizado);
    setUsuarios(usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u)));

    if (!isAdmin && setAlunos) {
      setAlunos(
        alunos.map((a) =>
          a.id === usuarioLogado.id
            ? {
                ...a,
                nome: nome.trim(),
                matricula: matricula.trim(),
                cursoId: cursoSelecionado?.id || idCursoAtual,
                curso: cursoSelecionado?.nome || config.curso,
              }
            : a
        )
      );
    }

    setMensagem(
      tr(
        'Informações gerais salvas com sucesso!',
        'General information saved successfully!',
        '¡Información general guardada con éxito!'
      )
    );
  };

  const handleAlterarSenha = (e) => {
    e.preventDefault();
    if (!novaSenha.trim()) {
      setMensagem(
        tr(
          'Erro: Digite a nova senha antes de salvar.',
          'Error: Enter the new password before saving.',
          'Error: Ingresa la nueva contraseña antes de guardar.'
        )
      );
      return;
    }
    const atualizado = { ...usuarioLogado, senha: novaSenha.trim() };
    setUsuarioLogado(atualizado);
    setUsuarios(usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u)));
    setNovaSenha('');
    setMensagem(
      tr(
        'Senha alterada com sucesso!',
        'Password changed successfully!',
        '¡Contraseña cambiada con éxito!'
      )
    );
  };

  const handleLimparCache = () => {
    localStorage.removeItem('saber_tela_ativa');
    setMensagem(
      tr(
        'Cache temporário do sistema limpo com sucesso!',
        'Temporary system cache cleared successfully!',
        '¡Caché temporal del sistema limpiada con éxito!'
      )
    );
  };

  const handleExportarDados = () => {
    const pacote = {
      usuario: usuarioLogado,
      cursoAtivo: cursoSelecionado,
      cursos: listaCursos,
      configuracoes: config,
      alunos,
      disciplinas,
      notas,
      exportadoEm: new Date().toLocaleString('pt-BR'),
    };
    const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saber-dados-${usuarioLogado.nome.toLowerCase().replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMensagem(
      tr(
        'Arquivo JSON com seus dados exportado!',
        'JSON file with your data exported!',
        '¡Archivo JSON con tus datos exportado!'
      )
    );
  };

  const handleRedefinir = () => {
    setConfig(CONFIG_PADRAO);
    setIdioma('pt');
    localStorage.setItem('saber_config', JSON.stringify(CONFIG_PADRAO));
    localStorage.setItem('saber_tema', 'light');
    setMensagem(
      tr(
        'Configurações redefinidas para o padrão do SABER.',
        'Settings reset to SABER defaults.',
        'Configuración restablecida a los valores predeterminados de SABER.'
      )
    );
  };

  const disciplinasDoCursoAtual = disciplinas.filter(
    (d) => (d.cursoId || cursoPadraoId) === idCursoAtual
  );
  const notasDoCursoAtual = notas.filter(
    (n) => (n.cursoId || cursoPadraoId) === idCursoAtual
  );

  const totalDisciplinas =
    disciplinasDoCursoAtual.filter((d) => d.situacao === 'Ativa').length || 1;
  const minhasNotas = isAdmin
    ? notasDoCursoAtual
    : notasDoCursoAtual.filter((n) => n.alunoId === usuarioLogado.id);
  const concluidas = minhasNotas.filter(
    (n) => (Number(n.nota1 || 0) + Number(n.nota2 || 0)) / 2 >= 6
  ).length;
  const percentualCurso = Math.min(100, Math.round((concluidas / totalDisciplinas) * 100));

  const idiomaSelectAtual = MAPA_COD_PARA_IDIOMA[idioma] || config.idioma;

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>{t('config_titulo')}</h1>
          <p className="sub">{t('config_sub')}</p>
        </div>
        <select
          className="semester-select"
          value={semestre}
          onChange={(e) => setSemestre(e.target.value)}
        >
          <option value="1º Semestre (2026)">{formatarSemestre('1º Semestre (2026)')}</option>
          <option value="2º Semestre (2026)">{formatarSemestre('2º Semestre (2026)')}</option>
        </select>
      </div>

      <div className="tabs-pill">
        <button
          type="button"
          className={`tab-btn ${abaAtiva === 'geral' ? 'active' : ''}`}
          onClick={() => {
            setAbaAtiva('geral');
            setMensagem('');
          }}
        >
          {tr('Geral', 'General', 'General')}
        </button>
        <button
          type="button"
          className={`tab-btn ${abaAtiva === 'academico' ? 'active' : ''}`}
          onClick={() => {
            setAbaAtiva('academico');
            setMensagem('');
          }}
        >
          {tr('Acadêmico', 'Academic', 'Académico')}
        </button>
        <button
          type="button"
          className={`tab-btn ${abaAtiva === 'notificacoes' ? 'active' : ''}`}
          onClick={() => {
            setAbaAtiva('notificacoes');
            setMensagem('');
          }}
        >
          {t('nav_notificacoes')}
        </button>
        <button
          type="button"
          className={`tab-btn ${abaAtiva === 'sistema' ? 'active' : ''}`}
          onClick={() => {
            setAbaAtiva('sistema');
            setMensagem('');
          }}
        >
          {tr('Sistema', 'System', 'Sistema')}
        </button>
      </div>

      {mensagem && (
        <p
          style={{
            color:
              mensagem.startsWith('Erro') || mensagem.startsWith('Error')
                ? '#ef4444'
                : '#16a34a',
            fontWeight: 'bold',
            marginBottom: '14px',
          }}
        >
          {mensagem}
        </p>
      )}

      {/* ABA 1: GERAL */}
      {abaAtiva === 'geral' && (
        <>
          <form className="card-gray" style={{ marginBottom: '18px' }} onSubmit={handleSalvarGeral}>
            <div className="grid-2-wide" style={{ alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', marginBottom: '6px' }}>
                  {isAdmin
                    ? tr(
                        'Informações do Administrador',
                        'Administrator Information',
                        'Información del Administrador'
                      )
                    : tr(
                        'Informações do Aluno',
                        'Student Information',
                        'Información del Alumno'
                      )}
                </h3>

                <label>{tr('Nome', 'Name', 'Nombre')}</label>
                <input value={nome} onChange={(e) => setNome(e.target.value)} />

                {!isAdmin && (
                  <>
                    <label>{tr('Matrícula / RA', 'Student ID', 'Matrícula / RA')}</label>
                    <input value={matricula} onChange={(e) => setMatricula(e.target.value)} />
                  </>
                )}

                <label>{tr('Curso Ativo', 'Active Course', 'Curso Activo')}</label>
                <select
                  value={idCursoAtual}
                  onChange={(e) => selecionarCurso(e.target.value)}
                >
                  {listaCursos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} {c.sala ? `(${c.sala})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>
                  {tr('Foto de Perfil', 'Profile Picture', 'Foto de Perfil')}
                </strong>
                <label className="photo-box" style={{ margin: 0 }}>
                  {foto ? (
                    <img src={foto} alt="Foto de perfil" className="photo-preview" />
                  ) : (
                    <div className="photo-preview">👤</div>
                  )}
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>
                    {tr('Alterar foto', 'Change photo', 'Cambiar foto')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleTrocarFoto}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            <div className="acts">
              <button type="submit" className="btn">
                {t('btn_salvar_alteracoes')}
              </button>
            </div>
          </form>

          <div className="card-gray">
            <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>
              {t('config_preferencias')}
            </h3>
            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr(
                  'Exibir notas na tela inicial',
                  'Show grades on home screen',
                  'Mostrar notas en la pantalla inicial'
                )}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.exibirNotasInicio}
                  onChange={(e) => atualizarCampoConfig('exibirNotasInicio', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr(
                  'Receber lembretes de atividades',
                  'Receive assignment reminders',
                  'Recibir recordatorios de actividades'
                )}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.lembretesAtividades}
                  onChange={(e) => atualizarCampoConfig('lembretesAtividades', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
          </div>
        </>
      )}

      {/* ABA 2: ACADÊMICO */}
      {abaAtiva === 'academico' && (
        <>
          <div className="card-gray" style={{ marginBottom: '18px' }}>
            <div className="grid-2-wide" style={{ alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', marginBottom: '6px' }}>
                  {tr('Dados Acadêmicos', 'Academic Data', 'Datos Académicos')}
                </h3>

                <label>{tr('Curso Ativo', 'Active Course', 'Curso Activo')}</label>
                <select
                  value={idCursoAtual}
                  onChange={(e) => selecionarCurso(e.target.value)}
                >
                  {listaCursos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} {c.sala ? `(${c.sala})` : ''}
                    </option>
                  ))}
                </select>

                <label>{tr('Período', 'Term', 'Período')}</label>
                <select
                  value={cursoSelecionado?.periodo || config.periodo}
                  onChange={(e) => atualizarCampoConfig('periodo', e.target.value)}
                >
                  <option value="1º Semestre">{tr('1º Semestre', '1st Semester', '1º Semestre')}</option>
                  <option value="2º Semestre">{tr('2º Semestre', '2nd Semester', '2º Semestre')}</option>
                  <option value="3º Semestre">{tr('3º Semestre', '3rd Semester', '3º Semestre')}</option>
                  <option value="4º Semestre">{tr('4º Semestre', '4th Semester', '4º Semestre')}</option>
                </select>

                <label>{tr('Turno', 'Shift', 'Turno')}</label>
                <select
                  value={cursoSelecionado?.turno || config.turno}
                  onChange={(e) => atualizarCampoConfig('turno', e.target.value)}
                >
                  <option value="Manhã">{tr('Manhã', 'Morning', 'Mañana')}</option>
                  <option value="Tarde">{tr('Tarde', 'Afternoon', 'Tarde')}</option>
                  <option value="Noite">{tr('Noite', 'Evening', 'Noche')}</option>
                </select>
              </div>

              <div>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>
                  {tr('Progresso Geral', 'Overall Progress', 'Progreso General')} —{' '}
                  {cursoSelecionado?.nome}
                </strong>
                <div className="obj-hero" style={{ padding: '24px' }}>
                  <div
                    className="ring"
                    style={{
                      width: '124px',
                      height: '124px',
                      marginBottom: '12px',
                      background: `conic-gradient(#38bdf8 ${percentualCurso}%, rgba(255,255,255,0.2) 0)`,
                    }}
                  >
                    <div
                      className="ring-inner"
                      style={{ width: '90px', height: '90px', fontSize: '22px' }}
                    >
                      {percentualCurso}%
                    </div>
                  </div>
                  <strong style={{ fontSize: '13px' }}>
                    {tr('Disciplinas Concluídas', 'Completed Subjects', 'Asignaturas Completadas')}
                  </strong>
                  <small style={{ opacity: 0.85, marginTop: '4px' }}>
                    {concluidas} {tr('de', 'of', 'de')} {disciplinasDoCursoAtual.length}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* GERENCIAR CURSOS (ADICIONAR, PERSONALIZAR E REMOVER) */}
          <div className="card-gray" style={{ marginBottom: '18px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>
              🎓 {tr('Gerenciar Cursos', 'Manage Courses', 'Gestionar Cursos')}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--mut)', marginBottom: '14px' }}>
              {tr(
                'Cada curso possui sua própria sala, lista de alunos, disciplinas e notas independentes.',
                'Each course has its own class, student list, subjects, and grades independently.',
                'Cada curso tiene su propia sala, lista de alumnos, asignaturas y notas independientes.'
              )}
            </p>

            {/* Formulário para adicionar novo curso */}
            <form
              onSubmit={handleAdicionarCurso}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '10px',
                alignItems: 'end',
                marginBottom: '18px',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <label style={{ marginTop: 0 }}>
                  {tr('Nome do Curso *', 'Course Name *', 'Nombre del Curso *')}
                </label>
                <input
                  value={novoCursoNome}
                  onChange={(e) => setNovoCursoNome(e.target.value)}
                  placeholder={tr('Ex: Enfermagem', 'Ex: Nursing', 'Ej: Enfermería')}
                />
              </div>

              <div>
                <label style={{ marginTop: 0 }}>
                  {tr('Sala / Turma', 'Room / Class', 'Sala / Grupo')}
                </label>
                <input
                  value={novoCursoSala}
                  onChange={(e) => setNovoCursoSala(e.target.value)}
                  placeholder={tr('Ex: 1º ENF', 'Ex: Class 1A', 'Ej: 1º ENF')}
                />
              </div>

              <div>
                <label style={{ marginTop: 0 }}>{tr('Período', 'Term', 'Período')}</label>
                <select
                  value={novoCursoPeriodo}
                  onChange={(e) => setNovoCursoPeriodo(e.target.value)}
                >
                  <option value="1º Semestre">{tr('1º Semestre', '1st Semester', '1º Semestre')}</option>
                  <option value="2º Semestre">{tr('2º Semestre', '2nd Semester', '2º Semestre')}</option>
                  <option value="3º Semestre">{tr('3º Semestre', '3rd Semester', '3º Semestre')}</option>
                  <option value="4º Semestre">{tr('4º Semestre', '4th Semester', '4º Semestre')}</option>
                </select>
              </div>

              <div>
                <label style={{ marginTop: 0 }}>{tr('Turno', 'Shift', 'Turno')}</label>
                <select
                  value={novoCursoTurno}
                  onChange={(e) => setNovoCursoTurno(e.target.value)}
                >
                  <option value="Manhã">{tr('Manhã', 'Morning', 'Mañana')}</option>
                  <option value="Tarde">{tr('Tarde', 'Afternoon', 'Tarde')}</option>
                  <option value="Noite">{tr('Noite', 'Evening', 'Noche')}</option>
                </select>
              </div>

              <button type="submit" className="btn" style={{ height: '42px' }}>
                + {tr('Adicionar Curso', 'Add Course', 'Agregar Curso')}
              </button>
            </form>

            {/* Lista de cursos cadastrados */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {listaCursos.map((curso) => {
                const qtdAlunos = alunos.filter(
                  (a) => (a.cursoId || cursoPadraoId) === curso.id
                ).length;
                const qtdDisciplinas = disciplinas.filter(
                  (d) => (d.cursoId || cursoPadraoId) === curso.id
                ).length;
                const ehAtivo = curso.id === idCursoAtual;
                const estaEditando = editandoCursoId === curso.id;

                if (estaEditando) {
                  return (
                    <div
                      key={curso.id}
                      className="action-row"
                      style={{ flexDirection: 'column', alignItems: 'stretch', gap: '10px' }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                          gap: '8px',
                        }}
                      >
                        <input
                          value={editNome}
                          onChange={(e) => setEditNome(e.target.value)}
                          placeholder={tr('Nome do curso', 'Course name', 'Nombre del curso')}
                        />
                        <input
                          value={editSala}
                          onChange={(e) => setEditSala(e.target.value)}
                          placeholder={tr('Sala / Turma', 'Room / Class', 'Sala / Grupo')}
                        />
                        <select
                          value={editPeriodo}
                          onChange={(e) => setEditPeriodo(e.target.value)}
                        >
                          <option value="1º Semestre">{tr('1º Semestre', '1st Semester', '1º Semestre')}</option>
                          <option value="2º Semestre">{tr('2º Semestre', '2nd Semester', '2º Semestre')}</option>
                          <option value="3º Semestre">{tr('3º Semestre', '3rd Semester', '3º Semestre')}</option>
                          <option value="4º Semestre">{tr('4º Semestre', '4th Semester', '4º Semestre')}</option>
                        </select>
                        <select
                          value={editTurno}
                          onChange={(e) => setEditTurno(e.target.value)}
                        >
                          <option value="Manhã">{tr('Manhã', 'Morning', 'Mañana')}</option>
                          <option value="Tarde">{tr('Tarde', 'Afternoon', 'Tarde')}</option>
                          <option value="Noite">{tr('Noite', 'Evening', 'Noche')}</option>
                        </select>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn ghost"
                          onClick={() => setEditandoCursoId(null)}
                        >
                          {t('btn_cancelar')}
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => handleSalvarEdicaoCurso(curso.id)}
                        >
                          {t('btn_salvar')}
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={curso.id}
                    className="action-row"
                    style={{
                      border: ehAtivo ? '2px solid #2563eb' : undefined,
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block', fontSize: '15px' }}>
                        {curso.nome}{' '}
                        {ehAtivo && (
                          <span
                            style={{
                              fontSize: '11px',
                              background: '#2563eb',
                              color: '#fff',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              marginLeft: '6px',
                            }}
                          >
                            {tr('Ativo', 'Active', 'Activo')}
                          </span>
                        )}
                      </strong>
                      <small style={{ color: 'var(--mut)', display: 'block', marginTop: '2px' }}>
                        🏫 {curso.sala || '-'} · 📅 {curso.periodo} · 🕒 {curso.turno}
                      </small>
                      <small style={{ color: 'var(--mut)', display: 'block', marginTop: '2px' }}>
                        👥 {qtdAlunos} {tr('alunos', 'students', 'alumnos')} · 📚{' '}
                        {qtdDisciplinas} {tr('matérias', 'subjects', 'materias')}
                      </small>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {!ehAtivo && (
                        <button
                          type="button"
                          className="btn"
                          onClick={() => selecionarCurso(curso.id)}
                        >
                          {tr('Usar curso', 'Use course', 'Usar curso')}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => iniciarEdicaoCurso(curso)}
                      >
                        ✏️ {tr('Editar', 'Edit', 'Editar')}
                      </button>
                      <button
                        type="button"
                        className="mini danger"
                        onClick={() => handleRemoverCurso(curso)}
                        disabled={listaCursos.length <= 1}
                        title={
                          listaCursos.length <= 1
                            ? tr(
                                'Mantenha ao menos um curso',
                                'Keep at least one course',
                                'Mantén al menos un curso'
                              )
                            : tr('Remover curso', 'Remove course', 'Eliminar curso')
                        }
                      >
                        🗑️ {tr('Remover', 'Remove', 'Eliminar')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-gray">
            <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>
              {tr('Preferências Acadêmicas', 'Academic Preferences', 'Preferencias Académicas')}
            </h3>
            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr('Exibir média geral', 'Show overall average', 'Mostrar promedio general')}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.exibirMediaGeral}
                  onChange={(e) => atualizarCampoConfig('exibirMediaGeral', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr('Exibir frequência', 'Show attendance', 'Mostrar asistencia')}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.exibirFrequencia}
                  onChange={(e) => atualizarCampoConfig('exibirFrequencia', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
          </div>
        </>
      )}

      {/* ABA 3: NOTIFICAÇÕES */}
      {abaAtiva === 'notificacoes' && (
        <div className="grid-2-equal" style={{ alignItems: 'center' }}>
          <div className="card-gray">
            <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>
              {tr(
                'Configurações de Notificações',
                'Notification Settings',
                'Configuración de Notificaciones'
              )}
            </h3>

            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr(
                  'Receber notificações por E-Mail',
                  'Receive email notifications',
                  'Recibir notificaciones por correo'
                )}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.notifEmail}
                  onChange={(e) => atualizarCampoConfig('notifEmail', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>

            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr(
                  'Avisar sobre novas notas',
                  'Notify about new grades',
                  'Avisar sobre nuevas notas'
                )}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.avisarNovasNotas}
                  onChange={(e) => atualizarCampoConfig('avisarNovasNotas', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>

            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr(
                  'Lembrete de atividades',
                  'Assignment reminders',
                  'Recordatorio de actividades'
                )}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.lembreteAtividadesNotif}
                  onChange={(e) => atualizarCampoConfig('lembreteAtividadesNotif', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>

            <div className="switch-row">
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {tr('Aviso de faltas', 'Absence alerts', 'Aviso de inasistencias')}
              </span>
              <label className="switch" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={config.avisoFaltas}
                  onChange={(e) => atualizarCampoConfig('avisoFaltas', e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>

            <label style={{ marginTop: '18px' }}>
              {tr('Horário das Notificações', 'Notification Time', 'Horario de Notificaciones')}
            </label>
            <select
              value={config.horarioNotificacao}
              onChange={(e) => atualizarCampoConfig('horarioNotificacao', e.target.value)}
            >
              <option value="08:00">🕒 08:00</option>
              <option value="12:00">🕒 12:00</option>
              <option value="18:00">🕒 18:00</option>
              <option value="20:00">🕒 20:00</option>
            </select>
          </div>

          <div className="info-callout">
            <span style={{ fontSize: '26px' }}>ℹ️</span>
            <div>
              {tr(
                `Você receberá as notificações no e-mail cadastrado na sua conta (${usuarioLogado.email}).`,
                `You will receive notifications at your registered account email (${usuarioLogado.email}).`,
                `Recibirás las notificaciones en el correo registrado en tu cuenta (${usuarioLogado.email}).`
              )}
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: SISTEMA */}
      {abaAtiva === 'sistema' && (
        <div className="grid-2-equal">
          <div className="card-gray">
            <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>
              {tr('Preferências do Sistema', 'System Preferences', 'Preferencias del Sistema')}
            </h3>

            <label>{tr('Tema', 'Theme', 'Tema')}</label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <button
                type="button"
                className={`btn ${config.tema === 'Claro' ? '' : 'ghost'}`}
                onClick={() => atualizarCampoConfig('tema', 'Claro')}
              >
                ☀️ {tr('Claro', 'Light', 'Claro')}
              </button>
              <button
                type="button"
                className={`btn ${config.tema === 'Escuro' ? '' : 'ghost'}`}
                onClick={() => atualizarCampoConfig('tema', 'Escuro')}
              >
                🌙 {tr('Escuro', 'Dark', 'Oscuro')}
              </button>
            </div>

            <label>{tr('Idioma', 'Language', 'Idioma')}</label>
            <select
              value={idiomaSelectAtual}
              onChange={(e) => atualizarCampoConfig('idioma', e.target.value)}
            >
              <option value="Português (BR)">🌐 Português (BR)</option>
              <option value="English (US)">🌐 English (US)</option>
              <option value="Español">🌐 Español</option>
            </select>

            <label>{tr('Fuso-Horário', 'Time Zone', 'Zona Horaria')}</label>
            <select
              value={config.fusoHorario}
              onChange={(e) => atualizarCampoConfig('fusoHorario', e.target.value)}
            >
              <option value="(GMT-03:00) Brasília">🕒 (GMT-03:00) Brasília</option>
              <option value="(GMT-04:00) Manaus">🕒 (GMT-04:00) Manaus</option>
              <option value="(GMT+00:00) UTC">🕒 (GMT+00:00) UTC</option>
            </select>

            <form
              onSubmit={handleAlterarSenha}
              style={{
                marginTop: '18px',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <label style={{ marginTop: 0 }}>
                {tr('Alterar senha de acesso', 'Change access password', 'Cambiar contraseña de acceso')}
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="password"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder={tr('Nova senha', 'New password', 'Nueva contraseña')}
                />
                <button type="submit" className="btn">
                  {t('btn_salvar')}
                </button>
              </div>
            </form>
          </div>

          <div className="card-gray">
            <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>
              {tr('Ações', 'Actions', 'Acciones')}
            </h3>

            <div className="action-row">
              <div>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  🗑️ {tr('Limpar Cache', 'Clear Cache', 'Limpiar Caché')}
                </strong>
                <small style={{ color: 'var(--mut)' }}>
                  {tr(
                    'Remove arquivos temporários do sistema',
                    'Remove temporary system files',
                    'Elimina archivos temporales del sistema'
                  )}
                </small>
              </div>
              <button type="button" className="btn ghost" onClick={handleLimparCache}>
                {tr('Limpar', 'Clear', 'Limpiar')}
              </button>
            </div>

            <div className="action-row">
              <div>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  ⬇️ {tr('Exportar Dados', 'Export Data', 'Exportar Datos')}
                </strong>
                <small style={{ color: 'var(--mut)' }}>
                  {tr(
                    'Baixe suas informações em JSON',
                    'Download your information in JSON',
                    'Descarga tu información en JSON'
                  )}
                </small>
              </div>
              <button type="button" className="btn ghost" onClick={handleExportarDados}>
                {tr('Exportar', 'Export', 'Exportar')}
              </button>
            </div>

            <div className="action-row">
              <div>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  🔄 {tr('Redefinir Configurações', 'Reset Settings', 'Restablecer Configuración')}
                </strong>
                <small style={{ color: 'var(--mut)' }}>
                  {tr(
                    'Volte para as configurações padrão',
                    'Revert to default settings',
                    'Vuelve a la configuración predeterminada'
                  )}
                </small>
              </div>
              <button type="button" className="mini danger" onClick={handleRedefinir}>
                {tr('Redefinir', 'Reset', 'Restablecer')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Configuracoes;
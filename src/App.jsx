import { useState, useEffect } from 'react';
import { useLanguage } from './context/LanguageContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Alunos from './pages/Alunos';
import Disciplinas from './pages/Disciplinas';
import Calendario from './pages/Calendario';
import Objetivos from './pages/Objetivos';
import Notas from './pages/Notas';
import Perfil from './pages/Perfil';
import Notificacoes from './pages/Notificacoes';
import Configuracoes from './pages/Configuracoes';

const SEMESTRES = ['1º Semestre (2026)', '2º Semestre (2026)'];

const CURSOS_INICIAIS = [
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

function lerArrayStorage(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return padrao;
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : padrao;
  } catch {
    return padrao;
  }
}

function lerObjetoStorage(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return padrao;
    const parsed = JSON.parse(bruto);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : padrao;
  } catch {
    return padrao;
  }
}

function dataRelativa(dias) {
  const hoje = new Date();
  hoje.setDate(hoje.getDate() + dias);
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
}

function sanitizarNotas(listaNotas, listaAlunos, listaDisciplinas) {
  const idsAlunos = new Set(listaAlunos.map((a) => String(a.id)));
  const idsDisciplinas = new Set(listaDisciplinas.map((d) => String(d.id)));
  const mapaUnico = new Map();

  (Array.isArray(listaNotas) ? listaNotas : []).forEach((n) => {
    const aId = String(n.alunoId);
    const dId = String(n.disciplinaId);
    if (!idsAlunos.has(aId) || !idsDisciplinas.has(dId)) return;

    const tem1 = n.nota1 !== null && n.nota1 !== undefined && String(n.nota1).trim() !== '';
    const tem2 = n.nota2 !== null && n.nota2 !== undefined && String(n.nota2).trim() !== '';
    if (!tem1 && !tem2) return;

    mapaUnico.set(`${aId}-${dId}`, {
      ...n,
      nota1: tem1 ? Number(n.nota1) : null,
      nota2: tem2 ? Number(n.nota2) : null,
    });
  });

  return Array.from(mapaUnico.values());
}

const DADOS_SEMESTRES_INICIAL = {
  '1º Semestre (2026)': {
    notas: [
      { id: 1, cursoId: 'ds', alunoId: 2, disciplinaId: 101, nota1: 8.5, nota2: 9.0 },
      { id: 2, cursoId: 'ds', alunoId: 2, disciplinaId: 102, nota1: 9.0, nota2: 8.7 },
      { id: 3, cursoId: 'ds', alunoId: 2, disciplinaId: 103, nota1: 7.5, nota2: 8.0 },
      { id: 4, cursoId: 'ds', alunoId: 2, disciplinaId: 104, nota1: 9.2, nota2: 8.9 },
      { id: 5, cursoId: 'ds', alunoId: 2, disciplinaId: 105, nota1: 7.0, nota2: 6.5 },
      { id: 6, cursoId: 'adm', alunoId: 3, disciplinaId: 201, nota1: 8.8, nota2: 9.1 },
      { id: 7, cursoId: 'adm', alunoId: 3, disciplinaId: 202, nota1: 7.9, nota2: 8.4 },
      { id: 8, cursoId: 'eletro', alunoId: 4, disciplinaId: 301, nota1: 8.0, nota2: 8.5 },
    ],
    frequencias: {
      2: 94,
      3: 96,
      4: 90,
    },
  },
  '2º Semestre (2026)': {
    notas: [],
    frequencias: {},
  },
};

function App() {
  const { t, idioma, setIdioma } = useLanguage();

  useEffect(() => {
    if (localStorage.getItem('saber_tema') === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, []);

  const [telaAtiva, setTelaAtiva] = useState(() => {
    return localStorage.getItem('saber_tela_ativa') || 'dashboard';
  });

  const [preSelecaoNotas, setPreSelecaoNotas] = useState(null);

  const [semestre, setSemestre] = useState(() => {
    const salvo = localStorage.getItem('saber_semestre');
    return SEMESTRES.includes(salvo) ? salvo : '1º Semestre (2026)';
  });

  const [cursos, setCursos] = useState(() => {
    const salvos = lerArrayStorage('saber_cursos', CURSOS_INICIAIS);
    return salvos.length > 0 ? salvos : CURSOS_INICIAIS;
  });

  const [cursoAtivoId, setCursoAtivoId] = useState(() => {
    return localStorage.getItem('saber_curso_ativo') || 'ds';
  });

  const [usuarios, setUsuarios] = useState(() =>
    lerArrayStorage('saber_usuarios', [
      {
        id: 1,
        nome: 'Admin Padrão',
        email: 'admin@saber.edu.br',
        senha: '123',
        tipo: 'Admin',
        telefone: '(11) 99999-0000',
        nascimento: '10/05/1988',
      },
      {
        id: 2,
        nome: 'Alexandre Henrique Pereira',
        email: 'alexandre@saber.edu.br',
        senha: '123',
        tipo: 'Aluno',
        cursoId: 'ds',
        curso: 'Desenvolvimento de Sistemas',
        matricula: '110110',
        turma: '2º DS',
        telefone: '(11) 12345-6789',
        nascimento: '14/10/2009',
      },
      {
        id: 3,
        nome: 'Mariana Costa Silva',
        email: 'mariana@saber.edu.br',
        senha: '123',
        tipo: 'Aluno',
        cursoId: 'adm',
        curso: 'Administração',
        matricula: '220220',
        turma: '2º ADM',
        telefone: '(11) 98888-1111',
        nascimento: '22/03/2009',
      },
      {
        id: 4,
        nome: 'Lucas Mendes Oliveira',
        email: 'lucas@saber.edu.br',
        senha: '123',
        tipo: 'Aluno',
        cursoId: 'eletro',
        curso: 'Eletrotécnica',
        matricula: '330330',
        turma: '2º ELE',
        telefone: '(11) 97777-2222',
        nascimento: '05/08/2008',
      },
    ])
  );

  const [usuarioLogado, setUsuarioLogado] = useState(() =>
    lerObjetoStorage('saber_sessao', null)
  );

  const [alunos, setAlunos] = useState(() =>
    lerArrayStorage('saber_alunos', [
      {
        id: 2,
        cursoId: 'ds',
        curso: 'Desenvolvimento de Sistemas',
        nome: 'Alexandre Henrique Pereira',
        email: 'alexandre@saber.edu.br',
        matricula: '110110',
        turma: '2º DS',
        situacao: 'Ativo',
        frequencia: 94,
        telefone: '(11) 12345-6789',
        nascimento: '14/10/2009',
      },
      {
        id: 3,
        cursoId: 'adm',
        curso: 'Administração',
        nome: 'Mariana Costa Silva',
        email: 'mariana@saber.edu.br',
        matricula: '220220',
        turma: '2º ADM',
        situacao: 'Ativo',
        frequencia: 96,
        telefone: '(11) 98888-1111',
        nascimento: '22/03/2009',
      },
      {
        id: 4,
        cursoId: 'eletro',
        curso: 'Eletrotécnica',
        nome: 'Lucas Mendes Oliveira',
        email: 'lucas@saber.edu.br',
        matricula: '330330',
        turma: '2º ELE',
        situacao: 'Ativo',
        frequencia: 90,
        telefone: '(11) 97777-2222',
        nascimento: '05/08/2008',
      },
    ])
  );

  const [disciplinas, setDisciplinas] = useState(() =>
    lerArrayStorage('saber_disciplinas', [
      { id: 101, cursoId: 'ds', curso: 'Desenvolvimento de Sistemas', codigo: 'MAT-01', nome: 'Matemática', cargaHoraria: 80, situacao: 'Ativa' },
      { id: 102, cursoId: 'ds', curso: 'Desenvolvimento de Sistemas', codigo: 'POR-01', nome: 'Português', cargaHoraria: 80, situacao: 'Ativa' },
      { id: 103, cursoId: 'ds', curso: 'Desenvolvimento de Sistemas', codigo: 'HIS-01', nome: 'História', cargaHoraria: 40, situacao: 'Ativa' },
      { id: 104, cursoId: 'ds', curso: 'Desenvolvimento de Sistemas', codigo: 'GEO-01', nome: 'Geografia', cargaHoraria: 40, situacao: 'Ativa' },
      { id: 105, cursoId: 'ds', curso: 'Desenvolvimento de Sistemas', codigo: 'CIE-01', nome: 'Ciências', cargaHoraria: 60, situacao: 'Ativa' },
      { id: 201, cursoId: 'adm', curso: 'Administração', codigo: 'ADM-01', nome: 'Gestão Empresarial', cargaHoraria: 80, situacao: 'Ativa' },
      { id: 202, cursoId: 'adm', curso: 'Administração', codigo: 'CON-01', nome: 'Contabilidade Básica', cargaHoraria: 60, situacao: 'Ativa' },
      { id: 203, cursoId: 'adm', curso: 'Administração', codigo: 'MKT-01', nome: 'Marketing e Vendas', cargaHoraria: 60, situacao: 'Ativa' },
      { id: 301, cursoId: 'eletro', curso: 'Eletrotécnica', codigo: 'ELE-01', nome: 'Circuitos Elétricos', cargaHoraria: 80, situacao: 'Ativa' },
      { id: 302, cursoId: 'eletro', curso: 'Eletrotécnica', codigo: 'AUT-01', nome: 'Automação Industrial', cargaHoraria: 80, situacao: 'Ativa' },
    ])
  );

  const [dadosSemestres, setDadosSemestres] = useState(() => {
    const salvos = lerObjetoStorage('saber_dados_semestres', null);
    const base =
      salvos && salvos['1º Semestre (2026)'] && salvos['2º Semestre (2026)']
        ? salvos
        : DADOS_SEMESTRES_INICIAL;

    return {
      '1º Semestre (2026)': {
        notas: sanitizarNotas(base['1º Semestre (2026)'].notas, alunos, disciplinas),
        frequencias: base['1º Semestre (2026)'].frequencias || {},
      },
      '2º Semestre (2026)': {
        notas: sanitizarNotas(base['2º Semestre (2026)'].notas, alunos, disciplinas),
        frequencias: base['2º Semestre (2026)'].frequencias || {},
      },
    };
  });

  const [objetivos, setObjetivos] = useState(() =>
    lerArrayStorage('saber_objetivos', [
      { id: 1, usuarioId: 2, titulo: 'Manter média acima de 8,0', progresso: 100 },
      { id: 2, usuarioId: 2, titulo: 'Aumentar frequência para 95%', progresso: 90 },
      { id: 3, usuarioId: 2, titulo: 'Estudar mais Matemática', progresso: 55 },
    ])
  );

  const [eventos, setEventos] = useState(() =>
    lerArrayStorage('saber_eventos', [
      { id: 1, titulo: 'Prova de Matemática', data: dataRelativa(2), horario: '14:00', tipo: 'Prova' },
      { id: 2, titulo: 'Trabalho de História', data: dataRelativa(5), horario: 'Prazo Final', tipo: 'Trabalho' },
      { id: 3, titulo: 'Reunião de pais', data: dataRelativa(10), horario: '19:00', tipo: 'Reunião' },
    ])
  );

  const [notificacoes, setNotificacoes] = useState(() =>
    lerArrayStorage('saber_notificacoes', [
      { id: 1, titulo: 'Bem-vindo ao portal SABER', descricao: 'Semestre letivo de 2026 iniciado.', data: 'Hoje', lida: false },
      { id: 2, titulo: 'Calendário atualizado', descricao: 'Novas avaliações adicionadas ao calendário acadêmico.', data: 'Ontem', lida: false },
    ])
  );

  // Sincroniza o curso ativo quando um aluno faz login
  useEffect(() => {
    if (usuarioLogado && usuarioLogado.tipo !== 'Admin' && usuarioLogado.cursoId) {
      const existe = cursos.some((c) => c.id === usuarioLogado.cursoId);
      if (existe) {
        setCursoAtivoId(usuarioLogado.cursoId);
      }
    }
  }, [usuarioLogado?.id]);

  useEffect(() => {
    const idsAlunos = new Set(alunos.map((a) => String(a.id)));

    setDadosSemestres((prev) => {
      let alterou = false;
      const proximo = { ...prev };

      SEMESTRES.forEach((sem) => {
        const bloco = prev[sem] || { notas: [], frequencias: {} };
        const notasLimpas = sanitizarNotas(bloco.notas, alunos, disciplinas);

        const freqLimpas = {};
        Object.entries(bloco.frequencias || {}).forEach(([aId, val]) => {
          if (idsAlunos.has(String(aId))) {
            freqLimpas[aId] = val;
          } else {
            alterou = true;
          }
        });

        if (notasLimpas.length !== bloco.notas.length) {
          alterou = true;
        }

        proximo[sem] = {
          notas: notasLimpas,
          frequencias: freqLimpas,
        };
      });

      return alterou ? proximo : prev;
    });
  }, [alunos, disciplinas]);

  useEffect(() => localStorage.setItem('saber_tela_ativa', telaAtiva), [telaAtiva]);
  useEffect(() => localStorage.setItem('saber_semestre', semestre), [semestre]);
  useEffect(() => localStorage.setItem('saber_cursos', JSON.stringify(cursos)), [cursos]);
  useEffect(() => localStorage.setItem('saber_curso_ativo', cursoAtivoId), [cursoAtivoId]);
  useEffect(() => localStorage.setItem('saber_usuarios', JSON.stringify(usuarios)), [usuarios]);
  useEffect(() => localStorage.setItem('saber_alunos', JSON.stringify(alunos)), [alunos]);
  useEffect(() => localStorage.setItem('saber_disciplinas', JSON.stringify(disciplinas)), [disciplinas]);
  useEffect(() => localStorage.setItem('saber_dados_semestres', JSON.stringify(dadosSemestres)), [dadosSemestres]);
  useEffect(() => localStorage.setItem('saber_objetivos', JSON.stringify(objetivos)), [objetivos]);
  useEffect(() => localStorage.setItem('saber_eventos', JSON.stringify(eventos)), [eventos]);
  useEffect(() => localStorage.setItem('saber_notificacoes', JSON.stringify(notificacoes)), [notificacoes]);

  useEffect(() => {
    if (usuarioLogado) localStorage.setItem('saber_sessao', JSON.stringify(usuarioLogado));
    else localStorage.removeItem('saber_sessao');
  }, [usuarioLogado]);

  if (!usuarioLogado || !usuarioLogado.tipo) {
    return (
      <Login
        usuarios={usuarios}
        setUsuarios={setUsuarios}
        setUsuarioLogado={setUsuarioLogado}
        alunos={alunos}
        setAlunos={setAlunos}
        cursos={cursos}
        setCursoAtivoId={setCursoAtivoId}
      />
    );
  }

  // Curso ativo garantido
  const cursoPadraoId = cursos[0]?.id || 'ds';
  const cursoAtivoObj = cursos.find((c) => c.id === cursoAtivoId) || cursos[0];
  const idCursoAtual = cursoAtivoObj?.id || cursoPadraoId;

  // Dados filtrados exclusivamente pelo curso ativo
  const alunosDoCurso = alunos.filter(
    (a) => (a.cursoId || cursoPadraoId) === idCursoAtual
  );

  const disciplinasDoCurso = disciplinas.filter(
    (d) => (d.cursoId || cursoPadraoId) === idCursoAtual
  );

  const blocoSemestreAtual = dadosSemestres[semestre] || { notas: [], frequencias: {} };
  const notasTotaisDoSemestre = sanitizarNotas(blocoSemestreAtual.notas || [], alunos, disciplinas);
  const notasDoCursoNoSemestre = notasTotaisDoSemestre.filter(
    (n) => (n.cursoId || cursoPadraoId) === idCursoAtual
  );
  const frequenciasDoSemestre = blocoSemestreAtual.frequencias || {};

  // Setters isolados por curso (mantêm os dados dos outros cursos intactos)
  const setAlunosDoCurso = (novoOuFn) => {
    setAlunos((prevTodos) => {
      const atuais = prevTodos.filter((a) => (a.cursoId || cursoPadraoId) === idCursoAtual);
      const outros = prevTodos.filter((a) => (a.cursoId || cursoPadraoId) !== idCursoAtual);
      const proximos = typeof novoOuFn === 'function' ? novoOuFn(atuais) : novoOuFn;

      const marcados = proximos.map((a) => ({
        ...a,
        cursoId: a.cursoId || idCursoAtual,
        curso: cursoAtivoObj?.nome || a.curso,
        turma: a.turma || cursoAtivoObj?.sala || 'Turma',
      }));

      return [...outros, ...marcados];
    });
  };

  const setDisciplinasDoCurso = (novoOuFn) => {
    setDisciplinas((prevTodas) => {
      const atuais = prevTodas.filter((d) => (d.cursoId || cursoPadraoId) === idCursoAtual);
      const outras = prevTodas.filter((d) => (d.cursoId || cursoPadraoId) !== idCursoAtual);
      const proximas = typeof novoOuFn === 'function' ? novoOuFn(atuais) : novoOuFn;

      const marcadas = proximas.map((d) => ({
        ...d,
        cursoId: d.cursoId || idCursoAtual,
        curso: cursoAtivoObj?.nome || d.curso,
      }));

      return [...outras, ...marcadas];
    });
  };

  const atualizarNotasDoCursoNoSemestre = (novasNotasOuFn) => {
    setDadosSemestres((prev) => {
      const atual = prev[semestre] || { notas: [], frequencias: {} };
      const notasAtuaisCurso = atual.notas.filter(
        (n) => (n.cursoId || cursoPadraoId) === idCursoAtual
      );
      const notasOutrosCursos = atual.notas.filter(
        (n) => (n.cursoId || cursoPadraoId) !== idCursoAtual
      );

      const brutasCurso =
        typeof novasNotasOuFn === 'function'
          ? novasNotasOuFn(notasAtuaisCurso)
          : novasNotasOuFn;

      const marcadasCurso = brutasCurso.map((n) => ({
        ...n,
        cursoId: n.cursoId || idCursoAtual,
      }));

      return {
        ...prev,
        [semestre]: {
          ...atual,
          notas: sanitizarNotas([...notasOutrosCursos, ...marcadasCurso], alunos, disciplinas),
        },
      };
    });
  };

  const atualizarNotasTotaisDoSemestre = (novasNotasOuFn) => {
    setDadosSemestres((prev) => {
      const atual = prev[semestre] || { notas: [], frequencias: {} };
      const brutas =
        typeof novasNotasOuFn === 'function' ? novasNotasOuFn(atual.notas) : novasNotasOuFn;
      return {
        ...prev,
        [semestre]: {
          ...atual,
          notas: sanitizarNotas(brutas, alunos, disciplinas),
        },
      };
    });
  };

  const atualizarFrequenciaDoSemestre = (alunoId, valorFrequencia) => {
    setDadosSemestres((prev) => {
      const atual = prev[semestre] || { notas: [], frequencias: {} };
      const novasFrequencias = { ...atual.frequencias };

      if (valorFrequencia === null || valorFrequencia === undefined || valorFrequencia === '') {
        delete novasFrequencias[alunoId];
      } else {
        novasFrequencias[alunoId] = Number(valorFrequencia);
      }

      return {
        ...prev,
        [semestre]: {
          ...atual,
          frequencias: novasFrequencias,
        },
      };
    });
  };

  const abrirLancamentoNotas = (alunoId = null, disciplinaId = null) => {
    setPreSelecaoNotas({
      alunoId,
      disciplinaId,
      timestamp: Date.now(),
    });
    setTelaAtiva('notas');
  };

  const isAdmin = usuarioLogado.tipo === 'Admin';
  const rotasAdmin = ['dashboard', 'alunos', 'calendario', 'disciplinas', 'notas', 'perfil', 'notificacoes', 'configuracoes'];
  const rotasAluno = ['dashboard', 'objetivos', 'calendario', 'notas', 'perfil', 'notificacoes', 'configuracoes'];
  const permitidas = isAdmin ? rotasAdmin : rotasAluno;
  const telaAtual = permitidas.includes(telaAtiva) ? telaAtiva : 'dashboard';

  const rotuloPerfil = isAdmin
    ? 'Admin'
    : idioma === 'en'
    ? 'Student'
    : idioma === 'es'
    ? 'Alumno'
    : 'Aluno';

  return (
    <>
      <input type="checkbox" id="menu" />
      <div className="app-shell">
        <Sidebar
          telaAtiva={telaAtual}
          setTelaAtiva={setTelaAtiva}
          usuarioLogado={usuarioLogado}
        />

        <main className="main">
          <div className="top-bar">
            <label htmlFor="menu" className="burger">☰</label>

            <div style={{ display: 'flex', gap: '4px', marginRight: 'auto', marginLeft: '8px' }}>
              {['pt', 'en', 'es'].map((cod) => (
                <button
                  key={cod}
                  type="button"
                  className="mini"
                  title={`Idioma: ${cod.toUpperCase()}`}
                  style={{
                    background: idioma === cod ? 'var(--blue, #2563eb)' : undefined,
                    color: idioma === cod ? '#fff' : undefined,
                    borderColor: idioma === cod ? 'var(--blue, #2563eb)' : undefined,
                  }}
                  onClick={() => setIdioma(cod)}
                >
                  {cod.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="user-pill">
              <span className="user-avatar-sm">
                {usuarioLogado.nome?.slice(0, 2).toUpperCase()}
              </span>
              <span>{rotuloPerfil}</span>
            </div>
            <button className="mini danger" onClick={() => setUsuarioLogado(null)}>
              {t('btn_sair')}
            </button>
          </div>

          {telaAtual === 'dashboard' && (
            <Dashboard
              alunos={alunosDoCurso}
              disciplinas={disciplinasDoCurso}
              notas={notasDoCursoNoSemestre}
              frequencias={frequenciasDoSemestre}
              eventos={eventos}
              objetivos={objetivos}
              usuarioLogado={usuarioLogado}
              semestre={semestre}
              setSemestre={setSemestre}
              setTelaAtiva={setTelaAtiva}
              abrirLancamentoNotas={abrirLancamentoNotas}
              cursoAtivo={cursoAtivoObj}
            />
          )}

          {telaAtual === 'alunos' && (
            <Alunos
              alunos={alunosDoCurso}
              setAlunos={setAlunosDoCurso}
              todosAlunos={alunos}
              usuarios={usuarios}
              setUsuarios={setUsuarios}
              semestre={semestre}
              setSemestre={setSemestre}
              cursoAtivo={cursoAtivoObj}
            />
          )}

          {telaAtual === 'disciplinas' && (
            <Disciplinas
              disciplinas={disciplinasDoCurso}
              setDisciplinas={setDisciplinasDoCurso}
              notas={notasDoCursoNoSemestre}
              setNotas={atualizarNotasDoCursoNoSemestre}
              semestre={semestre}
              setSemestre={setSemestre}
              cursoAtivo={cursoAtivoObj}
            />
          )}

          {telaAtual === 'calendario' && (
            <Calendario
              eventos={eventos}
              setEventos={setEventos}
              usuarioLogado={usuarioLogado}
              semestre={semestre}
              setSemestre={setSemestre}
              setNotificacoes={setNotificacoes}
            />
          )}

          {telaAtual === 'objetivos' && (
            <Objetivos
              objetivos={objetivos}
              setObjetivos={setObjetivos}
              usuarioLogado={usuarioLogado}
              semestre={semestre}
              setSemestre={setSemestre}
            />
          )}

          {telaAtual === 'notas' && (
            <Notas
              notas={notasDoCursoNoSemestre}
              setNotas={atualizarNotasDoCursoNoSemestre}
              frequencias={frequenciasDoSemestre}
              salvarFrequencia={atualizarFrequenciaDoSemestre}
              alunos={alunosDoCurso}
              disciplinas={disciplinasDoCurso}
              usuarioLogado={usuarioLogado}
              semestre={semestre}
              setSemestre={setSemestre}
              preSelecao={preSelecaoNotas}
              cursoAtivo={cursoAtivoObj}
            />
          )}

          {telaAtual === 'perfil' && (
            <Perfil
              usuarioLogado={usuarioLogado}
              setUsuarioLogado={setUsuarioLogado}
              usuarios={usuarios}
              setUsuarios={setUsuarios}
              alunos={alunosDoCurso}
              setAlunos={setAlunosDoCurso}
              semestre={semestre}
              setSemestre={setSemestre}
              setTelaAtiva={setTelaAtiva}
              cursoAtivo={cursoAtivoObj}
            />
          )}

          {telaAtual === 'notificacoes' && (
            <Notificacoes
              notificacoes={notificacoes}
              setNotificacoes={setNotificacoes}
              semestre={semestre}
              setSemestre={setSemestre}
            />
          )}

          {telaAtual === 'configuracoes' && (
            <Configuracoes
              usuarioLogado={usuarioLogado}
              setUsuarioLogado={setUsuarioLogado}
              usuarios={usuarios}
              setUsuarios={setUsuarios}
              alunos={alunos}
              setAlunos={setAlunos}
              disciplinas={disciplinas}
              setDisciplinas={setDisciplinas}
              notas={notasTotaisDoSemestre}
              setNotas={atualizarNotasTotaisDoSemestre}
              semestre={semestre}
              setSemestre={setSemestre}
              cursos={cursos}
              setCursos={setCursos}
              cursoAtivoId={idCursoAtual}
              setCursoAtivoId={setCursoAtivoId}
            />
          )}
        </main>
      </div>
    </>
  );
}

export default App;
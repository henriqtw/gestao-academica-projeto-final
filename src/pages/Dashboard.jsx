import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

function calcularMediaRegistro(reg) {
  if (!reg) return null;
  const validas = [];
  if (reg.nota1 !== null && reg.nota1 !== undefined && String(reg.nota1).trim() !== '') {
    validas.push(Number(reg.nota1) || 0);
  }
  if (reg.nota2 !== null && reg.nota2 !== undefined && String(reg.nota2).trim() !== '') {
    validas.push(Number(reg.nota2) || 0);
  }
  if (validas.length === 0) return null;
  return validas.reduce((acc, v) => acc + v, 0) / validas.length;
}

function filtrarNotasUnicas(listaNotas, alunos, disciplinas, alunoIdFiltro = null) {
  const idsAlunos = new Set(alunos.map((a) => String(a.id)));
  const idsDisciplinas = new Set(disciplinas.map((d) => String(d.id)));
  const mapa = new Map();

  listaNotas.forEach((n) => {
    const aId = String(n.alunoId);
    const dId = String(n.disciplinaId);
    if (!idsAlunos.has(aId) || !idsDisciplinas.has(dId)) return;
    if (alunoIdFiltro !== null && alunoIdFiltro !== 'todos' && aId !== String(alunoIdFiltro)) {
      return;
    }
    mapa.set(`${aId}-${dId}`, n);
  });

  return Array.from(mapa.values());
}

function contarAvaliacoes(listaNotasUnicas) {
  return listaNotasUnicas.reduce((total, n) => {
    const tem1 = n.nota1 !== null && n.nota1 !== undefined && String(n.nota1).trim() !== '';
    const tem2 = n.nota2 !== null && n.nota2 !== undefined && String(n.nota2).trim() !== '';
    return total + (tem1 ? 1 : 0) + (tem2 ? 1 : 0);
  }, 0);
}

function Dashboard({
  alunos,
  disciplinas,
  notas,
  frequencias = {},
  eventos,
  objetivos = [],
  usuarioLogado,
  semestre,
  setSemestre,
  setTelaAtiva,
  abrirLancamentoNotas,
  cursoAtivo,
}) {
  const { idioma } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);
  const formatarSemestre = (sem) => {
    if (!sem) return '';
    if (idioma === 'en') {
      return sem
        .replace('1º Semestre', '1st Semester')
        .replace('2º Semestre', '2nd Semester');
    }
    return sem;
  };

  const isAdmin = usuarioLogado?.tipo === 'Admin';
  const primeiroNome = usuarioLogado?.nome?.split(' ')[0] || tr('Usuário', 'User', 'Usuario');
  const semestreFmt = formatarSemestre(semestre);

  const alunoLogadoNoCurso = !isAdmin
    ? alunos.find((a) => String(a.id) === String(usuarioLogado.id)) || alunos[0]
    : null;
  const idAlunoAlunoView = alunoLogadoNoCurso
    ? String(alunoLogadoNoCurso.id)
    : String(usuarioLogado.id);

  const [filtroAlunoId, setFiltroAlunoId] = useState(
    isAdmin ? 'todos' : idAlunoAlunoView
  );
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [disciplinaSelecionadaId, setDisciplinaSelecionadaId] = useState(null);

  useEffect(() => {
    if (!isAdmin) {
      setFiltroAlunoId(idAlunoAlunoView);
      return;
    }
    if (
      filtroAlunoId !== 'todos' &&
      !alunos.some((a) => String(a.id) === String(filtroAlunoId))
    ) {
      setFiltroAlunoId('todos');
    }
  }, [alunos, filtroAlunoId, isAdmin, idAlunoAlunoView]);

  const irParaNotas = (alunoId = null, disciplinaId = null) => {
    if (abrirLancamentoNotas) {
      abrirLancamentoNotas(alunoId, disciplinaId);
    } else {
      setTelaAtiva('notas');
    }
  };

  const escopoAlunoId = isAdmin ? filtroAlunoId : idAlunoAlunoView;
  const notasRelevantes = filtrarNotasUnicas(notas, alunos, disciplinas, escopoAlunoId);

  const disciplinasDoSemestre = disciplinas.filter(
    (d) =>
      d.situacao === 'Ativa' ||
      notasRelevantes.some((n) => String(n.disciplinaId) === String(d.id))
  );

  const qtdAlunosEscopo =
    isAdmin && escopoAlunoId === 'todos' ? alunos.length : 1;

  const totalAvaliacoesLancadas = contarAvaliacoes(notasRelevantes);
  const totalAvaliacoesPossiveis =
    disciplinasDoSemestre.length * 2 * Math.max(1, qtdAlunosEscopo);

  const percentualLancado =
    totalAvaliacoesPossiveis > 0
      ? Math.round((totalAvaliacoesLancadas / totalAvaliacoesPossiveis) * 100)
      : 0;

  const statusPorDisciplina = disciplinasDoSemestre.map((disc) => {
    const registrosDisc = notasRelevantes.filter(
      (n) => String(n.disciplinaId) === String(disc.id)
    );
    const avaliacoesLancadas = contarAvaliacoes(registrosDisc);
    const avaliacoesEsperadas = 2 * Math.max(1, qtdAlunosEscopo);

    const medias = registrosDisc
      .map((n) => calcularMediaRegistro(n))
      .filter((m) => m !== null);

    const media = medias.length
      ? Number((medias.reduce((acc, m) => acc + m, 0) / medias.length).toFixed(1))
      : null;

    let statusLancamento = 'pendente';
    if (avaliacoesLancadas >= avaliacoesEsperadas && avaliacoesEsperadas > 0) {
      statusLancamento = 'lancada';
    } else if (avaliacoesLancadas > 0) {
      statusLancamento = 'parcial';
    }

    const regUnico =
      escopoAlunoId !== 'todos' ? registrosDisc[0] || null : null;

    return {
      disciplina: disc,
      avaliacoesLancadas,
      avaliacoesEsperadas,
      statusLancamento,
      media,
      regUnico,
    };
  });

  const materiasComAlgumLancamento = statusPorDisciplina.filter(
    (item) => item.statusLancamento !== 'pendente'
  ).length;
  const materiasNaoLancadas = statusPorDisciplina.filter(
    (item) => item.statusLancamento === 'pendente'
  ).length;

  const disciplinasFiltradas = statusPorDisciplina.filter((item) => {
    if (filtroStatus === 'lancadas') return item.statusLancamento !== 'pendente';
    if (filtroStatus === 'pendentes') return item.statusLancamento !== 'lancada';
    return true;
  });

  const mediasValidas = notasRelevantes
    .map((n) => calcularMediaRegistro(n))
    .filter((m) => m !== null);

  const temNotas = mediasValidas.length > 0;
  const mediaGeral = temNotas
    ? (mediasValidas.reduce((acc, m) => acc + m, 0) / mediasValidas.length).toFixed(1)
    : null;

  const alunoConsultaId =
    escopoAlunoId !== 'todos' ? escopoAlunoId : idAlunoAlunoView;
  const freqRegistradaAluno =
    frequencias[alunoConsultaId] !== undefined &&
    frequencias[alunoConsultaId] !== null;
  const frequenciaAtual = freqRegistradaAluno
    ? Number(frequencias[alunoConsultaId])
    : null;

  const semRegistroAluno = !temNotas && !freqRegistradaAluno;
  const aprovado =
    temNotas &&
    Number(mediaGeral) >= 6 &&
    (!freqRegistradaAluno || frequenciaAtual >= 75);

  const meusObjetivos = objetivos.filter(
    (o) => String(o.usuarioId) === String(usuarioLogado.id)
  );
  const objetivosConcluidos = meusObjetivos.filter((o) => o.progresso >= 100).length;
  const percentualProgresso = meusObjetivos.length
    ? Math.round(
        meusObjetivos.reduce((acc, o) => acc + Number(o.progresso || 0), 0) /
          meusObjetivos.length
      )
    : temNotas
    ? Math.round(Number(mediaGeral) * 10)
    : 0;

  const disciplinaDetalhe = statusPorDisciplina.find(
    (item) => String(item.disciplina.id) === String(disciplinaSelecionadaId)
  );

  const alunosAtivos = alunos.filter((a) => a.situacao === 'Ativo').length;
  const formatarDataCurta = (iso) => {
    if (!iso) return '';
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
  };

  const eventosOrdenados = [...eventos].sort((a, b) => a.data.localeCompare(b.data));
  const proximoEvento = eventosOrdenados[0];

  const alunoSelecionadoObj =
    escopoAlunoId !== 'todos'
      ? alunos.find((a) => String(a.id) === String(escopoAlunoId))
      : null;

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <div className="title-row">
            <h1 style={{ color: '#132577' }}>
              {tr('Olá', 'Hello', 'Hola')}, {isAdmin ? 'Admin!' : `${primeiroNome}!`}
            </h1>
            {!isAdmin && (
              <span className="status-inline desktop-only">
                {tr('Situação', 'Status', 'Situación')} ({semestreFmt}):{' '}
                <span className={aprovado ? 'aprovado' : 'atencao'}>
                  {semRegistroAluno
                    ? tr('NÃO REGISTRADO', 'NOT RECORDED', 'NO REGISTRADO')
                    : aprovado
                    ? tr('APROVADO', 'APPROVED', 'APROBADO')
                    : tr('EM ATENÇÃO', 'NEEDS ATTENTION', 'EN ATENCIÓN')}
                </span>
              </span>
            )}
          </div>
          <p className="sub" style={{ color: '#2563eb', fontWeight: 700 }}>
            {tr('Seja Bem-Vindo(a)', 'Welcome', 'Bienvenido(a)')} • {semestreFmt}
            {cursoAtivo ? ` • ${cursoAtivo.nome} (${cursoAtivo.sala})` : ''}
            {isAdmin && alunoSelecionadoObj
              ? ` • ${tr('Aluno', 'Student', 'Alumno')}: ${alunoSelecionadoObj.nome}`
              : ''}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {isAdmin && (
            <select
              className="semester-select"
              value={filtroAlunoId}
              onChange={(e) => setFiltroAlunoId(e.target.value)}
              aria-label={tr(
                'Filtrar Dashboard por Aluno',
                'Filter Dashboard by Student',
                'Filtrar Panel por Alumno'
              )}
            >
              <option value="todos">
                {tr('Todos os Alunos', 'All Students', 'Todos los Alumnos')} ({alunos.length})
              </option>
              {alunos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome} ({a.turma})
                </option>
              ))}
            </select>
          )}

          <select
            className="semester-select"
            value={semestre}
            onChange={(e) => setSemestre(e.target.value)}
          >
            <option value="1º Semestre (2026)">{formatarSemestre('1º Semestre (2026)')}</option>
            <option value="2º Semestre (2026)">{formatarSemestre('2º Semestre (2026)')}</option>
          </select>

          <button
            type="button"
            className="btn desktop-only"
            onClick={() =>
              irParaNotas(escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null, null)
            }
          >
            {isAdmin
              ? tr('Gerenciar Notas', 'Manage Grades', 'Gestionar Notas')
              : tr('Ver Boletim', 'View Report Card', 'Ver Boletín')}
          </button>
        </div>
      </div>

      {/* VERSÃO MOBILE DO ALUNO */}
      {!isAdmin && (
        <div className="mobile-only">
          <div className="hero-progress-card">
            <h3>{tr('Seu Progresso Geral', 'Your Overall Progress', 'Tu Progreso General')}</h3>
            <div className="hero-progress-body">
              <div
                className="progress-ring"
                style={{
                  background: `conic-gradient(#3b82f6 ${percentualProgresso * 3.6}deg, rgba(255,255,255,0.2) 0deg)`,
                }}
              >
                <div className="progress-ring-inner">{percentualProgresso}%</div>
              </div>

              <div className="hero-goals-box">
                <span>{tr('Objetivos Concluídos', 'Completed Goals', 'Objetivos Completados')}</span>
                <strong>
                  {objetivosConcluidos} {tr('de', 'of', 'de')} {meusObjetivos.length || 0}
                </strong>
                <small style={{ color: '#bfdbfe', display: 'block', marginTop: '4px' }}>
                  {tr('Média', 'Average', 'Promedio')}: {temNotas ? mediaGeral : '—'} •{' '}
                  {tr('Lançadas', 'Recorded', 'Registradas')}: {totalAvaliacoesLancadas}/
                  {totalAvaliacoesPossiveis}
                </small>
              </div>
            </div>
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#132577', marginBottom: '12px' }}>
            {tr('Acesso Rápido', 'Quick Access', 'Acceso Rápido')}
          </h3>
          <div className="quick-grid">
            <button type="button" className="quick-card" onClick={() => setTelaAtiva('objetivos')}>
              <span>{tr('Objetivos', 'Goals', 'Objetivos')}</span>
            </button>
            <button type="button" className="quick-card" onClick={() => setTelaAtiva('calendario')}>
              <span>{tr('Calendário', 'Calendar', 'Calendario')}</span>
            </button>
            <button type="button" className="quick-card" onClick={() => setTelaAtiva('notas')}>
              <span>{tr('Notas', 'Grades', 'Notas')}</span>
            </button>
            <button type="button" className="quick-card" onClick={() => setTelaAtiva('perfil')}>
              <span>{tr('Perfil', 'Profile', 'Perfil')}</span>
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#132577' }}>
              {tr('Próximo evento', 'Next event', 'Próximo evento')}
            </h3>
            <button
              type="button"
              className="mini"
              onClick={() => setTelaAtiva('calendario')}
            >
              {tr('Ver Todos', 'View All', 'Ver Todos')}
            </button>
          </div>

          {proximoEvento ? (
            <div
              className="event-item"
              style={{ cursor: 'pointer', background: '#f8fafc', borderRadius: '16px', padding: '14px' }}
              onClick={() => setTelaAtiva('calendario')}
            >
              <div className="event-icon">📅</div>
              <div>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  {proximoEvento.titulo}
                </strong>
                <small style={{ color: '#475569', fontWeight: 600 }}>
                  {formatarDataCurta(proximoEvento.data)} — {proximoEvento.horario}
                </small>
              </div>
            </div>
          ) : (
            <p className="sub">
              {tr('Nenhum evento agendado.', 'No events scheduled.', 'Ningún evento programado.')}
            </p>
          )}
        </div>
      )}

      {/* KPIs DINÂMICOS (WRAPPER EXTERNO PARA NÃO SOBRESCREVER O DISPLAY: GRID DE .grid-3) */}
      <div className={isAdmin ? '' : 'desktop-only'}>
        <div className={`grid-3 ${isAdmin ? 'admin-mobile-kpis' : ''}`}>
          <div
            className="kpi-card"
            style={{ cursor: 'pointer' }}
            onClick={() => setTelaAtiva(isAdmin ? 'alunos' : 'notas')}
          >
            <h3>
              {isAdmin
                ? tr('Alunos', 'Students', 'Alumnos')
                : `${tr('Média Geral', 'Overall Average', 'Promedio General')} (${semestreFmt})`}
            </h3>
            <div className="kpi-value">
              {isAdmin ? alunos.length : temNotas ? mediaGeral : '—'}
            </div>
            <div className="kpi-foot">
              {isAdmin
                ? `${alunosAtivos} ${tr('ativos', 'active', 'activos')} • ${disciplinasDoSemestre.length} ${tr('matérias no curso', 'subjects in course', 'materias en el curso')}`
                : temNotas
                ? tr(
                    `Calculada sobre ${materiasComAlgumLancamento} matérias lançadas`,
                    `Calculated across ${materiasComAlgumLancamento} graded subjects`,
                    `Calculado sobre ${materiasComAlgumLancamento} materias registradas`
                  )
                : tr(
                    'Nenhuma nota lançada neste semestre',
                    'No grades recorded this semester',
                    'Ninguna nota registrada este semestre'
                  )}
            </div>
          </div>

          <div
            className="kpi-card"
            style={{ cursor: 'pointer' }}
            onClick={() =>
              irParaNotas(escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null, null)
            }
          >
            <h3>{tr('Avaliações Lançadas', 'Recorded Assessments', 'Evaluaciones Registradas')}</h3>
            <div className="kpi-value">
              {totalAvaliacoesLancadas} / {totalAvaliacoesPossiveis}
            </div>
            <div className="kpi-foot">
              {percentualLancado}% {tr('concluído', 'completed', 'completado')} •{' '}
              {materiasComAlgumLancamento} {tr('lançadas', 'recorded', 'registradas')},{' '}
              {materiasNaoLancadas} {tr('não lançadas', 'pending', 'pendientes')}
            </div>
          </div>

          <div
            className="kpi-card"
            style={{ cursor: 'pointer' }}
            onClick={() =>
              setTelaAtiva(
                isAdmin ? 'disciplinas' : freqRegistradaAluno ? 'notas' : 'calendario'
              )
            }
          >
            <h3>
              {isAdmin
                ? tr('Matérias Ativas', 'Active Subjects', 'Materias Activas')
                : `${tr('Frequência', 'Attendance', 'Asistencia')} (${semestreFmt})`}
            </h3>
            <div className="kpi-value">
              {isAdmin
                ? disciplinasDoSemestre.length
                : freqRegistradaAluno
                ? `${frequenciaAtual}%`
                : '—'}
            </div>
            <div className="kpi-foot">
              {isAdmin
                ? tr(
                    `${disciplinasDoSemestre.length * 2} avaliações por aluno (2 por matéria)`,
                    `${disciplinasDoSemestre.length * 2} assessments per student (2 per subject)`,
                    `${disciplinasDoSemestre.length * 2} evaluaciones por alumno (2 por materia)`
                  )
                : freqRegistradaAluno
                ? tr('Mínimo exigido: 75%', 'Minimum required: 75%', 'Mínimo exigido: 75%')
                : tr('Frequência ainda não registrada', 'Attendance not recorded yet', 'Asistencia aún no registrada')}
            </div>
          </div>
        </div>
      </div>

      {/* ATIVIDADES RECENTES (ADMIN MOBILE) */}
      {isAdmin && (
        <div className="mobile-only" style={{ marginTop: '18px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#132577', marginBottom: '12px' }}>
            {tr('Status de Lançamentos', 'Grading Status', 'Estado de Registros')} ({percentualLancado}%)
          </h3>

          <button
            type="button"
            className="tool-list-btn"
            onClick={() =>
              irParaNotas(escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null, null)
            }
          >
            <span>
              {tr('Lançar Notas', 'Record Grades', 'Registrar Notas')} ({totalAvaliacoesLancadas}/
              {totalAvaliacoesPossiveis} {tr('avaliações', 'assessments', 'evaluaciones')})
            </span>
            <span>→</span>
          </button>

          <button
            type="button"
            className="tool-list-btn"
            onClick={() => setTelaAtiva('disciplinas')}
          >
            <span>
              {tr('Matérias', 'Subjects', 'Materias')} ({disciplinasDoSemestre.length}{' '}
              {tr('ativas', 'active', 'activas')})
            </span>
            <span>→</span>
          </button>

          {eventosOrdenados.slice(0, 2).map((ev) => (
            <div
              key={ev.id}
              className="tool-list-btn"
              onClick={() => setTelaAtiva('calendario')}
            >
              <div>
                <div style={{ fontSize: '14px' }}>{ev.titulo}</div>
                <small style={{ color: '#64748b', fontWeight: 500 }}>
                  {formatarDataCurta(ev.data)} • {ev.horario}
                </small>
              </div>
              <span>→</span>
            </div>
          ))}
        </div>
      )}

      {/* PAINEL INTERATIVO DESKTOP */}
      <div className="desktop-only">
        <div className="grid-2-wide" style={{ marginBottom: '22px' }}>
          <div className="card-gray">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
                  {tr('Desempenho por Disciplina', 'Performance by Subject', 'Rendimiento por Asignatura')} —{' '}
                  {semestreFmt}
                </h3>
                <p className="sub">
                  {isAdmin
                    ? tr(
                        `Clique em uma barra para inspecionar ou lançar notas (${materiasComAlgumLancamento} de ${disciplinasDoSemestre.length} matérias com lançamento)`,
                        `Click a bar to inspect or record grades (${materiasComAlgumLancamento} of ${disciplinasDoSemestre.length} subjects graded)`,
                        `Haz clic en una barra para revisar o registrar notas (${materiasComAlgumLancamento} de ${disciplinasDoSemestre.length} materias registradas)`
                      )
                    : tr(
                        `Clique em uma barra para ver os detalhes da disciplina (${materiasComAlgumLancamento} de ${disciplinasDoSemestre.length} matérias lançadas)`,
                        `Click a bar to view subject details (${materiasComAlgumLancamento} of ${disciplinasDoSemestre.length} subjects graded)`,
                        `Haz clic en una barra para ver los detalles (${materiasComAlgumLancamento} de ${disciplinasDoSemestre.length} materias registradas)`
                      )}
                </p>
              </div>
              <button
                type="button"
                className="mini"
                onClick={() =>
                  irParaNotas(escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null, null)
                }
              >
                {tr('Abrir Boletim', 'Open Report Card', 'Abrir Boletín')}
              </button>
            </div>

            <div style={{ marginTop: '12px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#334155',
                  marginBottom: '4px',
                }}
              >
                <span>
                  {tr('Progresso de Lançamentos', 'Grading Progress', 'Progreso de Registros')}:{' '}
                  {totalAvaliacoesLancadas} {tr('de', 'of', 'de')} {totalAvaliacoesPossiveis}{' '}
                  {tr('avaliações', 'assessments', 'evaluaciones')}
                </span>
                <span>{percentualLancado}%</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '8px',
                  background: '#dbeafe',
                  borderRadius: '99px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${percentualLancado}%`,
                    height: '100%',
                    background: '#2563eb',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </div>

            <div className="bar-chart">
              {statusPorDisciplina.map((item) => {
                const selecionada =
                  String(disciplinaSelecionadaId) === String(item.disciplina.id);
                const registrada = item.statusLancamento !== 'pendente';

                return (
                  <div
                    className="bar-col"
                    key={item.disciplina.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setDisciplinaSelecionadaId(
                        selecionada ? null : item.disciplina.id
                      )
                    }
                  >
                    <span className="bar-val">
                      {registrada ? item.media.toFixed(1) : '—'}
                    </span>
                    <div
                      className="bar-fill"
                      style={{
                        height: registrada ? `${Math.max(10, item.media * 10)}%` : '6%',
                        opacity: registrada ? 1 : 0.25,
                        outline: selecionada ? '3px solid #132577' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                      title={`${item.disciplina.nome}: ${
                        registrada
                          ? `${tr('Média', 'Average', 'Promedio')} ${item.media.toFixed(1)} (${item.avaliacoesLancadas}/${item.avaliacoesEsperadas} ${tr('avaliações', 'assessments', 'evaluaciones')})`
                          : tr('Não lançada neste semestre', 'Not graded this semester', 'No registrada este semestre')
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="bar-labels">
              {statusPorDisciplina.map((item) => (
                <span
                  key={item.disciplina.id}
                  title={item.disciplina.nome}
                  style={{
                    cursor: 'pointer',
                    fontWeight:
                      String(disciplinaSelecionadaId) === String(item.disciplina.id)
                        ? 800
                        : 600,
                    color:
                      String(disciplinaSelecionadaId) === String(item.disciplina.id)
                        ? '#132577'
                        : 'inherit',
                  }}
                  onClick={() =>
                    setDisciplinaSelecionadaId(
                      String(disciplinaSelecionadaId) === String(item.disciplina.id)
                        ? null
                        : item.disciplina.id
                    )
                  }
                >
                  {item.disciplina.nome}
                </span>
              ))}
            </div>

            {disciplinaDetalhe && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <strong style={{ color: '#132577', fontSize: '15px' }}>
                    {disciplinaDetalhe.disciplina.codigo} —{' '}
                    {disciplinaDetalhe.disciplina.nome}
                  </strong>
                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
                    {tr('Avaliações lançadas', 'Recorded assessments', 'Evaluaciones registradas')}:{' '}
                    <strong>
                      {disciplinaDetalhe.avaliacoesLancadas} {tr('de', 'of', 'de')}{' '}
                      {disciplinaDetalhe.avaliacoesEsperadas}
                    </strong>{' '}
                    • {tr('Média', 'Average', 'Promedio')}:{' '}
                    <strong>
                      {disciplinaDetalhe.media !== null
                        ? disciplinaDetalhe.media.toFixed(1)
                        : tr('Não lançada', 'Pending', 'Pendiente')}
                    </strong>
                    {disciplinaDetalhe.regUnico && (
                      <>
                        {' '}
                        (1ª:{' '}
                        {disciplinaDetalhe.regUnico.nota1 !== null
                          ? Number(disciplinaDetalhe.regUnico.nota1).toFixed(1)
                          : '—'}{' '}
                        | 2ª:{' '}
                        {disciplinaDetalhe.regUnico.nota2 !== null
                          ? Number(disciplinaDetalhe.regUnico.nota2).toFixed(1)
                          : '—'}
                        )
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      irParaNotas(
                        escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null,
                        disciplinaDetalhe.disciplina.id
                      )
                    }
                  >
                    {isAdmin
                      ? disciplinaDetalhe.statusLancamento === 'pendente'
                        ? tr('Lançar Nota', 'Record Grade', 'Registrar Nota')
                        : tr('Editar Nota', 'Edit Grade', 'Editar Nota')
                      : tr('Ver no Boletim', 'View Report Card', 'Ver en Boletín')}
                  </button>
                  <button
                    type="button"
                    className="mini"
                    onClick={() => setDisciplinaSelecionadaId(null)}
                  >
                    {tr('Fechar', 'Close', 'Cerrar')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            className="card-gray"
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
                  {tr('Agenda Acadêmica', 'Academic Schedule', 'Agenda Académica')}
                </h3>
                <button
                  type="button"
                  className="mini"
                  onClick={() => setTelaAtiva('calendario')}
                >
                  {tr('Abrir', 'Open', 'Abrir')}
                </button>
              </div>

              {eventosOrdenados.slice(0, 4).map((ev) => (
                <div className="event-item" key={ev.id}>
                  <div className="event-icon">📅</div>
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px' }}>
                      {ev.titulo}
                    </strong>
                    <small style={{ color: '#475569', fontWeight: 600 }}>
                      {formatarDataCurta(ev.data)} • {ev.horario} ({ev.tipo})
                    </small>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn ghost"
              style={{ width: '100%', marginTop: '14px' }}
              onClick={() => setTelaAtiva('calendario')}
            >
              {tr('Ver Calendário Completo', 'View Full Calendar', 'Ver Calendario Completo')}
            </button>
          </div>
        </div>

        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
                {tr(
                  'Controle de Matérias e Lançamentos',
                  'Subjects & Grading Overview',
                  'Control de Materias y Registros'
                )}{' '}
                — {semestreFmt}
              </h3>
              <p className="sub">
                {disciplinasDoSemestre.length}{' '}
                {tr('matérias ativas', 'active subjects', 'materias activas')} (
                {totalAvaliacoesPossiveis}{' '}
                {tr('avaliações esperadas', 'expected assessments', 'evaluaciones esperadas')}) •{' '}
                {materiasComAlgumLancamento}{' '}
                {tr('com lançamento e', 'graded and', 'registradas y')} {materiasNaoLancadas}{' '}
                {tr('não lançadas', 'pending', 'pendientes')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={filtroStatus === 'todas' ? 'btn' : 'mini'}
                onClick={() => setFiltroStatus('todas')}
              >
                {tr('Todas', 'All', 'Todas')} ({statusPorDisciplina.length})
              </button>
              <button
                type="button"
                className={filtroStatus === 'lancadas' ? 'btn' : 'mini'}
                onClick={() => setFiltroStatus('lancadas')}
              >
                {tr('Lançadas', 'Graded', 'Registradas')} ({materiasComAlgumLancamento})
              </button>
              <button
                type="button"
                className={filtroStatus === 'pendentes' ? 'btn' : 'mini'}
                onClick={() => setFiltroStatus('pendentes')}
              >
                {tr('Não Lançadas / Parciais', 'Pending / Partial', 'Pendientes / Parciales')} (
                {
                  statusPorDisciplina.filter((i) => i.statusLancamento !== 'lancada')
                    .length
                }
                )
              </button>
            </div>
          </div>

          <div className="wrap">
            <table>
              <thead>
                <tr>
                  <th>{tr('Código', 'Code', 'Código')}</th>
                  <th>{tr('Disciplina', 'Subject', 'Asignatura')}</th>
                  <th>{tr('Avaliações Lançadas', 'Recorded Assessments', 'Evaluaciones Registradas')}</th>
                  {escopoAlunoId !== 'todos' && (
                    <>
                      <th>{tr('1ª Avaliação', '1st Assessment', '1ª Evaluación')}</th>
                      <th>{tr('2ª Avaliação', '2nd Assessment', '2ª Evaluación')}</th>
                    </>
                  )}
                  <th>{tr('Média', 'Average', 'Promedio')}</th>
                  <th>{tr('Status de Lançamento', 'Grading Status', 'Estado de Registro')}</th>
                  <th>{tr('Ação', 'Action', 'Acción')}</th>
                </tr>
              </thead>
              <tbody>
                {disciplinasFiltradas.map((item) => {
                  const {
                    disciplina,
                    avaliacoesLancadas,
                    avaliacoesEsperadas,
                    statusLancamento,
                    media,
                    regUnico,
                  } = item;

                  return (
                    <tr key={disciplina.id}>
                      <td>{disciplina.codigo}</td>
                      <td>
                        <strong>{disciplina.nome}</strong>
                      </td>
                      <td>
                        {avaliacoesLancadas} {tr('de', 'of', 'de')} {avaliacoesEsperadas}
                      </td>
                      {escopoAlunoId !== 'todos' && (
                        <>
                          <td>
                            {regUnico &&
                            regUnico.nota1 !== null &&
                            regUnico.nota1 !== undefined
                              ? Number(regUnico.nota1).toFixed(1)
                              : '—'}
                          </td>
                          <td>
                            {regUnico &&
                            regUnico.nota2 !== null &&
                            regUnico.nota2 !== undefined
                              ? Number(regUnico.nota2).toFixed(1)
                              : '—'}
                          </td>
                        </>
                      )}
                      <td>
                        <strong>{media !== null ? media.toFixed(1) : '—'}</strong>
                      </td>
                      <td>
                        <span
                          className={`tag ${
                            statusLancamento === 'lancada' ? '' : 'b'
                          }`}
                        >
                          {statusLancamento === 'lancada'
                            ? tr('Lançada', 'Graded', 'Registrada')
                            : statusLancamento === 'parcial'
                            ? tr('Parcial', 'Partial', 'Parcial')
                            : tr('Não lançada', 'Pending', 'Pendiente')}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="mini"
                          onClick={() =>
                            irParaNotas(
                              escopoAlunoId !== 'todos' ? Number(escopoAlunoId) : null,
                              disciplina.id
                            )
                          }
                        >
                          {isAdmin
                            ? statusLancamento === 'pendente'
                              ? tr('Lançar', 'Record', 'Registrar')
                              : tr('Editar', 'Edit', 'Editar')
                            : tr('Ver Boletim', 'View Report Card', 'Ver Boletín')}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {disciplinasFiltradas.length === 0 && (
                  <tr>
                    <td
                      colSpan={escopoAlunoId !== 'todos' ? 8 : 6}
                      style={{ textAlign: 'center', color: 'var(--mut)' }}
                    >
                      {tr(
                        `Nenhuma matéria encontrada para este filtro no ${semestreFmt}.`,
                        `No subjects found for this filter in ${semestreFmt}.`,
                        `No se encontraron materias para este filtro en ${semestreFmt}.`
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
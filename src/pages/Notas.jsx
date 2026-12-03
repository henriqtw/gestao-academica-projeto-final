import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

function calcularMediaNotas(nota1, nota2) {
  const validas = [];
  if (nota1 !== null && nota1 !== undefined && String(nota1).trim() !== '') {
    validas.push(Number(nota1) || 0);
  }
  if (nota2 !== null && nota2 !== undefined && String(nota2).trim() !== '') {
    validas.push(Number(nota2) || 0);
  }
  if (validas.length === 0) return null;
  return validas.reduce((acc, v) => acc + v, 0) / validas.length;
}

function Notas({
  notas,
  setNotas,
  frequencias = {},
  salvarFrequencia,
  alunos,
  disciplinas,
  usuarioLogado,
  semestre,
  setSemestre,
  preSelecao = null,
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
  const semestreFmt = formatarSemestre(semestre);

  const alunoLogadoNoCurso = !isAdmin
    ? alunos.find((a) => String(a.id) === String(usuarioLogado?.id)) || alunos[0]
    : null;
  const idAlunoAlunoView = alunoLogadoNoCurso?.id || usuarioLogado?.id || '';

  const [buscaAluno, setBuscaAluno] = useState('');
  const [alunoSelecionadoId, setAlunoSelecionadoId] = useState(
    isAdmin ? alunos[0]?.id || '' : idAlunoAlunoView
  );
  const [disciplinaDestaqueId, setDisciplinaDestaqueId] = useState(null);
  const [frequenciaInput, setFrequenciaInput] = useState('');
  const [rascunho, setRascunho] = useState({});
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (!preSelecao) return;
    if (isAdmin && preSelecao.alunoId) {
      setAlunoSelecionadoId(Number(preSelecao.alunoId));
    }
    if (preSelecao.disciplinaId) {
      setDisciplinaDestaqueId(Number(preSelecao.disciplinaId));
    } else {
      setDisciplinaDestaqueId(null);
    }
  }, [preSelecao, isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setAlunoSelecionadoId(idAlunoAlunoView);
      return;
    }
    const existe = alunos.some((a) => String(a.id) === String(alunoSelecionadoId));
    if (!existe) {
      setAlunoSelecionadoId(alunos[0]?.id || '');
    }
  }, [alunos, alunoSelecionadoId, isAdmin, idAlunoAlunoView]);

  useEffect(() => {
    if (!alunoSelecionadoId) {
      setFrequenciaInput('');
      return;
    }
    const freqRegistrada = frequencias[alunoSelecionadoId];
    setFrequenciaInput(
      freqRegistrada !== undefined && freqRegistrada !== null ? String(freqRegistrada) : ''
    );
  }, [alunoSelecionadoId, frequencias, semestre]);

  useEffect(() => {
    if (!alunoSelecionadoId) {
      setRascunho({});
      return;
    }
    const mapa = {};
    disciplinas.forEach((disc) => {
      const reg = notas.find(
        (n) =>
          String(n.alunoId) === String(alunoSelecionadoId) &&
          String(n.disciplinaId) === String(disc.id)
      );
      mapa[disc.id] = {
        nota1:
          reg && reg.nota1 !== null && reg.nota1 !== undefined
            ? String(reg.nota1)
            : '',
        nota2:
          reg && reg.nota2 !== null && reg.nota2 !== undefined
            ? String(reg.nota2)
            : '',
      };
    });
    setRascunho(mapa);
    setMensagem('');
  }, [alunoSelecionadoId, disciplinas, notas, semestre]);

  const alunosFiltrados = alunos.filter(
    (a) =>
      a.nome.toLowerCase().includes(buscaAluno.toLowerCase()) ||
      String(a.matricula).toLowerCase().includes(buscaAluno.toLowerCase()) ||
      a.turma.toLowerCase().includes(buscaAluno.toLowerCase())
  );

  const alunoAtual = alunos.find(
    (a) => String(a.id) === String(alunoSelecionadoId)
  );

  const handleAlterarCampo = (disciplinaId, campo, valor) => {
    setRascunho((prev) => ({
      ...prev,
      [disciplinaId]: {
        ...(prev[disciplinaId] || { nota1: '', nota2: '' }),
        [campo]: valor,
      },
    }));
  };

  const handleSalvarNotas = (e) => {
    e.preventDefault();
    if (!alunoSelecionadoId) return;

    const notasOutrosAlunos = notas.filter(
      (n) => String(n.alunoId) !== String(alunoSelecionadoId)
    );
    const notasAlunoAtualizadas = [];

    disciplinas.forEach((disc) => {
      const valores = rascunho[disc.id] || { nota1: '', nota2: '' };
      const temNota1 = String(valores.nota1).trim() !== '';
      const temNota2 = String(valores.nota2).trim() !== '';

      if (temNota1 || temNota2) {
        const n1 = temNota1
          ? Number(Math.min(10, Math.max(0, Number(valores.nota1) || 0)).toFixed(1))
          : null;
        const n2 = temNota2
          ? Number(Math.min(10, Math.max(0, Number(valores.nota2) || 0)).toFixed(1))
          : null;

        notasAlunoAtualizadas.push({
          id: Date.now() + Math.floor(Math.random() * 1000000),
          cursoId: cursoAtivo?.id || 'ds',
          alunoId: Number(alunoSelecionadoId),
          disciplinaId: disc.id,
          nota1: n1,
          nota2: n2,
        });
      }
    });

    setNotas([...notasOutrosAlunos, ...notasAlunoAtualizadas]);

    if (salvarFrequencia) {
      if (String(frequenciaInput).trim() === '') {
        salvarFrequencia(Number(alunoSelecionadoId), null);
      } else {
        const freqFinal = Math.min(100, Math.max(0, Math.round(Number(frequenciaInput) || 0)));
        setFrequenciaInput(String(freqFinal));
        salvarFrequencia(Number(alunoSelecionadoId), freqFinal);
      }
    }

    setDisciplinaDestaqueId(null);
    setMensagem(
      tr(
        `Dados de ${alunoAtual?.nome || 'aluno'} salvos com sucesso no ${semestreFmt}!`,
        `Grades for ${alunoAtual?.nome || 'student'} saved successfully for ${semestreFmt}!`,
        `¡Datos de ${alunoAtual?.nome || 'alumno'} guardados con éxito en ${semestreFmt}!`
      )
    );
  };

  const disciplinasVisiveis = disciplinas.filter(
    (disc) =>
      disc.situacao === 'Ativa' ||
      notas.some(
        (n) =>
          String(n.alunoId) === String(alunoSelecionadoId) &&
          String(n.disciplinaId) === String(disc.id)
      )
  );

  const linhasBoletim = disciplinasVisiveis.map((disc) => {
    const reg = rascunho[disc.id] || { nota1: '', nota2: '' };
    const temNota1 = String(reg.nota1).trim() !== '';
    const temNota2 = String(reg.nota2).trim() !== '';
    const registrada = temNota1 || temNota2;
    const n1 = temNota1 ? Number(reg.nota1) || 0 : null;
    const n2 = temNota2 ? Number(reg.nota2) || 0 : null;
    const media = calcularMediaNotas(n1, n2);

    return {
      disciplina: disc,
      registrada,
      nota1: n1,
      nota2: n2,
      media: media ?? 0,
      aprovado: registrada && media >= 6,
    };
  });

  const avaliacoesLancadasAluno = linhasBoletim.reduce(
    (acc, item) =>
      acc + (item.nota1 !== null ? 1 : 0) + (item.nota2 !== null ? 1 : 0),
    0
  );
  const avaliacoesPossiveisAluno = disciplinasVisiveis.length * 2;

  const disciplinasRegistradas = linhasBoletim.filter((item) => item.registrada);
  const mediaGeral = disciplinasRegistradas.length
    ? (
        disciplinasRegistradas.reduce((acc, item) => acc + item.media, 0) /
        disciplinasRegistradas.length
      ).toFixed(1)
    : null;

  const freqTemRegistro = isAdmin
    ? String(frequenciaInput).trim() !== ''
    : frequencias[alunoSelecionadoId] !== undefined &&
      frequencias[alunoSelecionadoId] !== null;

  const freqValor = freqTemRegistro
    ? isAdmin
      ? Math.min(100, Math.max(0, Number(frequenciaInput) || 0))
      : Number(frequencias[alunoSelecionadoId])
    : null;

  const freqAprovada = freqTemRegistro && freqValor >= 75;
  const aprovadoGeral =
    mediaGeral !== null && Number(mediaGeral) >= 6 && (!freqTemRegistro || freqAprovada);

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>
            {isAdmin
              ? tr('Gerenciar Notas e Frequência', 'Manage Grades & Attendance', 'Gestionar Notas y Asistencia')
              : tr('Minhas Notas', 'My Grades', 'Mis Notas')}
          </h1>
          <p className="sub">
            {cursoAtivo ? `🎓 ${cursoAtivo.nome} (${cursoAtivo.sala}) • ` : ''}
            {isAdmin
              ? tr(
                  `Lançamentos exclusivos do ${semestreFmt}`,
                  `Grade records for ${semestreFmt}`,
                  `Registros exclusivos de ${semestreFmt}`
                )
              : tr(
                  `Boletim e frequência referentes ao ${semestreFmt}`,
                  `Report card and attendance for ${semestreFmt}`,
                  `Boletín y asistencia correspondientes a ${semestreFmt}`
                )}
          </p>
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

      {isAdmin && (
        <div className="card" style={{ marginBottom: '22px' }}>
          <div className="row">
            <div>
              <label>
                {tr(
                  'Buscar Aluno (nome, matrícula ou turma)',
                  'Search Student (name, ID, or class)',
                  'Buscar Alumno (nombre, matrícula o grupo)'
                )}
              </label>
              <input
                value={buscaAluno}
                onChange={(e) => setBuscaAluno(e.target.value)}
                placeholder={tr(
                  'Filtrar lista de alunos...',
                  'Filter student list...',
                  'Filtrar lista de alumnos...'
                )}
              />
            </div>
            <div>
              <label>{tr('Selecionar Aluno *', 'Select Student *', 'Seleccionar Alumno *')}</label>
              <select
                value={alunoSelecionadoId}
                onChange={(e) => setAlunoSelecionadoId(Number(e.target.value))}
              >
                {alunosFiltrados.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome} — {tr('Matrícula', 'ID', 'Matrícula')}: {a.matricula} ({a.turma})
                  </option>
                ))}
                {alunosFiltrados.length === 0 && (
                  <option value="">
                    {tr('Nenhum aluno neste curso', 'No students in this course', 'Ningún alumno en este curso')}
                  </option>
                )}
              </select>
            </div>
            <div>
              <label>
                {tr('Frequência', 'Attendance', 'Asistencia')} — {semestreFmt} (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={frequenciaInput}
                onChange={(e) => setFrequenciaInput(e.target.value)}
                placeholder={tr('Não registrada', 'Not recorded', 'No registrada')}
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid-3">
        <div className="kpi-card">
          <h3>
            {tr('Média Geral', 'Overall Average', 'Promedio General')} — {semestreFmt}
          </h3>
          <div className="kpi-value">{mediaGeral !== null ? mediaGeral : '—'}</div>
          <div className="kpi-foot">
            {avaliacoesLancadasAluno} {tr('de', 'of', 'de')} {avaliacoesPossiveisAluno}{' '}
            {tr(
              'avaliações lançadas (2 por matéria)',
              'assessments recorded (2 per subject)',
              'evaluaciones registradas (2 por materia)'
            )}
          </div>
        </div>

        <div className="kpi-card">
          <h3>
            {tr('Frequência', 'Attendance', 'Asistencia')} — {semestreFmt}
          </h3>
          <div
            className="kpi-value"
            style={{
              color: !freqTemRegistro ? '#64748b' : freqAprovada ? 'inherit' : '#dc2626',
            }}
          >
            {freqTemRegistro ? `${freqValor}%` : '—'}
          </div>
          <div className="kpi-foot">
            {!freqTemRegistro
              ? tr(
                  'Ainda não registrada neste semestre',
                  'Not recorded yet this semester',
                  'Aún no registrada este semestre'
                )
              : freqAprovada
              ? tr('Mínimo exigido: 75%', 'Minimum required: 75%', 'Mínimo exigido: 75%')
              : tr('Abaixo do mínimo de 75%', 'Below the 75% minimum', 'Por debajo del mínimo de 75%')}
          </div>
        </div>

        <div className="kpi-card">
          <h3>
            {tr('Situação', 'Status', 'Situación')} — {semestreFmt}
          </h3>
          <div
            className="kpi-value"
            style={{
              color:
                mediaGeral === null && !freqTemRegistro
                  ? '#64748b'
                  : aprovadoGeral
                  ? '#16a34a'
                  : '#dc2626',
            }}
          >
            {mediaGeral === null && !freqTemRegistro
              ? tr('Não registrado', 'Not recorded', 'No registrado')
              : aprovadoGeral
              ? tr('Aprovado', 'Approved', 'Aprobado')
              : tr('Em atenção', 'Needs attention', 'En atención')}
          </div>
          <div className="kpi-foot">
            {mediaGeral === null && !freqTemRegistro
              ? tr(
                  'Aguardando lançamentos do semestre',
                  'Awaiting semester records',
                  'Esperando registros del semestre'
                )
              : freqTemRegistro && !freqAprovada
              ? tr(
                  'Reprovado por frequência (menor que 75%)',
                  'Failed due to attendance (below 75%)',
                  'Reprobado por asistencia (menor a 75%)'
                )
              : tr(
                  'Média mínima: 6,0 | Freq. mínima: 75%',
                  'Min. average: 6.0 | Min. attendance: 75%',
                  'Promedio mínimo: 6,0 | Asist. mínima: 75%'
                )}
          </div>
        </div>
      </div>

      <form className="card" onSubmit={handleSalvarNotas}>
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
              {tr('Boletim', 'Report Card', 'Boletín')} —{' '}
              {alunoAtual ? alunoAtual.nome : usuarioLogado?.nome} ({semestreFmt})
            </h3>
            <p className="sub">
              {isAdmin
                ? tr(
                    `Avaliações lançadas: ${avaliacoesLancadasAluno} de ${avaliacoesPossiveisAluno} (2 avaliações por matéria ativa)`,
                    `Recorded assessments: ${avaliacoesLancadasAluno} of ${avaliacoesPossiveisAluno} (2 assessments per active subject)`,
                    `Evaluaciones registradas: ${avaliacoesLancadasAluno} de ${avaliacoesPossiveisAluno} (2 evaluaciones por materia activa)`
                  )
                : tr(
                    `${avaliacoesLancadasAluno} de ${avaliacoesPossiveisAluno} avaliações registradas no ${semestreFmt}`,
                    `${avaliacoesLancadasAluno} of ${avaliacoesPossiveisAluno} assessments recorded in ${semestreFmt}`,
                    `${avaliacoesLancadasAluno} de ${avaliacoesPossiveisAluno} evaluaciones registradas en ${semestreFmt}`
                  )}
            </p>
          </div>

          {isAdmin && alunos.length > 0 && (
            <button type="submit" className="btn">
              {tr('Salvar', 'Save', 'Guardar')} ({semestreFmt})
            </button>
          )}
        </div>

        {mensagem && (
          <p
            style={{
              color: '#16a34a',
              fontWeight: 'bold',
              marginBottom: '14px',
            }}
          >
            {mensagem}
          </p>
        )}

        <div className="wrap">
          <table>
            <thead>
              <tr>
                <th>{tr('Código', 'Code', 'Código')}</th>
                <th>{tr('Disciplina', 'Subject', 'Asignatura')}</th>
                <th>{tr('Carga Horária', 'Workload', 'Carga Horaria')}</th>
                <th>{tr('1ª Avaliação', '1st Assessment', '1ª Evaluación')}</th>
                <th>{tr('2ª Avaliação', '2nd Assessment', '2ª Evaluación')}</th>
                <th>{tr('Média', 'Average', 'Promedio')}</th>
                <th>{tr('Situação', 'Status', 'Situación')}</th>
              </tr>
            </thead>
            <tbody>
              {linhasBoletim.map(
                ({ disciplina, registrada, nota1, nota2, media, aprovado }) => {
                  const destacada =
                    String(disciplinaDestaqueId) === String(disciplina.id);

                  return (
                    <tr
                      key={disciplina.id}
                      style={{
                        background: destacada ? '#eff6ff' : 'transparent',
                        transition: 'background 0.2s ease',
                      }}
                    >
                      <td>{disciplina.codigo}</td>
                      <td>
                        <strong>{disciplina.nome}</strong>
                      </td>
                      <td>{disciplina.cargaHoraria}h</td>
                      <td>
                        {isAdmin ? (
                          <input
                            type="number"
                            min="0"
                            max="10"
                            step="0.1"
                            placeholder="—"
                            style={{ width: '85px', padding: '6px 8px' }}
                            value={rascunho[disciplina.id]?.nota1 ?? ''}
                            onChange={(e) =>
                              handleAlterarCampo(disciplina.id, 'nota1', e.target.value)
                            }
                          />
                        ) : nota1 !== null ? (
                          nota1.toFixed(1)
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {isAdmin ? (
                          <input
                            type="number"
                            min="0"
                            max="10"
                            step="0.1"
                            placeholder="—"
                            style={{ width: '85px', padding: '6px 8px' }}
                            value={rascunho[disciplina.id]?.nota2 ?? ''}
                            onChange={(e) =>
                              handleAlterarCampo(disciplina.id, 'nota2', e.target.value)
                            }
                          />
                        ) : nota2 !== null ? (
                          nota2.toFixed(1)
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <strong>{registrada ? media.toFixed(1) : '—'}</strong>
                      </td>
                      <td>
                        <span className={`tag ${aprovado ? '' : 'b'}`}>
                          {!registrada
                            ? tr('Não registrado', 'Not recorded', 'No registrado')
                            : aprovado
                            ? tr('Aprovado', 'Approved', 'Aprobado')
                            : tr('Em atenção', 'Needs attention', 'En atención')}
                        </span>
                      </td>
                    </tr>
                  );
                }
              )}
              {linhasBoletim.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--mut)' }}>
                    {tr(
                      'Nenhuma disciplina ativa cadastrada neste curso.',
                      'No active subjects registered in this course.',
                      'Ninguna asignatura activa registrada en este curso.'
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </form>
    </>
  );
}

export default Notas;
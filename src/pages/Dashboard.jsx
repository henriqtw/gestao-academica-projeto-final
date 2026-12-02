function Dashboard({
  alunos,
  disciplinas,
  notas,
  eventos,
  usuarioLogado,
  semestre,
  setSemestre,
  setTelaAtiva,
}) {
  const isAdmin = usuarioLogado?.tipo === 'Admin';
  const primeiroNome = usuarioLogado?.nome?.split(' ')[0] || 'Usuário';

  const notasRelevantes = isAdmin
    ? notas
    : notas.filter((n) => n.alunoId === usuarioLogado.id);

  const mediaGeral = notasRelevantes.length
    ? (
        notasRelevantes.reduce((acc, n) => acc + (n.nota1 + n.nota2) / 2, 0) /
        notasRelevantes.length
      ).toFixed(1)
    : '0.0';

  const aprovado = Number(mediaGeral) >= 6;

  const alunoAtual = alunos.find((a) => a.id === usuarioLogado.id);
  const frequenciaAtual = alunoAtual ? alunoAtual.frequencia : 94;

  const barras = disciplinas
    .filter((d) => d.situacao === 'Ativa')
    .map((disc) => {
      const lista = notasRelevantes.filter((n) => n.disciplinaId === disc.id);
      const media = lista.length
        ? lista.reduce((acc, n) => acc + (n.nota1 + n.nota2) / 2, 0) / lista.length
        : 0;
      return { nome: disc.nome, media: Number(media.toFixed(1)) };
    });

  const alunosAtivos = alunos.filter((a) => a.situacao === 'Ativo').length;
  const disciplinasAtivas = disciplinas.filter((d) => d.situacao === 'Ativa').length;

  const formatarDataCurta = (iso) => {
    if (!iso) return '';
    const [, mes, dia] = iso.split('-');
    const meses = [
      '',
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ];
    return `${dia} ${meses[Number(mes)]}`;
  };

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <div className="title-row">
            <h1>Visão Geral</h1>
            {!isAdmin && (
              <span className="status-inline">
                Situação:{' '}
                <span className={aprovado ? 'aprovado' : 'atencao'}>
                  {aprovado ? 'APROVADO' : 'EM ATENÇÃO'}
                </span>
              </span>
            )}
          </div>
          <p className="sub">
            Olá, <strong>{primeiroNome}</strong>! Confira o resumo acadêmico do{' '}
            {semestre}.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => setTelaAtiva(isAdmin ? 'alunos' : 'notas')}
          >
            {isAdmin ? '+ Gerenciar Alunos' : 'Ver Boletim Completo'}
          </button>
          <select
            className="semester-select"
            value={semestre}
            onChange={(e) => setSemestre(e.target.value)}
          >
            <option value="1º Semestre (2026)">1º Semestre (2026)</option>
            <option value="2º Semestre (2026)">2º Semestre (2026)</option>
          </select>
        </div>
      </div>

      {/* 3 CARDS PRINCIPAIS */}
      <div className="grid-3">
        <div
          className="kpi-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setTelaAtiva(isAdmin ? 'alunos' : 'notas')}
        >
          <h3>{isAdmin ? 'Total de Alunos' : 'Média Geral'}</h3>
          <div className="kpi-value">{isAdmin ? alunos.length : mediaGeral}</div>
          <div className="kpi-foot">
            {isAdmin
              ? `${alunosAtivos} alunos ativos no semestre`
              : `${notasRelevantes.length} disciplinas avaliadas`}
          </div>
        </div>

        <div
          className="kpi-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setTelaAtiva(isAdmin ? 'disciplinas' : 'objetivos')}
        >
          <h3>{isAdmin ? 'Disciplinas Ativas' : 'Frequência'}</h3>
          <div className="kpi-value">
            {isAdmin ? disciplinasAtivas : `${frequenciaAtual}%`}
          </div>
          <div className="kpi-foot">
            {isAdmin
              ? `${disciplinas.length} matérias cadastradas`
              : 'Mínimo exigido: 75%'}
          </div>
        </div>

        <div
          className="kpi-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setTelaAtiva('calendario')}
        >
          <h3>Próximas Avaliações</h3>
          <div className="kpi-value">{eventos.length}</div>
          <div className="kpi-foot">
            {eventos[0]
              ? `Próxima: ${eventos[0].titulo} (${formatarDataCurta(eventos[0].data)})`
              : 'Nenhum evento agendado'}
          </div>
        </div>
      </div>

      {/* GRÁFICO DE DESEMPENHO + AGENDA */}
      <div className="grid-2-wide" style={{ marginBottom: '22px' }}>
        <div className="card-gray">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
                Desempenho por Disciplina
              </h3>
              <p className="sub">Médias registradas no semestre atual (escala 0 a 10)</p>
            </div>
            <button
              type="button"
              className="mini"
              onClick={() => setTelaAtiva(isAdmin ? 'disciplinas' : 'notas')}
            >
              Detalhes
            </button>
          </div>

          <div className="bar-chart">
            {barras.map((item) => (
              <div className="bar-col" key={item.nome}>
                <span className="bar-val">{item.media.toFixed(1)}</span>
                <div
                  className="bar-fill"
                  style={{ height: `${Math.max(8, item.media * 10)}%` }}
                  title={`${item.nome}: ${item.media.toFixed(1)}`}
                />
              </div>
            ))}
          </div>
          <div className="bar-labels">
            {barras.map((item) => (
              <span key={item.nome} title={item.nome}>
                {item.nome}
              </span>
            ))}
          </div>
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
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Agenda Acadêmica</h3>
              <button
                type="button"
                className="mini"
                onClick={() => setTelaAtiva('calendario')}
              >
                Abrir
              </button>
            </div>

            {eventos.slice(0, 4).map((ev) => (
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

            {eventos.length === 0 && (
              <p className="sub">Nenhum evento cadastrado.</p>
            )}
          </div>

          <button
            type="button"
            className="btn ghost"
            style={{ width: '100%', marginTop: '14px' }}
            onClick={() => setTelaAtiva('calendario')}
          >
            Ver Calendário Completo
          </button>
        </div>
      </div>

      {/* BLOCO INFERIOR PARA PREENCHER A TELA COM DADOS ÚTEIS */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
              {isAdmin ? 'Alunos Cadastrados Recentemente' : 'Resumo das Minhas Notas'}
            </h3>
            <p className="sub">
              {isAdmin
                ? 'Acompanhamento rápido de turma, frequência e situação'
                : 'Acompanhamento rápido de desempenho por matéria'}
            </p>
          </div>
          <button
            type="button"
            className="mini"
            onClick={() => setTelaAtiva(isAdmin ? 'alunos' : 'notas')}
          >
            Ver tudo
          </button>
        </div>

        <div className="wrap">
          {isAdmin ? (
            <table>
              <thead>
                <tr>
                  <th>RA / Matrícula</th>
                  <th>Nome</th>
                  <th>Turma</th>
                  <th>Frequência</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alunos.slice(0, 5).map((a) => (
                  <tr key={a.id}>
                    <td>{a.matricula}</td>
                    <td>{a.nome}</td>
                    <td>{a.turma}</td>
                    <td>{a.frequencia}%</td>
                    <td>
                      <span className={`tag ${a.situacao === 'Inativo' ? 'b' : ''}`}>
                        {a.situacao}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Disciplina</th>
                  <th>1ª Avaliação</th>
                  <th>2ª Avaliação</th>
                  <th>Média</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {notasRelevantes.map((n) => {
                  const disc = disciplinas.find((d) => d.id === n.disciplinaId);
                  const media = ((n.nota1 + n.nota2) / 2).toFixed(1);
                  const ok = Number(media) >= 6;
                  return (
                    <tr key={n.id}>
                      <td>{disc ? disc.nome : 'Disciplina'}</td>
                      <td>{n.nota1.toFixed(1)}</td>
                      <td>{n.nota2.toFixed(1)}</td>
                      <td>
                        <strong>{media}</strong>
                      </td>
                      <td>
                        <span className={`tag ${ok ? '' : 'b'}`}>
                          {ok ? 'Aprovado' : 'Em atenção'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
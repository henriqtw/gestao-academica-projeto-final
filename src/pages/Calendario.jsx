import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';

const MESES_IDIOMA = {
  pt: [
    'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
    'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO',
  ],
  en: [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
  ],
  es: [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
  ],
};

const DIAS_SEMANA_IDIOMA = {
  pt: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
};

function Calendario({ eventos, setEventos, usuarioLogado, semestre, setSemestre, setNotificacoes }) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const isAdmin = usuarioLogado?.tipo === 'Admin';
  const meses = MESES_IDIOMA[idioma] || MESES_IDIOMA.pt;
  const diasSemana = DIAS_SEMANA_IDIOMA[idioma] || DIAS_SEMANA_IDIOMA.pt;

  const hoje = new Date();
  const hojeISO = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;

  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(hojeISO);
  const [filtrarPorDia, setFiltrarPorDia] = useState(false);
  const [modalDiaAberto, setModalDiaAberto] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [dataEvento, setDataEvento] = useState(hojeISO);
  const [horario, setHorario] = useState('14:00');
  const [tipo, setTipo] = useState('Prova');
  const [mensagem, setMensagem] = useState('');

  // Garante que datas em qualquer formato ("YYYY-MM-DD", com hora ou "DD/MM/YYYY") sejam comparadas corretamente
  const normalizarData = (dataStr) => {
    if (!dataStr) return '';
    const limpa = String(dataStr).trim().slice(0, 10);
    if (limpa.includes('/')) {
      const [d, m, a] = limpa.split('/');
      return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return limpa;
  };

  const mudarMes = (delta) => {
    let novoMes = mesAtual + delta;
    let novoAno = anoAtual;
    if (novoMes < 0) {
      novoMes = 11;
      novoAno -= 1;
    } else if (novoMes > 11) {
      novoMes = 0;
      novoAno += 1;
    }
    setMesAtual(novoMes);
    setAnoAtual(novoAno);
  };

  const irParaHoje = () => {
    const agora = new Date();
    const agoraISO = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
    setMesAtual(agora.getMonth());
    setAnoAtual(agora.getFullYear());
    setDiaSelecionado(agoraISO);
    const temHoje = eventos.some((ev) => normalizarData(ev.data) === agoraISO);
    setFiltrarPorDia(temHoje);
    if (temHoje) setModalDiaAberto(true);
  };

  const primeiroDiaSemana = (new Date(anoAtual, mesAtual, 1).getDay() + 6) % 7;
  const diasNoMes = new Date(anoAtual, mesAtual + 1, 0).getDate();
  const diasMesAnterior = new Date(anoAtual, mesAtual, 0).getDate();

  const celulas = [];
  for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
    celulas.push({ dia: diasMesAnterior - i, atual: false });
  }
  for (let d = 1; d <= diasNoMes; d++) {
    const iso = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    celulas.push({ dia: d, atual: true, iso });
  }
  while (celulas.length % 7 !== 0) {
    celulas.push({ dia: celulas.length - (primeiroDiaSemana + diasNoMes) + 1, atual: false });
  }

  const handleAdicionarEvento = (e) => {
    e.preventDefault();
    if (!titulo.trim() || !dataEvento) {
      setMensagem(
        tr(
          'Erro: Preencha o título e a data do evento.',
          'Error: Please enter event title and date.',
          'Error: Ingresa el título y la fecha del evento.'
        )
      );
      return;
    }
    const novo = {
      id: Date.now(),
      titulo: titulo.trim(),
      data: dataEvento,
      horario: horario.trim() || tr('Dia todo', 'All day', 'Todo el día'),
      tipo,
    };
    setEventos([...eventos, novo]);
    setNotificacoes((prev) => [
      {
        id: Date.now(),
        titulo: `${tr('Novo evento', 'New event', 'Nuevo evento')}: ${novo.titulo}`,
        descricao: `${novo.tipo} — ${novo.data.split('-').reverse().join('/')} (${novo.horario}).`,
        data: tr('Agora', 'Now', 'Ahora'),
        lida: false,
      },
      ...prev,
    ]);
    setDiaSelecionado(dataEvento);
    setFiltrarPorDia(true);
    setTitulo('');
    setMensagem(
      tr(
        'Evento adicionado ao calendário!',
        'Event added to calendar!',
        '¡Evento agregado al calendario!'
      )
    );
  };

  const excluirEvento = (id) => {
    setEventos(eventos.filter((ev) => ev.id !== id));
  };

  const formatarData = (iso) => {
    const norm = normalizarData(iso);
    const [, m, d] = norm.split('-');
    return `${d}/${m}`;
  };

  const formatarDataCompleta = (iso) => {
    const norm = normalizarData(iso);
    if (!norm) return '';
    const [a, m, d] = norm.split('-');
    return `${d}/${m}/${a}`;
  };

  const traduzirTipo = (tipoEvento) => {
    if (tipoEvento === 'Prova') return tr('Prova', 'Exam', 'Examen');
    if (tipoEvento === 'Trabalho') return tr('Trabalho', 'Assignment', 'Trabajo');
    return tr('Reunião', 'Meeting', 'Reunión');
  };

  const eventosDoDia = eventos.filter((ev) => normalizarData(ev.data) === diaSelecionado);
  const eventosOrdenados = [...eventos].sort((a, b) =>
    normalizarData(a.data).localeCompare(normalizarData(b.data))
  );

  const listaExibida =
    filtrarPorDia && eventosDoDia.length > 0 ? eventosDoDia : eventosOrdenados;

  const handleCliqueDia = (cel) => {
    if (!cel.atual) return;
    setDiaSelecionado(cel.iso);
    const eventosNaData = eventos.filter((ev) => normalizarData(ev.data) === cel.iso);
    if (eventosNaData.length > 0) {
      setFiltrarPorDia(true);
      setModalDiaAberto(true);
    } else {
      setFiltrarPorDia(false);
      setModalDiaAberto(false);
    }
  };

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>{isAdmin ? t('cal_titulo') : tr('Meu calendário', 'My Calendar', 'Mi calendario')}</h1>
          <p className="sub">
            {isAdmin
              ? t('cal_sub')
              : tr(
                  'Acompanhe suas atividades e provas',
                  'Track your assignments and exams',
                  'Sigue tus actividades y exámenes'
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
        <form className="card" style={{ marginBottom: '22px' }} onSubmit={handleAdicionarEvento}>
          <h3>{tr('Adicionar novo evento', 'Add new event', 'Agregar nuevo evento')}</h3>
          {mensagem && (
            <p
              style={{
                color: mensagem.startsWith('Erro') || mensagem.startsWith('Error') ? '#ef4444' : '#16a34a',
                fontWeight: 'bold',
                marginTop: '8px',
              }}
            >
              {mensagem}
            </p>
          )}
          <div className="row">
            <div>
              <label>{tr('Título do evento *', 'Event title *', 'Título del evento *')}</label>
              <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder={tr('Ex.: Prova de Matemática', 'Ex.: Math Exam', 'Ej.: Examen de Matemáticas')}
              />
            </div>
            <div>
              <label>{tr('Tipo *', 'Type *', 'Tipo *')}</label>
              <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="Prova">{tr('Prova', 'Exam', 'Examen')}</option>
                <option value="Trabalho">{tr('Trabalho', 'Assignment', 'Trabajo')}</option>
                <option value="Reunião">{tr('Reunião', 'Meeting', 'Reunión')}</option>
              </select>
            </div>
            <div>
              <label>{tr('Data *', 'Date *', 'Fecha *')}</label>
              <input
                type="date"
                value={dataEvento}
                onChange={(e) => setDataEvento(e.target.value)}
              />
            </div>
            <div>
              <label>{tr('Horário / Observação', 'Time / Note', 'Horario / Nota')}</label>
              <input
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder={tr('Ex.: 14:00 ou Prazo Final', 'Ex.: 14:00 or Deadline', 'Ej.: 14:00 o Fecha límite')}
              />
            </div>
          </div>
          <div className="acts">
            <button type="submit" className="btn">
              {t('cal_novo')}
            </button>
          </div>
        </form>
      )}

      <div className="grid-2-equal">
        <div className="card-gray">
          <div className="cal-header">
            <button type="button" className="cal-nav" onClick={() => mudarMes(-1)}>‹</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>{meses[mesAtual]} {anoAtual}</span>
              <button type="button" className="mini" onClick={irParaHoje}>
                {tr('Hoje', 'Today', 'Hoy')}
              </button>
            </div>
            <button type="button" className="cal-nav" onClick={() => mudarMes(1)}>›</button>
          </div>

          <div className="cal-grid">
            {diasSemana.map((dia) => (
              <b key={dia}>{dia}</b>
            ))}

            {celulas.map((cel, idx) => {
              const eventosNaData = cel.atual
                ? eventos.filter((ev) => normalizarData(ev.data) === cel.iso)
                : [];
              const temEvento = eventosNaData.length > 0;
              const selecionado = cel.atual && cel.iso === diaSelecionado;
              const ehHoje = cel.atual && cel.iso === hojeISO;

              return (
                <span
                  key={idx}
                  className={`cal-day ${!cel.atual ? 'dim' : ''} ${selecionado ? 'active' : ''} ${temEvento ? 'has-event' : ''}`}
                  style={ehHoje && !selecionado ? { border: '2px solid #2f6df0', fontWeight: 'bold' } : undefined}
                  onClick={() => handleCliqueDia(cel)}
                  title={
                    temEvento
                      ? `${eventosNaData.length} ${tr('evento(s) — clique para ver', 'event(s) — click to view', 'evento(s) — clic para ver')}`
                      : ehHoje
                      ? tr('Hoje', 'Today', 'Hoy')
                      : undefined
                  }
                >
                  {cel.dia}
                </span>
              );
            })}
          </div>
        </div>

        <div className="card-gray">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
              flexWrap: 'wrap',
            }}
          >
            <h3 style={{ fontSize: '20px', margin: 0 }}>
              {filtrarPorDia && eventosDoDia.length > 0
                ? `${tr('Eventos do dia', 'Events on', 'Eventos del día')} ${formatarDataCompleta(diaSelecionado)}`
                : tr('Próximos eventos', 'Upcoming events', 'Próximos eventos')}
            </h3>

            {filtrarPorDia && eventosDoDia.length > 0 && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="mini"
                  onClick={() => setModalDiaAberto(true)}
                >
                  {tr('Detalhes', 'Details', 'Detalles')}
                </button>
                <button
                  type="button"
                  className="mini"
                  onClick={() => setFiltrarPorDia(false)}
                >
                  {tr('Ver todos', 'Show all', 'Ver todos')}
                </button>
              </div>
            )}
          </div>

          {listaExibida.length === 0 ? (
            <p style={{ color: 'var(--mut)', fontSize: '14px' }}>{t('dash_nenhum_evento')}</p>
          ) : (
            listaExibida.map((ev) => (
              <div className="event-item" key={ev.id} style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div className="event-icon">
                    {ev.tipo === 'Prova' ? '📅' : ev.tipo === 'Trabalho' ? '📄' : '👥'}
                  </div>
                  <div>
                    <strong style={{ fontSize: '15px', display: 'block' }}>{ev.titulo}</strong>
                    <small style={{ color: 'var(--mut)', fontSize: '13px' }}>
                      {formatarData(ev.data)} • {traduzirTipo(ev.tipo)} - {ev.horario}
                    </small>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    className="mini danger"
                    onClick={() => excluirEvento(ev.id)}
                  >
                    {tr('Excluir', 'Delete', 'Eliminar')}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {modalDiaAberto &&
        eventosDoDia.length > 0 &&
        createPortal(
          <div
            onClick={() => setModalDiaAberto(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 99999,
              padding: '16px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '24px',
                width: '100%',
                maxWidth: '480px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '12px',
                  marginBottom: '16px',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>
                    {tr('Eventos do dia', 'Events on', 'Eventos del día')}{' '}
                    {formatarDataCompleta(diaSelecionado)}
                  </h3>
                  <small style={{ color: '#64748b' }}>
                    {eventosDoDia.length}{' '}
                    {eventosDoDia.length === 1
                      ? tr('evento agendado', 'scheduled event', 'evento programado')
                      : tr('eventos agendados', 'scheduled events', 'eventos programados')}
                  </small>
                </div>
                <button
                  type="button"
                  className="mini"
                  onClick={() => setModalDiaAberto(false)}
                  aria-label={tr('Fechar', 'Close', 'Cerrar')}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {eventosDoDia.map((ev) => (
                  <div
                    className="event-item"
                    key={`modal-${ev.id}`}
                    style={{
                      justifyContent: 'space-between',
                      border: '1px solid #e2e8f0',
                      marginBottom: 0,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div className="event-icon">
                        {ev.tipo === 'Prova' ? '📅' : ev.tipo === 'Trabalho' ? '📄' : '👥'}
                      </div>
                      <div>
                        <strong style={{ fontSize: '15px', display: 'block' }}>{ev.titulo}</strong>
                        <small style={{ color: 'var(--mut)', fontSize: '13px' }}>
                          {traduzirTipo(ev.tipo)} • {ev.horario}
                        </small>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        className="mini danger"
                        onClick={() => excluirEvento(ev.id)}
                      >
                        {tr('Excluir', 'Delete', 'Eliminar')}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalDiaAberto(false)}
                >
                  {tr('Fechar', 'Close', 'Cerrar')}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default Calendario;
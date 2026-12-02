import { useLanguage } from '../context/LanguageContext';

function Notificacoes({ notificacoes, setNotificacoes, semestre, setSemestre }) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const marcarTodasLidas = () => {
    setNotificacoes(notificacoes.map((n) => ({ ...n, lida: true })));
  };

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>{t('notif_titulo')}</h1>
          <p className="sub">
            {tr(
              'Avisos acadêmicos e atualizações do sistema',
              'Academic announcements and system updates',
              'Avisos académicos y actualizaciones del sistema'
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

      <div className="bar">
        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--mut)' }}>
          {tr(
            `${naoLidas} não lida(s)`,
            `${naoLidas} unread`,
            `${naoLidas} sin leer`
          )}
        </span>
        <button className="btn ghost" onClick={marcarTodasLidas}>
          {t('notif_marcar_lidas')}
        </button>
      </div>

      <div className="card">
        {notificacoes.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px' }}>
            {tr('Nenhuma notificação.', 'No notifications.', 'Ninguna notificación.')}
          </p>
        ) : (
          notificacoes.map((n) => (
            <div
              key={n.id}
              className="event-item"
              style={{ justifyContent: 'space-between', opacity: n.lida ? 0.65 : 1 }}
            >
              <div>
                <strong style={{ display: 'block', fontSize: '15px' }}>{n.titulo}</strong>
                <span style={{ fontSize: '13px', color: 'var(--mut)' }}>{n.descricao}</span>
              </div>
              <small style={{ color: 'var(--mut)', fontWeight: 700 }}>{n.data}</small>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default Notificacoes;
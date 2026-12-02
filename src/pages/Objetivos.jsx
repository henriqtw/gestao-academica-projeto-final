import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function Objetivos({ objetivos, setObjetivos, usuarioLogado, semestre, setSemestre }) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const [titulo, setTitulo] = useState('');
  const [progressoInicial, setProgressoInicial] = useState(0);
  const [exibirNovo, setExibirNovo] = useState(false);

  const meusObjetivos = objetivos.filter((obj) => obj.usuarioId === usuarioLogado.id);

  const progressoGeral =
    meusObjetivos.length > 0
      ? Math.round(meusObjetivos.reduce((soma, o) => soma + Number(o.progresso), 0) / meusObjetivos.length)
      : 0;

  const handleCriar = (e) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    setObjetivos([
      ...objetivos,
      {
        id: Date.now(),
        usuarioId: usuarioLogado.id,
        titulo: titulo.trim(),
        progresso: Number(progressoInicial),
      },
    ]);
    setTitulo('');
    setProgressoInicial(0);
    setExibirNovo(false);
  };

  const atualizarPorcentagem = (id, valor) => {
    setObjetivos(
      objetivos.map((obj) => (obj.id === id ? { ...obj, progresso: Number(valor) } : obj))
    );
  };

  const excluirObjetivo = (id) => {
    setObjetivos(objetivos.filter((obj) => obj.id !== id));
  };

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>{t('obj_titulo')}</h1>
          <p className="sub">{t('obj_sub')}</p>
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

      {exibirNovo && (
        <form className="card" style={{ marginBottom: '20px' }} onSubmit={handleCriar}>
          <h3>{tr('Nova meta personalizada', 'New custom goal', 'Nueva meta personalizada')}</h3>
          <div className="row">
            <div>
              <label>{tr('Descrição do objetivo *', 'Goal description *', 'Descripción del objetivo *')}</label>
              <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder={tr(
                  'Ex.: Alcançar média 9,0 em Física',
                  'Ex.: Achieve a 9.0 average in Physics',
                  'Ej.: Alcanzar promedio 9.0 en Física'
                )}
              />
            </div>
            <div>
              <label>
                {tr('Progresso atual', 'Current progress', 'Progreso actual')} ({progressoInicial}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={progressoInicial}
                onChange={(e) => setProgressoInicial(e.target.value)}
              />
            </div>
          </div>
          <div className="acts">
            <button type="button" className="btn ghost" onClick={() => setExibirNovo(false)}>
              {t('btn_cancelar')}
            </button>
            <button type="submit" className="btn">
              {t('obj_novo')}
            </button>
          </div>
        </form>
      )}

      <div className="grid-2-equal">
        <div className="obj-hero">
          <div
            className="ring"
            style={{
              background: `conic-gradient(#2563eb ${progressoGeral}%, var(--track-bg) 0)`,
            }}
          >
            <div className="ring-inner">{progressoGeral}%</div>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>
            {tr('Progresso Geral', 'Overall Progress', 'Progreso General')}
          </h2>
        </div>

        <div className="card-gray">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '20px' }}>{t('obj_titulo')}</h3>
            <button
              className="btn"
              style={{ padding: '7px 14px', fontSize: '12px' }}
              onClick={() => setExibirNovo(!exibirNovo)}
            >
              + {tr('Nova Meta', 'New Goal', 'Nueva Meta')}
            </button>
          </div>

          {meusObjetivos.length === 0 ? (
            <p style={{ color: 'var(--mut)' }}>
              {tr(
                'Você ainda não adicionou objetivos. Clique em "+ Nova Meta".',
                'You have not added any goals yet. Click "+ New Goal".',
                'Aún no has agregado objetivos. Haz clic en "+ Nueva Meta".'
              )}
            </p>
          ) : (
            meusObjetivos.map((obj) => (
              <div key={obj.id} style={{ marginBottom: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, fontSize: '14px' }}>
                    {obj.progresso === 100 ? '✅' : '🔵'} {obj.titulo}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '12px', color: 'var(--mut)' }}>{obj.progresso}%</strong>
                    <button
                      className="mini link-btn"
                      title={tr('Remover meta', 'Remove goal', 'Eliminar meta')}
                      onClick={() => excluirObjetivo(obj.id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="prog-track">
                  <div className="prog-fill" style={{ width: `${obj.progresso}%` }} />
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={obj.progresso}
                  onChange={(e) => atualizarPorcentagem(obj.id, e.target.value)}
                  style={{ marginTop: '6px', padding: 0, height: '18px', background: 'transparent', border: 'none' }}
                />
              </div>
            ))
          )}
        </div>
      </div>

      <div className="banner-motivacao">
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <span style={{ fontSize: '38px' }}>🏆</span>
          <div>
            <strong style={{ fontSize: '18px', display: 'block' }}>
              {progressoGeral >= 70
                ? tr('Você está indo bem!', 'You are doing great!', '¡Vas muy bien!')
                : tr('Continue avançando!', 'Keep moving forward!', '¡Sigue avanzando!')}
            </strong>
            <span style={{ fontSize: '14px', opacity: 0.9 }}>
              {tr(
                'Continue focado para atingir seus objetivos neste semestre!',
                'Stay focused to achieve your goals this semester!',
                '¡Mantente enfocado para alcanzar tus objetivos este semestre!'
              )}
            </span>
          </div>
        </div>
        <span style={{ fontSize: '42px' }}>🎯</span>
      </div>
    </>
  );
}

export default Objetivos;
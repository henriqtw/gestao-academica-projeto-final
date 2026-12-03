import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function Perfil({
  usuarioLogado,
  setUsuarioLogado,
  usuarios,
  setUsuarios,
  alunos,
  setAlunos,
  semestre,
  setSemestre,
  setTelaAtiva,
  cursoAtivo,
}) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const isAdmin = usuarioLogado?.tipo === 'Admin';
  const [editando, setEditando] = useState(false);

  const [nome, setNome] = useState(usuarioLogado?.nome || '');
  const [telefone, setTelefone] = useState(usuarioLogado?.telefone || '');
  const [nascimento, setNascimento] = useState(usuarioLogado?.nascimento || '');
  const [mensagem, setMensagem] = useState('');

  const handleSalvar = (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const atualizado = {
      ...usuarioLogado,
      nome: nome.trim(),
      telefone: telefone.trim(),
      nascimento: nascimento.trim(),
    };

    setUsuarioLogado(atualizado);
    setUsuarios(
      usuarios.map((u) => (u.id === usuarioLogado.id ? atualizado : u))
    );

    if (!isAdmin) {
      setAlunos(
        alunos.map((a) =>
          a.id === usuarioLogado.id
            ? {
                ...a,
                nome: atualizado.nome,
                telefone: atualizado.telefone,
                nascimento: atualizado.nascimento,
              }
            : a
        )
      );
    }

    setEditando(false);
    setMensagem(
      tr(
        'Dados do perfil atualizados com sucesso!',
        'Profile data updated successfully!',
        '¡Datos del perfil actualizados con éxito!'
      )
    );
  };

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1 style={{ color: 'var(--heading, #132577)' }}>{t('perfil_titulo')}</h1>
          <p className="sub">{t('perfil_sub')}</p>
        </div>
        <select
          className="semester-select desktop-only"
          value={semestre}
          onChange={(e) => setSemestre(e.target.value)}
        >
          <option value="1º Semestre (2026)">{formatarSemestre('1º Semestre (2026)')}</option>
          <option value="2º Semestre (2026)">{formatarSemestre('2º Semestre (2026)')}</option>
        </select>
      </div>

      {mensagem && (
        <p style={{ color: '#16a34a', fontWeight: 'bold', marginBottom: '12px' }}>
          {mensagem}
        </p>
      )}

      <div className="grid-2-equal">
        <div className="profile-mobile-card">
          <div className="profile-avatar-lg">
            {usuarioLogado?.nome?.slice(0, 2).toUpperCase()}
          </div>

          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              {usuarioLogado?.nome}{' '}
              <button
                type="button"
                className="mini"
                onClick={() => setEditando(!editando)}
                title={tr('Editar perfil', 'Edit profile', 'Editar perfil')}
              >
                ✏️
              </button>
            </h2>
            <small
              style={{
                color: 'var(--mut, #64748b)',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              {isAdmin ? 'Admin' : tr('Aluno', 'Student', 'Alumno')}
            </small>
          </div>

          <div
            style={{
              background: 'var(--surface-elevated, #ffffff)',
              borderRadius: '16px',
              padding: '14px 16px',
              marginBottom: '20px',
              fontSize: '14px',
              lineHeight: 1.7,
            }}
          >
            <div>
              <strong>{tr('Curso:', 'Course:', 'Curso:')}</strong>{' '}
              {cursoAtivo?.nome || usuarioLogado?.curso || 'Desenvolvimento de Sistemas'}
            </div>
            <div>
              <strong>{tr('Sala / Turma:', 'Room / Class:', 'Sala / Grupo:')}</strong>{' '}
              {cursoAtivo?.sala || (isAdmin ? '2º ANO A / B / C / D' : usuarioLogado?.turma || '2º A')}
            </div>
            <div>
              <strong>{tr('E-mail:', 'Email:', 'Correo:')}</strong> {usuarioLogado?.email}
            </div>
            {!isAdmin && (
              <div>
                <strong>{tr('Matrícula / RA:', 'Student ID:', 'Matrícula / RA:')}</strong>{' '}
                {usuarioLogado?.matricula || '110110'}
              </div>
            )}
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '10px' }}>
            {t('perfil_gestao')}
          </h3>

          {isAdmin ? (
            <>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('alunos')}
              >
                <span>👥 {tr('Gerenciar Alunos', 'Manage Students', 'Gestionar Alumnos')}</span>
                <span>›</span>
              </button>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('disciplinas')}
              >
                <span>📚 {tr('Gerenciar Disciplinas', 'Manage Subjects', 'Gestionar Asignaturas')}</span>
                <span>›</span>
              </button>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('notas')}
              >
                <span>📝 {t('notas_titulo_admin')}</span>
                <span>›</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('objetivos')}
              >
                <span>🎯 {t('nav_objetivos')}</span>
                <span>›</span>
              </button>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('notas')}
              >
                <span>
                  📈 {tr('Minhas Notas e Boletim', 'My Grades & Report Card', 'Mis Notas y Boletín')}
                </span>
                <span>›</span>
              </button>
              <button
                type="button"
                className="tool-list-btn"
                onClick={() => setTelaAtiva && setTelaAtiva('notificacoes')}
              >
                <span>🔔 {t('nav_notificacoes')}</span>
                <span>›</span>
              </button>
            </>
          )}

          <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '18px 0 10px' }}>
            {t('perfil_ajustes')}
          </h3>
          <button
            type="button"
            className="tool-list-btn"
            onClick={() => setTelaAtiva && setTelaAtiva('configuracoes')}
          >
            <span>
              ⚙️ {tr('Configurações do Sistema', 'System Settings', 'Configuración del Sistema')}
            </span>
            <span>›</span>
          </button>
        </div>

        <form className="card" onSubmit={handleSalvar}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>
            {t('perfil_info_pessoais')}
          </h3>

          <div className="row">
            <div>
              <label>{t('perfil_nome')}</label>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div>
              <label>{t('perfil_email')}</label>
              <input value={usuarioLogado?.email || ''} disabled />
            </div>
          </div>

          <div className="row">
            <div>
              <label>{t('perfil_telefone')}</label>
              <input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div>
              <label>{t('perfil_nascimento')}</label>
              <input
                value={nascimento}
                onChange={(e) => setNascimento(e.target.value)}
                placeholder="DD/MM/AAAA"
              />
            </div>
          </div>

          <div className="acts">
            <button type="submit" className="btn">
              {t('btn_salvar_alteracoes')}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default Perfil;
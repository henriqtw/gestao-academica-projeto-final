import { useLanguage } from '../context/LanguageContext';

function Sidebar({ telaAtiva, setTelaAtiva, usuarioLogado }) {
  const { t } = useLanguage();
  const isAdmin = usuarioLogado?.tipo === 'Admin';

  const menus = isAdmin
    ? [
        { id: 'dashboard', label: t('nav_inicio') },
        { id: 'alunos', label: t('nav_alunos') },
        { id: 'calendario', label: t('nav_calendario') },
        { id: 'disciplinas', label: t('nav_disciplinas') },
        { id: 'notas', label: t('nav_notas_admin') },
        { id: 'perfil', label: t('nav_perfil') },
        { id: 'notificacoes', label: t('nav_notificacoes') },
        { id: 'configuracoes', label: t('nav_configuracoes') },
      ]
    : [
        { id: 'dashboard', label: t('nav_inicio') },
        { id: 'objetivos', label: t('nav_objetivos') },
        { id: 'calendario', label: t('nav_calendario') },
        { id: 'notas', label: t('nav_notas_aluno') },
        { id: 'perfil', label: t('nav_perfil') },
        { id: 'notificacoes', label: t('nav_notificacoes') },
        { id: 'configuracoes', label: t('nav_configuracoes') },
      ];

  const menusMobile = isAdmin
    ? [
        { id: 'dashboard', label: t('nav_inicio_mob') },
        { id: 'alunos', label: t('nav_alunos_mob') },
        { id: 'calendario', label: t('nav_calendario_mob') },
        { id: 'perfil', label: t('nav_perfil_mob') },
      ]
    : [
        { id: 'dashboard', label: t('nav_inicio_mob') },
        { id: 'objetivos', label: t('nav_objetivos_mob') },
        { id: 'calendario', label: t('nav_calendario_mob') },
        { id: 'perfil', label: t('nav_perfil_mob') },
      ];

  const selecionarTela = (e, id) => {
    if (e) e.preventDefault();
    setTelaAtiva(id);
    const menuCheck = document.getElementById('menu');
    if (menuCheck) menuCheck.checked = false;
  };

  return (
    <>
      <aside className="side">
        <label htmlFor="menu" className="close">✕</label>
        <div className="logo-wrap">
          <img src="/marca-saber.png" alt="SABER" className="logo-img" />
        </div>
        {menus.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={telaAtiva === item.id ? 'on' : ''}
            onClick={(e) => selecionarTela(e, item.id)}
          >
            {item.label}
          </a>
        ))}
      </aside>

      <nav className="bottom-nav" aria-label="Navegação Mobile">
        {menusMobile.map((item) => {
          const ativo =
            telaAtiva === item.id ||
            (item.id === 'perfil' &&
              ['disciplinas', 'notas', 'notificacoes', 'configuracoes'].includes(telaAtiva));

          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${ativo ? 'active' : ''}`}
              onClick={() => selecionarTela(null, item.id)}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default Sidebar;
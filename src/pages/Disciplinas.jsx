import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function Disciplinas({
  disciplinas,
  setDisciplinas,
  notas,
  setNotas,
  semestre,
  setSemestre,
  cursoAtivo,
}) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const [busca, setBusca] = useState('');
  const [modoForm, setModoForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [cargaHoraria, setCargaHoraria] = useState('');
  const [situacao, setSituacao] = useState('Ativa');
  const [erro, setErro] = useState('');

  const abrirCadastro = () => {
    setEditId(null);
    setCodigo('');
    setNome('');
    setCargaHoraria('');
    setSituacao('Ativa');
    setErro('');
    setModoForm(true);
  };

  const abrirEdicao = (disc) => {
    setEditId(disc.id);
    setCodigo(disc.codigo);
    setNome(disc.nome);
    setCargaHoraria(disc.cargaHoraria);
    setSituacao(disc.situacao);
    setErro('');
    setModoForm(true);
  };

  const fecharForm = () => {
    setModoForm(false);
    setEditId(null);
    setErro('');
  };

  const handleExcluir = (id, nomeDisciplina) => {
    const confirmar = window.confirm(
      tr(
        `Tem certeza que deseja excluir a disciplina "${nomeDisciplina}"? As notas vinculadas a ela também serão removidas.`,
        `Are you sure you want to delete "${nomeDisciplina}"? Linked grades will also be removed.`,
        `¿Seguro que deseas eliminar "${nomeDisciplina}"? También se eliminarán sus notas.`
      )
    );
    if (!confirmar) return;

    setDisciplinas(disciplinas.filter((d) => d.id !== id));
    if (setNotas && notas) {
      setNotas(notas.filter((n) => n.disciplinaId !== id));
    }
    fecharForm();
  };

  const handleSalvar = (e) => {
    e.preventDefault();

    if (!codigo.trim() || !nome.trim() || !cargaHoraria) {
      setErro(
        tr(
          'Preencha todos os campos obrigatórios (*).',
          'Please fill in all required fields (*).',
          'Completa todos los campos obligatorios (*).'
        )
      );
      return;
    }

    const duplicada = disciplinas.find(
      (d) =>
        d.codigo.toLowerCase() === codigo.trim().toLowerCase() &&
        d.id !== editId
    );
    if (duplicada) {
      setErro(
        tr(
          'Já existe uma disciplina cadastrada com este código neste curso.',
          'A subject with this code already exists in this course.',
          'Ya existe una asignatura con este código en este curso.'
        )
      );
      return;
    }

    const dados = {
      cursoId: cursoAtivo?.id || 'ds',
      curso: cursoAtivo?.nome || 'Desenvolvimento de Sistemas',
      codigo: codigo.trim().toUpperCase(),
      nome: nome.trim(),
      cargaHoraria: Number(cargaHoraria),
      situacao,
    };

    if (editId) {
      setDisciplinas(
        disciplinas.map((d) => (d.id === editId ? { ...d, ...dados } : d))
      );
    } else {
      setDisciplinas([...disciplinas, { id: Date.now(), ...dados }]);
    }

    fecharForm();
  };

  const filtradas = disciplinas.filter(
    (d) =>
      d.nome.toLowerCase().includes(busca.toLowerCase()) ||
      d.codigo.toLowerCase().includes(busca.toLowerCase())
  );

  if (modoForm) {
    const tituloForm = editId
      ? tr('Editar Disciplina', 'Edit Subject', 'Editar Asignatura')
      : tr('Nova Disciplina', 'New Subject', 'Nueva Asignatura');

    return (
      <>
        <div className="sub-top-bar">
          <div>
            <div className="crumb">
              {t('disc_titulo')} &gt; {tituloForm}
            </div>
            <h1>{tituloForm}</h1>
            {cursoAtivo && (
              <p className="sub">
                🎓 {cursoAtivo.nome} ({cursoAtivo.sala})
              </p>
            )}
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

        <form className="card-gray" onSubmit={handleSalvar}>
          {erro && (
            <p style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '12px' }}>
              {erro}
            </p>
          )}

          <div className="row">
            <div>
              <label>{tr('Código da Disciplina *', 'Subject Code *', 'Código de Asignatura *')}</label>
              <input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex.: MAT-01"
              />
            </div>
            <div>
              <label>{tr('Carga Horária (horas) *', 'Workload (hours) *', 'Carga Horaria (horas) *')}</label>
              <input
                type="number"
                min="1"
                value={cargaHoraria}
                onChange={(e) => setCargaHoraria(e.target.value)}
                placeholder="Ex.: 80"
              />
            </div>
          </div>

          <div className="row">
            <div>
              <label>{tr('Nome da Disciplina *', 'Subject Name *', 'Nombre de Asignatura *')}</label>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={tr('Ex.: Matemática', 'Ex.: Mathematics', 'Ej.: Matemáticas')}
              />
            </div>
            <div>
              <label>{t('notas_col_situacao')} *</label>
              <select
                value={situacao}
                onChange={(e) => setSituacao(e.target.value)}
              >
                <option value="Ativa">{t('status_ativa')}</option>
                <option value="Inativa">{t('status_inativa')}</option>
              </select>
            </div>
          </div>

          <div
            className="acts"
            style={{
              justifyContent: editId ? 'space-between' : 'flex-end',
              alignItems: 'center',
            }}
          >
            {editId && (
              <button
                type="button"
                className="btn"
                style={{ background: '#dc2626', color: '#fff' }}
                onClick={() => handleExcluir(editId, nome)}
              >
                {tr('Excluir Disciplina', 'Delete Subject', 'Eliminar Asignatura')}
              </button>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn ghost" onClick={fecharForm}>
                {t('btn_cancelar')}
              </button>
              <button type="submit" className="btn">
                {t('btn_salvar')}
              </button>
            </div>
          </div>
        </form>
      </>
    );
  }

  return (
    <>
      <div className="sub-top-bar">
        <div>
          <h1>{t('disc_titulo')}</h1>
          <p className="sub">
            {cursoAtivo ? `🎓 ${cursoAtivo.nome} (${cursoAtivo.sala}) • ` : ''}
            {t('disc_sub')}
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
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={t('disc_busca_ph')}
          />
        </div>
        <button className="btn" onClick={abrirCadastro}>
          {t('disc_nova')}
        </button>
      </div>

      <div className="card">
        <div className="wrap">
          <table>
            <thead>
              <tr>
                <th>{t('notas_col_codigo')}</th>
                <th>{tr('Nome', 'Name', 'Nombre')}</th>
                <th>{t('notas_col_carga')}</th>
                <th>{t('notas_col_situacao')}</th>
                <th>{tr('Ações', 'Actions', 'Acciones')}</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((d) => (
                <tr key={d.id}>
                  <td>{d.codigo}</td>
                  <td>{d.nome}</td>
                  <td>{d.cargaHoraria}h</td>
                  <td>
                    <span className={`tag ${d.situacao === 'Inativa' ? 'b' : ''}`}>
                      {d.situacao === 'Inativa' ? t('status_inativa') : t('status_ativa')}
                    </span>
                  </td>
                  <td>
                    <button
                      className="mini icon-btn"
                      title={tr('Editar', 'Edit', 'Editar')}
                      onClick={() => abrirEdicao(d)}
                    >
                      ✏️
                    </button>
                  </td>
                </tr>
              ))}
              {filtradas.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--mut)' }}>
                    {tr(
                      'Nenhuma disciplina encontrada neste curso.',
                      'No subjects found in this course.',
                      'No se encontraron asignaturas en este curso.'
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Disciplinas;
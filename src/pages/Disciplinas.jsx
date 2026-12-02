import { useState } from 'react';

function Disciplinas({
  disciplinas,
  setDisciplinas,
  notas,
  setNotas,
  semestre,
  setSemestre,
}) {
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
      `Tem certeza que deseja excluir a disciplina "${nomeDisciplina}"? As notas vinculadas a ela também serão removidas.`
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
      setErro('Preencha todos os campos obrigatórios (*).');
      return;
    }

    const duplicada = disciplinas.find(
      (d) =>
        d.codigo.toLowerCase() === codigo.trim().toLowerCase() &&
        d.id !== editId
    );
    if (duplicada) {
      setErro('Já existe uma disciplina cadastrada com este código.');
      return;
    }

    const dados = {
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
    return (
      <>
        <div className="sub-top-bar">
          <div>
            <div className="crumb">
              Disciplinas &gt; {editId ? 'Editar Disciplina' : 'Nova Disciplina'}
            </div>
            <h1>{editId ? 'Editar Disciplina' : 'Nova Disciplina'}</h1>
          </div>
          <select
            className="semester-select"
            value={semestre}
            onChange={(e) => setSemestre(e.target.value)}
          >
            <option value="1º Semestre (2026)">1º Semestre (2026)</option>
            <option value="2º Semestre (2026)">2º Semestre (2026)</option>
          </select>
        </div>

        <form className="card-gray" onSubmit={handleSalvar}>
          {erro && (
            <p style={{ color: 'crimson', fontWeight: 'bold', marginBottom: '12px' }}>
              {erro}
            </p>
          )}

          <div className="row">
            <div>
              <label>Código da Disciplina *</label>
              <input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex.: MAT-01"
              />
            </div>
            <div>
              <label>Carga Horária (horas) *</label>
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
              <label>Nome da Disciplina *</label>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Matemática"
              />
            </div>
            <div>
              <label>Situação *</label>
              <select
                value={situacao}
                onChange={(e) => setSituacao(e.target.value)}
              >
                <option value="Ativa">Ativa</option>
                <option value="Inativa">Inativa</option>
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
                Excluir Disciplina
              </button>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn ghost" onClick={fecharForm}>
                Cancelar
              </button>
              <button type="submit" className="btn">
                Salvar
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
          <h1>Disciplinas</h1>
          <p className="sub">Gerencie as matérias da instituição</p>
        </div>
        <select
          className="semester-select"
          value={semestre}
          onChange={(e) => setSemestre(e.target.value)}
        >
          <option value="1º Semestre (2026)">1º Semestre (2026)</option>
          <option value="2º Semestre (2026)">2º Semestre (2026)</option>
        </select>
      </div>

      <div className="bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar disciplina por nome ou código..."
          />
        </div>
        <button className="btn" onClick={abrirCadastro}>
          + Nova Disciplina
        </button>
      </div>

      <div className="card">
        <div className="wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>Carga Horária</th>
                <th>Status</th>
                <th>Ações</th>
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
                      {d.situacao}
                    </span>
                  </td>
                  <td>
                    <button
                      className="mini icon-btn"
                      title="Editar"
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
                    Nenhuma disciplina encontrada.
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
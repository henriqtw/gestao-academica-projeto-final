import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function Alunos({
  alunos,
  setAlunos,
  todosAlunos,
  usuarios,
  setUsuarios,
  semestre,
  setSemestre,
  cursoAtivo,
}) {
  const { t, idioma, formatarSemestre } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const [modoForm, setModoForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [busca, setBusca] = useState('');

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [matricula, setMatricula] = useState('');
  const [turma, setTurma] = useState(cursoAtivo?.sala || '');
  const [situacao, setSituacao] = useState('Ativo');
  const [mensagem, setMensagem] = useState('');

  const alunosFiltrados = alunos.filter(
    (aluno) =>
      aluno.nome.toLowerCase().includes(busca.toLowerCase()) ||
      aluno.matricula.includes(busca)
  );

  const abrirNovo = () => {
    setEditandoId(null);
    setNome('');
    setEmail('');
    setMatricula('');
    setTurma(cursoAtivo?.sala || '');
    setSituacao('Ativo');
    setMensagem('');
    setModoForm(true);
  };

  const abrirEditar = (aluno) => {
    setEditandoId(aluno.id);
    setNome(aluno.nome);
    setEmail(aluno.email);
    setMatricula(aluno.matricula);
    setTurma(aluno.turma || cursoAtivo?.sala || '');
    setSituacao(aluno.situacao);
    setMensagem('');
    setModoForm(true);
  };

  const handleSalvar = (e) => {
    e.preventDefault();

    if (!nome.trim() || !email.trim() || !matricula.trim() || !turma) {
      setMensagem(
        tr(
          'Erro: Preencha todos os campos obrigatórios (*).',
          'Error: Please fill in all required fields (*).',
          'Error: Completa todos los campos obligatorios (*).'
        )
      );
      return;
    }

    const baseVerificacao = todosAlunos || alunos;
    const matriculaDuplicada = baseVerificacao.find(
      (a) => a.matricula === matricula.trim() && a.id !== editandoId
    );
    if (matriculaDuplicada) {
      setMensagem(
        tr(
          'Erro: Já existe um aluno com este RA/Matrícula.',
          'Error: A student with this ID already exists.',
          'Error: Ya existe un alumno con esta matrícula.'
        )
      );
      return;
    }

    if (editandoId) {
      setAlunos(
        alunos.map((a) =>
          a.id === editandoId
            ? {
                ...a,
                nome: nome.trim(),
                email: email.trim(),
                matricula: matricula.trim(),
                turma,
                situacao,
                cursoId: cursoAtivo?.id || a.cursoId,
                curso: cursoAtivo?.nome || a.curso,
              }
            : a
        )
      );
      setUsuarios(
        usuarios.map((u) =>
          u.id === editandoId
            ? {
                ...u,
                nome: nome.trim(),
                email: email.trim(),
                matricula: matricula.trim(),
                turma,
                cursoId: cursoAtivo?.id || u.cursoId,
                curso: cursoAtivo?.nome || u.curso,
              }
            : u
        )
      );
      setMensagem(
        tr(
          'Dados do aluno atualizados!',
          'Student data updated!',
          '¡Datos del alumno actualizados!'
        )
      );
    } else {
      const novoId = Date.now();
      const novoAluno = {
        id: novoId,
        cursoId: cursoAtivo?.id || 'ds',
        curso: cursoAtivo?.nome || 'Desenvolvimento de Sistemas',
        nome: nome.trim(),
        email: email.trim(),
        matricula: matricula.trim(),
        turma,
        situacao,
        frequencia: 100,
      };
      setAlunos([...alunos, novoAluno]);

      if (!usuarios.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
        setUsuarios([
          ...usuarios,
          {
            id: novoId,
            nome: nome.trim(),
            email: email.trim(),
            senha: '123',
            tipo: 'Aluno',
            cursoId: cursoAtivo?.id || 'ds',
            curso: cursoAtivo?.nome || 'Desenvolvimento de Sistemas',
            matricula: matricula.trim(),
            turma,
          },
        ]);
      }
      setMensagem(
        tr(
          'Aluno cadastrado neste curso! (Senha padrão de acesso: 123)',
          'Student registered in this course! (Default password: 123)',
          '¡Alumno registrado en este curso! (Contraseña predeterminada: 123)'
        )
      );
    }

    setModoForm(false);
    setEditandoId(null);
  };

  const handleExcluir = (id) => {
    setAlunos(alunos.filter((aluno) => aluno.id !== id));
    setUsuarios(usuarios.filter((u) => u.id !== id));
    setMensagem(
      tr(
        'Aluno removido com sucesso.',
        'Student removed successfully.',
        'Alumno eliminado con éxito.'
      )
    );
  };

  const opcoesTurma = Array.from(
    new Set(
      [cursoAtivo?.sala, '1º A', '2º A', '3º A', 'DEV2_SESI'].filter(Boolean)
    )
  );

  if (modoForm) {
    const tituloForm = editandoId
      ? tr('Editar aluno', 'Edit student', 'Editar alumno')
      : tr('Novo aluno', 'New student', 'Nuevo alumno');

    return (
      <>
        <p className="crumb">
          <a
            href="#voltar"
            onClick={(e) => {
              e.preventDefault();
              setModoForm(false);
              setMensagem('');
            }}
          >
            ← {t('alunos_titulo')}
          </a>{' '}
          / {tituloForm}
        </p>
        <h1>{tituloForm}</h1>
        <p className="sub">
          {cursoAtivo ? `${cursoAtivo.nome} (${cursoAtivo.sala}) • ` : ''}
          {tr(
            'Preencha os dados para cadastrar ou atualizar um aluno neste curso.',
            'Fill in the details to register or update a student in this course.',
            'Completa los datos para registrar o actualizar un alumno en este curso.'
          )}
        </p>

        {mensagem && (
          <p style={{ color: '#ef4444', fontWeight: 'bold', margin: '12px 0' }}>{mensagem}</p>
        )}

        <form className="card" style={{ marginTop: '18px' }} onSubmit={handleSalvar}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>{t('perfil_info_pessoais')}</h3>
            <small style={{ color: 'var(--mut)' }}>
              {tr('* Campos obrigatórios', '* Required fields', '* Campos obligatorios')}
            </small>
          </div>

          <label>{t('perfil_nome')}</label>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder={tr(
              'Digite o nome completo do aluno',
              'Enter student full name',
              'Ingresa el nombre completo del alumno'
            )}
          />

          <label>{t('perfil_email')} *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@instituicao.edu.br"
          />

          <h3 style={{ marginTop: '24px' }}>
            {tr('Vínculo acadêmico', 'Academic Enrollment', 'Vínculo académico')}
          </h3>
          <div className="row">
            <div>
              <label>{tr('RA / Matrícula *', 'Student ID *', 'Matrícula *')}</label>
              <input
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                placeholder={tr(
                  'Digite o RA ou matrícula',
                  'Enter student ID',
                  'Ingresa la matrícula'
                )}
              />
            </div>
            <div>
              <label>{tr('Sala / Turma *', 'Room / Class *', 'Sala / Grupo *')}</label>
              <select value={turma} onChange={(e) => setTurma(e.target.value)}>
                <option value="">
                  {tr('Selecione a sala/turma', 'Select room/class', 'Selecciona la sala/grupo')}
                </option>
                {opcoesTurma.map((salaOp) => (
                  <option key={salaOp} value={salaOp}>
                    {salaOp}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>{t('notas_col_situacao')} *</label>
              <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
                <option value="Ativo">{t('status_ativo')}</option>
                <option value="Inativo">{t('status_inativo')}</option>
              </select>
            </div>
          </div>

          <div className="acts" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <small style={{ color: 'var(--mut)' }}>
              {tr(
                'Confira os dados antes de concluir o cadastro.',
                'Review the details before saving.',
                'Revisa los datos antes de guardar.'
              )}
            </small>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn ghost" onClick={() => setModoForm(false)}>
                {t('btn_cancelar')}
              </button>
              <button type="submit" className="btn">
                {editandoId
                  ? t('btn_salvar_alteracoes')
                  : tr('Cadastrar aluno', 'Register student', 'Registrar alumno')}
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
          <h1>{t('alunos_titulo')}</h1>
          <p className="sub">
            {cursoAtivo ? `🎓 ${cursoAtivo.nome} (${cursoAtivo.sala}) • ` : ''}
            {t('alunos_sub')}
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

      {mensagem && (
        <p style={{ color: '#16a34a', fontWeight: 'bold', marginBottom: '12px' }}>{mensagem}</p>
      )}

      <div className="bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={t('alunos_busca_ph')}
          />
        </div>
        <button className="btn" onClick={abrirNovo}>
          {t('alunos_novo')}
        </button>
      </div>

      <div className="card wrap">
        <table>
          <thead>
            <tr>
              <th>{t('dash_kpi_alunos')}</th>
              <th>{tr('E-mail', 'Email', 'Correo')}</th>
              <th>{tr('RA / Matrícula', 'Student ID', 'Matrícula')}</th>
              <th>{tr('Sala / Turma', 'Room / Class', 'Sala / Grupo')}</th>
              <th>{t('notas_col_situacao')}</th>
              <th>{tr('Editar', 'Actions', 'Editar')}</th>
            </tr>
          </thead>
          <tbody>
            {alunosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--mut)' }}>
                  {tr(
                    'Nenhum aluno cadastrado neste curso.',
                    'No students registered in this course.',
                    'Ningún alumno registrado en este curso.'
                  )}
                </td>
              </tr>
            ) : (
              alunosFiltrados.map((aluno) => (
                <tr key={aluno.id}>
                  <td>{aluno.nome}</td>
                  <td style={{ color: 'var(--mut)', fontSize: '13px' }}>{aluno.email}</td>
                  <td>{aluno.matricula}</td>
                  <td>{aluno.turma}</td>
                  <td>
                    <span className={`tag ${aluno.situacao === 'Inativo' ? 'b' : ''}`}>
                      {(aluno.situacao === 'Inativo'
                        ? t('status_inativo')
                        : t('status_ativo')
                      ).toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="mini icon-btn"
                        title={tr('Editar aluno', 'Edit student', 'Editar alumno')}
                        onClick={() => abrirEditar(aluno)}
                      >
                        📝
                      </button>
                      <button
                        className="mini icon-btn danger"
                        title={tr('Excluir aluno', 'Delete student', 'Eliminar alumno')}
                        onClick={() => handleExcluir(aluno.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Alunos;
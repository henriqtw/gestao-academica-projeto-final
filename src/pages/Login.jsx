import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function Login({
  usuarios,
  setUsuarios,
  setUsuarioLogado,
  alunos,
  setAlunos,
  cursos = [],
  setCursoAtivoId,
}) {
  const { t, idioma, setIdioma } = useLanguage();
  const tr = (pt, en, es) => (idioma === 'en' ? en : idioma === 'es' ? es : pt);

  const [modo, setModo] = useState('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [matricula, setMatricula] = useState('');
  const [cursoId, setCursoId] = useState(cursos[0]?.id || 'ds');
  const [turma, setTurma] = useState(cursos[0]?.sala || '');
  const [mensagem, setMensagem] = useState('');

  const trocarModo = (novoModo) => {
    setModo(novoModo);
    setMensagem('');
    setNome('');
    setEmail('');
    setSenha('');
    setMatricula('');
    const primeiroCurso = cursos[0];
    setCursoId(primeiroCurso?.id || 'ds');
    setTurma(primeiroCurso?.sala || '');
  };

  const handleSelecionarCursoCadastro = (novoCursoId) => {
    setCursoId(novoCursoId);
    const encontrado = cursos.find((c) => c.id === novoCursoId);
    if (encontrado?.sala) {
      setTurma(encontrado.sala);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (modo === 'login') {
      const encontrado = usuarios.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.senha === senha
      );
      if (!encontrado) {
        setMensagem(t('login_erro'));
        return;
      }
      if (encontrado.cursoId && setCursoAtivoId) {
        setCursoAtivoId(encontrado.cursoId);
      }
      setUsuarioLogado(encontrado);
      return;
    }

    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setMensagem(
        tr(
          'Erro: Preencha nome, e-mail e senha.',
          'Error: Please enter name, email, and password.',
          'Error: Completa nombre, correo y contraseña.'
        )
      );
      return;
    }

    const emailExiste = usuarios.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (emailExiste) {
      setMensagem(
        tr(
          'Erro: Este e-mail já está cadastrado.',
          'Error: This email is already registered.',
          'Error: Este correo ya está registrado.'
        )
      );
      return;
    }

    if (modo === 'admin') {
      setUsuarios([
        ...usuarios,
        { id: Date.now(), nome: nome.trim(), email: email.trim(), senha, tipo: 'Admin' },
      ]);
      trocarModo('login');
      setMensagem(
        tr(
          'Admin cadastrado! Faça login para entrar.',
          'Admin registered! Sign in to continue.',
          '¡Admin registrado! Inicia sesión para entrar.'
        )
      );
      return;
    }

    if (modo === 'aluno') {
      if (!matricula.trim() || !turma) {
        setMensagem(
          tr(
            'Erro: Preencha RA/matrícula e sala/turma.',
            'Error: Please enter student ID and room/class.',
            'Error: Completa matrícula y sala/grupo.'
          )
        );
        return;
      }
      const cursoSelecionado = cursos.find((c) => c.id === cursoId) || cursos[0];
      const novoId = Date.now();
      setUsuarios([
        ...usuarios,
        {
          id: novoId,
          nome: nome.trim(),
          email: email.trim(),
          senha,
          tipo: 'Aluno',
          cursoId: cursoSelecionado?.id || cursoId,
          curso: cursoSelecionado?.nome || 'Desenvolvimento de Sistemas',
          matricula: matricula.trim(),
          turma,
        },
      ]);
      setAlunos([
        ...alunos,
        {
          id: novoId,
          cursoId: cursoSelecionado?.id || cursoId,
          curso: cursoSelecionado?.nome || 'Desenvolvimento de Sistemas',
          nome: nome.trim(),
          email: email.trim(),
          matricula: matricula.trim(),
          turma,
          situacao: 'Ativo',
          frequencia: 100,
        },
      ]);
      trocarModo('login');
      setMensagem(
        tr(
          'Aluno cadastrado! Faça login para entrar.',
          'Student registered! Sign in to continue.',
          '¡Alumno registrado! Inicia sesión para entrar.'
        )
      );
    }
  };

  return (
    <div className="login">
      <div className="lbox">
        <section className="hero">
          <img
            src="/marca-saber.png"
            alt="SABER - Sistema Acadêmico"
            style={{ width: '230px', maxWidth: '100%', height: 'auto' }}
          />
          <h2>
            {tr(
              'SEU FUTURO COMEÇA AQUI.',
              'YOUR FUTURE STARTS HERE.',
              'TU FUTURO COMIENZA AQUÍ.'
            )}
          </h2>
          <p>
            {tr(
              'Acompanhe seu desempenho, consulte suas notas e fique por dentro de todas as suas informações acadêmicas em um só lugar.',
              'Track your performance, check your grades, and stay on top of all your academic information in one place.',
              'Sigue tu rendimiento, consulta tus notas y mantente al día con toda tu información académica en un solo lugar.'
            )}
          </p>
          <span className="btn" style={{ background: '#2f6df0', alignSelf: 'flex-start' }}>
            {tr(
              'Educação que conecta resultados',
              'Education that connects results',
              'Educación que conecta resultados'
            )}
          </span>
        </section>

        <form className="form" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginBottom: '8px' }}>
            {['pt', 'en', 'es'].map((cod) => (
              <button
                key={cod}
                type="button"
                className="mini"
                style={{
                  background: idioma === cod ? 'var(--blue)' : undefined,
                  color: idioma === cod ? '#fff' : undefined,
                  borderColor: idioma === cod ? 'var(--blue)' : undefined,
                }}
                onClick={() => setIdioma(cod)}
              >
                {cod.toUpperCase()}
              </button>
            ))}
          </div>

          <img
            src="/simbolo-saber.png"
            alt="Símbolo SABER"
            style={{ width: '54px', margin: '0 auto 12px', display: 'block' }}
          />

          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <button
              type="button"
              className={`btn ${modo === 'login' ? '' : 'ghost'}`}
              style={{ flex: 1 }}
              onClick={() => trocarModo('login')}
            >
              {t('login_entrar')}
            </button>
            <button
              type="button"
              className={`btn ${modo === 'admin' ? '' : 'ghost'}`}
              style={{ flex: 1 }}
              onClick={() => trocarModo('admin')}
            >
              + Admin
            </button>
            <button
              type="button"
              className={`btn ${modo === 'aluno' ? '' : 'ghost'}`}
              style={{ flex: 1 }}
              onClick={() => trocarModo('aluno')}
            >
              {tr('+ Aluno', '+ Student', '+ Alumno')}
            </button>
          </div>

          <h2 style={{ textAlign: 'center', color: 'var(--navy)' }}>
            {modo === 'login' && t('login_titulo')}
            {modo === 'admin' && tr('Cadastro de Admin', 'Admin Registration', 'Registro de Admin')}
            {modo === 'aluno' && tr('Cadastro de Aluno', 'Student Registration', 'Registro de Alumno')}
          </h2>
          <p className="sub" style={{ textAlign: 'center', marginBottom: '14px' }}>
            {modo === 'login'
              ? tr(
                  'Entre com suas credenciais institucionais.',
                  'Sign in with your institutional credentials.',
                  'Ingresa con tus credenciales institucionales.'
                )
              : tr(
                  'Preencha os dados para criar um novo acesso.',
                  'Fill in the details to create a new account.',
                  'Completa los datos para crear un nuevo acceso.'
                )}
          </p>

          {mensagem && (
            <p
              style={{
                color:
                  mensagem.startsWith('Erro') ||
                  mensagem.startsWith('Error') ||
                  mensagem === t('login_erro')
                    ? 'crimson'
                    : '#16a34a',
                fontSize: '13px',
                fontWeight: 'bold',
                textAlign: 'center',
                marginBottom: '10px',
              }}
            >
              {mensagem}
            </p>
          )}

          {modo !== 'login' && (
            <>
              <label>{t('perfil_nome')}</label>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={tr('Digite o nome completo', 'Enter full name', 'Ingresa el nombre completo')}
              />
            </>
          )}

          <label>{t('login_email')} *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@saber.edu.br"
          />

          {modo === 'aluno' && (
            <>
              {cursos.length > 0 && (
                <>
                  <label>{tr('Curso *', 'Course *', 'Curso *')}</label>
                  <select
                    value={cursoId}
                    onChange={(e) => handleSelecionarCursoCadastro(e.target.value)}
                  >
                    {cursos.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome} ({c.sala})
                      </option>
                    ))}
                  </select>
                </>
              )}

              <div className="row">
                <div>
                  <label>{tr('RA / Matrícula *', 'Student ID *', 'Matrícula *')}</label>
                  <input
                    value={matricula}
                    onChange={(e) => setMatricula(e.target.value)}
                    placeholder="Ex.: 202601"
                  />
                </div>
                <div>
                  <label>{tr('Sala / Turma *', 'Room / Class *', 'Sala / Grupo *')}</label>
                  <input
                    value={turma}
                    onChange={(e) => setTurma(e.target.value)}
                    placeholder="Ex.: 2º DS"
                  />
                </div>
              </div>
            </>
          )}

          <label>{t('login_senha')} *</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder={t('login_senha_ph')}
          />

          <button className="btn" type="submit" style={{ marginTop: '20px', width: '100%' }}>
            {modo === 'login'
              ? t('login_entrar')
              : tr('Concluir Cadastro', 'Complete Registration', 'Completar Registro')}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
import { useMemo, useState } from 'react';
import './App.css';

const CURSOS = ['Desenvolvimento de Sistemas', 'Informática', 'Administração'];

function App() {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    idade: '',
    curso: '',
    nota1: '',
    nota2: '',
    nota3: '',
  });

  const [alunos, setAlunos] = useState(() => {
    try {
      const alunosSalvos = localStorage.getItem('alunos');
      return alunosSalvos ? JSON.parse(alunosSalvos) : [];
    } catch {
      return [];
    }
  });

  const [alunoEditando, setAlunoEditando] = useState(null);
  const [pesquisa, setPesquisa] = useState('');
  const [filtroCurso, setFiltroCurso] = useState('Todos');
  const [mostrarLista, setMostrarLista] = useState(false);

  const alunosFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return alunos.filter((aluno) => {
      const nomeOk = aluno.nome.toLowerCase().includes(termo);
      const cursoOk = filtroCurso === 'Todos' || aluno.curso === filtroCurso;
      return nomeOk && cursoOk;
    });
  }, [alunos, pesquisa, filtroCurso]);

  const alunosExibidos = mostrarLista ? alunosFiltrados : [];

  function limparFormulario() {
    setForm({
      nome: '',
      email: '',
      idade: '',
      curso: '',
      nota1: '',
      nota2: '',
      nota3: '',
    });
    setAlunoEditando(null);
  }

  function atualizarCampo(chave, valor) {
    setForm((prev) => ({ ...prev, [chave]: valor }));
  }

  function calcularMedia(aluno) {
    const notas = [Number(aluno.nota1), Number(aluno.nota2), Number(aluno.nota3)].filter(
      (nota) => !Number.isNaN(nota)
    );

    if (notas.length === 0) return 0;
    return notas.reduce((soma, nota) => soma + nota, 0) / notas.length;
  }

  function obterSituacao(aluno) {
    const media = calcularMedia(aluno);

    if (media === 0) return 'Sem notas';
    return media >= 7 ? 'Aprovado' : 'Reprovado';
  }

  function salvarAluno(event) {
    event.preventDefault();

    const nome = form.nome.trim();
    const email = form.email.trim();
    const idade = Number(form.idade);
    const curso = form.curso;
    const nota1 = Number(form.nota1 || 0);
    const nota2 = Number(form.nota2 || 0);
    const nota3 = Number(form.nota3 || 0);

    if (!nome || !email || !idade || !curso) {
      alert('Preencha nome, e-mail, idade e curso.');
      return;
    }

    const alunoDados = {
      id: alunoEditando ? alunoEditando.id : Date.now(),
      nome,
      email,
      idade,
      curso,
      nota1,
      nota2,
      nota3,
    };

    let listaAtualizada = [];

    if (alunoEditando) {
      listaAtualizada = alunos.map((aluno) =>
        aluno.id === alunoEditando.id ? alunoDados : aluno
      );
      alert('Aluno atualizado com sucesso!');
    } else {
      listaAtualizada = [...alunos, alunoDados];
      alert('Aluno cadastrado com sucesso!');
    }

    setAlunos(listaAtualizada);
    localStorage.setItem('alunos', JSON.stringify(listaAtualizada));
    limparFormulario();
    setMostrarLista(true);
  }

  function editarAluno(aluno) {
    setForm({
      nome: aluno.nome,
      email: aluno.email,
      idade: aluno.idade,
      curso: aluno.curso,
      nota1: aluno.nota1 ?? '',
      nota2: aluno.nota2 ?? '',
      nota3: aluno.nota3 ?? '',
    });
    setAlunoEditando(aluno);
    setMostrarLista(true);
  }

  function excluirAluno(id) {
    const confirmar = window.confirm('Deseja realmente excluir este aluno?');
    if (!confirmar) return;

    const listaAtualizada = alunos.filter((aluno) => aluno.id !== id);
    setAlunos(listaAtualizada);
    localStorage.setItem('alunos', JSON.stringify(listaAtualizada));

    if (alunoEditando && alunoEditando.id === id) {
      limparFormulario();
    }

    alert('Aluno removido com sucesso!');
    setMostrarLista(true);
  }

  return (
    <div className="container">
      <div className="topo">
        <h1>Cadastro de Alunos</h1>
        <span className="contador">Total: {alunos.length}</span>
      </div>

      <form onSubmit={salvarAluno} className="formulario">
        <div className="campo-duplo">
          <div>
            <label>Nome</label>
            <input
              type="text"
              value={form.nome}
              onChange={(event) => atualizarCampo('nome', event.target.value)}
              placeholder="Digite o nome"
            />
          </div>

          <div>
            <label>E-mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => atualizarCampo('email', event.target.value)}
              placeholder="Digite o e-mail"
            />
          </div>
        </div>

        <div className="campo-duplo">
          <div>
            <label>Idade</label>
            <input
              type="number"
              min="0"
              value={form.idade}
              onChange={(event) => atualizarCampo('idade', event.target.value)}
              placeholder="Digite a idade"
            />
          </div>

          <div>
            <label>Curso</label>
            <select
              value={form.curso}
              onChange={(event) => atualizarCampo('curso', event.target.value)}
            >
              <option value="">Selecione</option>
              {CURSOS.map((curso) => (
                <option key={curso} value={curso}>
                  {curso}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="campo-duplo">
          <div>
            <label>Nota 1</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.nota1}
              onChange={(event) => atualizarCampo('nota1', event.target.value)}
              placeholder="0 a 10"
            />
          </div>

          <div>
            <label>Nota 2</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.nota2}
              onChange={(event) => atualizarCampo('nota2', event.target.value)}
              placeholder="0 a 10"
            />
          </div>
        </div>

        <div className="campo-duplo">
          <div>
            <label>Nota 3</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.nota3}
              onChange={(event) => atualizarCampo('nota3', event.target.value)}
              placeholder="0 a 10"
            />
          </div>

          <div className="botoes-form">
            <button type="submit" className="btn-principal">
              {alunoEditando ? 'Salvar alterações' : 'Cadastrar aluno'}
            </button>

            {alunoEditando && (
              <button type="button" className="btn-secundario" onClick={limparFormulario}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="filtros">
        <input
          type="text"
          value={pesquisa}
          onChange={(event) => setPesquisa(event.target.value)}
          placeholder="Pesquisar por nome"
        />

        <select value={filtroCurso} onChange={(event) => setFiltroCurso(event.target.value)}>
          <option value="Todos">Todos os cursos</option>
          {CURSOS.map((curso) => (
            <option key={curso} value={curso}>
              {curso}
            </option>
          ))}
        </select>
      </div>

      <div className="lista-actions">
        <button type="button" className="btn-principal" onClick={() => setMostrarLista(true)}>
          Listar alunos
        </button>
      </div>

      <div className="tabela-wrap">
        {!mostrarLista ? (
          <p className="avisos">Clique em “Listar alunos” para visualizar a tabela. TESTANDO</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Idade</th>
                <th>Curso</th>
                <th>Notas</th>
                <th>Média</th>
                <th>Situação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {alunosExibidos.length === 0 ? (
                <tr>
                  <td colSpan="8" className="sem-registro">
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              ) : (
                alunosExibidos.map((aluno) => {
                  const media = calcularMedia(aluno);
                  const situacao = obterSituacao(aluno);

                  return (
                    <tr key={aluno.id}>
                      <td>{aluno.nome}</td>
                      <td>{aluno.email}</td>
                      <td>{aluno.idade}</td>
                      <td>{aluno.curso}</td>
                      <td>
                        {aluno.nota1 ?? 0} / {aluno.nota2 ?? 0} / {aluno.nota3 ?? 0}
                      </td>
                      <td>{media.toFixed(1)}</td>
                      <td>
                        <span className={`status ${situacao === 'Aprovado' ? 'aprovado' : 'reprovado'}`}>
                          {situacao}
                        </span>
                      </td>
                      <td className="acoes">
                        <button type="button" className="btn-editar" onClick={() => editarAluno(aluno)}>
                          Editar
                        </button>
                        <button type="button" className="btn-excluir" onClick={() => excluirAluno(aluno.id)}>
                          Excluir
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;
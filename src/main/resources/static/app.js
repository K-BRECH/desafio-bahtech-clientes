const $ = (s) => document.querySelector(s);
const corpo = $('#corpo'), modal = $('#modal'), form = $('#form');
const CAMPOS = ['nome', 'cpf', 'telefone', 'cep', 'cidade', 'estado', 'endereco', 'numero', 'bairro', 'complemento'];
let clientes = [], editandoId = null, atraso;

/* ---------- utilitários ---------- */
const so = (v) => String(v || '').replace(/\D/g, '');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const mascCpf = (v) => {
  const d = so(v).slice(0, 11);
  return d.slice(0, 3) + (d.length > 3 ? '.' + d.slice(3, 6) : '') + (d.length > 6 ? '.' + d.slice(6, 9) : '') + (d.length > 9 ? '-' + d.slice(9) : '');
};
const mascTel = (v) => {
  const d = so(v).slice(0, 11);
  if (d.length < 3) return d;
  const p = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, p)}${d.length >= p ? '-' + d.slice(p) : ''}`;
};
const mascCep = (v) => { const d = so(v).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; };

function cpfValido(c) {
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const t of [9, 10]) {
    let s = 0;
    for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}

const enderecoCompleto = (c) =>
  `${c.endereco}, ${c.numero}${c.complemento ? ', ' + c.complemento : ''} - ${c.bairro}, ${c.cidade}/${c.estado}`;

function toast(msg, erro = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'mostra' + (erro ? ' erro' : '');
  clearTimeout(t._t);
  t._t = setTimeout(() => (t.className = ''), 3200);
}

function confirmar(titulo, texto, botao, perigo) {
  return new Promise((resolve) => {
    const d = $('#confirma'), sim = $('#cSim');
    $('#cTitulo').textContent = titulo;
    $('#cTexto').textContent = texto;
    sim.textContent = botao;
    sim.className = 'btn ' + (perigo ? 'perigo' : 'primario');
    const fim = (v) => { d.close(); resolve(v); };
    sim.onclick = () => fim(true);
    $('#cNao').onclick = () => fim(false);
    d.addEventListener('cancel', () => resolve(false), { once: true });
    d.showModal();
  });
}

/* ---------- listagem ---------- */
async function carregar() {
  const q = new URLSearchParams({ nome: $('#fNome').value, cpf: so($('#fCpf').value) });
  try {
    const r = await fetch('/api/clientes?' + q);
    if (!r.ok) throw new Error();
    clientes = await r.json();
    render();
  } catch {
    toast('Não foi possível carregar os clientes. Verifique o servidor e o banco.', true);
  }
}

function render() {
  corpo.innerHTML = clientes.map((c) => `
    <tr class="${c.ativo ? '' : 'inativo'}">
      <td class="nome">${esc(c.nome)}${c.ativo ? '' : '<span class="selo">Inativo</span>'}</td>
      <td data-rotulo="CPF">${mascCpf(c.cpf)}</td>
      <td data-rotulo="Telefone">${mascTel(c.telefone)}</td>
      <td data-rotulo="Endereço">${esc(enderecoCompleto(c))}</td>
      <td><div class="acoes">
        <button class="btn mini" data-acao="editar" data-id="${c.id}">Editar</button>
        <button class="btn mini" data-acao="status" data-id="${c.id}">${c.ativo ? 'Inativar' : 'Reativar'}</button>
      </div></td>
    </tr>`).join('');
  const ativos = clientes.filter((c) => c.ativo).length;
  $('#resumo').textContent = `${ativos} ${ativos === 1 ? 'cliente ativo' : 'clientes ativos'} · ${clientes.length - ativos} inativos`;
  $('#vazio').hidden = clientes.length > 0;
  $('table').hidden = clientes.length === 0;
}

corpo.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-acao]');
  if (!b) return;
  const c = clientes.find((x) => x.id == b.dataset.id);
  if (b.dataset.acao === 'editar') return abrir(c);

  const inativar = c.ativo;
  const ok = await confirmar(
    inativar ? 'Inativar cliente?' : 'Reativar cliente?',
    inativar ? `${c.nome} deixará de aparecer como ativo, mas o cadastro será mantido.` : `${c.nome} voltará a ficar ativo.`,
    inativar ? 'Inativar' : 'Reativar', inativar);
  if (!ok) return;
  try {
    const r = await fetch(`/api/clientes/${c.id}/status`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ativo: !c.ativo }) });
    if (!r.ok) throw new Error();
    toast(inativar ? 'Cliente inativado.' : 'Cliente reativado.');
    carregar();
  } catch { toast('Não foi possível alterar o status. Tente novamente.', true); }
});

/* ---------- filtros ---------- */
const filtrar = () => { clearTimeout(atraso); atraso = setTimeout(carregar, 250); };
$('#fNome').addEventListener('input', filtrar);
$('#fCpf').addEventListener('input', (e) => { e.target.value = mascCpf(e.target.value); filtrar(); });
$('#btnLimpar').addEventListener('click', () => { $('#fNome').value = ''; $('#fCpf').value = ''; carregar(); });

/* ---------- modal ---------- */
function limparErros() {
  form.querySelectorAll('input').forEach((i) => i.classList.remove('invalido'));
  form.querySelectorAll('small').forEach((s) => (s.textContent = ''));
}
function mostrarErros(erros) {
  let primeiro = true;
  for (const [campo, msg] of Object.entries(erros)) {
    const i = form[campo];
    if (!i) continue;
    i.classList.add('invalido');
    i.nextElementSibling.textContent = msg;
    if (primeiro) { i.focus(); primeiro = false; }
  }
}

function abrir(c) {
  editandoId = c ? c.id : null;
  form.reset();
  limparErros();
  $('#modalTitulo').textContent = c ? 'Editar cliente' : 'Novo cliente';
  if (c) {
    CAMPOS.forEach((k) => (form[k].value = c[k] ?? ''));
    form.cpf.value = mascCpf(c.cpf);
    form.telefone.value = mascTel(c.telefone);
    form.cep.value = mascCep(c.cep);
  }
  modal.showModal();
}
$('#btnNovo').addEventListener('click', () => abrir(null));
document.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', () => modal.close()));

[['cpf', mascCpf], ['telefone', mascTel], ['cep', mascCep]].forEach(([nome, fn]) =>
  form[nome].addEventListener('input', (e) => (e.target.value = fn(e.target.value))));
form.estado.addEventListener('input', (e) => (e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase()));
form.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => {
  i.classList.remove('invalido');
  i.nextElementSibling.textContent = '';
}));

/* CEP → cidade e estado (ViaCEP) */
form.cep.addEventListener('input', async () => {
  const cep = so(form.cep.value);
  if (cep.length !== 8) return;
  try {
    const d = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`)).json();
    if (d.erro) return mostrarErros({ cep: 'CEP não encontrado.' });
    form.cidade.value = d.localidade;
    form.estado.value = d.uf;
    if (d.logradouro) form.endereco.value = d.logradouro;
    if (d.bairro) form.bairro.value = d.bairro;
    ['cidade', 'estado', 'endereco', 'bairro'].forEach((k) => { form[k].classList.remove('invalido'); form[k].nextElementSibling.textContent = ''; });
    form.numero.focus();
  } catch {
    toast('Não foi possível consultar o CEP. Preencha os campos manualmente.', true);
  }
});

function validar(d) {
  const e = {};
  ['nome', 'cidade', 'estado', 'endereco', 'bairro', 'numero'].forEach((k) => { if (!d[k].trim()) e[k] = 'Campo obrigatório.'; });
  if (!cpfValido(so(d.cpf))) e.cpf = 'CPF inválido.';
  if (![10, 11].includes(so(d.telefone).length)) e.telefone = 'Telefone inválido.';
  if (so(d.cep).length !== 8) e.cep = 'CEP inválido.';
  return e;
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparErros();
  const dados = Object.fromEntries(new FormData(form));
  const erros = validar(dados);
  if (Object.keys(erros).length) return mostrarErros(erros);

  const btn = $('#btnSalvar');
  btn.disabled = true;
  try {
    const r = await fetch(editandoId ? `/api/clientes/${editandoId}` : '/api/clientes', {
      method: editandoId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (j.erros) return mostrarErros(j.erros);
      throw new Error();
    }
    modal.close();
    toast(editandoId ? 'Cliente atualizado.' : 'Cliente cadastrado.');
    carregar();
  } catch {
    toast('Não foi possível salvar. Tente novamente.', true);
  } finally {
    btn.disabled = false;
  }
});

carregar();

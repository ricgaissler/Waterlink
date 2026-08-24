import { useState } from 'react'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
} from 'firebase/auth'
import { auth } from '../firebase'
import styles from './Login.module.css'

const PROJECT_NAME = 'Waterlink'

function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}

function PasswordInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <div className={styles.passwordWrap}>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
      />
      <button type="button" className={styles.eyeBtn} onClick={() => setShow(v => !v)}>
        <EyeIcon open={show} />
      </button>
    </div>
  )
}

export default function Login({ theme, onToggleTheme }) {
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  function resetForm() {
    setEmail(''); setPassword(''); setConfirm('')
    setMessage({ type: '', text: '' })
  }

  function switchTab(t) { setTab(t); resetForm() }

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true); setMessage({ type: '', text: '' })
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      setMessage({ type: 'error', text: translateError(err.code) })
    }
    setLoading(false)
  }

  async function handleSignup(e) {
    e.preventDefault()
    if (password !== confirm) {
      setMessage({ type: 'error', text: 'As senhas não coincidem.' }); return
    }
    if (password.length < 6) {
      setMessage({ type: 'error', text: 'A senha deve ter pelo menos 6 caracteres.' }); return
    }
    setLoading(true); setMessage({ type: '', text: '' })
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await sendEmailVerification(cred.user)
      await auth.signOut()
      setMessage({ type: 'ok', text: 'Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.' })
      setPassword(''); setConfirm('')
    } catch (err) {
      setMessage({ type: 'error', text: translateError(err.code) })
    }
    setLoading(false)
  }

  async function handleForgot(e) {
    e.preventDefault()
    setLoading(true); setMessage({ type: '', text: '' })
    try {
      await sendPasswordResetEmail(auth, email)
      setMessage({ type: 'ok', text: 'E-mail de redefinição enviado. Verifique sua caixa de entrada.' })
    } catch (err) {
      setMessage({ type: 'error', text: translateError(err.code) })
    }
    setLoading(false)
  }

  function translateError(code) {
    const map = {
      'auth/user-not-found': 'Nenhuma conta encontrada com este e-mail.',
      'auth/wrong-password': 'Senha incorreta.',
      'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
      'auth/invalid-email': 'E-mail inválido.',
      'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
      'auth/invalid-credential': 'E-mail ou senha incorretos.',
    }
    return map[code] || 'Ocorreu um erro. Tente novamente.'
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg} />

      <button className={styles.themeToggle} onClick={onToggleTheme} title="Alternar tema">
        {theme === 'dark' ? '☀' : '☾'}
      </button>

      <div className={styles.card}>
        <div className={styles.logo}>
          <img src={theme === 'dark' ? '/logo-dark.png' : '/logo-light.png'} alt="Waterlink logo" className={styles.logoImg} />
          <span className={styles.logoText}>{PROJECT_NAME}</span>
        </div>
        <p className={styles.subtitle}>Monitoramento de Qualidade da Água</p>

        <div className={styles.tabs}>
          <button className={`${styles.tabBtn} ${tab === 'login' ? styles.tabActive : ''}`} onClick={() => switchTab('login')}>Entrar</button>
          <button className={`${styles.tabBtn} ${tab === 'signup' ? styles.tabActive : ''}`} onClick={() => switchTab('signup')}>Cadastrar</button>
          <button className={`${styles.tabBtn} ${tab === 'forgot' ? styles.tabActive : ''}`} onClick={() => switchTab('forgot')}>Esqueci a senha</button>
        </div>

        {tab === 'login' && (
          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.field}>
              <label>E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
            </div>
            <div className={styles.field}>
              <label>Senha</label>
              <PasswordInput value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {message.text && <p className={message.type === 'ok' ? styles.success : styles.error}>{message.text}</p>}
            <button type="submit" className={styles.btn} disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</button>
          </form>
        )}

        {tab === 'signup' && (
          <form onSubmit={handleSignup} className={styles.form}>
            <div className={styles.field}>
              <label>E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
            </div>
            <div className={styles.field}>
              <label>Senha</label>
              <PasswordInput value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className={styles.field}>
              <label>Confirmar senha</label>
              <PasswordInput value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" />
            </div>
            {message.text && <p className={message.type === 'ok' ? styles.success : styles.error}>{message.text}</p>}
            <button type="submit" className={styles.btn} disabled={loading}>{loading ? 'Criando conta...' : 'Criar conta'}</button>
          </form>
        )}

        {tab === 'forgot' && (
          <form onSubmit={handleForgot} className={styles.form}>
            <p className={styles.forgotDesc}>Digite seu e-mail e enviaremos um link para redefinir sua senha.</p>
            <div className={styles.field}>
              <label>E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
            </div>
            {message.text && <p className={message.type === 'ok' ? styles.success : styles.error}>{message.text}</p>}
            <button type="submit" className={styles.btn} disabled={loading}>{loading ? 'Enviando...' : 'Enviar link'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
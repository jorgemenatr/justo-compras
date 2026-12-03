import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Button, Stamp } from '../../components/justos'
import '../pedido/pedido.css'
import { ErrorLogin, loginConPin } from './api'
import { useAuth } from './useAuth'

const CASILLAS = [0, 1, 2, 3, 4, 5]

/** Flujo 1 · 1 — Login con nombre + PIN de 6 dígitos. */
export function LoginPage() {
  const navigate = useNavigate()
  const { session, cargando } = useAuth()
  const [user, setUser] = useState('')
  const [pin, setPin] = useState('')
  const [loginTried, setLoginTried] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorServidor, setErrorServidor] = useState('')

  if (!cargando && session) return <Navigate to="/" replace />

  const completo = user.trim() !== '' && pin.length === 6
  const loginErr = loginTried && !completo

  const login = async (e?: FormEvent) => {
    e?.preventDefault()
    if (enviando) return
    if (!completo) {
      setLoginTried(true)
      return
    }
    setLoginTried(false)
    setErrorServidor('')
    setEnviando(true)
    try {
      await loginConPin(user, pin)
      navigate('/', { replace: true })
    } catch (err) {
      setErrorServidor(err instanceof ErrorLogin ? err.message : 'Ocurrió un error. Intenta de nuevo.')
      setPin('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="jp-frame">
      <form className="jp-login" onSubmit={login} noValidate>
        <div className="jp-login-brand">
          <Stamp>2020</Stamp>
          <h1 className="disp jp-login-word">Justo's</h1>
          <div className="lbl jp-login-tag">Compras de cocina</div>
        </div>

        <div className="jp-login-fields">
          <div className="jp-field">
            <label className="lbl jp-field-label" htmlFor="nm">
              Tu nombre
            </label>
            <input
              id="nm"
              className="inp"
              placeholder="Ej. Ana"
              autoComplete="off"
              autoCapitalize="words"
              value={user}
              onChange={(e) => setUser(e.target.value)}
            />
          </div>
          <div className="jp-field">
            <label className="lbl jp-field-label" htmlFor="pn">
              PIN · 6 dígitos
            </label>
            <div className="jp-pins">
              {CASILLAS.map((i) => (
                <div key={i} className={i === pin.length && i < 6 ? 'pin on' : 'pin'}>
                  {i < pin.length && <span className="jp-pin-dot" />}
                </div>
              ))}
              <input
                id="pn"
                className="jp-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
          </div>
          {loginErr && <p className="jp-error">Escribe tu nombre y los 6 dígitos de tu PIN.</p>}
          {!loginErr && errorServidor && (
            <p className="jp-error" role="alert">
              {errorServidor}
            </p>
          )}
        </div>

        <div className="jp-login-foot">
          <Button type="submit" className="js-full" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </Button>
          <p className="jp-hint">¿Olvidaste tu PIN? Pídelo al encargado.</p>
        </div>
      </form>
    </div>
  )
}

const problems: Record<string, string> = {
  denied: 'That Google account does not have access. Try another one.',
  failed: 'Signing in did not work. Please try again.',
}

export default function Login() {
  const problem = problems[new URLSearchParams(location.search).get('login') ?? '']

  return (
    <main className="login">
      <h1>This chat is private</h1>
      {problem ? <p role="alert">{problem}</p> : <p>Sign in with the Google account you were invited with.</p>}
      <a href="/api/auth/login">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" />
          <path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
          <path fill="#FBBC05" d="M10.530 28.590a14.500 14.500 0 0 1 0-9.180l-7.980-6.190a24 24 0 0 0 0 21.560l7.980-6.190z" />
          <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
        </svg>
        Sign in with Google
      </a>
    </main>
  )
}

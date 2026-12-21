import { type FormEvent, useState } from 'react';
import { useLogin } from '@/api/mutations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** First-run admin setup or sign-in, depending on `mode`. */
export function AuthPage({ mode }: { mode: 'setup' | 'login' }) {
  const [username, setUsername] = useState(mode === 'setup' ? 'admin' : '');
  const [password, setPassword] = useState('');
  const login = useLogin(mode);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate({ username, password });
  };

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">
          {mode === 'setup' ? 'Welcome to fanfarr' : 'Sign in to fanfarr'}
        </h1>
        {mode === 'setup' && (
          <p className="text-sm text-muted-foreground">Create the administrator account.</p>
        )}
        <div className="space-y-1">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <Input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="password"
            type="password"
            autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {login.error && (
          <p role="alert" className="text-sm text-destructive">
            {login.error.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {mode === 'setup' ? 'Create account' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}

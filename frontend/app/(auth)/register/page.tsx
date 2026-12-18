'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError('');

    // Validation conforme aux règles du backend.
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      setError(
        'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial. Seuls les caractères spéciaux @$!%*?& sont autorisés.',
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || 'Impossible de créer le compte.');
        return;
      }

      router.replace('/dashboard');
      router.refresh();
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh bg-[#F6F7F8]">
      {/* Partie gauche : formulaire d'inscription */}
      <section className="relative flex min-h-dvh w-full flex-col items-center gap-8 px-6 py-8 sm:py-10 lg:w-[39%] lg:gap-0 lg:py-24">
        {/* Logo */}
        <Image
          src="/images/logo-abricot.svg"
          alt="Abricot"
          width={250}
          height={50}
          className="h-auto w-[190px] sm:w-[220px] lg:w-[250px]"
        />

        {/* Formulaire */}
        <div className="flex w-full max-w-[280px] flex-1 flex-col justify-center">
          <h1 className="mb-8 text-center text-[32px] font-semibold text-[#D45500] sm:text-[40px]">
            Inscription
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-7">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm text-[#202020]">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isLoading}
                required
                className="h-[50px] w-full border border-gray-200 bg-white px-3 text-[#202020] focus-visible:outline-2 focus-visible:outline-[#D45500]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm text-[#202020]">
                Mot de passe
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isLoading}
                required
                minLength={8}
                aria-describedby="password-hint"
                className="h-[50px] w-full border border-gray-200 bg-white px-3 text-[#202020] focus-visible:outline-2 focus-visible:outline-[#D45500]"
              />

              <p id="password-hint" className="sr-only">
                8 caractères minimum, dont une majuscule, une minuscule, un chiffre et un caractère
                spécial parmi @$!%*?&.
              </p>
            </div>

            {error && (
              <p role="alert" className="text-center text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mx-auto h-[50px] w-full cursor-pointer rounded-[10px] bg-[#202020] text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] sm:w-[77%]"
            >
              {isLoading ? 'Inscription en cours...' : "S'inscrire"}
            </button>
          </form>
        </div>

        {/* Lien vers la connexion */}
        <p className="mt-10 text-center text-sm text-[#202020]">
          Déjà inscrit ?{' '}
          <Link href="/login" className="text-[#B54B00] underline focus-visible:outline-2">
            Se connecter
          </Link>
        </p>
      </section>

      {/* Partie droite : photographie */}
      <div className="relative hidden overflow-hidden lg:block lg:w-[61%]">
        <Image
          src="/images/register-cover.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 61vw, 100vw"
          className="object-cover object-right"
        />
      </div>
    </main>
  );
}

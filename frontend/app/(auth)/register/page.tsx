/* eslint-disable react/no-unescaped-entities */
import Image from 'next/image';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen bg-[#F6F7F8]">
      {/* Partie gauche : formulaire d'inscription */}
      <section className="relative flex min-h-screen w-full flex-col items-center px-6 py-10 lg:w-[39%] lg:py-24">
        {/* Logo */}
        <Image
          src="/images/logo-abricot.svg"
          alt="Abricot"
          width={250}
          height={50}
          className="h-auto w-[250px]"
        />

        {/* Formulaire */}
        <div className="flex w-full max-w-[280px] flex-1 flex-col justify-center">
          <h1 className="mb-8 text-center text-[40px] font-semibold text-[#D45500]">Inscription</h1>

          <form className="flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm text-[#202020]">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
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
                required
                minLength={8}
                className="h-[50px] w-full border border-gray-200 bg-white px-3 text-[#202020] focus-visible:outline-2 focus-visible:outline-[#D45500]"
              />
            </div>

            <button
              type="button"
              className="mx-auto h-[50px] w-[77%] cursor-pointer rounded-[10px] bg-[#202020] text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500]"
            >
              S'inscrire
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
          sizes="100vw"
          className="object-cover object-right"
        />
      </div>
    </main>
  );
}

'use client';

import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { User } from '@/lib/auth';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Le backend stocke le nom et le prénom dans une seule propriété.
function splitName(name?: string | null) {
  const [firstName = '', ...lastName] = (name ?? '').trim().split(/\s+/);

  return {
    firstName,
    lastName: lastName.join(' '),
  };
}

async function updateAccount(endpoint: string, data: Record<string, string>) {
  const response = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Impossible de modifier les informations.');
  }
}

export default function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const userName = splitName(user.name);

  const [firstName, setFirstName] = useState(userName.firstName);
  const [lastName, setLastName] = useState(userName.lastName);
  const [email, setEmail] = useState(user.email);

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [changePassword, setChangePassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function resetPasswords() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangePassword(false);
  }

  function cancelEditing() {
    setFirstName(userName.firstName);
    setLastName(userName.lastName);
    setEmail(user.email);
    resetPasswords();
    setError('');
    setSuccess('');
    setIsEditing(false);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isEditing || isLoading) return;

    setError('');
    setSuccess('');

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const cleanEmail = email.trim();

    const nameChanged = fullName !== (user.name ?? '').trim();
    const emailChanged = cleanEmail !== user.email;
    const profileChanged = nameChanged || emailChanged;

    if (!profileChanged && !changePassword) {
      cancelEditing();
      return;
    }

    if (nameChanged && fullName.length < 2) {
      setError('Le nom doit contenir au moins deux caractères.');
      return;
    }

    if (changePassword) {
      if (!currentPassword) {
        setError('Veuillez saisir votre mot de passe actuel.');
        return;
      }

      if (!passwordPattern.test(newPassword)) {
        setError('Le nouveau mot de passe ne respecte pas les critères.');
        return;
      }

      if (currentPassword === newPassword) {
        setError("Le nouveau mot de passe doit être différent de l'ancien.");
        return;
      }

      if (newPassword !== confirmPassword) {
        setError('Les mots de passe ne correspondent pas.');
        return;
      }
    }

    setIsLoading(true);

    let profileUpdated = false;

    try {
      // On appelle uniquement les API nécessaires.
      if (profileChanged) {
        await updateAccount('/api/auth/profile', {
          ...(nameChanged ? { name: fullName } : {}),
          ...(emailChanged ? { email: cleanEmail } : {}),
        });

        profileUpdated = true;
      }

      if (changePassword) {
        await updateAccount('/api/auth/password', {
          currentPassword,
          newPassword,
        });
      }

      resetPasswords();
      setIsEditing(false);
      setSuccess('Vos informations ont été modifiées avec succès.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Une erreur est survenue.';

      setError(
        profileUpdated
          ? `Vos informations ont été enregistrées, mais le mot de passe n'a pas été modifié. ${message}`
          : message,
      );
    } finally {
      setIsLoading(false);

      // Actualise les données du profil et du header.
      router.refresh();
    }
  }

  return (
    <section
      aria-labelledby="profile-title"
      className="rounded-xl border border-gray-200 bg-white px-4 py-6 sm:px-8 sm:py-8 lg:px-12"
    >
      <div className="mb-8">
        <h1 id="profile-title" className="text-lg font-medium text-[#202020]">
          Mon compte
        </h1>

        <p className="mt-1 text-sm wrap-anywhere text-gray-500">{user.name || user.email}</p>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="mb-6 rounded-md bg-green-50 p-4 text-sm text-green-800">
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Input
          id="lastName"
          name="lastName"
          label="Nom"
          value={isEditing ? lastName : userName.lastName}
          onChange={(event) => setLastName(event.target.value)}
          autoComplete="family-name"
          placeholder="Non renseigné"
          readOnly={!isEditing}
          disabled={isLoading}
        />

        <Input
          id="firstName"
          name="firstName"
          label="Prénom"
          value={isEditing ? firstName : userName.firstName}
          onChange={(event) => setFirstName(event.target.value)}
          autoComplete="given-name"
          placeholder="Non renseigné"
          readOnly={!isEditing}
          disabled={isLoading}
        />

        <Input
          id="email"
          name="email"
          label="Email"
          type="email"
          value={isEditing ? email : user.email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          readOnly={!isEditing}
          disabled={isLoading}
          required
        />

        {/* Valeur fictive : le véritable mot de passe n'est jamais récupéré. */}
        {!changePassword && (
          <Input
            id="masked-password"
            label="Mot de passe"
            type="password"
            value="***********"
            autoComplete="off"
            readOnly
          />
        )}

        {isEditing && (
          <label className="flex cursor-pointer items-center gap-3 text-sm text-[#202020]">
            <input
              type="checkbox"
              checked={changePassword}
              disabled={isLoading}
              onChange={(event) => {
                if (event.target.checked) {
                  setChangePassword(true);
                } else {
                  resetPasswords();
                }
              }}
              className="h-4 w-4 accent-[#D45500]"
            />
            Changer mon mot de passe
          </label>
        )}

        {isEditing && changePassword && (
          <div className="flex flex-col gap-6">
            <Input
              id="current-password"
              label="Mot de passe actuel"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              disabled={isLoading}
              required
            />

            <Input
              id="new-password"
              label="Nouveau mot de passe"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              hint="8 caractères minimum, une majuscule, une minuscule, un chiffre et un caractère spécial parmi @$!%*?&."
              disabled={isLoading}
              required
            />

            <Input
              id="confirm-password"
              label="Confirmer le nouveau mot de passe"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              disabled={isLoading}
              required
            />
          </div>
        )}

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
          {!isEditing ? (
            <Button
              key="edit"
              type="button"
              onClick={() => {
                setFirstName(userName.firstName);
                setLastName(userName.lastName);
                setEmail(user.email);
                setSuccess('');
                setError('');
                setIsEditing(true);
              }}
            >
              Modifier les informations
            </Button>
          ) : (
            <>
              <Button
                key="save"
                type="submit"
                isLoading={isLoading}
                loadingLabel="Enregistrement..."
              >
                Enregistrer les modifications
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={cancelEditing}
                disabled={isLoading}
              >
                Annuler
              </Button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
